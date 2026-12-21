import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BUSINESS_TIME_ZONE, businessDateKey, businessDateTimeToIso, dateForBusinessDisplay } from '../lib/business-time.ts';
const require = createRequire(import.meta.url);
const sourcePath = process.env.QA_ADMIN_SOURCE || 'app/components/admin/AdminCommandCenter.tsx';
const source = fs.readFileSync(sourcePath, 'utf8');
const ast = ts.createSourceFile(sourcePath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const stub = ({ children }) => React.createElement('div', null, children);
const formatDate = (value, options) => value ? new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TIME_ZONE, ...(options || { month: 'short', day: 'numeric', year: 'numeric' }) }).format(dateForBusinessDisplay(value)) : '—';
const formatTime = (value) => new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TIME_ZONE, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(dateForBusinessDisplay(value));
function component(name, extras = {}) {
  const node = ast.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === name);
  assert.ok(node, name);
  const context = { exports: {}, require, ...require('lucide-react'), Map, Set, Date, Intl, Error,
    useRef: () => ({ current: null }), useEffect() {}, useState: (initial) => [typeof initial === 'function' ? initial() : initial, () => {}], useMemo: (fn) => fn(),
    Link: ({ children, ...props }) => React.createElement('a', props, children), Panel: stub, SectionHeader: ({ title, description, action }) => React.createElement('header', null, title, description, action), EmptyState: () => null, Progress: () => null,
    formatCents: (value) => `$${(value / 100).toFixed(2)}`, formatMoney: String, formatDate, formatTime, statusClass: String,
    BUSINESS_TIME_ZONE, businessDateKey, businessDateTimeToIso, dateForBusinessDisplay,
    currentCalendarMonth: () => new Date('2027-09-01T12:00:00Z'), ...extras };
  vm.runInNewContext(ts.transpileModule(`${node.getText(ast)}\nexports.component = ${name};`, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText, context);
  return context.exports.component;
}
function nodes(tree) { const all = []; const walk = (node) => { if (!React.isValidElement(node)) return; all.push(node); React.Children.forEach(node.props.children, walk); }; walk(tree); return all; }
const empty = { proposals: [], leads: [], packages: [], shows: [], bookings: [], clients: [], events: [] };
const accepted = { id: 6, leadId: 45, status: 'accepted', totalAmountCents: 123456, clientName: 'Synthetic client', publicToken: 'synthetic-link', expiresAt: null, sentAt: null, viewedAt: null, acceptedAt: '2027-08-01T12:00:00Z' };

test('accepted proposal exposes explicit booking conversion only to permitted UI roles and links an existing booking', () => {
  const View = component('ProposalsView');
  const snapshot = { ...empty, proposals: [accepted] };
  const selected = [];
  const base = { snapshot, runCommand() {}, setModal() {}, working: false };
  let tree = View({ ...base, startBooking: (id) => selected.push(id) });
  const create = nodes(tree).find((node) => node.type === 'button' && node.props.children === 'Create booking');
  assert.ok(create, 'accepted proposal needs an explicit conversion action');
  create.props.onClick();
  assert.deepEqual(selected, [45]);
  assert.ok(!nodes(View(base)).some((node) => node.type === 'button' && node.props.children === 'Create booking'));
  tree = View({ ...base, snapshot: { ...snapshot, proposals: [{ ...accepted, bookingId: 9 }] }, startBooking() {} });
  assert.ok(nodes(tree).some((node) => node.props.href === '/admin/bookings#booking-9'));
  assert.ok(!nodes(tree).some((node) => node.type === 'button' && node.props.children === 'Create booking'));
  const deadline = renderToStaticMarkup(React.createElement(View, { ...base, snapshot: { ...snapshot, proposals: [{ ...accepted, expiresAt: '2027-09-01T17:00:00Z' }] } }));
  assert.match(deadline, /12:00 PM CDT/);
});

function modalFixture(modal, values, snapshot = empty) {
  const commands = [], errors = [];
  const Modal = component('CommandModal', { useState: () => ['', (error) => errors.push(error)], FormData: class { get(key) { return values[key] ?? ''; } } });
  const tree = Modal({ modal, snapshot, initialLeadId: 45, close() {}, runCommand(command) { commands.push(command); return Promise.resolve(true); }, working: false, error: '' });
  const form = nodes(tree).find((node) => node.type === 'form');
  assert.ok(form);
  form.props.onSubmit({ preventDefault() {}, currentTarget: {} });
  return { commands, errors, tree };
}

test('booking form requires an explicit deposit and sends only the existing server-owned booking contract', () => {
  const snapshot = { ...empty, proposals: [accepted] };
  const values = { leadId: '45', eventDate: '2027-09-01', venue: 'Synthetic venue', depositAmount: '123.45' };
  const result = modalFixture('booking', values, snapshot);
  assert.equal(result.commands.length, 1);
  assert.equal(result.commands[0].type, 'booking.create');
  assert.equal(result.commands[0].leadId, 45);
  assert.equal(result.commands[0].depositAmountCents, 12345);
  assert.equal(result.commands[0].eventDate, '2027-09-01');
  assert.equal(result.commands[0].totalAmountCents, undefined);
  for (const depositAmount of ['', '-1', '12.345']) {
    const invalid = modalFixture('booking', { ...values, depositAmount }, snapshot);
    assert.equal(invalid.commands.length, 0);
    assert.match(invalid.errors.at(-1), /deposit amount/);
  }
  const duplicate = modalFixture('booking', values, { ...snapshot, proposals: [{ ...accepted, bookingId: 9 }] });
  assert.equal(duplicate.commands.length, 0);
  assert.match(duplicate.errors.at(-1), /without an existing booking/);
});

