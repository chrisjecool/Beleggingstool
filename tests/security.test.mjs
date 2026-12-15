// Statische beveiligings- en privacychecks voor de Beleggingsleeromgeving.
// Geen externe dependencies: draait met `node --test tests/`.
//
// Doel: bewijzen dat de app (1) géén externe verzoeken doet, (2) volledig
// self-contained is (één bestand met inline CSS/JS), (3) een CSP heeft en
// (4) alle uitvoer via esc() escapet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const html = readFileSync(join(root, 'beleggingslogboek_v6_3.html'), 'utf8');

test('app heeft geen externe http(s)-verwijzingen', () => {
  const matches = html.match(/https?:\/\//g) || [];
  assert.equal(matches.length, 0, 'gevonden: ' + JSON.stringify(matches));
});

test('app doet geen netwerkverzoeken (geen fetch/XHR/importScripts)', () => {
  for (const pat of ['fetch(', 'XMLHttpRequest', 'importScripts', 'navigator.sendBeacon']) {
    assert.ok(!html.includes(pat), 'mag niet voorkomen: ' + pat);
  }
});

test('app laadt geen externe scripts/styles/iframes', () => {
  assert.ok(!/<script[^>]*\ssrc=/i.test(html), 'geen <script src> toegestaan');
  assert.ok(!/<link[^>]*\shref=/i.test(html), 'geen <link href> toegestaan');
  assert.ok(!/@import/i.test(html), 'geen CSS @import toegestaan');
  assert.ok(!/<iframe/i.test(html), 'geen iframe toegestaan');
  assert.ok(!/<object|<embed/i.test(html), 'geen object/embed toegestaan');
});

test('app gebruikt geen eval-achtige constructies of inline event-handlers in HTML', () => {
  assert.ok(!/\beval\s*\(/.test(html), 'geen eval()');
  assert.ok(!/new\s+Function/.test(html), 'geen new Function()');
  // Inline on*= attributen in de statische HTML (JS zet ze via .onclick, dat is ok).
  const inlineHandlers = html.match(/<[^>]+\son(click|input|change|submit|load|error)\s*=/gi) || [];
  assert.equal(inlineHandlers.length, 0, 'inline on*-attributen gevonden: ' + JSON.stringify(inlineHandlers));
});

test('app bevat een Content-Security-Policy meta', () => {
  const m = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  assert.ok(m, 'CSP-meta ontbreekt');
  const csp = m[1];
  for (const richtlijn of ["default-src", "script-src", "object-src 'none'", "form-action 'none'", "base-uri"]) {
    assert.ok(csp.includes(richtlijn), 'CSP mist: ' + richtlijn);
  }
});

test('app is self-contained (inline script en style, geen losse bestanden)', () => {
  assert.ok(/<style>/.test(html), 'inline <style> ontbreekt');
  assert.ok(/<script>/.test(html), 'inline <script> ontbreekt');
  assert.equal((html.match(/<script/g) || []).length, 1, 'precies één scriptblok verwacht');
});

test('esc() escapet de gevaarlijke HTML-tekens correct', () => {
  const line = html.match(/^const esc = .*$/m);
  assert.ok(line, 'esc() niet gevonden');
  const esc = new Function(line[0] + '\nreturn esc;')();
  assert.equal(esc('<'), '&#60;');
  assert.equal(esc('>'), '&#62;');
  assert.equal(esc('&'), '&#38;');
  assert.equal(esc('"'), '&#34;');
  assert.equal(esc("'"), '&#39;');
  assert.equal(esc('<img src=x onerror=alert(1)>'),
    '&#60;img src=x onerror=alert(1)&#62;');
});

test('privacy-sectie en LocalStorage-wis zijn aanwezig in de app', () => {
  assert.ok(/Privacy\s*&amp;\s*veiligheid|Privacy & veiligheid/.test(html), 'privacy-paneel ontbreekt');
  assert.ok(html.includes('wis-opslag'), 'LocalStorage-wis-knop ontbreekt');
});

test('opslag blijft beperkt tot LocalStorage (geen cookies/sessionStorage)', () => {
  assert.ok(!/document\.cookie/.test(html), 'geen cookies gebruiken');
  assert.ok(!/sessionStorage/.test(html), 'geen sessionStorage gebruiken');
  assert.ok(html.includes("SLEUTEL = 'beleggingslogboek'"), 'basis-opslagsleutel ontbreekt');
});
