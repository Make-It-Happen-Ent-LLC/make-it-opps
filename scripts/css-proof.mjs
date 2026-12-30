// Node SSR verifies markup outside Next's CSS module loader.
import { registerHooks } from "node:module";
registerHooks({
  load(url, context, next) {
    if (!url.endsWith(".module.css")) return next(url, context);
    return { format: "module", shortCircuit: true, source: "export default new Proxy({}, {get: (_, name) => name})" };
  }
});