test('actual datetime modal handlers use explicit Central Time and retain DST errors without saving', () => {
  const previous = process.env.TZ;
  try {
    for (const zone of ['UTC', 'America/Chicago', 'America/Los_Angeles']) {
      process.env.TZ = zone;
      for (const [modal, field, expected] of [['proposal', 'expiresAt', 'expiresAt'], ['event', 'startAt', 'startAt'], ['show', 'startsAt', 'startsAt'], ['task', 'dueAt', 'dueAt']]) {
        const result = modalFixture(modal, { [field]: '2027-09-01T12:00', endAt: '2027-09-01T13:00' });
        assert.equal(result.commands[0][expected], '2027-09-01T17:00:00.000Z', `${zone}/${modal}`);
      }
    }
    for (const expiresAt of ['2027-03-14T02:30', '2027-11-07T01:30']) {
      const invalid = modalFixture('proposal', { expiresAt });
      assert.equal(invalid.commands.length, 0);
      assert.match(invalid.errors.at(-1), /Central Time/);
    }
  } finally { if (previous === undefined) delete process.env.TZ; else process.env.TZ = previous; }
});

test('actual calendar places UTC boundary events on their Central calendar day in every viewer zone', () => {
  const previous = process.env.TZ;
  try {
    for (const zone of ['UTC', 'America/Chicago', 'America/Los_Angeles', 'Asia/Tokyo']) {
      process.env.TZ = zone;
      const View = component('CalendarView', { useState: () => [new Date('2027-09-01T12:00:00Z'), () => {}] });
      const events = [{ id: 1, title: 'August late show', kind: 'live', startAt: '2027-09-01T04:30:00Z', endAt: '2027-09-01T04:45:00Z', status: 'confirmed' }, { id: 2, title: 'September early show', kind: 'live', startAt: '2027-09-01T05:30:00Z', endAt: '2027-09-01T05:45:00Z', status: 'confirmed' }];
      const tree = View({ snapshot: { ...empty, events }, setModal() {} });
      for (const [date, title] of [['2027-08-31', 'August late show'], ['2027-09-01', 'September early show']]) {
        const cell = nodes(tree).find((node) => node.key === date);
        assert.ok(cell, date);
        assert.match(renderToStaticMarkup(cell), new RegExp(title), zone);
      }
    }
  } finally { if (previous === undefined) delete process.env.TZ; else process.env.TZ = previous; }
});

test('actual lead drawer renders persisted note author/date and escapes note content', () => {
  const View = component('LeadDrawer');
  const lead = { id: 1, name: 'Synthetic client', stage: 'new', email: 'synthetic@example.test', internalNotes: [{ id: 1, authorEmail: 'staff@example.test', createdAt: '2026-10-09 18:00:00', body: 'Remember the cue <script>not executable</script>' }] };
  const html = renderToStaticMarkup(React.createElement(View, { lead, close() {}, runCommand() {}, working: false }));
  assert.match(html, /Recent internal notes/);
  assert.match(html, /staff@example.test/);
  assert.match(html, /Oct 9, 2026/);
  assert.match(html, /Remember the cue &lt;script&gt;not executable&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  const midnight = renderToStaticMarkup(React.createElement(View, { lead: { ...lead, internalNotes: [{ ...lead.internalNotes[0], createdAt: '2026-10-10T00:30:00.000Z' }] }, close() {}, runCommand() {}, working: false }));
  assert.match(midnight, /Oct 9, 2026/);
  assert.doesNotMatch(midnight, /Oct 10, 2026/);
});

test('credential controls expose row-specific evidence, rights and review names', () => {
  const View = component('ContentView');
  const tree = View({ snapshot: { credentials: [{ id: 1, name: 'Synthetic credential', evidenceStatus: 'pending', rightsStatus: 'pending', publicStatus: 'hidden' }] }, runCommand() {}, working: false });
  const labels = nodes(tree).filter((node) => node.type === 'select').map((node) => node.props['aria-label']);
  assert.deepEqual(labels, ['Evidence status for Synthetic credential', 'Rights status for Synthetic credential', 'Review status for Synthetic credential']);
});

test('package form accepts USD cents and preserves the exact entered amount', () => {
  const result = modalFixture('package', { name: 'Synthetic scope', audience: 'wedding', description: 'Synthetic description', amount: '1234.56' });
  const amount = nodes(result.tree).find((node) => node.type === 'input' && node.props.name === 'amount');
  assert.equal(amount.props.step, '0.01');
  assert.match(renderToStaticMarkup(result.tree), /Base amount \(USD\)/);
  assert.equal(result.commands[0].baseAmountCents, 123456);
});
