import { mkdirSync, readFileSync, renameSync, watch, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readPublishedJournal } from '../lib/djys-journal.ts';

const outputDir = join(process.cwd(), 'lib', 'generated');
const output = join(outputDir, 'journal-published.json');
function save(entries) {
  const json = JSON.stringify(entries, null, 2) + '\n';
  mkdirSync(outputDir, { recursive: true });
  try { if (readFileSync(output, 'utf8') === json) return; }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const temp = `${output}.${process.pid}.tmp`;
  writeFileSync(temp, json, 'utf8');
  renameSync(temp, output);
}
const compile = () => save(readPublishedJournal());

if (process.argv[2] === '--watch-next') {
  compile();
  let timer;
  const watcher = watch(join(process.cwd(), '.v0-cms', 'blog'), () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try { compile(); }
      catch (error) {
        console.error(error);
        // Do not keep a stale published article while an edit is invalid.
        save([]);
      }
    }, 100);
  });
  const require = createRequire(import.meta.url);
  const next = require.resolve('next/dist/bin/next');
  const dev = spawn(process.execPath, [next, 'dev', ...process.argv.slice(3)], { stdio: 'inherit' });
  const stop = () => { clearTimeout(timer); watcher.close(); dev.kill(); };
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  dev.once('exit', (code) => { clearTimeout(timer); watcher.close(); process.exitCode = code ?? 1; });
} else {
  compile();
}
