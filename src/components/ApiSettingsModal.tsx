"use client";

import { useState } from "react";
import { CheckCircle2, KeyRound, Shield, X } from "lucide-react";

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  serverHasKey: boolean;
  userKey: string;
  onSaveKey: (key: string) => void;
}

export function ApiSettingsModal({
  open,
  onClose,
  serverHasKey,
  userKey,
  onSaveKey,
}: ApiSettingsModalProps) {
  const [draft, setDraft] = useState(userKey);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(draft.trim());
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0F1D2B]/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[var(--clinical-teal)]" aria-hidden="true" />
            <h2 id="api-modal-title" className="text-lg font-bold text-[var(--ink-primary)]">
              AI &amp; Clinical API Configuration
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API settings"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <div className="rounded-xl bg-[var(--safe-emerald-soft)] p-3 text-xs text-[var(--safe-emerald)]">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="h-4 w-4" />
              Always Live (No Key Needed)
            </div>
            <p className="mt-1">
              NIH RxNorm (`rxnav.nlm.nih.gov`), OpenFDA Official Drug Labels (`api.fda.gov`), and the 24h Constraint Solver run live automatically for every analysis.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-3 text-xs text-[var(--ink-secondary)]">
            <strong>Gemini 2.5 Flash Status: </strong>
            {serverHasKey
              ? "Server key active — multimodal pill-bottle scanning & AI parsing enabled."
              : userKey
              ? "Session BYOK key active — multimodal photo scanning enabled."
              : "Using deterministic clinical parser fallback. Paste a free Gemini API key below to unlock live pill-bottle photo scanning."}
          </div>

          <form onSubmit={handleSave} className="space-y-3 pt-1">
            <div>
              <label
                htmlFor="gemini-key-input"
                className="mb-1 block text-xs font-semibold text-[var(--ink-primary)]"
              >
                Optional Gemini API Key (BYOK — stays in your browser session only)
              </label>
              <input
                id="gemini-key-input"
                type="password"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="AIza..."
                className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-white px-3 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div className="flex items-start gap-2 text-xs text-[var(--ink-muted)]">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--clinical-teal)]" />
              <span>
                Stored only in <code>sessionStorage</code> while this tab is open. Never persisted on any server.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {userKey && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft("");
                    onSaveKey("");
                    onClose();
                  }}
                  className="min-h-[40px] rounded-lg border border-[var(--border-hairline)] px-3.5 text-xs font-semibold text-[var(--alert-crimson)] hover:bg-red-50"
                >
                  Clear Key
                </button>
              )}
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-[var(--clinical-teal)] px-4 text-xs font-semibold text-white hover:bg-[var(--clinical-teal-hover)]"
              >
                Save Session Key
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
