import childProcess from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
import { fileURLToPath } from 'node:url';

// Windows cannot execute npm's .cmd shim via execFileSync without a shell.
// Route only the Eve executable to its installed Node entry point; the immutable
// checker still receives and verifies the real CLI results and exit statuses.
if (process.platform === 'win32') {
  const execFileSync = childProcess.execFileSync;
  const cli = fileURLToPath(new URL('../node_modules/eve/bin/eve.js', import.meta.url));
  childProcess.execFileSync = (file, args, options) => file === 'eve'
    ? execFileSync(process.execPath, [cli, ...args], options)
    : execFileSync(file, args, options);
  syncBuiltinESMExports();
}
await import('./check-eve-tooling.mjs');
