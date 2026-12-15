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
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0E3538]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-[var(--rule-strong)] bg-[var(--paper-sheet)] shadow-2xl">
        <div className="flex items-center justify-between bg-[var(--spruce-deep)] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#F2B374]" aria-hidden="true" />
            <h2 id="api-modal-title" className="font-editorial text-lg font-semibold">
              AI &amp; Clinical API Configuration
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API settings"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#CFE2E3] hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5 p-5 text-sm">
          <div className="rounded-lg border border-[var(--verified-sage)]/30 bg-[var(--verified-sage-soft)] p-3 text-xs text-[var(--verified-sage)]">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="h-4 w-4" />
              Always Live (No Key Needed)
            </div>
            <p className="mt-1">
              NIH RxNorm (rxnav.nlm.nih.gov), OpenFDA Official Drug Labels (api.fda.gov), and the 24h Constraint Solver run live automatically for every analysis.
            </p>
          </div>

          <div className="rounded-lg border border-[var(--rule-hairline)] bg-[var(--paper-slip)] p-3 text-xs text-[var(--ink-slate)]">
            <strong>Gemini 3.5 Flash Lite Status: </strong>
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
                className="mb-1 block text-xs font-bold text-[var(--ink-obsidian)]"
              >
                Optional Gemini API Key (BYOK — browser session only)
              </label>
              <input
                id="gemini-key-input"
                type="password"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="AIza..."
                className="h-11 w-full rounded-lg border border-[var(--rule-hairline)] bg-white px-3 text-sm text-[var(--ink-obsidian)]"
              />
            </div>

            <div className="flex items-start gap-2 text-xs text-[var(--ink-muted)]">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--spruce-deep)]" />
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
                  className="min-h-[40px] rounded-lg border border-[var(--rule-hairline)] px-3.5 text-xs font-bold text-[var(--signal-crimson)] hover:bg-[var(--signal-crimson-soft)]"
                >
                  Clear Key
                </button>
              )}
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-[var(--spruce-deep)] px-4 text-xs font-bold text-white hover:bg-[var(--spruce-mid)]"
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
