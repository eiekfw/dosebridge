"use client";

import { useRef, useState } from "react";
import {
  Camera,
  FileText,
  Pill,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { CLINICAL_SCENARIOS, ClinicalScenario } from "@/lib/scenarios";
import {
  FoodRequirement,
  MedicationFrequency,
  MedicationInput,
  SupportedLanguage,
} from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface InputBenchProps {
  language: SupportedLanguage;
  activeScenarioId: string | null;
  medications: MedicationInput[];
  rawText: string;
  lifestyleFactors: string[];
  loading: boolean;
  error: string | null;
  onSelectScenario: (scenario: ClinicalScenario) => void;
  onRawTextChange: (text: string) => void;
  onMedicationsChange: (meds: MedicationInput[]) => void;
  onToggleLifestyle: (factor: string) => void;
  onAnalyzeText: () => void;
  onAnalyzeMeds: () => void;
  onUploadPhoto: (file: File) => void;
}

export function InputBench({
  language,
  activeScenarioId,
  medications,
  rawText,
  lifestyleFactors,
  loading,
  error,
  onSelectScenario,
  onRawTextChange,
  onMedicationsChange,
  onToggleLifestyle,
  onAnalyzeText,
  onAnalyzeMeds,
  onUploadPhoto,
}: InputBenchProps) {
  const t = UI_STRINGS[language];
  const [tab, setTab] = useState<"paste" | "manual" | "photo">("manual");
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
    <section className="no-print space-y-6">
      {/* One-Click Realistic Clinical Scenarios */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--ink-secondary)]">
            {t.scenariosLabel}
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            Zero login required · Live NIH RxNorm &amp; OpenFDA
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {CLINICAL_SCENARIOS.map((sc) => {
            const isSelected = activeScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc)}
                className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                  isSelected
                    ? "border-[var(--clinical-teal)] bg-[var(--clinical-teal-soft)]/60 ring-1 ring-[var(--clinical-teal)]"
                    : "border-[var(--border-hairline)] bg-white hover:border-[var(--clinical-teal)]/50 hover:bg-[var(--surface-paper)]"
                }`}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                        isSelected
                          ? "bg-[var(--clinical-teal)] text-white"
                          : "bg-[var(--surface-subtle)] text-[var(--ink-secondary)]"
                      }`}
                    >
                      {sc.badge}
                    </span>
                    {isSelected && (
                      <CheckCircle2
                        className="h-4 w-4 text-[var(--clinical-teal)]"
                        aria-label="Active scenario"
                      />
                    )}
                  </div>
                  <p className="text-base font-semibold text-[var(--ink-primary)]">
                    {sc.title}
                  </p>
                  <p className="mt-1 text-sm leading-snug text-[var(--ink-secondary)]">
                    {sc.patientProfile}
                  </p>
                </div>
                <ul className="mt-3 space-y-1 border-t border-[var(--border-hairline)]/80 pt-2.5">
                  {sc.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-1.5 text-xs font-medium text-[var(--ink-primary)]"
                    >
                      <span
                        className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--clinical-teal)]"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 3-Tab Input Bench */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white shadow-xs">
        <div
          className="flex flex-wrap border-b border-[var(--border-hairline)] bg-[var(--surface-paper)] px-2 pt-2"
          role="tablist"
          aria-label="Medication intake method"
        >
          {(
            [
              { id: "manual", label: t.tabManual, icon: Pill },
              { id: "paste", label: t.tabPaste, icon: FileText },
              { id: "photo", label: t.tabPhoto, icon: Camera },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                tab === id
                  ? "border-x border-t border-[var(--border-hairline)] bg-white text-[var(--clinical-teal)] -mb-px"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {/* TAB 1: Manual Medication Editor */}
          {tab === "manual" && (
            <div className="space-y-5">
              {/* Current Medications Chips */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    Active regimen ({medications.length} items)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[var(--ink-secondary)]">
                      Daily diet / habit flags:
                    </span>
                    {["grapefruit", "alcohol"].map((factor) => {
                      const active = lifestyleFactors.includes(factor);
                      return (
                        <button
                          key={factor}
                          type="button"
                          onClick={() => onToggleLifestyle(factor)}
                          className={`min-h-[34px] rounded-full border px-3 text-xs font-semibold capitalize transition-colors ${
                            active
                              ? "border-[var(--caution-amber)] bg-[var(--caution-amber-soft)] text-[var(--caution-amber)]"
                              : "border-[var(--border-hairline)] bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          {active ? `✓ ${factor}` : `+ ${factor}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {medications.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--border-hairline)] p-4 text-sm text-[var(--ink-secondary)]">
                    No medications added yet. Select a scenario above or add a medication below.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {medications.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                              {m.name}
                            </span>
                            {m.dose && (
                              <span className="tabular-nums shrink-0 text-xs font-medium text-[var(--ink-secondary)]">
                                {m.dose}
                              </span>
                            )}
                            {m.isOTC && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                                OTC
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--ink-muted)]">
                            {m.frequency.replace(/-/g, " ")}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveMed(m.id)}
                          aria-label={`Remove ${m.name}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-red-50 hover:text-[var(--alert-crimson)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Arbitrary Medication Form (demonstrates live OpenFDA on ANY drug!) */}
              <form
                onSubmit={handleAddMedication}
                className="grid grid-cols-1 gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)]/70 p-3.5 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <label htmlFor="med-name-input" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Medication name (any FDA drug or OTC)
                  </label>
                  <input
                    id="med-name-input"
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Clopidogrel, Omeprazole, Tramadol"
                    className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-white px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="med-dose-input" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Dose
                  </label>
                  <input
                    id="med-dose-input"
                    type="text"
                    value={newDose}
                    onChange={(e) => setNewDose(e.target.value)}
                    placeholder="75 mg"
                    className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-white px-3 text-sm text-[var(--ink-primary)]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="med-freq-select" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Schedule
                  </label>
                  <select
                    id="med-freq-select"
                    value={newFreq}
                    onChange={(e) => setNewFreq(e.target.value as MedicationFrequency)}
                    className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-white px-2.5 text-sm text-[var(--ink-primary)]"
                  >
                    <option value="once-daily-morning">Once daily (Morning)</option>
                    <option value="once-daily-evening">Once daily (Evening)</option>
                    <option value="once-daily-bedtime">Once daily (Bedtime)</option>
                    <option value="twice-daily">Twice daily</option>
                    <option value="three-times-daily">Three times daily</option>
                    <option value="as-needed">As needed (PRN)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="med-food-select" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Food rule
                  </label>
                  <select
                    id="med-food-select"
                    value={newFood}
                    onChange={(e) => setNewFood(e.target.value as FoodRequirement)}
                    className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-white px-2.5 text-sm text-[var(--ink-primary)]"
                  >
                    <option value="any">Any / auto</option>
                    <option value="empty-stomach">Empty stomach</option>
                    <option value="with-food">With food</option>
                    <option value="bedtime">Bedtime</option>
                  </select>
                </div>
                <div className="flex items-end sm:col-span-1">
                  <button
                    type="submit"
                    aria-label="Add medication to list"
                    className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[var(--clinical-teal)] bg-white px-3 text-sm font-semibold text-[var(--clinical-teal)] transition-colors hover:bg-[var(--clinical-teal-soft)]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between sm:col-span-12">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                    <input
                      type="checkbox"
                      checked={newOtc}
                      onChange={(e) => setNewOtc(e.target.checked)}
                      className="h-4 w-4 rounded border-[var(--border-hairline)] accent-[var(--clinical-teal)]"
                    />
                    <span>Over-the-counter (OTC) or vitamin/mineral supplement</span>
                  </label>
                  <span className="text-xs text-[var(--ink-muted)]">
                    Tip: Try adding <strong>Clopidogrel</strong> + <strong>Omeprazole</strong> to test live FDA detection
                  </span>
                </div>
              </form>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={loading || medications.length === 0}
                  onClick={onAnalyzeMeds}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--clinical-teal)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[var(--clinical-teal-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{loading ? t.analyzingBtn : t.analyzeBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: Paste Discharge Text */}
          {tab === "paste" && (
            <div className="space-y-4">
              <label htmlFor="discharge-textarea" className="block text-sm font-semibold text-[var(--ink-primary)]">
                Paste hospital discharge summary, pharmacy receipt, or typed home medication list
              </label>
              <textarea
                id="discharge-textarea"
                rows={6}
                value={rawText}
                onChange={(e) => onRawTextChange(e.target.value)}
                placeholder="Example: Warfarin 5mg every evening, Levothyroxine 50mcg morning, Calcium 500mg morning, Ibuprofen 400mg for knee pain..."
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-paper)] p-3.5 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[var(--ink-muted)]">
                  Processed in-memory only. Uses Gemini 2.5 Flash structured extraction when configured, or deterministic clinical parser fallback + live OpenFDA.
                </p>
                <button
                  type="button"
                  disabled={loading || !rawText.trim()}
                  onClick={onAnalyzeText}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--clinical-teal)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[var(--clinical-teal-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{loading ? t.analyzingBtn : t.analyzeBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Multimodal Pill Bottle / Discharge Sheet Upload */}
          {tab === "photo" && (
            <div className="space-y-4">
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
                className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-hairline)] bg-[var(--surface-paper)] px-6 py-10 text-center transition-colors hover:border-[var(--clinical-teal)] hover:bg-[var(--clinical-teal-soft)]/30"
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
                    className="mb-4 max-h-44 rounded-xl border border-[var(--border-hairline)] object-contain"
                  />
                ) : (
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--clinical-teal-soft)] text-[var(--clinical-teal)]">
                    <Upload className="h-6 w-6" aria-hidden="true" />
                  </div>
                )}
                <p className="text-base font-semibold text-[var(--ink-primary)]">
                  Drop a photo of pill bottles, pharmacy bags, or a discharge sheet
                </p>
                <p className="mt-1 max-w-lg text-sm text-[var(--ink-secondary)]">
                  Gemini 2.5 Flash Vision reads drug names, strengths, and label instructions with per-field confidence scores, then immediately verifies every drug against NIH RxNorm &amp; OpenFDA.
                </p>
                <span className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--clinical-teal)] bg-white px-4 py-2 text-sm font-semibold text-[var(--clinical-teal)]">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  Choose or capture photo
                </span>
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                Privacy pledge: Photos are streamed directly to the multimodal model in memory and are never written to disk or stored. Requires a Gemini API key (configured on server or via API Mode BYOK).
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--alert-crimson)]/30 bg-[var(--alert-crimson-soft)] p-3.5 text-sm text-[var(--alert-crimson)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
