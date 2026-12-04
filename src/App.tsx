import {
  ArrowRight,
  Cpu,
  Dna,
  FileText,
  Grid3X3,
  Menu,
  TerminalSquare,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEFAULT_SCORING_PARAMS } from './algorithms/needlemanWunsch';
import { runFullAnalysis } from './algorithms/sequenceAnalysis';
import { AlignmentViewer } from './components/AlignmentViewer';
import { AnalysisSummary } from './components/AnalysisSummary';
import { ComplexityAnalysis } from './components/ComplexityAnalysis';
import { CompositionChart } from './components/CompositionChart';
import { ConservedRegions } from './components/ConservedRegions';
import { DPMatrix } from './components/DPMatrix';
import { Header } from './components/Header';
import { MultiCompareMatrix } from './components/MultiCompareMatrix';
import { MutationTable } from './components/MutationTable';
import { SequenceInput } from './components/SequenceInput';
import { Sidebar } from './components/Sidebar';
import { SimilarityCard } from './components/SimilarityCard';
import type { FullAnalysisResult, NavSection, ScoringParams } from './types';
import { SAMPLE_DATASETS } from './utils/samples';
import { validateSequence } from './utils/validation';

const DEFAULT_SAMPLE = SAMPLE_DATASETS[0];

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    if (activeSection === 'input') {
      setActiveSection('alignment');
    }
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
    setLabelA('SEQ-REF-01');
    setLabelB('SEQ-VAR-02');
    setScoringParams(DEFAULT_SCORING_PARAMS);
    setAnalysis(null);
    setActiveSection('input');
  };

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const renderEmptyPrompt = (title: string) => (
    <div className="sci-panel p-8 text-center space-y-4">
      <Dna className="w-8 h-8 text-[#31B8FF] mx-auto" aria-hidden="true" />
      <div className="space-y-1">
        <h2 className="font-display text-sm uppercase tracking-wider text-slate-100">{title}</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          No active sequence analysis is loaded. Enter two valid DNA sequences and click{' '}
          <span className="font-mono-tech text-[#39FF88]">ANALYZE SEQUENCES</span> to compute DP
          results.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setActiveSection('input')}
        className="px-4 py-2 text-xs font-mono-tech border border-[#31B8FF] bg-[#31B8FF]/15 text-[#31B8FF] hover:bg-[#31B8FF]/25 cursor-pointer"
      >
        GO TO SEQUENCE INPUT
      </button>
    </div>
  );

  return (
    <div className="min-h-screen lab-grid-bg text-[#E6EDF3] flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <div className="lg:hidden h-14 px-4 bg-[#090B10] border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Dna className="w-5 h-5 text-[#31B8FF]" aria-hidden="true" />
          <span className="font-display text-xs font-bold tracking-widest">DNANALYZER</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          className="p-2 border border-slate-700 bg-[#0D1117] text-slate-300"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Sidebar (Desktop + Mobile Drawer) */}
      <div className={`${mobileMenuOpen ? 'block' : 'hidden'} lg:flex`}>
        <Sidebar
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          hasAnalysis={Boolean(analysis)}
        />
      </div>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          analysis={analysis}
          hasValidationError={hasValidationError}
          onReset={handleReset}
        />

        <main className="flex-1 p-5 md:p-6 lg:p-8 space-y-6 overflow-y-auto">
          {activeSection === 'overview' && (
            <div className="space-y-6">
              {/* Hero / Overview Banner */}
              <div className="sci-panel-elevated p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="font-mono-tech text-[11px] text-[#31B8FF] uppercase tracking-widest">
                    DYNAMIC PROGRAMMING BIOINFORMATICS WORKBENCH
                  </div>
                  <h2 className="font-display text-lg md:text-xl font-bold text-slate-100">
                    Exact Sequence Alignment, Mutation Detection &amp; DP Matrix Inspection
                  </h2>
                  <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
                    Computes Longest Common Subsequence (LCS), Needleman–Wunsch Global Alignment,
                    Longest Common Substring conserved regions, and nucleotide composition telemetry
                    directly in the browser.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveSection('input')}
                    className="px-4 py-2.5 text-xs font-mono-tech border border-[#39FF88] bg-[#39FF88]/15 text-[#39FF88] hover:bg-[#39FF88]/25 flex items-center gap-2 cursor-pointer"
                  >
                    <TerminalSquare className="w-4 h-4" aria-hidden="true" />
                    <span>EDIT / ENTER SEQUENCES</span>
                  </button>
                  {analysis && (
                    <button
                      type="button"
                      onClick={() => setActiveSection('visualizer')}
                      className="px-4 py-2.5 text-xs font-mono-tech border border-[#31B8FF] bg-[#31B8FF]/15 text-[#31B8FF] hover:bg-[#31B8FF]/25 flex items-center gap-2 cursor-pointer"
                    >
                      <Grid3X3 className="w-4 h-4" aria-hidden="true" />
                      <span>OPEN DP VISUALIZER</span>
                    </button>
                  )}
                </div>
              </div>

              {analysis ? (
                <>
                  <SimilarityCard analysis={analysis} />
                  <AlignmentViewer analysis={analysis} />

                  {/* Quick Module Jump Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveSection('visualizer')}
                      className="sci-panel p-4 text-left hover:border-[#31B8FF]/60 transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <div className="space-y-1">
                        <div className="font-display text-xs text-[#31B8FF]">
                          STEP-BY-STEP DP MATRIX
                        </div>
                        <div className="text-xs text-slate-400">
                          Replay {analysis.needlemanWunsch.steps.length} NW &amp;{' '}
                          {analysis.lcs.steps.length} LCS steps
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#31B8FF]" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('complexity')}
                      className="sci-panel p-4 text-left hover:border-[#A970FF]/60 transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <div className="space-y-1">
                        <div className="font-display text-xs text-[#A970FF]">
                          DAA COMPLEXITY ANALYSIS
                        </div>
                        <div className="text-xs text-slate-400">
                          O(n·m) bounds, recurrence &amp; runtimes
                        </div>
                      </div>
                      <Cpu className="w-4 h-4 text-[#A970FF]" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('reports')}
                      className="sci-panel p-4 text-left hover:border-[#39FF88]/60 transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <div className="space-y-1">
                        <div className="font-display text-xs text-[#39FF88]">
                          SCIENTIFIC REPORT &amp; EXPORT
                        </div>
                        <div className="text-xs text-slate-400">
                          Download TXT report &amp; CSV difference log
                        </div>
                      </div>
                      <FileText className="w-4 h-4 text-[#39FF88]" aria-hidden="true" />
                    </button>
                  </div>
                </>
              ) : (
                renderEmptyPrompt('Overview Unavailable')
              )}
            </div>
          )}

          {activeSection === 'input' && (
            <SequenceInput
              rawSeqA={rawSeqA}
              rawSeqB={rawSeqB}
              labelA={labelA}
              labelB={labelB}
              scoringParams={scoringParams}
              onChangeSeqA={setRawSeqA}
              onChangeSeqB={setRawSeqB}
              onChangeLabelA={setLabelA}
              onChangeLabelB={setLabelB}
              onChangeScoring={setScoringParams}
              onLoadSample={handleLoadSample}
              onAnalyze={handleAnalyze}
            />
          )}

          {activeSection === 'alignment' &&
            (analysis ? (
              <div className="space-y-6">
                <SimilarityCard analysis={analysis} />
                <AlignmentViewer analysis={analysis} />
              </div>
            ) : (
              renderEmptyPrompt('Alignment Analysis Unavailable')
            ))}

          {activeSection === 'mutations' &&
            (analysis ? (
              <MutationTable analysis={analysis} />
            ) : (
              renderEmptyPrompt('Mutation Analysis Unavailable')
            ))}

          {activeSection === 'conserved' &&
            (analysis ? (
              <ConservedRegions analysis={analysis} />
            ) : (
              renderEmptyPrompt('Conserved Region Analysis Unavailable')
            ))}

          {activeSection === 'composition' &&
            (analysis ? (
              <CompositionChart analysis={analysis} />
            ) : (
              renderEmptyPrompt('Composition Analysis Unavailable')
            ))}

          {activeSection === 'visualizer' &&
            (analysis ? (
              <DPMatrix analysis={analysis} />
            ) : (
              renderEmptyPrompt('DP Matrix Visualizer Unavailable')
            ))}

          {activeSection === 'complexity' && <ComplexityAnalysis analysis={analysis} />}

          {activeSection === 'multicompare' && <MultiCompareMatrix />}

          {activeSection === 'reports' &&
            (analysis ? (
              <AnalysisSummary analysis={analysis} />
            ) : (
              renderEmptyPrompt('Scientific Report Unavailable')
            ))}
        </main>
      </div>
    </div>
  );
}

export default App;
