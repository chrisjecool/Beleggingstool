// DOM-smoke-test: laadt index.html in jsdom (met de externe css/js), navigeert langs
// alle pagina's en controleert dat invoer veilig (geëscaped) wordt weergegeven.
//
// We gebruiken url http://localhost + een eigen ResourceLoader die CSS/JS van schijf
// leest: bij file:// heeft jsdom een opaque origin waarin localStorage niet werkt.
//
// jsdom is een DEV-dependency. Ontbreekt hij, dan slaat deze test zichzelf over
// (draai eenmalig: npm install).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const samplePath = join(root, 'logboek-2026-12-14.json');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const css = readFileSync(join(root, 'css', 'styles.css'), 'utf8');
const jsSrc = readFileSync(join(root, 'js', 'app.js'), 'utf8');
// Voor de test laden we de IDENTIEKE css/js inline op een http-origin (jsdom laadt
// file://-resources niet betrouwbaar en heeft bij file:// geen localStorage).
const runnable = html
  .replace(/<link rel="stylesheet" href="css\/styles\.css[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script src="js\/app\.js[^>]*><\/script>/, () => '<script>' + jsSrc + '</script>');

let mod = null;
try { mod = await import('jsdom'); } catch { mod = null; }

test('DOM-smoke: app laadt (met externe css/js), navigeert en escapet invoer', {
  skip: mod ? false : 'jsdom niet geïnstalleerd (draai: npm install)'
}, async () => {
  const { JSDOM, VirtualConsole } = mod;
  const seed = existsSync(samplePath) ? JSON.parse(readFileSync(samplePath, 'utf8')) : null;

  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = String(e.message || e); if (!/Not implemented/.test(m)) errors.push('jsdomError: ' + m); });
  vc.on('error', (...a) => { const m = a.join(' '); if (!/Not implemented/.test(m)) errors.push('console.error: ' + m); });

  const dom = new JSDOM(runnable, {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      if (!seed) return;
      w.localStorage.setItem('beleggingslogboek', JSON.stringify(seed.regels || []));
      if (seed.instellingen) w.localStorage.setItem('beleggingslogboek-budget', JSON.stringify(seed.instellingen));
      if (seed.platformen) w.localStorage.setItem('beleggingslogboek-platformen', JSON.stringify(seed.platformen));
      if (seed.tips) w.localStorage.setItem('beleggingslogboek-tips', JSON.stringify(seed.tips));
    }
  });
  const { window } = dom;
  const doc = window.document;

  // Wacht tot externe css/js geladen en uitgevoerd zijn.
  await new Promise(res => {
    if (doc.readyState === 'complete') return res();
    window.addEventListener('load', res);
    setTimeout(res, 4000);
  });

  assert.equal(doc.querySelector('#pagina-titel').textContent, 'Dashboard', 'app.js niet uitgevoerd?');
  assert.ok(doc.querySelectorAll('#dash-kaarten .kpi').length >= 8, 'dashboard-kaarten ontbreken');

  for (const p of ['inzichten', 'prestaties', 'portfolio', 'transacties', 'instrumenten', 'trading212', 'leercentrum', 'platformen', 'instellingen']) {
    doc.querySelector('#nav button[data-p="' + p + '"]').click();
    assert.ok(!doc.querySelector('#page-' + p).hidden, p + ' niet zichtbaar');
    assert.equal((doc.querySelector('#melding').textContent || ''), '', 'foutmelding bij pagina ' + p);
  }

  doc.querySelector('#nav button[data-p="transacties"]').click();
  const FORM = doc.getElementById('f');
  FORM.soort.value = 'Koop';
  FORM.datum.value = '2026-12-14T12:00';
  FORM.naam.value = 'XSS';
  FORM.aantal.value = '1';
  FORM.koers.value = '1';
  FORM.hypothese.value = '<img src=x onerror=alert(1)>';
  FORM.dispatchEvent(new window.Event('submit', { cancelable: true, bubbles: true }));
  const logHtml = doc.querySelector('#log-tabel').innerHTML;
  assert.ok(!logHtml.includes('<img src=x onerror=alert(1)>'), 'RUWE HTML in dagboek (XSS!)');
  assert.ok(/&(lt|#60);img/.test(logHtml), 'escaping van hypothese ontbreekt');
  assert.ok(JSON.parse(window.localStorage.getItem('beleggingslogboek')).some(r => r.naam === 'XSS'));

  const wis = doc.getElementById('wis-opslag');
  assert.ok(wis, 'wis-opslag-knop ontbreekt');
  window.confirm = () => true;
  wis.click();
  assert.equal(window.localStorage.getItem('beleggingslogboek'), null, 'opslag niet gewist');

  assert.equal(errors.length, 0, errors.join('; '));
});
