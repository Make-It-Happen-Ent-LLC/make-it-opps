import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import postcss from 'postcss';

const layout = fs.readFileSync('app/layout.tsx', 'utf8');
const sheets = [...layout.matchAll(/import '\.\/([^']+\.css)'/g)].map((match) => postcss.parse(fs.readFileSync(`app/${match[1]}`, 'utf8')));
function declarations(selector) {
  const values = {}, ranks = {};
  for (const sheet of sheets) sheet.walkRules((rule) => {
    const match = rule.selectors.find((candidate) => candidate === selector || candidate === `.command-center ${selector}`);
    if (!match) return;
    const rank = match.startsWith('.command-center ') ? 2 : 1;
    rule.walkDecls((decl) => {
      if (rank >= (ranks[decl.prop] ?? 0)) { values[decl.prop] = decl.value; ranks[decl.prop] = rank; }
    });
  });
  return values;
}
function luminance(hex) {
  const channels = hex.replace('#', '').match(/../g).map((value) => parseInt(value, 16) / 255).map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}
for (const [selector, background] of [
  ['.capability-grid span', '#12110f'],
  ['.permission-grid span', '#15111a'],
  ['.package-list small', '#1b201a'],
  ['.team-card small', '#1b201a'],
]) {
  test(`existing admin helper ${selector} has readable size and normal-text contrast`, () => {
    const values = declarations(selector);
    assert.ok(parseFloat(values['font-size']) >= 12, `${selector}: ${values['font-size']}`);
    assert.match(values.color, /^#[0-9a-f]{6}$/i);
    const ratio = (luminance(values.color) + .05) / (luminance(background) + .05);
    assert.ok(ratio >= 4.5, `${selector}: ${ratio.toFixed(2)}:1`);
    assert.ok(parseFloat(values['line-height']) >= 1.5);
  });
}

test('booking anchor targets reserve room for the sticky narrow admin toolbar', () => {
  const values = declarations('.admin-data-table tr[id^="booking-"]');
  assert.ok(parseFloat(values['scroll-margin-top']) >= 130, 'booking rows need a scroll offset beyond the observed 106px toolbar');
});
