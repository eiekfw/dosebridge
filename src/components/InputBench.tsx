"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  FileText,
  Pill,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  FoodRequirement,
  MedicationFrequency,
  MedicationInput,
  SupportedLanguage,
} from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface InputBenchProps {
  language: SupportedLanguage;
  medications: MedicationInput[];
  rawText: string;
  lifestyleFactors: string[];
  loading: boolean;
  error: string | null;
  onRawTextChange: (text: string) => void;
  onMedicationsChange: (meds: MedicationInput[]) => void;
  onToggleLifestyle: (factor: string) => void;
  onAnalyzeText: () => void;
  onAnalyzeMeds: () => void;
  onUploadPhoto: (file: File) => void;
}

export function InputBench({
  language,
  medications,
  rawText,
  lifestyleFactors,
  loading,
  error,
  onRawTextChange,
  onMedicationsChange,
  onToggleLifestyle,
  onAnalyzeText,
  onAnalyzeMeds,
  onUploadPhoto,
}: InputBenchProps) {
  const t = UI_STRINGS[language];
  const [tab, setTab] = useState<"manual" | "paste" | "photo">("manual");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDose, setNewDose] = useState("");
  const [newFreq, setNewFreq] = useState<MedicationFrequency>("once-daily-morning");
  const [newFood, setNewFood] = useState<FoodRequirement>("any");
  const [newOtc, setNewOtc] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item: MedicationInput = {
      id: `med-user-${Date.now()}`,
      name: newName.trim(),
      dose: newDose.trim() || undefined,
      frequency: newFreq,
      foodHint: newFood,
      isOTC: newOtc,
      extractionConfidence: 1,
      extractionSource: "user-input",
    };
    onMedicationsChange([...medications, item]);
    setNewName("");
    setNewDose("");
    setNewOtc(false);
    setShowAddForm(false);
  };

  const handleRemoveMed = (id: string) => {
    onMedicationsChange(medications.filter((m) => m.id !== id));
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onUploadPhoto(file);
  };

  return (
    <section
      aria-label="Medicine cabinet and prescription intake"
      className="no-print overflow-hidden rounded-xl border border-[var(--rule-hairline)] bg-[var(--paper-sheet)]"
    >
      {/* Signature Prescription Amber Glass Top Label Strip */}
      <div className="flex items-center justify-between bg-[var(--rx-amber)] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <span className="font-editorial text-lg font-semibold leading-none">Rx</span>
          <span className="h-3.5 w-px bg-white/35" aria-hidden="true" />
          <h2 className="text-sm font-bold tracking-tight">Medicine Cabinet Slip</h2>
        </div>
        <span className="tabular-nums rounded bg-black/15 px-2 py-0.5 text-xs font-semibold">
          {medications.length} active
        </span>
      </div>

      {/* Crisp 3-Mode Tab Bar */}
      <div
        className="grid grid-cols-3 border-b border-[var(--rule-hairline)] bg-[var(--paper-slip)]"
        role="tablist"
        aria-label="Medication intake method"
      >
        {(
          [
            { id: "manual", label: "Cabinet", icon: Pill },
            { id: "paste", label: "Paste Rx", icon: FileText },
            { id: "photo", label: "Scan Photo", icon: Camera },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 text-xs font-bold transition-colors ${
              tab === id
                ? "border-[var(--spruce-deep)] bg-white text-[var(--spruce-deep)]"
                : "border-transparent text-[var(--ink-slate)] hover:text-[var(--ink-obsidian)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="p-4 space-y-4">
        {/* TAB 1: Tactile Ruled Medication Ledger */}
        {tab === "manual" && (
          <div className="space-y-4">
            {medications.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[var(--rule-strong)] bg-[var(--paper-slip)] p-4 text-xs text-[var(--ink-slate)]">
                Cabinet is empty. Select a clinical case slip above or add a medication below.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--rule-hairline)] border-y border-[var(--rule-hairline)]">
                {medications.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-[var(--ink-obsidian)]">
                          {m.name}
                        </span>
                        {m.dose && (
                          <span className="tabular-nums text-xs font-semibold text-[var(--ink-slate)]">
                            {m.dose}
                          </span>
                        )}
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            m.isOTC
                              ? "bg-[var(--rx-amber-soft)] text-[var(--rx-amber)]"
                              : "bg-[var(--spruce-soft)] text-[var(--spruce-deep)]"
                          }`}
                        >
                          {m.isOTC ? "OTC" : "Rx"}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {m.frequency.replace(/-/g, " ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveMed(m.id)}
                      aria-label={`Remove ${m.name}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:bg-[var(--signal-crimson-soft)] hover:text-[var(--signal-crimson)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Add Arbitrary Drug Toggle / Form */}
            {!showAddForm ? (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--rule-strong)] bg-[var(--paper-slip)] px-3 py-2 text-xs font-bold text-[var(--spruce-deep)] transition-colors hover:border-[var(--spruce-deep)] hover:bg-[var(--spruce-soft)]/50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add any FDA drug or OTC supplement</span>
              </button>
            ) : (
              <form
                onSubmit={handleAddMedication}
                className="space-y-2.5 rounded-lg border border-[var(--rule-hairline)] bg-[var(--paper-slip)] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink-obsidian)]">
                    Add to cabinet
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-obsidian)]"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Clopidogrel"
                    aria-label="Medication name"
                    className="col-span-2 h-10 rounded-md border border-[var(--rule-hairline)] bg-white px-2.5 text-sm text-[var(--ink-obsidian)]"
                  />
                  <input
                    type="text"
                    value={newDose}
                    onChange={(e) => setNewDose(e.target.value)}
                    placeholder="75 mg"
                    aria-label="Dose"
                    className="h-10 rounded-md border border-[var(--rule-hairline)] bg-white px-2.5 text-sm text-[var(--ink-obsidian)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newFreq}
                    onChange={(e) => setNewFreq(e.target.value as MedicationFrequency)}
                    aria-label="Frequency"
                    className="h-10 rounded-md border border-[var(--rule-hairline)] bg-white px-2 text-xs font-medium text-[var(--ink-obsidian)]"
                  >
                    <option value="once-daily-morning">Once daily (AM)</option>
                    <option value="once-daily-evening">Once daily (PM)</option>
                    <option value="once-daily-bedtime">Bedtime</option>
                    <option value="twice-daily">Twice daily</option>
                    <option value="three-times-daily">Three times daily</option>
                    <option value="as-needed">As needed (PRN)</option>
                  </select>
                  <select
                    value={newFood}
                    onChange={(e) => setNewFood(e.target.value as FoodRequirement)}
                    aria-label="Food rule"
                    className="h-10 rounded-md border border-[var(--rule-hairline)] bg-white px-2 text-xs font-medium text-[var(--ink-obsidian)]"
                  >
                    <option value="any">Food: auto</option>
                    <option value="empty-stomach">Empty stomach</option>
                    <option value="with-food">With meal</option>
                    <option value="bedtime">Bedtime</option>
                  </select>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-slate)]">
                    <input
                      type="checkbox"
                      checked={newOtc}
                      onChange={(e) => setNewOtc(e.target.checked)}
                      className="h-4 w-4 accent-[var(--rx-amber)]"
                    />
                    <span>OTC / supplement</span>
                  </label>
                  <button
                    type="submit"
                    className="min-h-[34px] rounded-md bg-[var(--rx-amber)] px-3 text-xs font-bold text-white hover:bg-[var(--rx-amber-hover)]"
                  >
                    Add item
                  </button>
                </div>
              </form>
            )}

            {/* Diet / Habit Flags */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-xs font-semibold text-[var(--ink-slate)]">
                Diet &amp; habits
              </span>
              <div className="flex items-center gap-1.5">
                {["grapefruit", "alcohol"].map((factor) => {
                  const active = lifestyleFactors.includes(factor);
                  return (
                    <button
                      key={factor}
                      type="button"
                      onClick={() => onToggleLifestyle(factor)}
                      className={`min-h-[32px] rounded-md border px-2.5 text-xs font-semibold capitalize transition-colors ${
                        active
                          ? "border-[var(--rx-amber)] bg-[var(--rx-amber-soft)] text-[var(--rx-amber)]"
                          : "border-[var(--rule-hairline)] bg-[var(--paper-slip)] text-[var(--ink-slate)] hover:text-[var(--ink-obsidian)]"
                      }`}
                    >
                      {active ? `✓ ${factor}` : `+ ${factor}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={loading || medications.length === 0}
              onClick={onAnalyzeMeds}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--spruce-deep)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--spruce-mid)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-[#F2B374]" aria-hidden="true" />
              <span>{loading ? t.analyzingBtn : t.analyzeBtn}</span>
            </button>
          </div>
        )}

        {/* TAB 2: Paste Discharge Text */}
        {tab === "paste" && (
          <div className="space-y-3">
            <label
              htmlFor="discharge-textarea"
              className="block text-xs font-bold text-[var(--ink-obsidian)]"
            >
              Paste hospital discharge sheet or pharmacy list
            </label>
            <textarea
              id="discharge-textarea"
              rows={7}
              value={rawText}
              onChange={(e) => onRawTextChange(e.target.value)}
              placeholder="Warfarin 5mg evening, Levothyroxine 50mcg morning, Calcium 500mg morning..."
              className="w-full rounded-lg border border-[var(--rule-hairline)] bg-[var(--paper-slip)] p-3 text-xs leading-relaxed text-[var(--ink-obsidian)]"
            />
            <button
              type="button"
              disabled={loading || !rawText.trim()}
              onClick={onAnalyzeText}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--spruce-deep)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--spruce-mid)] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-[#F2B374]" aria-hidden="true" />
              <span>{loading ? t.analyzingBtn : t.analyzeBtn}</span>
            </button>
          </div>
        )}

        {/* TAB 3: Multimodal Photo Scan */}
        {tab === "photo" && (
          <div className="space-y-3">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0]);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
              }}
              className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[var(--rule-strong)] bg-[var(--paper-slip)] px-4 py-7 text-center transition-colors hover:border-[var(--rx-amber)]"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Uploaded medication label preview"
                  className="mb-3 max-h-36 rounded-md border border-[var(--rule-hairline)] object-contain"
                />
              ) : (
                <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--rx-amber-soft)] text-[var(--rx-amber)]">
                  <Upload className="h-5 w-5" aria-hidden="true" />
                </div>
              )}
              <p className="text-sm font-bold text-[var(--ink-obsidian)]">
                Snap or drop pill bottles
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-slate)]">
                Gemini 3.5 Flash Lite reads label text with confidence scores, then verifies live via OpenFDA.
              </p>
            </div>
            <p className="text-[11px] leading-snug text-[var(--ink-muted)]">
              In-memory only — photos are never stored. Add a Gemini key in API Mode for live vision.
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[var(--signal-crimson)]/35 bg-[var(--signal-crimson-soft)] p-3 text-xs text-[var(--signal-crimson)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </section>
  );
}
