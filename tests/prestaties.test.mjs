// Tests voor de Prestaties-pagina (CSV-import + relatieve sterkte).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const css = readFileSync(join(root, 'css', 'styles.css'), 'utf8');
const jsSrc = readFileSync(join(root, 'js', 'app.js'), 'utf8');
const runnable = html
  .replace(/<link rel="stylesheet" href="css\/styles\.css[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script src="js\/app\.js[^>]*><\/script>/, () => '<script>' + jsSrc + '</script>');

let mod = null;
try { mod = await import('jsdom'); } catch { mod = null; }
const skip = mod ? false : 'jsdom niet geïnstalleerd (draai: npm install)';

function start() {
  const { JSDOM, VirtualConsole } = mod;
  return new JSDOM(runnable, { url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
}
function laad(dom, csv) {
  const doc = dom.window.document;
  doc.querySelector('#nav button[data-p="prestaties"]').click();
  doc.getElementById('prest-csv').value = csv;
  doc.getElementById('prest-laden').click();
  return doc;
}

test('breed CSV-formaat: grafiek, legenda en kerncijfers', { skip }, () => {
  const dom = start();
  const doc = laad(dom, ['Date,AAA,BBB,URTH', '2026-01-01,100,100,100', '2026-01-02,110,105,102', '2026-01-03,120,110,104'].join('\n'));
  assert.ok(/3 symbolen/.test(doc.getElementById('prest-status').textContent), 'symbolen niet herkend');
  assert.ok(doc.querySelector('#prest-charts svg'), 'geen SVG-grafiek getekend');
  assert.ok(doc.querySelector('#prest-charts .legend'), 'geen legenda');
  const tabel = doc.getElementById('prest-tabel').innerHTML;
  assert.ok(/AAA/.test(tabel) && /URTH/.test(tabel), 'kerncijfertabel onvolledig');
  assert.ok(/20,0%/.test(tabel), 'rendement AAA onjuist');
  assert.ok(/4,0%/.test(tabel), 'rendement benchmark onjuist');
  assert.ok(/15,4%/.test(tabel), 'relatief verschil onjuist (verwacht +15,4%)');
  // persistentie
  const opgeslagen = JSON.parse(dom.window.localStorage.getItem('beleggingslogboek-marktdata'));
  assert.equal(opgeslagen.symbols.length, 3, 'data niet opgeslagen');
});

test('lang CSV-formaat (datum,symbool,koers) wordt herkend', { skip }, () => {
  const dom = start();
  const doc = laad(dom, ['datum,symbool,koers', '2026-01-01,AAA,100', '2026-01-02,AAA,110', '2026-01-01,URTH,100', '2026-01-02,URTH,102'].join('\n'));
  const status = doc.getElementById('prest-status').textContent;
  assert.ok(/2 symbolen/.test(status), 'lang formaat niet herkend');
  assert.ok(/2026-01-01/.test(status), 'datums niet genormaliseerd');
});

test('puntkomma-CSV met komma-decimals wordt herkend', { skip }, () => {
  const dom = start();
  const doc = laad(dom, ['Datum;AAA;URTH', '01-01-2026;100,00;100,00', '02-01-2026;110,00;102,00'].join('\n'));
  const status = doc.getElementById('prest-status').textContent;
  assert.ok(/2 symbolen/.test(status), 'puntkomma-formaat niet herkend');
  assert.ok(/2026-01-01/.test(status), 'komma-decimals/datum niet genormaliseerd');
});

test('long CSV met type en groep: metadata, symbolentabel en groepsgrafiek', { skip }, () => {
  const dom = start();
  const doc = laad(dom, [
    'datum,symbool,koers,type,groep',
    '2026-01-01,AAA,100,Aandeel,Tech',
    '2026-01-02,AAA,120,Aandeel,Tech',
    '2026-01-01,BBB,100,Aandeel,Energie',
    '2026-01-02,BBB,110,Aandeel,Energie',
    '2026-01-01,URTH,100,ETF,Wereld',
    '2026-01-02,URTH,104,ETF,Wereld'
  ].join('\n'));
  assert.ok(/3 symbolen/.test(doc.getElementById('prest-status').textContent), 'symbolen niet herkend');
  const sym = doc.getElementById('prest-symbolen').innerHTML;
  assert.ok(/Tech/.test(sym) && /Energie/.test(sym), 'groepen niet in symbolentabel');
  const pills = doc.getElementById('prest-groepen').innerHTML;
  assert.ok(/Tech/.test(pills) && /Energie/.test(pills), 'groep-pills ontbreken');
  assert.ok(doc.querySelector('#prest-groep-charts svg'), 'geen groepsgrafiek getekend');
  // type-kolom in kerncijfers
  assert.ok(/Aandeel/.test(doc.getElementById('prest-tabel').innerHTML), 'type-kolom ontbreekt');
});

test('weergave-schakelaar: relatief vs absoluut met context', { skip }, () => {
  const dom = start();
  const doc = laad(dom, ['Date,AAA,URTH', '2026-01-01,100,100', '2026-01-02,110,102', '2026-01-03,120,104'].join('\n'));

  // Relatief (standaard): uitleg over 0% = benchmark + absolute context van de benchmark.
  const rel = doc.getElementById('prest-charts').innerHTML;
  assert.ok(/net zo goed als/.test(rel), 'relatieve uitleg ontbreekt');
  assert.ok(/4,0%/.test(rel), 'absolute context van de benchmark ontbreekt');

  // Absoluut: eigen rendement + benchmark als lijn.
  const sel = doc.getElementById('prest-modus');
  sel.value = 'absoluut';
  sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  const abs = doc.getElementById('prest-charts').innerHTML;
  assert.ok(/Eigen rendement sinds de eerste dag van het venster/.test(abs), 'absolute uitleg ontbreekt');
  assert.ok(/URTH/.test(abs), 'benchmarklijn ontbreekt in absolute weergave');
});

test('naam-kolom, keuzelijst met checkboxes en namen', { skip }, () => {
  const dom = start();
  const doc = laad(dom, [
    'datum,symbool,koers,type,groep,naam',
    '2026-01-01,AAA,100,Aandeel,Tech,Alpha Corp',
    '2026-01-02,AAA,120,Aandeel,Tech,Alpha Corp',
    '2026-01-01,URTH,100,ETF,Wereld,iShares MSCI World',
    '2026-01-02,URTH,104,ETF,Wereld,iShares MSCI World'
  ].join('\n'));
  assert.ok(/Alpha Corp/.test(doc.getElementById('prest-symbolen').innerHTML), 'naam niet in symbolentabel');
  assert.ok(/Alpha Corp/.test(doc.getElementById('prest-charts').innerHTML), 'naam niet in legenda');
  doc.getElementById('prest-ms-knop').click();
  assert.ok(doc.querySelectorAll('#prest-ms-lijst input[type=checkbox]').length >= 2, 'geen checkboxes');
  assert.ok(/Alpha Corp/.test(doc.getElementById('prest-ms-lijst').innerHTML), 'naam niet in keuzelijst');
});

test('kerncijfertabel is standaard gesorteerd op relatieve prestatie', { skip }, () => {
  const dom = start();
  const doc = laad(dom, ['Date,AAA,BBB,URTH', '2026-01-01,100,100,100', '2026-01-02,120,105,102'].join('\n'));
  const t = doc.getElementById('prest-tabel').innerHTML;
  const posAAA = t.indexOf('AAA'), posBBB = t.indexOf('BBB');
  assert.ok(posAAA >= 0 && posBBB >= 0, 'rijen ontbreken in de tabel');
  assert.ok(posAAA < posBBB, 'niet gesorteerd op prestatie (beste eerst)');
  assert.ok(/sorteer/.test(t), 'sorteerbare koppen ontbreken');
});

test('tijdlijn-schuifjes verschuiven het venster (x-as zoomt mee)', { skip }, () => {
  const dom = start();
  const doc = laad(dom, ['Date,AAA,URTH', '2026-01-01,100,100', '2026-01-02,110,102', '2026-01-03,120,104', '2026-01-04,130,106'].join('\n'));
  assert.ok(/laatste 4 datapunten/.test(doc.getElementById('prest-charts').innerHTML), 'startvenster is niet de hele periode');
  const van = doc.getElementById('prest-van'), tot = doc.getElementById('prest-tot');
  van.value = '2'; tot.value = '3';
  van.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  assert.ok(/laatste 2 datapunten/.test(doc.getElementById('prest-charts').innerHTML), 'venster niet aangepast door schuifje');
  assert.ok(/2026-01-03/.test(doc.getElementById('prest-van-lbl').textContent), 'van-label niet bijgewerkt');
});

test('basis "begin van de reeks" houdt waarden stabiel bij verschuiven van het venster', { skip }, () => {
  const dom = start();
  const doc = laad(dom, ['Date,AAA,URTH', '2026-01-01,100,100', '2026-02-01,200,100', '2026-03-01,150,100'].join('\n'));
  const sel = doc.querySelector('#page-prestaties [data-ctl="basis"]');
  assert.ok(sel, 'basis-keuze ontbreekt');
  sel.value = 'start';
  sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  let html = doc.getElementById('prest-charts').innerHTML;
  assert.ok(/de eerste dag van de reeks/.test(html) && /2026-01-01/.test(html), 'basis-uitleg ontbreekt');
  assert.ok(/50,0%/.test(html), 'verwacht 50,0% (150/100) bij vaste basis');
  // venster verschuiven: waarde op 2026-03-01 mag NIET veranderen
  const van = doc.querySelector('#page-prestaties [data-ctl="van"]');
  van.value = '1';
  van.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  html = doc.getElementById('prest-charts').innerHTML;
  assert.ok(/50,0%/.test(html), 'waarde verandert onterecht bij verschuiven van het venster');
});

test('weergave "relatief per maand" en logaritmische y-as', { skip }, () => {
  const dom = start();
  const doc = laad(dom, ['Date,AAA,URTH', '2026-01-05,100,100', '2026-01-30,110,101', '2026-02-10,120,103', '2026-02-27,130,104'].join('\n'));
  const y = doc.querySelector('#page-prestaties [data-ctl="ylog"]');
  assert.ok(y, 'y-as-keuze ontbreekt');
  y.value = 'log';
  y.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.ok(/data-log="1"/.test(doc.getElementById('prest-charts').innerHTML), 'logaritmische y-as niet actief');
  const v = doc.querySelector('#page-prestaties [data-ctl="vergelijking"]');
  assert.ok(v, 'vergelijking-keuze ontbreekt');
  v.value = 'maand';
  v.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  const html = doc.getElementById('prest-charts').innerHTML;
  assert.ok(/per maand/.test(html), 'maand-weergave niet actief');
  assert.ok(/2 maanden/.test(html), 'verwacht 2 maanden in de titel');
});

test('klik in de legenda isoleert een lijn (uitgrijsd, blijft in de legenda)', { skip }, () => {
  const dom = start();
  const doc = laad(dom, ['Date,AAA,BBB,URTH', '2026-01-01,100,100,100', '2026-01-02,120,105,102'].join('\n'));
  const btn = [...doc.querySelectorAll('#prest-charts .legend button[data-leg]')].find(b => b.dataset.leg === 'BBB');
  assert.ok(btn, 'legenda-item voor BBB ontbreekt');
  btn.click();
  const html = doc.getElementById('prest-charts').innerHTML;
  assert.ok(/gedimd/.test(html), 'geen gedimde lijn/legenda-item na isoleren');
  assert.ok(/data-leg="BBB"/.test(html) && /data-leg="AAA"/.test(html), 'items mogen niet uit de legenda verdwijnen');
});
