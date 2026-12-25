"use client";

import { useCallback, useEffect, useState } from "react";
import { Info, ShieldAlert } from "lucide-react";
import { HeaderBar } from "@/components/HeaderBar";
import { DossierMasthead } from "@/components/DossierMasthead";
import { InputBench } from "@/components/InputBench";
import { PipelineTelemetry } from "@/components/PipelineTelemetry";
import { SafetyAlertsPanel } from "@/components/SafetyAlertsPanel";
import { CircadianTimeline } from "@/components/CircadianTimeline";
import { CaregiverCards } from "@/components/CaregiverCards";
import { ResponsibleAIDrawer } from "@/components/ResponsibleAIDrawer";
import { ApiSettingsModal } from "@/components/ApiSettingsModal";
import { PrintFridgeSheet } from "@/components/PrintFridgeSheet";
import { CLINICAL_SCENARIOS, ClinicalScenario } from "@/lib/scenarios";
import { solveCircadianSchedule } from "@/lib/scheduler";
import { UI_STRINGS } from "@/lib/i18n";
import {
  AnalysisResponse,
  AnchorTimes,
  MedicationInput,
  PatientRiskFactor,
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
  const [patientFactors, setPatientFactors] = useState<PatientRiskFactor[]>([]);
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
      patientRisk?: PatientRiskFactor[];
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
            patientFactors: opts.patientRisk ?? patientFactors,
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
    [anchors, patientFactors, userGeminiKey]
  );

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
      context: initialScenario.patientProfile[language],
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
      context: sc.patientProfile[language],
    });
  };

  const handleAnchorsChange = (nextAnchors: AnchorTimes) => {
    setAnchors(nextAnchors);
    if (!analysis) return;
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

  return (
    <div className="min-h-screen bg-[var(--paper-ground)]">
      {/* Seamless Deep Spruce Apothecary Header + Full-Bleed Dossier Masthead */}
      <HeaderBar
        language={language}
        onLanguageChange={setLanguage}
        onOpenAudit={() => setAuditOpen(true)}
        onOpenApiSettings={() => setApiModalOpen(true)}
        onPrint={() => window.print()}
        hasGeminiKey={serverHasKey || Boolean(userGeminiKey)}
        canPrint={Boolean(analysis)}
      />

      <DossierMasthead
        language={language}
        activeScenarioId={activeScenarioId}
        analysis={analysis}
        onSelectScenario={handleSelectScenario}
      />

      {/* Asymmetric 2-Column Swiss Apothecary Clinical Dossier Workbench */}
      <main className="no-print mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Sticky Rail (4 cols): Tactile Medicine Cabinet Slip + Verification Trail */}
          <aside className="space-y-5 lg:sticky lg:top-20 lg:col-span-4">
            <InputBench
              language={language}
              medications={medications}
              rawText={rawText}
              lifestyleFactors={lifestyleFactors}
              patientFactors={patientFactors}
              loading={loading}
              error={error}
              onRawTextChange={(val) => {
                setActiveScenarioId(null);
                setRawText(val);
              }}
              onMedicationsChange={(next) => {
                setActiveScenarioId(null);
                setMedications(next);
              }}
              onQuickAddAndAnalyze={(item) => {
                setActiveScenarioId(null);
                const next = [...medications, item];
                setMedications(next);
                runAnalysis({
                  meds: next,
                  lifestyle: lifestyleFactors,
                  patientRisk: patientFactors,
                  anchorOverride: anchors,
                });
              }}
              onToggleLifestyle={(factor) => {
                setActiveScenarioId(null);
                const next = lifestyleFactors.includes(factor)
                  ? lifestyleFactors.filter((f) => f !== factor)
                  : [...lifestyleFactors, factor];
                setLifestyleFactors(next);
                runAnalysis({
                  meds: medications,
                  lifestyle: next,
                  patientRisk: patientFactors,
                  anchorOverride: anchors,
                });
              }}
              onTogglePatientFactor={(factor) => {
                const next = patientFactors.includes(factor)
                  ? patientFactors.filter((f) => f !== factor)
                  : [...patientFactors, factor];
                setPatientFactors(next);
                runAnalysis({
                  meds: medications,
                  lifestyle: lifestyleFactors,
                  patientRisk: next,
                  anchorOverride: anchors,
                });
              }}
              onAnalyzeText={() =>
                runAnalysis({
                  text: rawText,
                  lifestyle: lifestyleFactors,
                  patientRisk: patientFactors,
                  anchorOverride: anchors,
                })
              }
              onAnalyzeMeds={() =>
                runAnalysis({
                  meds: medications,
                  lifestyle: lifestyleFactors,
                  patientRisk: patientFactors,
                  anchorOverride: anchors,
                })
              }
              onUploadPhoto={handleUploadPhoto}
            />

            {analysis && (
              <PipelineTelemetry stages={analysis.pipelineTelemetry} language={language} />
            )}
          </aside>

          {/* Right Editorial Canvas (8 cols): Consult Alerts -> Circadian Arc -> Bottle Labels -> Tear-Off Slip */}
          <div className="space-y-10 lg:col-span-8">
            {loading && !analysis && (
              <div className="rounded-xl border border-[var(--rule-hairline)] bg-[var(--paper-sheet)] p-10 text-center">
                <p className="font-editorial text-xl font-semibold text-[var(--spruce-deep)]">
                  {t.analyzingBtn}
                </p>
                <p className="mt-1 text-sm text-[var(--ink-slate)]">{t.loadingSub}</p>
              </div>
            )}

            {analysis && (
              <>
                <SafetyAlertsPanel alerts={analysis.alerts} language={language} />

                <CircadianTimeline
                  schedule={analysis.schedule}
                  bridges={analysis.separationBridges}
                  anchors={anchors}
                  language={language}
                  onAnchorsChange={handleAnchorsChange}
                />

                <CaregiverCards
                  medications={analysis.medications}
                  questions={analysis.pharmacistQuestions}
                  language={language}
                />

                {/* Responsible AI Footer Strip */}
                <footer className="flex flex-wrap items-start justify-between gap-4 border-t border-[var(--rule-strong)] pt-5 text-xs text-[var(--ink-slate)]">
                  <div className="flex max-w-xl items-start gap-2">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--spruce-deep)]"
                      aria-hidden="true"
                    />
                    <p className="leading-relaxed">{t.disclaimerBanner}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAuditOpen(true)}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--spruce-deep)] bg-white px-3.5 py-2 text-xs font-bold text-[var(--spruce-deep)] hover:bg-[var(--spruce-soft)]"
                  >
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    {t.openAuditFooterBtn}
                  </button>
                </footer>
              </>
            )}
          </div>
        </div>
      </main>

      <PrintFridgeSheet analysis={analysis} language={language} />

      <ResponsibleAIDrawer
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        provenance={analysis?.provenance ?? null}
        medicationNames={analysis?.medications.map((m) => m.canonicalName) ?? []}
        language={language}
        geminiApiKey={userGeminiKey}
      />

      <ApiSettingsModal
        open={apiModalOpen}
        onClose={() => setApiModalOpen(false)}
        serverHasKey={serverHasKey}
        userKey={userGeminiKey}
        language={language}
        onSaveKey={handleSaveApiKey}
      />
    </div>
  );
}
