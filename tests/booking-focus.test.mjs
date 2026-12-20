import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { transpileModule, ModuleKind, JsxEmit } from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const read = (path) => readFileSync(path, 'utf8');
const formSource = read('app/components/AvailabilityForm.tsx');
const require = createRequire(import.meta.url);

function renderForm(props) {
  const code = transpileModule(formSource, { compilerOptions: { module: ModuleKind.CommonJS, jsx: JsxEmit.ReactJSX } }).outputText;
  const compiled = { exports: {} };
  const load = (name) => name === './ConversionEvents' ? { trackConversion() {} } : name === './BookingDecisionAssist' ? { BookingDecisionAssist: () => null } : require(name);
  runInNewContext(`(function(require,module,exports){${code}\n})`, {})(load, compiled, compiled.exports);
  return renderToStaticMarkup(React.createElement(compiled.exports.AvailabilityForm, props));
}

test('booking step-focus selector matches the rendered step heading on /booking', () => {
  // /booking renders <AvailabilityForm headingAs="h1" /> (PublicExperiencePage ContactExperience), so StepHeading is an <h2>.
  assert.match(read('app/components/PublicExperiencePage.tsx'), /<AvailabilityForm initialEventType=\{initialEventType\} headingAs="h1" \/>/);
  const selector = formSource.match(/querySelector<HTMLElement>\(`([^`]+)`\)/)?.[1];
  assert.ok(selector, 'step-focus selector not found');
  assert.match(selector, /^\[data-form-step="\$\{step\}"\] :is\([^)]+\)$/, `unexpected step-focus selector: ${selector}`);
  const tags = selector.match(/:is\(([^)]+)\)/)[1].split(',').map((tag) => tag.trim());
  for (const props of [{ headingAs: 'h1' }, {}]) {
    const html = renderForm(props);
    const steps = html.split('data-form-step="').slice(1, 4);
    assert.equal(steps.length, 3, 'guided form renders three steps');
    steps.forEach((block, step) => {
      assert.ok(block.startsWith(`${step}"`), `rendered step ${step} not found`);
      const heading = block.match(/<(h[1-6])\b[^>]*tabindex="-1"[^>]*>([^<]+)</i);
      assert.ok(heading, `step ${step} heading is missing tabindex="-1"`);
      assert.ok(tags.includes(heading[1].toLowerCase()), `selector ${selector} cannot match rendered <${heading[1]}> in step ${step}`);
      assert.match(block, new RegExp(`<${heading[1]} [^>]*tabindex="-1"`), `step ${step} heading must be focusable`);
    });
  }
});

test('dark-hero next action is light and only split light heroes force black', () => {
  const css = read('app/components/PublicJourney.module.css');
  const nextAction = css.match(/\.heroActions \.nextAction \{([^}]+)\}/)?.[1] ?? '';
  assert.doesNotMatch(nextAction, /(^|[^-])color:/, 'the shared nextAction rule must not hard-code a colour');
  const dark = css.match(/\.journey \.heroActions \.nextAction \{[^}]*color: var\(--journey-paper\);/);
  const light = css.match(/\.splitJourney \.heroActions \.nextAction \{[^}]*color: #000;/);
  assert.ok(dark, 'dark journey heroes need a light nextAction colour');
  assert.ok(light, 'split light heroes keep the black nextAction colour');
  assert.ok(css.indexOf('.journey .heroActions .nextAction') < css.indexOf('.splitJourney .heroActions .nextAction'), 'the split light rule must win over the dark journey rule');
});
