import { FileText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEFAULT_SCORING_PARAMS } from './algorithms/needlemanWunsch';
import { runFullAnalysis } from './algorithms/sequenceAnalysis';
import { AnalysisSections } from './components/AnalysisSections';
import { DPVisualizer } from './components/DPVisualizer';
import { ReportModal } from './components/ReportModal';
import { SequenceInput } from './components/SequenceInput';
import { StickyNav } from './components/StickyNav';
import type { FullAnalysisResult, ScoringParams } from './types';
import { SAMPLE_DATASETS } from './utils/samples';
import { validateSequence } from './utils/validation';

const DEFAULT_SAMPLE = SAMPLE_DATASETS[3]; // Compact 12-nt sample for crisp initial DP matrix

export function App() {
  const [rawSeqA, setRawSeqA] = useState<string>(DEFAULT_SAMPLE.sequenceA);
  const [rawSeqB, setRawSeqB] = useState<string>(DEFAULT_SAMPLE.sequenceB);
  const [labelA, setLabelA] = useState<string>(DEFAULT_SAMPLE.labelA);
  const [labelB, setLabelB] = useState<string>(DEFAULT_SAMPLE.labelB);
  const [scoringParams, setScoringParams] = useState<ScoringParams>(DEFAULT_SCORING_PARAMS);

  const [analysis, setAnalysis] = useState<FullAnalysisResult | null>(() =>
    runFullAnalysis(
      DEFAULT_SAMPLE.sequenceA,
      DEFAULT_SAMPLE.sequenceB,
      DEFAULT_SAMPLE.labelA,
      DEFAULT_SAMPLE.labelB,
      DEFAULT_SCORING_PARAMS
    )
  );
  const [autoPlayRunId, setAutoPlayRunId] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  const hasValidationError = useMemo(() => {
    const valA = validateSequence(rawSeqA, labelA || 'Sequence A');
    const valB = validateSequence(rawSeqB, labelB || 'Sequence B');
    return !valA.isValid || !valB.isValid;
  }, [rawSeqA, rawSeqB, labelA, labelB]);

  const handleAnalyze = () => {
    const valA = validateSequence(rawSeqA, labelA || 'Sequence A');
    const valB = validateSequence(rawSeqB, labelB || 'Sequence B');
    if (!valA.isValid || !valB.isValid) return;

    const result = runFullAnalysis(
      valA.cleaned,
      valB.cleaned,
      labelA.trim() || 'SEQ-A',
      labelB.trim() || 'SEQ-B',
      scoringParams
    );
    setAnalysis(result);
    setAutoPlayRunId((id) => id + 1);

    // Smoothly scroll to the Progressive DP Visualizer section
    window.setTimeout(() => {
      document.getElementById('section-visualizer')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleLoadSample = (sampleId: string) => {
    const found = SAMPLE_DATASETS.find((s) => s.id === sampleId);
    if (!found) return;
    setRawSeqA(found.sequenceA);
    setRawSeqB(found.sequenceB);
    setLabelA(found.labelA);
    setLabelB(found.labelB);
  };

  const handleReset = () => {
    setRawSeqA('');
    setRawSeqB('');
    setLabelA('SEQ-A');
    setLabelB('SEQ-B');
    setScoringParams(DEFAULT_SCORING_PARAMS);
    setAnalysis(null);
    setAutoPlayRunId(0);
    setIsAnimating(false);
    setReportOpen(false);
    document.getElementById('section-input')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen lab-canvas-bg text-[#F0F6FC]">
      <StickyNav
        analysis={analysis}
        hasValidationError={hasValidationError}
        isAnimating={isAnimating}
        onReset={handleReset}
      />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pb-24">
        {/* SECTION 1: HERO + DNA INPUT */}
        <SequenceInput
          rawSeqA={rawSeqA}
          rawSeqB={rawSeqB}
          labelA={labelA}
          labelB={labelB}
          scoringParams={scoringParams}
          hasAnalysis={Boolean(analysis)}
          onChangeSeqA={setRawSeqA}
          onChangeSeqB={setRawSeqB}
          onChangeLabelA={setLabelA}
          onChangeLabelB={setLabelB}
          onChangeScoring={setScoringParams}
          onLoadSample={handleLoadSample}
          onAnalyze={handleAnalyze}
        />

        {analysis ? (
          <>
            {/* SECTION 2: DYNAMIC PROGRAMMING VISUALIZER */}
            <DPVisualizer
              analysis={analysis}
              autoPlayRunId={autoPlayRunId}
              onPlayingChange={setIsAnimating}
            />

            {/* SECTION 3: FOUR SCIENTIFIC ANALYSIS RESULTS */}
            <AnalysisSections analysis={analysis} />

            {/* SECTION 4: FULL SCIENTIFIC REPORT MODAL TRIGGER */}
            <section className="pt-24 mt-24 pb-12 border-t border-white/15 flex flex-col items-center text-center space-y-4">
              <div className="font-mono-tech text-xs text-slate-400 uppercase tracking-widest">
                COMPLETE COMPUTATIONAL DOSSIER // {analysis.id}
              </div>
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="px-8 py-4 font-display text-sm font-bold tracking-widest uppercase border-2 border-[#20BFFF] bg-[#20BFFF]/15 text-[#20BFFF] hover:bg-[#20BFFF]/25 glow-blue flex items-center gap-3 transition-all cursor-pointer"
              >
                <FileText className="w-5 h-5" aria-hidden="true" />
                <span>VIEW FULL ANALYSIS REPORT</span>
              </button>
            </section>

            <ReportModal
              isOpen={reportOpen}
              analysis={analysis}
              onClose={() => setReportOpen(false)}
            />
          </>
        ) : (
          <section className="py-16 border-t border-white/10 text-center space-y-3">
            <div className="font-display text-sm uppercase tracking-widest text-slate-300">
              AWAITING DNA SEQUENCES
            </div>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Enter valid A, T, G, C nucleotides in Sequence A and Sequence B above, or load a
              sample dataset and click <span className="font-mono-tech text-[#39FF88]">ANALYZE SEQUENCES</span>{' '}
              to launch the progressive DP visualizer and analysis sections.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
