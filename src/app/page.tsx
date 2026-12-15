"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertOctagon, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { HeaderBar } from "@/components/HeaderBar";
import { InputBench } from "@/components/InputBench";
import { PipelineTelemetry } from "@/components/PipelineTelemetry";
import { SafetyAlertsPanel } from "@/components/SafetyAlertsPanel";
import { CircadianTimeline } from "@/components/CircadianTimeline";
import { CaregiverCards } from "@/components/CaregiverCards";
import { ResponsibleAIDrawer } from "@/components/ResponsibleAIDrawer";
import { ApiSettingsModal } from "@/components/ApiSettingsModal";
import { PrintFridgeSheet } from "@/components/PrintFridgeSheet";
import { CLINICAL_SCENARIOS, ClinicalScenario } from "@/lib/scenarios";
import { DEFAULT_ANCHORS, solveCircadianSchedule } from "@/lib/scheduler";
import { UI_STRINGS } from "@/lib/i18n";
import {
  AnalysisResponse,
  AnchorTimes,
  MedicationInput,
  SupportedLanguage,
} from "@/lib/types";

export default function HomePage() {
  const initialScenario = CLINICAL_SCENARIOS[0];

  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(initialScenario.id);
  const [medications, setMedications] = useState<MedicationInput[]>(initialScenario.medications);
  const [rawText, setRawText] = useState<string>(initialScenario.rawText);
  const [lifestyleFactors, setLifestyleFactors] = useState<string[]>(
    initialScenario.lifestyleFactors
  );
  const [anchors, setAnchors] = useState<AnchorTimes>(initialScenario.defaultAnchors);

  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [auditOpen, setAuditOpen] = useState(false);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [serverHasKey, setServerHasKey] = useState(false);
  const [userGeminiKey, setUserGeminiKey] = useState("");

  const t = UI_STRINGS[language];

  const runAnalysis = useCallback(
    async (opts: {
      meds?: MedicationInput[];
      text?: string;
      lifestyle?: string[];
      anchorOverride?: AnchorTimes;
      context?: string;
      keyOverride?: string;
    }) => {
      setLoading(true);
      setError(null);
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        const keyToUse = opts.keyOverride ?? userGeminiKey;
        if (keyToUse.trim()) headers["x-gemini-api-key"] = keyToUse.trim();

        const res = await fetch("/api/analyze", {
          method: "POST",
          headers,
          body: JSON.stringify({
            medications: opts.meds,
            rawText: opts.text,
            lifestyleFactors: opts.lifestyle ?? [],
            anchorTimes: opts.anchorOverride ?? anchors,
            patientContext: opts.context,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Analysis failed");
        }
        const typed = data as AnalysisResponse;
        setAnalysis(typed);
        // Sync extracted medications back to manual editor if we parsed from free text
        if (!opts.meds && typed.medications.length > 0) {
          setMedications(
            typed.medications.map((m) => ({
              id: m.id,
              name: m.name,
              dose: m.dose,
              frequency: m.frequency,
              foodHint: m.foodRequirement,
              isOTC: m.isOTC,
              extractionConfidence: m.extractionConfidence,
              extractionSource: m.extractionSource,
            }))
          );
          setLifestyleFactors(typed.lifestyleFactors);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not complete FDA verification.");
      } finally {
        setLoading(false);
      }
    },
    [anchors, userGeminiKey]
  );

  // Initial load: check server Gemini status + run Scenario 1 live against NIH RxNorm & OpenFDA!
  useEffect(() => {
    const saved =
      typeof window !== "undefined" ? sessionStorage.getItem("dosebridge_gemini_key") || "" : "";
    if (saved) setUserGeminiKey(saved);

    fetch("/api/analyze")
      .then((r) => r.json())
      .then((d: { serverGeminiConfigured?: boolean }) => {
        setServerHasKey(Boolean(d.serverGeminiConfigured));
      })
      .catch(() => {});

    runAnalysis({
      meds: initialScenario.medications,
      lifestyle: initialScenario.lifestyleFactors,
      anchorOverride: initialScenario.defaultAnchors,
      context: initialScenario.patientProfile,
      keyOverride: saved,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectScenario = (sc: ClinicalScenario) => {
    setActiveScenarioId(sc.id);
    setMedications(sc.medications);
    setRawText(sc.rawText);
    setLifestyleFactors(sc.lifestyleFactors);
    setAnchors(sc.defaultAnchors);
    runAnalysis({
      meds: sc.medications,
      lifestyle: sc.lifestyleFactors,
      anchorOverride: sc.defaultAnchors,
      context: sc.patientProfile,
    });
  };

  const handleAnchorsChange = (nextAnchors: AnchorTimes) => {
    setAnchors(nextAnchors);
    if (!analysis) return;
    // Instant client-side re-solve for zero-latency interactive timeline!
    const solved = solveCircadianSchedule(analysis.medications, analysis.alerts, nextAnchors);
    setAnalysis({
      ...analysis,
      anchorTimes: nextAnchors,
      schedule: solved.schedule,
      separationBridges: solved.separationBridges,
    });
  };

  const handleUploadPhoto = async (file: File) => {
    setLoading(true);
    setError(null);
    setActiveScenarioId(null);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to read photo file"));
        reader.readAsDataURL(file);
      });

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (userGeminiKey.trim()) headers["x-gemini-api-key"] = userGeminiKey.trim();

      const res = await fetch("/api/extract-image", {
        method: "POST",
        headers,
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: file.type || "image/jpeg",
          anchorTimes: anchors,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          setApiModalOpen(true);
        }
        throw new Error(data.error || "Could not extract medications from image.");
      }

      const typed = data as AnalysisResponse;
      setAnalysis(typed);
      setMedications(
        typed.medications.map((m) => ({
          id: m.id,
          name: m.name,
          dose: m.dose,
          frequency: m.frequency,
          foodHint: m.foodRequirement,
          isOTC: m.isOTC,
          extractionConfidence: m.extractionConfidence,
          extractionSource: m.extractionSource,
        }))
      );
      setLifestyleFactors(typed.lifestyleFactors);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveApiKey = (key: string) => {
    setUserGeminiKey(key);
    if (typeof window !== "undefined") {
      if (key) sessionStorage.setItem("dosebridge_gemini_key", key);
      else sessionStorage.removeItem("dosebridge_gemini_key");
    }
  };

  const criticalCount = analysis?.alerts.filter((a) => a.severity === "critical").length ?? 0;
  const fdaVerified = analysis?.provenance.openFdaVerifiedCount ?? 0;
  const rxVerified = analysis?.provenance.nihRxnormVerifiedCount ?? 0;

  return (
    <div className="min-h-screen bg-[var(--surface-paper)]">
      <HeaderBar
        language={language}
        onLanguageChange={setLanguage}
        onOpenAudit={() => setAuditOpen(true)}
        onOpenApiSettings={() => setApiModalOpen(true)}
        onPrint={() => window.print()}
        hasGeminiKey={serverHasKey || Boolean(userGeminiKey)}
        canPrint={Boolean(analysis)}
      />

      <main className="no-print mx-auto max-w-7xl space-y-8 px-4 py-7 sm:px-6 lg:px-8">
        {/* Crisp Editorial Clinical Intro */}
        <section className="max-w-3xl space-y-2.5">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl sm:leading-[1.15]">
            {t.headline}
          </h1>
          <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
            {t.subheadline}
          </p>
        </section>

        {/* Intake Bench + 1-Click Clinical Scenarios */}
        <InputBench
          language={language}
          activeScenarioId={activeScenarioId}
          medications={medications}
          rawText={rawText}
          lifestyleFactors={lifestyleFactors}
          loading={loading}
          error={error}
          onSelectScenario={handleSelectScenario}
          onRawTextChange={(val) => {
            setActiveScenarioId(null);
            setRawText(val);
          }}
          onMedicationsChange={(next) => {
            setActiveScenarioId(null);
            setMedications(next);
          }}
          onToggleLifestyle={(factor) => {
            setActiveScenarioId(null);
            setLifestyleFactors((prev) =>
              prev.includes(factor) ? prev.filter((f) => f !== factor) : [...prev, factor]
            );
          }}
          onAnalyzeText={() =>
            runAnalysis({
              text: rawText,
              lifestyle: lifestyleFactors,
              anchorOverride: anchors,
            })
          }
          onAnalyzeMeds={() =>
            runAnalysis({
              meds: medications,
              lifestyle: lifestyleFactors,
              anchorOverride: anchors,
            })
          }
          onUploadPhoto={handleUploadPhoto}
        />

        {/* Loading skeleton */}
        {loading && !analysis && (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-8 text-center">
            <p className="text-base font-semibold text-[var(--clinical-teal)]">
              {t.analyzingBtn}
            </p>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Resolving RxCUI codes via rxnav.nlm.nih.gov and fetching official OpenFDA drug labels…
            </p>
          </div>
        )}

        {/* Analysis Workspace */}
        {analysis && (
          <div className="space-y-8">
            {/* Compact Status Strip */}
            <section
              aria-label="Clinical verification summary"
              className="grid grid-cols-2 gap-3 sm:grid-cols-4"
            >
              <div
                className={`rounded-2xl border p-4 ${
                  criticalCount > 0
                    ? "border-[var(--alert-crimson)]/35 bg-[var(--alert-crimson-soft)]"
                    : "border-[var(--safe-emerald)]/35 bg-[var(--safe-emerald-soft)]"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-secondary)]">
                  {criticalCount > 0 ? (
                    <AlertOctagon className="h-4 w-4 text-[var(--alert-crimson)]" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-[var(--safe-emerald)]" />
                  )}
                  <span>Critical Conflicts</span>
                </div>
                <p
                  className={`tabular-nums mt-1.5 text-2xl font-bold ${
                    criticalCount > 0 ? "text-[var(--alert-crimson)]" : "text-[var(--safe-emerald)]"
                  }`}
                >
                  {criticalCount}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
                <p className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Total Safety Findings
                </p>
                <p className="tabular-nums mt-1.5 text-2xl font-bold text-[var(--ink-primary)]">
                  {analysis.alerts.length}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
                <p className="text-xs font-semibold text-[var(--ink-secondary)]">
                  NIH RxNorm Verified
                </p>
                <p className="tabular-nums mt-1.5 text-2xl font-bold text-[var(--clinical-teal)]">
                  {rxVerified}/{analysis.medications.length}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-4">
                <p className="text-xs font-semibold text-[var(--ink-secondary)]">
                  OpenFDA Labels Cited
                </p>
                <p className="tabular-nums mt-1.5 text-2xl font-bold text-[var(--safe-emerald)]">
                  {fdaVerified}/{analysis.medications.length}
                </p>
              </div>
            </section>

            {/* 4-Stage Neuro-Symbolic Telemetry Strip */}
            <PipelineTelemetry stages={analysis.pipelineTelemetry} />

            {/* Primary Focus 1: Verified Clinical Safety Alerts */}
            <SafetyAlertsPanel alerts={analysis.alerts} language={language} />

            {/* Primary Focus 2: Signature 24h Interactive Circadian Dosing Arc */}
            <CircadianTimeline
              schedule={analysis.schedule}
              bridges={analysis.separationBridges}
              anchors={anchors}
              language={language}
              onAnchorsChange={handleAnchorsChange}
            />

            {/* Primary Focus 3: Large-Print Multilingual Caregiver Cards + Pharmacist Questions */}
            <CaregiverCards
              medications={analysis.medications}
              questions={analysis.pharmacistQuestions}
              language={language}
            />

            {/* Persistent Responsible AI Footer Banner */}
            <footer className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-white p-5 text-sm text-[var(--ink-secondary)]">
              <div className="flex max-w-3xl items-start gap-2.5">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--clinical-teal)]"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">{t.disclaimerBanner}</p>
              </div>
              <button
                type="button"
                onClick={() => setAuditOpen(true)}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--clinical-teal)] px-3.5 py-2 text-xs font-semibold text-[var(--clinical-teal)] hover:bg-[var(--clinical-teal-soft)]"
              >
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                Open Responsible AI Audit &amp; Guardrail Tester
              </button>
            </footer>
          </div>
        )}
      </main>

      {/* Dedicated 1-Page Print Refrigerator Sheet */}
      <PrintFridgeSheet analysis={analysis} language={language} />

      {/* Slide-over Responsible AI & Provenance Audit Drawer */}
      <ResponsibleAIDrawer
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        provenance={analysis?.provenance ?? null}
        medicationNames={analysis?.medications.map((m) => m.canonicalName) ?? []}
        language={language}
        geminiApiKey={userGeminiKey}
      />

      {/* Optional BYOK API Settings Modal */}
      <ApiSettingsModal
        open={apiModalOpen}
        onClose={() => setApiModalOpen(false)}
        serverHasKey={serverHasKey}
        userKey={userGeminiKey}
        onSaveKey={handleSaveApiKey}
      />
    </div>
  );
}
