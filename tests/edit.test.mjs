// Regressietests voor het bewerken/hernoemen (bug: hernoemen maakte een duplicaat).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const css = readFileSync(join(root, 'css', 'styles.css'), 'utf8');
const jsSrc = readFileSync(join(root, 'js', 'app.js'), 'utf8');
const samplePath = join(root, 'logboek-2026-12-14.json');
const runnable = html
  .replace(/<link rel="stylesheet" href="css\/styles\.css[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script src="js\/app\.js[^>]*><\/script>/, () => '<script>' + jsSrc + '</script>');

let mod = null;
try { mod = await import('jsdom'); } catch { mod = null; }
const skip = mod ? false : 'jsdom niet geïnstalleerd (draai: npm install)';

function start(seed) {
  const { JSDOM, VirtualConsole } = mod;
  const dom = new JSDOM(runnable, {
    url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true,
    virtualConsole: new VirtualConsole(),
    beforeParse(w) {
      if (!seed) return;
      if (seed.regels) w.localStorage.setItem('beleggingslogboek', JSON.stringify(seed.regels));
      if (seed.instellingen) w.localStorage.setItem('beleggingslogboek-budget', JSON.stringify(seed.instellingen));
      if (seed.platformen) w.localStorage.setItem('beleggingslogboek-platformen', JSON.stringify(seed.platformen));
      if (seed.instrumenten) w.localStorage.setItem('beleggingslogboek-instrumenten', JSON.stringify(seed.instrumenten));
    }
  });
  return dom;
}

test('bewerken van een logregel hernoemt de ticker i.p.v. te dupliceren', { skip }, () => {
  const seed = existsSync(samplePath) ? JSON.parse(readFileSync(samplePath, 'utf8')) : null;
  const dom = start(seed);
  const { window } = dom, doc = window.document;
  doc.querySelector('#nav button[data-p="transacties"]').click();

  const before = JSON.parse(window.localStorage.getItem('beleggingslogboek'));
  const row = [...doc.querySelectorAll('#log-tabel tbody tr')].find(tr => tr.textContent.includes('NVD'));
  assert.ok(row, 'NVD-regel niet gevonden');
  row.querySelector('button[data-w]').click();

  const FORM = doc.getElementById('f');
  assert.equal(doc.getElementById('form-kop').textContent, 'Regel wijzigen', 'bewerkingsmodus niet actief');
  assert.equal(FORM.naam.value, 'NVD', 'ticker niet ingevuld bij bewerken');

  FORM.naam.value = 'NVDA';
  FORM.dispatchEvent(new window.Event('submit', { cancelable: true, bubbles: true }));

  const after = JSON.parse(window.localStorage.getItem('beleggingslogboek'));
  assert.equal(after.length, before.length, 'aantal regels mag niet toenemen (geen duplicaat)');
  assert.ok(after.some(r => r.naam === 'NVDA'), 'nieuwe naam niet opgeslagen');
  assert.ok(!after.some(r => r.naam === 'NVD'), 'oude naam nog aanwezig (duplicaat)');
});

test('beurs tussen haakjes wordt bij het opslaan gesplitst naar het beursveld', { skip }, () => {
  const dom = start(null);
  const { window } = dom, doc = window.document;
  doc.querySelector('#nav button[data-p="transacties"]').click();
  const FORM = doc.getElementById('f');
  FORM.soort.value = 'Koop';
  FORM.datum.value = '2026-01-01T10:00';
  FORM.naam.value = 'NVDA (NASDAQ)';
  FORM.aantal.value = '1';
  FORM.koers.value = '10';
  FORM.dispatchEvent(new window.Event('submit', { cancelable: true, bubbles: true }));
  const regels = JSON.parse(window.localStorage.getItem('beleggingslogboek'));
  assert.equal(regels[0].naam, 'NVDA');
  assert.equal(regels[0].beurs, 'NASDAQ');
});

