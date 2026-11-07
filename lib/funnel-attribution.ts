/** Session-scoped first-touch campaign attribution for public booking journeys.
 * Keep only campaign labels, not visitor identity or cookies.
 * The public inquiries schema permits at most 160 characters per UTM field.
 */
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;
export type CampaignAttribution = {
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
};

const STORAGE_KEY = 'djys-first-touch-utm-v1';
const queryKeys = {
  utmSource: 'utm_source',
  utmMedium: 'utm_medium',
  utmCampaign: 'utm_campaign',
  utmContent: 'utm_content',
} as const;

function sanitize(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim();
  if (!cleaned || cleaned.length > 160 || /[\u0000-\u001f<>]/.test(cleaned)) return null;
  return cleaned;
}

function parseCampaign(search: string): CampaignAttribution {
  const query = new URLSearchParams(search);
  return {
    utmSource: sanitize(query.get(queryKeys.utmSource)),
    utmMedium: sanitize(query.get(queryKeys.utmMedium)),
    utmCampaign: sanitize(query.get(queryKeys.utmCampaign)),
    utmContent: sanitize(query.get(queryKeys.utmContent)),
  };
}

function validSaved(storage: StorageLike | null): CampaignAttribution | null {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw || raw.length > 1000) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || !parsed || Array.isArray(parsed)) return null;
    const object = parsed as Record<string, unknown>;
    const keys = Object.keys(queryKeys) as Array<keyof CampaignAttribution>;
    if (!keys.every(key => object[key] === null || (typeof object[key] === 'string' && sanitize(object[key]) === object[key]))) return null;
    const result: CampaignAttribution = {
      utmSource: object.utmSource as string | null,
      utmMedium: object.utmMedium as string | null,
      utmCampaign: object.utmCampaign as string | null,
      utmContent: object.utmContent as string | null,
    };
    return Object.values(result).some(Boolean) ? result : null;
  } catch {
    return null;
  }
}

/** Capture once; subsequent page links never overwrite the first attributed touch. */
export function captureFirstTouch(search: string, storage: StorageLike | null): CampaignAttribution {
  const first = validSaved(storage);
  if (first) return first;
  const current = parseCampaign(search);
  if (Object.values(current).some(Boolean)) {
    try { storage?.setItem(STORAGE_KEY, JSON.stringify(current)); } catch { /* Storage may be blocked. */ }
  }
  return current;
}

/** On submit, use the first touch if present, otherwise the current URL query. */
export function resolveCampaignAttribution(search: string, storage: StorageLike | null): CampaignAttribution {
  return validSaved(storage) ?? parseCampaign(search);
}
