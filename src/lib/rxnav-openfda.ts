export interface RxNavLookupResult {
  rxcui: string | null;
  status: "verified" | "fallback" | "unmatched";
  matchedName?: string;
}

export interface OpenFdaLabelResult {
  status: "verified" | "not-found" | "rate-limited";
  genericName?: string;
  brandName?: string;
  boxedWarningExcerpt?: string;
  interactionText?: string;
  dosageExcerpt?: string;
  labelUrl?: string;
}

const rxnavCache = new Map<string, RxNavLookupResult>();
const openfdaCache = new Map<string, OpenFdaLabelResult>();

function cleanExcerpt(text: string | undefined, maxLen = 360): string | undefined {
  if (!text) return undefined;
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  return normalized.slice(0, maxLen).replace(/\s+\S*$/, "") + "…";
}

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function lookupRxNorm(drugName: string): Promise<RxNavLookupResult> {
  const key = drugName.toLowerCase().trim();
  if (rxnavCache.has(key)) {
    return rxnavCache.get(key)!;
  }

  try {
    const url = `https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=${encodeURIComponent(
      key
    )}&maxEntries=3`;
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) {
      return { rxcui: null, status: "unmatched" };
    }
    const data = (await res.json()) as {
      approximateGroup?: {
        candidate?: Array<{ rxcui?: string; name?: string; score?: string }>;
      };
    };
    const top = data?.approximateGroup?.candidate?.[0];
    if (top?.rxcui) {
      const result: RxNavLookupResult = {
        rxcui: String(top.rxcui),
        status: "verified",
        matchedName: top.name,
      };
      rxnavCache.set(key, result);
      return result;
    }
    return { rxcui: null, status: "unmatched" };
  } catch {
    return { rxcui: null, status: "fallback" };
  }
}

export async function lookupOpenFdaLabel(
  genericOrBrand: string
): Promise<OpenFdaLabelResult> {
  const key = genericOrBrand.toLowerCase().trim();
  if (openfdaCache.has(key)) {
    return openfdaCache.get(key)!;
  }

  const apiKeyParam = process.env.OPENFDA_API_KEY
    ? `&api_key=${encodeURIComponent(process.env.OPENFDA_API_KEY)}`
    : "";

  const sanitized = key.replace(/[^a-z0-9\s-]/g, "").trim();
  if (!sanitized) {
    return { status: "not-found" };
  }

  const queries = [
    `openfda.generic_name:"${sanitized}"`,
    `openfda.substance_name:"${sanitized}"`,
    `openfda.brand_name:"${sanitized}"`,
  ];

  for (const search of queries) {
    try {
      const url = `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(
        search
      )}&limit=1${apiKeyParam}`;
      const res = await fetchWithTimeout(url, 4500);

      if (res.status === 429) {
        return { status: "rate-limited" };
      }
      if (!res.ok) {
        continue;
      }

      const data = (await res.json()) as {
        results?: Array<{
          set_id?: string;
          openfda?: {
            generic_name?: string[];
            brand_name?: string[];
          };
          boxed_warning?: string[];
          drug_interactions?: string[];
          warnings_and_cautions?: string[];
          dosage_and_administration?: string[];
        }>;
      };

      const item = data?.results?.[0];
      if (!item) continue;

      const setId = item.set_id;
      const result: OpenFdaLabelResult = {
        status: "verified",
        genericName: item.openfda?.generic_name?.[0],
        brandName: item.openfda?.brand_name?.[0],
        boxedWarningExcerpt: cleanExcerpt(item.boxed_warning?.[0], 340),
        interactionText: item.drug_interactions?.[0] || item.warnings_and_cautions?.[0],
        dosageExcerpt: cleanExcerpt(item.dosage_and_administration?.[0], 260),
        labelUrl: setId
          ? `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${setId}`
          : `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(search)}&limit=1`,
      };
      openfdaCache.set(key, result);
      return result;
    } catch {
      continue;
    }
  }

  const notFound: OpenFdaLabelResult = { status: "not-found" };
  openfdaCache.set(key, notFound);
  return notFound;
}

/**
 * Extracts the exact sentence(s) from an OpenFDA drug_interactions section
 * that reference a co-medication or drug class, providing auditable FDA citations.
 */
export function extractFdaMentionSnippet(
  interactionText: string | undefined,
  searchTerms: string[]
): string | undefined {
  if (!interactionText || searchTerms.length === 0) return undefined;
  const cleaned = interactionText.replace(/\s+/g, " ");
  const sentences = cleaned.split(/(?<=[.!?])\s+/);

  const lowerTerms = searchTerms.map((t) => t.toLowerCase()).filter((t) => t.length >= 4);
  for (let i = 0; i < sentences.length; i++) {
    const lower = sentences[i].toLowerCase();
    if (lowerTerms.some((term) => lower.includes(term))) {
      const combined = [sentences[i], sentences[i + 1]].filter(Boolean).join(" ");
      return cleanExcerpt(combined, 320);
    }
  }
  return undefined;
}
