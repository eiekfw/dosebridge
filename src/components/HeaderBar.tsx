"use client";

import { Globe, KeyRound, Printer, ShieldCheck } from "lucide-react";
import { SupportedLanguage } from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface HeaderBarProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onOpenAudit: () => void;
  onOpenApiSettings: () => void;
  onPrint: () => void;
  hasGeminiKey: boolean;
  canPrint: boolean;
}

export function HeaderBar({
  language,
  onLanguageChange,
  onOpenAudit,
  onOpenApiSettings,
  onPrint,
  hasGeminiKey,
  canPrint,
}: HeaderBarProps) {
  const t = UI_STRINGS[language];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--spruce-border)] bg-[var(--spruce-deep)] text-white">
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Apothecary Emblem & Editorial Wordmark */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5974E]/40 bg-[var(--rx-amber)] text-white"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <path d="M4 15.5c2.5-6 13.5-6 16 0" strokeLinecap="round" />
              <circle cx="6.5" cy="16" r="2.1" fill="currentColor" stroke="none" />
              <circle cx="17.5" cy="16" r="2.1" fill="currentColor" stroke="none" />
              <path d="M12 5v4m-2-2h4" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-editorial text-xl font-semibold tracking-tight text-white">
                DoseBridge
              </span>
              <span className="hidden rounded border border-white/20 bg-white/10 px-2 py-0.5 text-[11px] font-medium text-[#D6E8E8] sm:inline-block">
                NIH RxNorm + OpenFDA
              </span>
            </div>
            <p className="text-xs text-[#A7C5C7]">{t.tagline}</p>
          </div>
        </div>

        {/* Crisp Hairline Utility Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center rounded-lg border border-[var(--spruce-border)] bg-[var(--spruce-mid)] p-0.5"
            role="group"
            aria-label="Caregiver language selector"
          >
            <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-[#A7C5C7]" aria-hidden="true" />
            {(
              [
                { code: "en", label: "EN" },
                { code: "zh-TW", label: "繁中" },
                { code: "es", label: "ES" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                className={`min-h-[34px] rounded-md px-2.5 text-xs font-semibold transition-colors ${
                  language === opt.code
                    ? "bg-white text-[var(--spruce-deep)]"
                    : "text-[#CFE2E3] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenApiSettings}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--spruce-border)] bg-[var(--spruce-mid)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-white/40"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#F2B374]" aria-hidden="true" />
            <span>{t.apiBtn}</span>
            <span
              className={`h-2 w-2 rounded-full ${
                hasGeminiKey ? "bg-[#5CE0A8]" : "bg-[#F2B374]"
              }`}
              title={hasGeminiKey ? "Live Gemini AI active" : "OpenFDA Live + Local Parser"}
            />
          </button>

          <button
            type="button"
            onClick={onOpenAudit}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#F2B374]/45 bg-[#C46819]/20 px-3 py-1.5 text-xs font-semibold text-[#FCE1C6] transition-colors hover:bg-[#C46819]/35"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.auditBtn}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={!canPrint}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-[var(--spruce-deep)] transition-colors hover:bg-[#F5F3EE] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.printBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
