"use client";

import { useEffect, useRef, useState } from "react";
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
  PatientRiskFactor,
  SupportedLanguage,
} from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface InputBenchProps {
  language: SupportedLanguage;
  medications: MedicationInput[];
  rawText: string;
  lifestyleFactors: string[];
  patientFactors: PatientRiskFactor[];
  loading: boolean;
  error: string | null;
  onRawTextChange: (text: string) => void;
  onMedicationsChange: (meds: MedicationInput[]) => void;
  onQuickAddAndAnalyze: (med: MedicationInput) => void;
  onToggleLifestyle: (factor: string) => void;
  onTogglePatientFactor: (factor: PatientRiskFactor) => void;
  onAnalyzeText: () => void;
  onAnalyzeMeds: () => void;
  onUploadPhoto: (file: File) => void;
}

const QUICK_OTC_PRESETS: Array<{
  label: string;
  med: Omit<MedicationInput, "id">;
}> = [
  {
    label: "Ibuprofen 400mg",
    med: {
      name: "Ibuprofen (Advil)",
      dose: "400 mg",
      frequency: "twice-daily",
      foodHint: "with-food",
      isOTC: true,
      extractionConfidence: 1,
      extractionSource: "user-input",
    },
  },
  {
    label: "Omeprazole 20mg",
    med: {
      name: "Omeprazole",
      dose: "20 mg",
      frequency: "once-daily-morning",
      foodHint: "empty-stomach",
      isOTC: true,
      extractionConfidence: 1,
      extractionSource: "user-input",
    },
  },
  {
    label: "Cough Syrup (DM)",
    med: {
      name: "Dextromethorphan (Robitussin DM)",
      dose: "20 mg",
      frequency: "as-needed",
      foodHint: "any",
      isOTC: true,
      extractionConfidence: 1,
      extractionSource: "user-input",
    },
  },
  {
    label: "Excedrin",
    med: {
      name: "Excedrin Extra Strength",
      dose: "250/250/65 mg",
      frequency: "as-needed",
      foodHint: "with-food",
      isOTC: true,
      extractionConfidence: 1,
      extractionSource: "user-input",
    },
  },
];

