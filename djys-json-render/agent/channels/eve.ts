import { eveChannel } from "eve/channels/eve";
import { localDev, vercelOidc } from "eve/channels/auth";

// Internal dashboard agent. Localhost dev + Vercel OIDC only; no public
// browser auth. Production DJ YS repo uses staff JWT channel auth instead —
// do not carry localDev into a public deployment.
export default eveChannel({
  uploadPolicy: "disabled",
  auth: [vercelOidc(), localDev()],
});
