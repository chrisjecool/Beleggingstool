// DOM-smoke-test: laadt de app in jsdom, navigeert langs alle pagina's en
// controleert dat gegevens veilig (geëscaped) worden weergegeven.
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
const html = readFileSync(join(root, 'beleggingslogboek_v6_3.html'), 'utf8');
const samplePath = join(root, 'logboek-2026-12-14.json');

let mod = null;
try { mod = await import('jsdom'); } catch { mod = null; }

test('DOM-smoke: app laadt, navigeert en escapet invoer', {
  skip: mod ? false : 'jsdom niet geïnstalleerd (draai: npm install)'
}, async () => {
  const { JSDOM, VirtualConsole } = mod;
  const seed = existsSync(samplePath) ? JSON.parse(readFileSync(samplePath, 'utf8')) : null;

  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = String(e.message || e); if (!/Not implemented/.test(m)) errors.push('jsdomError: ' + m); });
  vc.on('error', (...a) => { const m = a.join(' '); if (!/Not implemented/.test(m)) errors.push('console.error: ' + m); });

  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    url: 'http://localhost/',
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

  assert.equal(doc.querySelector('#pagina-titel').textContent, 'Dashboard');
  assert.ok(doc.querySelectorAll('#dash-kaarten .kpi').length >= 8, 'dashboard-kaarten ontbreken');

  for (const p of ['portfolio', 'transacties', 'instrumenten', 'trading212', 'leercentrum', 'platformen', 'instellingen']) {
    doc.querySelector('#nav button[data-p="' + p + '"]').click();
    assert.ok(!doc.querySelector('#page-' + p).hidden, p + ' niet zichtbaar');
    assert.equal((doc.querySelector('#melding').textContent || ''), '', 'foutmelding bij pagina ' + p);
  }

  // Nieuwe transactie met kwaadaardige invoer -> moet geëscaped worden.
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
  // De browser serialiseert geëscapete '<' als &lt; (of &#60;): beide zijn veilig.
  assert.ok(/&(lt|#60);img/.test(logHtml), 'escaping van hypothese ontbreekt');
  assert.ok(JSON.parse(window.localStorage.getItem('beleggingslogboek')).some(r => r.naam === 'XSS'));

  // LocalStorage wissen (privacy) werkt.
  const wis = doc.getElementById('wis-opslag');
  assert.ok(wis, 'wis-opslag-knop ontbreekt');
  if (window.confirm === undefined) window.confirm = () => true;
  const origConfirm = window.confirm; window.confirm = () => true;
  wis.click();
  window.confirm = origConfirm;
  assert.equal(window.localStorage.getItem('beleggingslogboek'), null, 'opslag niet gewist');

  assert.equal(errors.length, 0, errors.join('; '));
});
