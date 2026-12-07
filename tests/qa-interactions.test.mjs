import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';
import React from 'react';

function effectFrom(path, marker) {
  const source = fs.readFileSync(path, 'utf8');
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let callback;
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(ast) === 'useEffect' && node.arguments[0]?.getText(ast).includes(marker)) callback = node.arguments[0].getText(ast);
    ts.forEachChild(node, visit);
  }
  visit(ast);
  assert.ok(callback, `Missing tested effect: ${marker}`);
  return ts.transpileModule(`const callback = ${callback}; callback();`, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
}

for (const saveData of [false, true]) for (const reduced of [false, true]) test(`actual hero effect honors visibility and motion preferences: Save-Data ${saveData}, reduced ${reduced}`, () => {
  const code = effectFrom('app/components/NomaJourney.tsx', 'heroVideo.current');
  let plays = 0, pauses = 0, visibility, scroll;
  let rootTop = 0;
  const observers = [];
  const video = { play() { plays++; return Promise.resolve(); }, pause() { pauses++; } };
  const context = {
    heroVideo: { current: video }, heroVisible: { current: false }, root: { current: { getBoundingClientRect() { return { top: rootTop }; }, querySelector() { return { offsetHeight: 900 }; } } },
    frame: 0, paused: false, motionRequested: false,
    navigator: { connection: { saveData } },
    window: { addEventListener(name, fn) { if (name === 'scroll') scroll = fn; }, removeEventListener() {}, matchMedia() { return { matches: reduced, addEventListener() {}, removeEventListener() {} }; } },
    document: { hidden: false, addEventListener(name, fn) { if (name === 'visibilitychange') visibility = fn; }, removeEventListener() {} },
    IntersectionObserver: class { constructor(fn) { this.fn = fn; observers.push(this); } observe() {} disconnect() {} },
  };
  vm.runInNewContext(code, context);
  assert.equal(plays, 0, 'offscreen autoplay is never started');
  assert.equal(observers.length, 1);
  observers[0].fn([{ isIntersecting: true }]);
  assert.equal(plays, saveData || reduced ? 0 : 1);
  observers[0].fn([{ isIntersecting: false }]);
  assert.ok(pauses >= 1);
  context.motionRequested = true;
  observers[0].fn([{ isIntersecting: true }]);
  assert.ok(plays >= 1, 'explicit user play remains available');
  const beforeCover = plays;
  rootTop = -2200;
  scroll();
  assert.equal(plays, beforeCover, 'a sticky hero covered by later chapters does not restart');
  assert.equal(context.heroVisible.current, false);
  context.document.hidden = true;
  visibility();
  assert.ok(pauses >= 2, 'background tabs pause');
});

test('actual conversion effect ignores private routes and ambient replay, counting deliberate media once', () => {
  const code = effectFrom('app/components/ConversionEvents.tsx', 'const pages:');
  class Media { constructor(controls = false) { this.controls = controls; this.dataset = {}; } }
  for (const pathname of ['/', '/admin/leads', '/portal']) {
    const events = [], listeners = {};
    const context = { location: { pathname }, publicPath: (path) => !/^\/(admin|portal)(\/|$)/.test(path), trackConversion: (name) => events.push(name), HTMLMediaElement: Media,
      document: { addEventListener(name, fn) { listeners[name] = fn; }, removeEventListener() {} } };
    vm.runInNewContext(code, context);
    if (pathname !== '/') { assert.equal(Object.keys(listeners).length, 0); continue; }
    const ambient = new Media(), controlled = new Media(true), deliberate = new Media();
    deliberate.dataset.userPlayIntent = 'true';
    listeners.play({ target: ambient }); listeners.play({ target: ambient });
    assert.deepEqual(events, []);
    listeners.play({ target: controlled }); listeners.play({ target: controlled }); listeners.play({ target: deliberate });
    assert.deepEqual(events, ['media_played', 'media_played']);
  }
});

