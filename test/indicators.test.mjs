import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../src/cai-scan.html', import.meta.url), 'utf8');
const phn = readFileSync(new URL('../src/phone-track.js', import.meta.url), 'utf8');
test('icon sprite and check/cross indicators are kept (fails if a restore drops them)', () => {
  assert.ok(html.includes('id="cai-icons"'));
  assert.ok((html.match(/<symbol id=/g) || []).length >= 39);
  assert.ok(html.includes('.tkm.on{') && html.includes('.tkm.off{'));
  assert.ok(html.includes('class="tkm on"'));
  assert.ok(phn.includes('tkm'));
});