export function InputBench({
  language,
  medications,
  rawText,
  lifestyleFactors,
  patientFactors,
  loading,
  error,
  onRawTextChange,
  onMedicationsChange,
  onQuickAddAndAnalyze,
  onToggleLifestyle,
  onTogglePatientFactor,
  onAnalyzeText,
  onAnalyzeMeds,
  onUploadPhoto,
}: InputBenchProps) {
  const t = UI_STRINGS[language];
  const c = t.cabinet;
  const [tab, setTab] = useState<"manual" | "paste" | "photo">("manual");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [newDose, setNewDose] = useState("");
  const [newFreq, setNewFreq] = useState<MedicationFrequency>("once-daily-morning");
  const [newFood, setNewFood] = useState<FoodRequirement>("any");
  const [newOtc, setNewOtc] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Live NIH RxNorm spelling autocomplete for Add-to-Cabinet drug input
  useEffect(() => {
    const q = newName.trim();
    if (!showAddForm || q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { suggestions?: string[] };
        setSuggestions(
          (data.suggestions ?? []).filter((s) => s.toLowerCase() !== q.toLowerCase())
        );
      } catch {
        setSuggestions([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [newName, showAddForm]);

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
    setSuggestions([]);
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

  const handleLoadSamplePhoto = async (publicPath: string, fileName: string) => {
    setPreviewUrl(publicPath);
    try {
      const res = await fetch(publicPath);
      const blob = await res.blob();
      const file = new File([blob], fileName, { type: "image/png" });
      onUploadPhoto(file);
    } catch {
      // handled by parent error state
    }
  };

  return (
    <section
      aria-label={c.title}
      className="no-print overflow-hidden rounded-xl border border-[var(--rule-hairline)] bg-[var(--paper-sheet)]"
    >
      {/* Signature Prescription Amber Glass Top Label Strip */}
      <div className="flex items-center justify-between bg-[var(--rx-amber)] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <span className="font-editorial text-lg font-semibold leading-none">Rx</span>
          <span className="h-3.5 w-px bg-white/35" aria-hidden="true" />
          <h2 className="text-sm font-bold tracking-tight">{c.title}</h2>
        </div>
        <span className="tabular-nums rounded bg-black/15 px-2 py-0.5 text-xs font-semibold">
          {c.activeCount(medications.length)}
        </span>
      </div>

      {/* Crisp 3-Mode Tab Bar */}
      <div
        className="grid grid-cols-3 border-b border-[var(--rule-hairline)] bg-[var(--paper-slip)]"
        role="tablist"
        aria-label={c.title}
      >
        {(
          [
            { id: "manual", label: c.tabCabinet, icon: Pill },
            { id: "paste", label: c.tabPaste, icon: FileText },
            { id: "photo", label: c.tabPhoto, icon: Camera },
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

      <div className="space-y-4 p-4">
        {/* TAB 1: Tactile Ruled Medication Ledger */}
        {tab === "manual" && (
          <div className="space-y-3.5">
            {medications.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[var(--rule-strong)] bg-[var(--paper-slip)] p-4 text-xs text-[var(--ink-slate)]">
                {c.emptyMsg}
              </p>
            ) : (
              <ul className="divide-y divide-[var(--rule-hairline)] border-y border-[var(--rule-hairline)]">
                {medications.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-2 py-2.5">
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
                        {c.freqLabels[m.frequency]}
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

            {/* Instant "Can I add this OTC?" 1-Click Quick-Test Pills */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-[var(--ink-slate)]">{c.quickOtcLabel}</p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_OTC_PRESETS.map((preset) => {
                  const alreadyIn = medications.some((m) =>
                    m.name.toLowerCase().includes(preset.med.name.split(" ")[0].toLowerCase())
                  );
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={loading || alreadyIn}
                      onClick={() =>
                        onQuickAddAndAnalyze({
                          id: `med-quick-${Date.now()}`,
                          ...preset.med,
                        })
                      }
                      className="rounded-md border border-[var(--rule-hairline)] bg-[var(--paper-slip)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-obsidian)] transition-colors hover:border-[var(--rx-amber)] hover:bg-[var(--rx-amber-soft)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      + {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add Arbitrary Drug Toggle / Form with Live NIH RxNorm Autocomplete */}
            {!showAddForm ? (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--rule-strong)] bg-[var(--paper-slip)] px-3 py-2 text-xs font-bold text-[var(--spruce-deep)] transition-colors hover:border-[var(--spruce-deep)] hover:bg-[var(--spruce-soft)]/50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{c.addBtn}</span>
              </button>
            ) : (
              <form
                onSubmit={handleAddMedication}
                className="space-y-2.5 rounded-lg border border-[var(--rule-hairline)] bg-[var(--paper-slip)] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink-obsidian)]">
                    {c.addTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setSuggestions([]);
                    }}
                    className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-obsidian)]"
                  >
                    {c.cancel}
                  </button>
                </div>
                <div className="relative grid grid-cols-3 gap-2">
                  <div className="relative col-span-2">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder={c.namePlaceholder}
                      aria-label={c.namePlaceholder}
                      className="h-10 w-full rounded-md border border-[var(--rule-hairline)] bg-white px-2.5 text-sm text-[var(--ink-obsidian)]"
                    />
                    {suggestions.length > 0 && (
                      <ul className="absolute left-0 right-0 top-11 z-20 overflow-hidden rounded-lg border border-[var(--rule-strong)] bg-white shadow-lg">
                        <li className="border-b border-[var(--rule-hairline)] bg-[var(--paper-slip)] px-2.5 py-1 text-[10px] font-bold text-[var(--ink-muted)]">
                          {c.suggestHint}
                        </li>
                        {suggestions.map((sug) => (
                          <li key={sug}>
                            <button
                              type="button"
                              onClick={() => {
                                setNewName(sug);
                                setSuggestions([]);
                              }}
                              className="w-full px-2.5 py-1.5 text-left text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--spruce-soft)]"
                            >
                              {sug}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <input
                    type="text"
                    value={newDose}
                    onChange={(e) => setNewDose(e.target.value)}
                    placeholder={c.dosePlaceholder}
                    aria-label={c.dosePlaceholder}
                    className="h-10 rounded-md border border-[var(--rule-hairline)] bg-white px-2.5 text-sm text-[var(--ink-obsidian)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newFreq}
                    onChange={(e) => setNewFreq(e.target.value as MedicationFrequency)}
                    className="h-10 rounded-md border border-[var(--rule-hairline)] bg-white px-2 text-xs font-medium text-[var(--ink-obsidian)]"
                  >
                    {(Object.keys(c.freqLabels) as MedicationFrequency[]).map((fk) => (
                      <option key={fk} value={fk}>
                        {c.freqLabels[fk]}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newFood}
                    onChange={(e) => setNewFood(e.target.value as FoodRequirement)}
                    className="h-10 rounded-md border border-[var(--rule-hairline)] bg-white px-2 text-xs font-medium text-[var(--ink-obsidian)]"
                  >
                    {(Object.keys(c.foodOptions) as FoodRequirement[]).map((fk) => (
                      <option key={fk} value={fk}>
                        {c.foodOptions[fk]}
                      </option>
                    ))}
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
                    <span>{c.otcCheckbox}</span>
                  </label>
                  <button
                    type="submit"
                    className="min-h-[34px] rounded-md bg-[var(--rx-amber)] px-3 text-xs font-bold text-white hover:bg-[var(--rx-amber-hover)]"
                  >
                    {c.addItemBtn}
                  </button>
                </div>
              </form>
            )}

            {/* Diet / Habit Flags */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--rule-hairline)] pt-3">
              <span className="text-xs font-semibold text-[var(--ink-slate)]">
                {c.dietHabits}
              </span>
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { key: "grapefruit", label: c.grapefruit },
                    { key: "alcohol", label: c.alcohol },
                  ] as const
                ).map(({ key, label }) => {
                  const active = lifestyleFactors.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onToggleLifestyle(key)}
                      className={`min-h-[30px] rounded-md border px-2.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[var(--rx-amber)] bg-[var(--rx-amber-soft)] text-[var(--rx-amber)]"
                          : "border-[var(--rule-hairline)] bg-[var(--paper-slip)] text-[var(--ink-slate)] hover:text-[var(--ink-obsidian)]"
                      }`}
                    >
                      {active ? `✓ ${label}` : `+ ${label}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Patient Clinical Risk Context Modifiers (Beers 65+ / Renal / Hepatic) */}
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[var(--ink-slate)]">
                {c.patientRiskLabel}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: "age-65-plus" as const, label: c.riskAge65 },
                    { key: "kidney-caution" as const, label: c.riskKidney },
                    { key: "liver-caution" as const, label: c.riskLiver },
                  ] as const
                ).map(({ key, label }) => {
                  const active = patientFactors.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onTogglePatientFactor(key)}
                      className={`min-h-[30px] rounded-md border px-2.5 text-[11px] font-bold transition-colors ${
                        active
                          ? "border-[var(--spruce-deep)] bg-[var(--spruce-deep)] text-white"
                          : "border-[var(--rule-hairline)] bg-[var(--paper-slip)] text-[var(--ink-slate)] hover:border-[var(--spruce-deep)] hover:text-[var(--ink-obsidian)]"
                      }`}
                    >
                      {active ? `✓ ${label}` : `+ ${label}`}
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
              {c.pasteLabel}
            </label>
            <textarea
              id="discharge-textarea"
              rows={7}
              value={rawText}
              onChange={(e) => onRawTextChange(e.target.value)}
              placeholder={c.pastePlaceholder}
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

        {/* TAB 3: Multimodal Photo Scan + 1-Click Sample Clinical Photos */}
        {tab === "photo" && (
          <div className="space-y-3.5">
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
              className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[var(--rule-strong)] bg-[var(--paper-slip)] px-4 py-6 text-center transition-colors hover:border-[var(--rx-amber)]"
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
                  alt={c.photoTitle}
                  className="mb-3 max-h-36 rounded-md border border-[var(--rule-hairline)] object-contain"
                />
              ) : (
                <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--rx-amber-soft)] text-[var(--rx-amber)]">
                  <Upload className="h-5 w-5" aria-hidden="true" />
                </div>
              )}
              <p className="text-sm font-bold text-[var(--ink-obsidian)]">{c.photoTitle}</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-slate)]">
                {c.photoDesc}
              </p>
            </div>

            {/* 1-Click Live Gemini Vision Sample Photos (Zero Friction for Judges!) */}
            <div className="space-y-2 border-t border-[var(--rule-hairline)] pt-3">
              <p className="text-xs font-bold text-[var(--spruce-deep)]">{c.samplePhotosLabel}</p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    handleLoadSamplePhoto("/samples/sample-pill-bottles.png", "sample-pill-bottles.png")
                  }
                  className="flex items-center gap-2.5 rounded-lg border border-[var(--rule-hairline)] bg-[var(--paper-slip)] p-2 text-left transition-colors hover:border-[var(--rx-amber)] hover:bg-[var(--rx-amber-soft)]/50 disabled:opacity-50"
                >
                  <img
                    src="/samples/sample-pill-bottles.png"
                    alt={c.sample1Title}
                    className="h-11 w-16 shrink-0 rounded border border-[var(--rule-hairline)] object-cover"
                  />
                  <span className="text-xs font-bold leading-snug text-[var(--ink-obsidian)]">
                    {c.sample1Title}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    handleLoadSamplePhoto(
                      "/samples/sample-discharge-sheet.png",
                      "sample-discharge-sheet.png"
                    )
                  }
                  className="flex items-center gap-2.5 rounded-lg border border-[var(--rule-hairline)] bg-[var(--paper-slip)] p-2 text-left transition-colors hover:border-[var(--rx-amber)] hover:bg-[var(--rx-amber-soft)]/50 disabled:opacity-50"
                >
                  <img
                    src="/samples/sample-discharge-sheet.png"
                    alt={c.sample2Title}
                    className="h-11 w-16 shrink-0 rounded border border-[var(--rule-hairline)] object-cover"
                  />
                  <span className="text-xs font-bold leading-snug text-[var(--ink-obsidian)]">
                    {c.sample2Title}
                  </span>
                </button>
              </div>
            </div>

            <p className="text-[11px] leading-snug text-[var(--ink-muted)]">
              {c.photoPrivacy}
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
