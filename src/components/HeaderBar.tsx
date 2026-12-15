"use client";

import { KeyRound, Printer, ShieldCheck, Globe } from "lucide-react";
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
    <header className="no-print sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand mark */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--clinical-teal)] text-white shadow-xs"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 15c2.5-6 13.5-6 16 0" strokeLinecap="round" />
              <circle cx="6.5" cy="15.5" r="2.2" fill="currentColor" stroke="none" />
              <circle cx="17.5" cy="15.5" r="2.2" fill="currentColor" stroke="none" />
              <path d="M12 5v4m-2-2h4" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                DoseBridge
              </span>
              <span className="rounded-full bg-[var(--clinical-teal-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--clinical-teal)]">
                NIH RxNorm + OpenFDA
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">{t.tagline}</p>
          </div>
        </div>

        {/* Utility actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Language Switcher */}
          <div
            className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-0.5"
            role="group"
            aria-label="Caregiver language selector"
          >
            <Globe className="ml-2 mr-1 h-4 w-4 text-[var(--ink-secondary)]" aria-hidden="true" />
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
                className={`min-h-[36px] rounded-md px-2.5 text-xs font-semibold transition-colors ${
                  language === opt.code
                    ? "bg-white text-[var(--clinical-teal)] shadow-xs"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenApiSettings}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            <KeyRound className="h-4 w-4 text-[var(--clinical-teal)]" aria-hidden="true" />
            <span>{t.apiBtn}</span>
            <span
              className={`h-2 w-2 rounded-full ${
                hasGeminiKey ? "bg-[var(--safe-emerald)]" : "bg-[var(--caution-amber)]"
              }`}
              title={hasGeminiKey ? "Live Gemini AI active" : "OpenFDA Live + Deterministic Parser"}
            />
          </button>

          <button
            type="button"
            onClick={onOpenAudit}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--clinical-teal)]/30 bg-[var(--clinical-teal-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--clinical-teal)] transition-colors hover:bg-[#d7ecee]"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{t.auditBtn}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={!canPrint}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--clinical-teal)] px-3.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--clinical-teal-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.printBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
