import { NextRequest, NextResponse } from "next/server";
import { DRUG_PROFILES } from "@/lib/clinical-knowledge";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }

  const lower = q.toLowerCase();
  const matches = new Set<string>();

  // 1. Instant local clinical profile prefix/substring matches
  for (const profile of Object.values(DRUG_PROFILES)) {
    if (
      profile.canonicalName.toLowerCase().includes(lower) ||
      profile.aliases.some((a) => a.includes(lower))
    ) {
      matches.add(profile.canonicalName);
    }
  }

  // 2. Live NIH RxNorm spelling suggestions (handles typos like "clopidogrl" or "ibuprofn")
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch(
        `https://rxnav.nlm.nih.gov/REST/spellingsuggestions.json?name=${encodeURIComponent(q)}`,
        { signal: controller.signal, headers: { Accept: "application/json" } }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          suggestionGroup?: { suggestionList?: { suggestion?: string[] } };
        };
        const list = data?.suggestionGroup?.suggestionList?.suggestion ?? [];
        for (const item of list.slice(0, 6)) {
          const cap = item.charAt(0).toUpperCase() + item.slice(1);
          matches.add(cap);
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Graceful fallback to local matches
  }

  return NextResponse.json({
    query: q,
    suggestions: Array.from(matches).slice(0, 6),
    source: "nih-rxnorm-spellingsuggestions",
  });
}
