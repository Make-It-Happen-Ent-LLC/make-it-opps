import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BUSINESS_TIME_ZONE, dateForBusinessDisplay } from '../lib/business-time.ts';

const require = createRequire(import.meta.url);
const path = 'app/components/portal/ClientPortal.tsx';
const source = fs.readFileSync(path, 'utf8');
const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const helpers = ast.statements.filter((node) => ts.isVariableStatement(node) && node.declarationList.declarations.some((item) => ['displayDate', 'date', 'time'].includes(item.name.getText(ast))));
const views = ast.statements.filter((node) => ts.isFunctionDeclaration(node) && ['TimelineView', 'MessagesView'].includes(node.name?.text));
const context = { exports: {}, require, Date, Intl, BUSINESS_TIME_ZONE, dateForBusinessDisplay, ...require('lucide-react') };
vm.runInNewContext(ts.transpileModule([...helpers, ...views].map((node) => node.getText(ast)).join('\n') + '\nexports.renderers = { TimelineView, MessagesView, date, time };', { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText, context);
const { TimelineView, MessagesView, date, time } = context.exports.renderers;

for (const zone of ['UTC', 'America/Chicago', 'America/Los_Angeles', 'Asia/Tokyo']) {
  test(`actual portal timeline and record timestamps use Central Time in ${zone}`, () => {
    const previous = process.env.TZ;
    process.env.TZ = zone;
    try {
      const booking = { id: 1, timeline: [{ id: 1, title: 'Synthetic ceremony', startAt: '2027-08-14T18:00:00Z', durationMinutes: 30, category: 'ceremony', status: 'confirmed' }], messages: [{ id: 1, senderEmail: 'synthetic@example.test', createdAt: '2026-10-10 00:30:00', body: 'Synthetic planning note' }] };
      const timeline = renderToStaticMarkup(React.createElement(TimelineView, { booking, canEdit: false, working: false, run() {} }));
      assert.match(timeline, /1:00 PM CDT/);
      const messages = renderToStaticMarkup(React.createElement(MessagesView, { booking, snapshot: { user: { email: 'synthetic@example.test' } }, canSend: false, working: false, run() {} }));
      assert.match(messages, /Oct 9.*7:30 PM CDT/);
      assert.equal(date('2027-08-14'), 'August 14, 2027', 'date-only booking and due dates stay unchanged');
      assert.equal(time('2027-01-01T18:00:00Z'), '12:00 PM CST', 'winter offset is explicit too');
    } finally {
      if (previous === undefined) delete process.env.TZ; else process.env.TZ = previous;
    }
  });
}
