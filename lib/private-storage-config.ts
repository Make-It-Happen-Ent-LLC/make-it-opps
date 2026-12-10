type StorageEnv = Record<string, string | undefined>;
export type PrivateStorageConfig = {
  provider: "neon" | "r2"; bucket: string; endpoint: string; region: string;
  accessKeyId: string; secretAccessKey: string;
};
export function readPrivateStorageConfig(env: StorageEnv = process.env): PrivateStorageConfig {
  const provider = env.DJYS_STORAGE_PROVIDER || "neon";
  if (provider === "r2") {
    const id = env.DJYS_R2_ACCOUNT_ID?.trim() ?? "";
    const zone = env.DJYS_R2_JURISDICTION?.trim() ?? "";
    const accessKeyId = env.DJYS_R2_ACCESS_KEY_ID?.trim();
    const secretAccessKey = env.DJYS_R2_SECRET_ACCESS_KEY?.trim();
    if (!/^[a-f0-9]{32}$/i.test(id)) throw new Error("A verified Cloudflare account ID is required for DJ YS R2.");
    if (zone && !["eu", "us", "fedramp"].includes(zone)) throw new Error("Unsupported DJ YS R2 bucket jurisdiction.");
    if (!accessKeyId || !secretAccessKey) throw new Error("DJ YS R2 credentials are not configured.");
    // Vercel sets VERCEL_ENV at runtime; NODE_ENV cannot distinguish Preview from Production.
    const isVercelPreview = env.VERCEL_ENV === "preview";
    const bucket = env.DJYS_R2_BUCKET ?? (isVercelPreview ? "" : "dj-ys-files");
    if (isVercelPreview) {
      if (bucket !== "dj-ys-preview-private") {
        throw new Error("DJ YS Vercel Preview requires the dedicated R2 bucket name.");
      }
    } else if (bucket !== "dj-ys-files" && bucket !== "dj-ys-media") {
      throw new Error("Unsupported DJ YS R2 bucket name.");
    }
    const endpoint = new URL("https://" + id + (zone ? "." + zone : "") + ".r2.cloudflarestorage.com/");
    return { provider, bucket, endpoint: endpoint.href, region: "auto", accessKeyId, secretAccessKey };
  }
  if (provider !== "neon") throw new Error("Unknown DJ YS object storage provider.");
  const endpoint = env.AWS_ENDPOINT_URL_S3;
  const accessKeyId = env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = env.AWS_SECRET_ACCESS_KEY;
  if (!endpoint || !accessKeyId || !secretAccessKey) throw new Error("Neon private object storage credentials are not configured.");
  const parsed = new URL(endpoint);
  if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".neon.tech") || parsed.username || parsed.password) {
    throw new Error("Private object storage endpoint must be Neon HTTPS.");
  }
  return { provider, bucket:"dj-ys-private", endpoint:parsed.href, region:env.AWS_REGION || "us-east-1", accessKeyId, secretAccessKey };
}