test('hernoemen van een instrument-ticker maakt geen duplicaat', { skip }, () => {
  const dom = start({ regels: [], instrumenten: { AAA: { ticker: 'AAA', naam: 'Test A', valuta: 'EUR', type: 'Aandeel' } } });
  const { window } = dom, doc = window.document;
  doc.querySelector('#nav button[data-p="instrumenten"]').click();
  const row = [...doc.querySelectorAll('#inst-lijst tbody tr')].find(tr => tr.textContent.includes('AAA'));
  row.querySelector('button[data-inst]').click();

  const FORM = doc.getElementById('inst-form');
  assert.equal(FORM.ticker.value, 'AAA', 'profiel niet geladen bij bewerken');
  FORM.ticker.value = 'BBB';
  FORM.dispatchEvent(new window.Event('submit', { cancelable: true, bubbles: true }));

  const inst = JSON.parse(window.localStorage.getItem('beleggingslogboek-instrumenten'));
  assert.ok(inst.BBB, 'nieuwe ticker niet opgeslagen');
  assert.ok(!inst.AAA, 'oude ticker niet opgeruimd (duplicaat)');
});

test('migratie haalt beurs tussen haakjes uit bestaande tickers', { skip }, () => {
  const dom = start({ regels: [{ id: '1', soort: 'Koop', datum: '2026-01-01T10:00', naam: 'TEST (XETR)', beurs: '', aantal: '1', koers: '10' }] });
  const regels = JSON.parse(dom.window.localStorage.getItem('beleggingslogboek'));
  assert.equal(regels[0].naam, 'TEST');
  assert.equal(regels[0].beurs, 'XETR');
});

test('checklist in het formulier wordt opgeslagen en bij bewerken hersteld', { skip }, () => {
  const dom = start(null);
  const { window } = dom, doc = window.document;
  doc.querySelector('#nav button[data-p="transacties"]').click();
  const FORM = doc.getElementById('f');

  const boxes = doc.querySelectorAll('#f-checklist input[type=checkbox]');
  assert.equal(boxes.length, 8, 'verwacht 8 checklist-vakjes in het formulier');

  FORM.soort.value = 'Koop';
  FORM.datum.value = '2026-01-01T10:00';
  FORM.naam.value = 'TEST';
  FORM.aantal.value = '1';
  FORM.koers.value = '10';
  FORM.elements.namedItem('chk_hypothese').checked = true;
  FORM.elements.namedItem('chk_exitplan').checked = true;
  FORM.dispatchEvent(new window.Event('submit', { cancelable: true, bubbles: true }));

  const regels = JSON.parse(window.localStorage.getItem('beleggingslogboek'));
  assert.equal(regels[0].checks, 'hypothese,exitplan', 'checklist niet opgeslagen');

  // Bewerken: de vakjes moeten weer aangevinkt staan.
  const row = [...doc.querySelectorAll('#log-tabel tbody tr')].find(tr => tr.textContent.includes('TEST'));
  row.querySelector('button[data-w]').click();
  assert.equal(FORM.elements.namedItem('chk_hypothese').checked, true, 'hypothese-vakje niet hersteld');
  assert.equal(FORM.elements.namedItem('chk_begrijp').checked, false, 'onterecht aangevinkt vakje');
});

test('live-check toont een concentratie- en FX-hint bij een aankoop', { skip }, () => {
  const dom = start({ regels: [
    { id: '1', soort: 'Koop', datum: '2026-01-01T10:00', naam: 'AAA', aantal: '10', koers: '10' },
    { id: '2', soort: 'Koop', datum: '2026-01-02T10:00', naam: 'BBB', aantal: '10', koers: '10' }
  ] });
  const { window } = dom, doc = window.document;
  doc.querySelector('#nav button[data-p="transacties"]').click();
  const FORM = doc.getElementById('f');
  FORM.soort.value = 'Koop';
  FORM.naam.value = 'AAA';
  FORM.valuta.value = 'USD';
  FORM.aantal.value = '100';
  FORM.koers.value = '10';
  FORM.aantal.dispatchEvent(new window.Event('input', { bubbles: true }));
  const lc = doc.getElementById('live-check').innerHTML;
  assert.ok(/Concentratie-check/.test(lc), 'geen concentratie-check in de live-check');
  assert.ok(/FX-kosten/.test(lc), 'geen FX-check in de live-check');
});