test('each actual archive filter handler reveals the results, including a repeated selected filter', () => {
  const source = fs.readFileSync('app/components/MediaArchive.tsx', 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const require = createRequire(import.meta.url);
  const updates = [], scrolls = [], frames = [];
  const compiled = { exports: {} };
  const load = (name) => name === 'react' ? { ...React,
    useState: () => ['All', (value) => updates.push(value)],
    useMemo: (fn) => fn(),
    useRef: () => ({ current: { scrollIntoView: (options) => scrolls.push(options) } }),
  } : name === './ScrollVideo' ? { ScrollVideo: () => null } : require(name);
  vm.runInNewContext(`(function(require,module,exports){${code}\n})`, { requestAnimationFrame: (fn) => frames.push(fn) })(load, compiled, compiled.exports);
  const tree = compiled.exports.MediaArchive();
  const buttons = tree.props.children[1].props.children;
  for (const button of [...buttons, buttons[2]]) {
    button.props.onClick();
    assert.equal(frames.length, 1, 'scroll is scheduled after the filtered DOM update');
    frames.shift()();
  }
  assert.deepEqual(updates, ['All', 'Arena', 'Wedding', 'Corporate', 'Live', 'Private', 'Wedding']);
  assert.equal(scrolls.length, 7);
  for (const options of scrolls) { assert.equal(options.block, 'start'); assert.equal(options.behavior, 'auto'); }
});

test('the actual Overview exposes and completes open tasks beyond the six-row preview', () => {
  const path = 'app/components/admin/AdminCommandCenter.tsx';
  const source = fs.readFileSync(path, 'utf8');
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const declaration = ast.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === 'OverviewView');
  assert.ok(declaration);
  let expanded = false;
  const commands = [];
  const noOp = () => null;
  const context = { exports: {}, require: createRequire(import.meta.url), workflowStages: [], leadStageLabels: {},
    useState: () => [expanded, (next) => { expanded = typeof next === 'function' ? next(expanded) : next; }],
    formatMoney: String, formatDate: String, formatTime: String, statusClass: String,
    ...Object.fromEntries(['Link', 'Panel', 'SectionHeader', 'MetricCard', 'EmptyState', 'Progress', 'ArrowUpRight', 'Users', 'TrendingUp', 'CalendarDays', 'CreditCard', 'Plus', 'ListTodo', 'PanelsTopLeft'].map((name) => [name, noOp])),
  };
  vm.runInNewContext(ts.transpileModule(`${declaration.getText(ast)}\nexports.OverviewView = OverviewView;`, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, context);
  const snapshot = { events: [], leads: [], clients: [], integrations: [], metrics: {}, tasks: Array.from({ length: 8 }, (_, index) => ({ id: index + 1, title: `Task ${index + 1}`, status: index === 7 ? 'complete' : 'open', priority: 'normal' })) };
  const render = () => {
    const nodes = [];
    const walk = (node) => { if (!React.isValidElement(node)) return; nodes.push(node); React.Children.forEach(node.props.children, walk); };
    walk(context.exports.OverviewView({ snapshot, runCommand: (command) => commands.push(command), setModal: noOp, working: false }));
    return nodes;
  };
  let nodes = render();
  assert.equal(nodes.filter((node) => node.props.className === 'task-row').length, 6);
  const more = nodes.find((node) => node.props['aria-controls'] === 'overview-open-tasks');
  assert.ok(more, 'more than six tasks need an accessible expansion control');
  assert.equal(more.props['aria-expanded'], false);
  more.props.onClick();
  nodes = render();
  const rows = nodes.filter((node) => node.props.className === 'task-row');
  assert.equal(rows.length, 7);
  rows[6].props.children[0].props.onChange({ target: { checked: true } });
  assert.equal(commands[0].type, 'task.toggle');
  assert.equal(commands[0].taskId, 7);
  assert.equal(commands[0].complete, true);
  const less = nodes.find((node) => node.props['aria-controls'] === 'overview-open-tasks');
  assert.equal(less.props['aria-expanded'], true);
  less.props.onClick();
  assert.equal(render().filter((node) => node.props.className === 'task-row').length, 6);
});

test('the actual mobile workspace drawer moves, traps and restores focus and closes on Escape', () => {
  const code = effectFrom('app/components/admin/AdminCommandCenter.tsx', 'sidebarCloseRef.current');
  const listeners = {}, states = [];
  let restored = false;
  const document = { activeElement: null, body: { style: { overflow: 'auto' } }, addEventListener(name, fn) { listeners[name] = fn; }, removeEventListener(name) { delete listeners[name]; } };
  const first = { offsetParent: {}, focus() { document.activeElement = first; } };
  const last = { offsetParent: {}, focus() { document.activeElement = last; } };
  const sidebar = { querySelectorAll: () => [first, last], contains: (element) => [first, last].includes(element) };
  const media = { matches: true, addEventListener() {}, removeEventListener() {} };
  const context = { sidebarOpen: true, sidebarRef: { current: sidebar }, sidebarCloseRef: { current: first }, sidebarToggleRef: { current: { focus() { restored = true; } } },
    setSidebarOpen: (value) => states.push(value), document, window: { matchMedia: () => media } };
  const cleanup = vm.runInNewContext(code, context);
  assert.equal(document.activeElement, first);
  assert.equal(document.body.style.overflow, 'hidden');
  let prevented = 0;
  const event = (key, shiftKey = false) => ({ key, shiftKey, preventDefault() { prevented++; } });
  document.activeElement = last;
  listeners.keydown(event('Tab'));
  assert.equal(document.activeElement, first);
  listeners.keydown(event('Tab', true));
  assert.equal(document.activeElement, last);
  listeners.keydown(event('Escape'));
  assert.deepEqual(states, [false]);
  assert.equal(prevented, 3);
  cleanup();
  assert.equal(restored, true);
  assert.equal(document.body.style.overflow, 'auto');
  assert.equal(listeners.keydown, undefined);
});

test('the actual command modal locks background scrolling and restores it on dismissal', () => {
  const code = effectFrom('app/components/admin/AdminCommandCenter.tsx', 'const dialog = dialogRef.current');
  class Element { focus() { document.activeElement = this; } }
  const trigger = new Element(), first = new Element(), last = new Element();
  const listeners = {};
  const document = { activeElement: trigger, body: { style: { overflow: 'auto' } }, addEventListener(name, fn) { listeners[name] = fn; }, removeEventListener(name) { delete listeners[name]; } };
  const dialog = { querySelectorAll: () => [first, last], contains: (element) => [first, last].includes(element) };
  let closed = false;
  const cleanup = vm.runInNewContext(code, { document, HTMLElement: Element, dialogRef: { current: dialog }, closeRef: { current() { closed = true; } } });
  assert.equal(document.body.style.overflow, 'hidden');
  assert.equal(document.activeElement, first);
  listeners.keydown({ key: 'Escape', preventDefault() {} });
  assert.equal(closed, true);
  cleanup();
  assert.equal(document.body.style.overflow, 'auto');
  assert.equal(document.activeElement, trigger);
});

test('portal save failures reveal and focus the shared alert without smooth motion', () => {
  const code = effectFrom('app/components/portal/ClientPortal.tsx', 'errorRef.current');
  const calls = [];
  const alert = { focus: (options) => calls.push(['focus', options]), scrollIntoView: (options) => calls.push(['scroll', options]) };
  vm.runInNewContext(code, { error: 'Save failed. Your input is retained.', errorRef: { current: alert } });
  assert.equal(calls[0][0], 'focus');
  assert.equal(calls[0][1].preventScroll, true);
  assert.equal(calls[1][0], 'scroll');
  assert.equal(calls[1][1].behavior, 'auto');
  assert.equal(calls[1][1].block, 'nearest');
  calls.length = 0;
  vm.runInNewContext(code, { error: '', errorRef: { current: alert } });
  assert.equal(calls.length, 0, 'successful or idle forms never lose focus');
});

test('guided inquiry server errors receive focus and scroll above the fields', () => {
  const code = effectFrom('app/components/AvailabilityForm.tsx', 'const invalid =');
  const calls = [];
  const alert = { focus: (options) => calls.push(['focus', options]), scrollIntoView: (options) => calls.push(['scroll', options]) };
  vm.runInNewContext(code, {
    status: { kind: 'error' }, presentation: 'guided',
    formRef: { current: { querySelector: (selector) => selector === '#availability-form-error' ? alert : null } },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [['focus', { preventScroll: true }], ['scroll', { block: 'start', behavior: 'auto' }]]);
});

for (const presentation of ['guided', 'continuous']) test(`${presentation} inquiry confirmation and restart move focus to visible content`, () => {
  const code = effectFrom('app/components/AvailabilityForm.tsx', "previousStatusRef.current === 'success'");
  const calls = [];
  const confirmation = { focus: (options) => calls.push(['confirmation focus', options]), scrollIntoView: (options) => calls.push(['confirmation scroll', options]) };
  const entry = { focus: (options) => calls.push(['entry focus', options]), scrollIntoView: (options) => calls.push(['entry scroll', options]) };
  const previous = { current: 'sending' };
  const context = { presentation, status: { kind: 'success' }, previousStatusRef: previous, confirmationRef: { current: confirmation }, formRef: { current: { querySelector: (selector) => {
    assert.equal(selector, presentation === 'continuous' ? 'input[name="firstName"]' : '[data-form-step="0"] h3');
    return entry;
  } } } };
  vm.runInNewContext(code, context);
  assert.equal(previous.current, 'success');
  vm.runInNewContext(code, { ...context, status: { kind: 'idle' } });
  assert.equal(previous.current, 'idle');
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ['confirmation focus', { preventScroll: true }], ['confirmation scroll', { block: 'start', behavior: 'auto' }],
    ['entry focus', { preventScroll: true }], ['entry scroll', { block: 'start', behavior: 'auto' }],
  ]);
});
