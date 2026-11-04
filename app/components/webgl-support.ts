/** Test once before mounting a canvas so static brand art remains visible on unsupported devices. */
let supported: boolean | undefined;
export function supportsWebGL() {
  if (supported !== undefined) return supported;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    supported = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { supported = false; }
  return supported;
}
