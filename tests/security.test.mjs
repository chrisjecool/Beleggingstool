// Statische beveiligings- en privacychecks voor de Beleggingsleeromgeving.
// Draait met `node --test tests/` (geen externe dependencies).
//
// Sinds v6.3.1 is de app opgesplitst in index.html + css/styles.css + js/app.js,
// met een STRIKTE CSP (geen 'unsafe-inline'). Deze test bewaakt dat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const css = readFileSync(join(root, 'css', 'styles.css'), 'utf8');
const js = readFileSync(join(root, 'js', 'app.js'), 'utf8');
const all = html + '\n' + css + '\n' + js;

test('geen externe http(s)-verwijzingen in HTML/CSS/JS', () => {
  const matches = all.match(/https?:\/\//g) || [];
  assert.equal(matches.length, 0, 'gevonden: ' + JSON.stringify(matches));
});

test('JS doet geen netwerkverzoeken (geen fetch/XHR/importScripts)', () => {
  for (const pat of ['fetch(', 'XMLHttpRequest', 'importScripts', 'navigator.sendBeacon', 'WebSocket', 'EventSource']) {
    assert.ok(!js.includes(pat), 'mag niet voorkomen in app.js: ' + pat);
  }
});

test('alleen lokale verwijzingen; geen externe scripts/styles/iframes/objecten', () => {
  assert.equal((html.match(/(src|href)="(https?:)?\/\//g) || []).length, 0, 'externe URL gevonden');
  assert.ok(!/<iframe|<object|<embed/i.test(html), 'geen iframe/object/embed toegestaan');
  assert.ok(/<script src="js\/app\.js(\?[^"]*)?"><\/script>/.test(html), 'verwacht lokale scriptverwijzing');
  assert.ok(/<link rel="stylesheet" href="css\/styles\.css(\?[^"]*)?">/.test(html), 'verwacht lokale stylesheetverwijzing');
});

test('geen eval-achtige constructies of inline event-handlers in de HTML', () => {
  assert.ok(!/\beval\s*\(/.test(js), 'geen eval()');
  assert.ok(!/new\s+Function/.test(js), 'geen new Function()');
  const inlineHandlers = html.match(/<[^>]+\son(click|input|change|submit|load|error)\s*=/gi) || [];
  assert.equal(inlineHandlers.length, 0, 'inline on*-attributen: ' + JSON.stringify(inlineHandlers));
});

test('CSP is strikt: geen unsafe-inline', () => {
  const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i);
  assert.ok(m, 'CSP-meta ontbreekt');
  const csp = m[1];
  for (const r of ["default-src 'self'", "script-src 'self'", "style-src 'self'", "object-src 'none'", "form-action 'none'", "base-uri"]) {
    assert.ok(csp.includes(r), 'CSP mist: ' + r);
  }
  assert.ok(!csp.includes('unsafe-inline'), 'CSP mag geen unsafe-inline bevatten');
  assert.ok(!csp.includes('unsafe-eval'), 'CSP mag geen unsafe-eval bevatten');
});

test('geen inline style-attributen en geen inline <style>/<script>', () => {
  assert.equal((html.match(/style="/g) || []).length, 0, 'index.html bevat inline style-attributen');
  assert.equal((js.match(/style="/g) || []).length, 0, 'app.js bouwt inline style-attributen');
  assert.ok(!/<style>/.test(html), 'geen inline <style>-blok');
  assert.ok(!/<script>/.test(html), 'geen inline <script>-blok (alleen <script src=...>)');
});

test('esc() in app.js escapet de gevaarlijke HTML-tekens correct', () => {
  const line = js.match(/^const esc = .*$/m);
  assert.ok(line, 'esc() niet gevonden in app.js');
  const esc = new Function(line[0] + '\nreturn esc;')();
  assert.equal(esc('<'), '&#60;');
  assert.equal(esc('>'), '&#62;');
  assert.equal(esc('&'), '&#38;');
  assert.equal(esc('"'), '&#34;');
  assert.equal(esc("'"), '&#39;');
  assert.equal(esc('<img src=x onerror=alert(1)>'), '&#60;img src=x onerror=alert(1)&#62;');
});

test('privacy-sectie en LocalStorage-wis zijn aanwezig', () => {
  assert.ok(/Privacy &amp; veiligheid|Privacy & veiligheid/.test(html), 'privacy-paneel ontbreekt');
  assert.ok(html.includes('wis-opslag'), 'LocalStorage-wis-knop ontbreekt');
});

test('opslag blijft beperkt tot LocalStorage (geen cookies/sessionStorage)', () => {
  assert.ok(!/document\.cookie/.test(js), 'geen cookies gebruiken');
  assert.ok(!/sessionStorage/.test(js), 'geen sessionStorage gebruiken');
  assert.ok(js.includes("SLEUTEL = 'beleggingslogboek'"), 'basis-opslagsleutel ontbreekt');
});
