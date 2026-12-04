import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cpu,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import type { DPStep, FullAnalysisResult } from '../types';

interface DPVisualizerProps {
  analysis: FullAnalysisResult;
  /** Incremented whenever the user clicks ANALYZE SEQUENCES to trigger progressive playback */
  autoPlayRunId: number;
  onPlayingChange?: (playing: boolean) => void;
}

const SPEED_OPTIONS = [
  { label: '0.5x', ms: 550 },
  { label: '1x', ms: 260 },
  { label: '2x', ms: 120 },
  { label: '5x', ms: 45 },
  { label: '10x', ms: 15 },
];

export const DPVisualizer: React.FC<DPVisualizerProps> = ({
  analysis,
  autoPlayRunId,
  onPlayingChange,
}) => {
  const { lcs, needlemanWunsch: nw, seqA, seqB, labelA, labelB } = analysis;
  const steps = lcs.steps;
  const totalSteps = steps.length;

  // Start at final step on initial mount, or animate from 0 when triggered by ANALYZE
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(
    autoPlayRunId > 0 ? 0 : Math.max(0, totalSteps - 1)
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlayRunId > 0);
  const [speedMs, setSpeedMs] = useState<number>(120);
  const [showNWCompact, setShowNWCompact] = useState<boolean>(false);

  useEffect(() => {
    onPlayingChange?.(isPlaying);
  }, [isPlaying, onPlayingChange]);

  // Trigger progressive playback when user clicks ANALYZE SEQUENCES
  useEffect(() => {
    if (autoPlayRunId > 0) {
      setCurrentStepIdx(0);
      setIsPlaying(true);
    }
  }, [autoPlayRunId, analysis.id]);

  // Deterministic step-by-step playback loop
  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIdx >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setCurrentStepIdx((prev) => Math.min(prev + 1, totalSteps - 1));
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStepIdx, totalSteps, speedMs]);

  const currentStep: DPStep | undefined = steps[currentStepIdx];
  const isComplete = currentStepIdx >= totalSteps - 1;

  // Map (row, col) -> stepIndex for clicking any cell
  const coordToStepIdx = useMemo(() => {
    const map = new Map<string, number>();
    steps.forEach((s, idx) => map.set(`${s.row}:${s.col}`, idx));
    return map;
  }, [steps]);

  // Cells computed so far
  const computedCoords = useMemo(() => {
    const set = new Set<string>();
    // Row 0 and Col 0 base cases are initialized at step 0
    for (let i = 0; i <= seqA.length; i++) set.add(`${i}:0`);
    for (let j = 0; j <= seqB.length; j++) set.add(`0:${j}`);
    for (let k = 0; k <= currentStepIdx && k < steps.length; k++) {
      set.add(`${steps[k].row}:${steps[k].col}`);
    }
    return set;
  }, [steps, currentStepIdx, seqA.length, seqB.length]);

  const predecessorSet = useMemo(() => {
    const set = new Set<string>();
    if (currentStep) {
      currentStep.predecessors.forEach((p) => set.add(`${p.row}:${p.col}`));
    }
    return set;
  }, [currentStep]);

  const tracebackSet = useMemo(() => {
    const set = new Set<string>();
    if (isComplete) {
      lcs.tracebackPath.forEach((c) => set.add(`${c.row}:${c.col}`));
    }
    return set;
  }, [isComplete, lcs.tracebackPath]);

  const recentSteps = useMemo(() => {
    const start = Math.max(0, currentStepIdx - 4);
    return steps.slice(start, currentStepIdx + 1).reverse();
  }, [steps, currentStepIdx]);

  const progressPct = totalSteps > 1 ? (currentStepIdx / (totalSteps - 1)) * 100 : 100;

  const formatStepNumber = (idx: number) => String(idx + 1).padStart(2, '0');

  return (
    <section id="section-visualizer" className="scroll-mt-20 py-16 space-y-8 border-t border-white/15">
      {/* Section Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-mono-tech text-xs font-bold text-[#39FF88] uppercase tracking-widest">
            DYNAMIC PROGRAMMING EXECUTION ENGINE
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            PROGRESSIVE LCS MATRIX VISUALIZER
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Watch the <span className="font-mono-tech text-slate-200">({seqA.length + 1}) × ({seqB.length + 1})</span>{' '}
            tabulation table populate cell-by-cell in real computation order, followed by backtracking reconstruction.
          </p>
        </div>

        <div className="font-mono-tech text-xs text-slate-300 bg-[#07090D] border border-white/15 px-3.5 py-2">
          STEP <span className="text-[#39FF88] font-bold">{currentStepIdx + 1}</span> / {totalSteps}
        </div>
      </div>

      {/* Animation Controls + Progress Bar */}
      <div className="panel-elevated p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIdx(0);
              }}
              className="px-3 py-2 text-xs font-mono-tech border border-white/20 bg-[#030405] text-slate-200 hover:border-[#20BFFF] hover:text-[#20BFFF] flex items-center gap-1.5 cursor-pointer"
              title="Restart from Step 1"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>RESTART</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIdx((p) => Math.max(0, p - 1));
              }}
              disabled={currentStepIdx === 0}
              className="px-3 py-2 text-xs font-mono-tech border border-white/20 bg-[#030405] text-slate-200 hover:border-[#20BFFF] disabled:opacity-35 flex items-center gap-1 cursor-pointer"
              aria-label="Previous Step"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PREV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (currentStepIdx >= totalSteps - 1) {
                  setCurrentStepIdx(0);
                }
                setIsPlaying((p) => !p);
              }}
              className="px-5 py-2 text-xs font-mono-tech font-bold border-2 border-[#39FF88] bg-[#39FF88]/15 text-[#39FF88] hover:bg-[#39FF88]/25 glow-green flex items-center gap-2 cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PAUSE</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>{isComplete ? 'REPLAY' : 'PLAY'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIdx((p) => Math.min(totalSteps - 1, p + 1));
              }}
              disabled={isComplete}
              className="px-3 py-2 text-xs font-mono-tech border border-white/20 bg-[#030405] text-slate-200 hover:border-[#20BFFF] disabled:opacity-35 flex items-center gap-1 cursor-pointer"
              aria-label="Next Step"
            >
              <span>NEXT</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIdx(totalSteps - 1);
              }}
              className="px-3 py-2 text-xs font-mono-tech border border-white/20 bg-[#030405] text-slate-200 hover:border-[#20BFFF] hover:text-[#20BFFF] flex items-center gap-1.5 cursor-pointer"
              title="Jump to Final Result"
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>END</span>
            </button>
          </div>

          {/* Speed Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-mono-tech text-slate-400 mr-1">SPEED:</span>
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSpeedMs(opt.ms)}
                className={[
                  'px-2.5 py-1 text-xs font-mono-tech border transition-colors cursor-pointer',
                  speedMs === opt.ms
                    ? 'border-[#A970FF] bg-[#A970FF]/20 text-[#A970FF] font-bold'
                    : 'border-white/15 bg-[#030405] text-slate-400 hover:text-white',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-[#030405] border border-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#20BFFF] to-[#39FF88] transition-all duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main 2-Column Teaching Layout: Large DP Matrix Left + Progressive Explanation Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* LEFT: Large Scrollable LCS DP Matrix */}
        <div className="xl:col-span-7 panel-black p-4 flex flex-col gap-3 h-full">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech border-b border-white/10 pb-2.5">
            <span className="text-slate-300 font-bold">
              LCS DP TABLE ({labelA} × {labelB})
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5 text-[#39FF88]">
                <span className="w-2.5 h-2.5 bg-[#39FF88]/40 border border-[#39FF88]" />
                CURRENT
              </span>
              <span className="flex items-center gap-1.5 text-[#FF2D95]">
                <span className="w-2.5 h-2.5 bg-[#FF2D95]/30 border border-[#FF2D95]" />
                PREDECESSOR
              </span>
              <span className="flex items-center gap-1.5 text-[#20BFFF]">
                <span className="w-2.5 h-2.5 bg-[#20BFFF]/30 border border-[#20BFFF]" />
                BACKTRACK
              </span>
            </div>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="LCS Dynamic Programming Matrix"
            className="flex-1 overflow-auto max-h-[580px] bg-[#030405] border border-white/10 p-2"
          >
            <table className="border-collapse font-mono-code text-xs select-none">
              <thead>
                <tr>
                  <th className="sticky top-0 left-0 z-30 bg-[#050609] border border-white/15 w-10 h-10 text-[10px] text-slate-400">
                    A\B
                  </th>
                  <th className="sticky top-0 z-20 bg-[#050609] border border-white/15 w-10 h-10 text-slate-500">
                    ε
                  </th>
                  {Array.from(seqB).map((ch, j) => (
                    <th
                      key={`col-${j}`}
                      className="sticky top-0 z-20 bg-[#050609] border border-white/15 w-10 h-10 text-[#FF2D95] font-bold"
                    >
                      {ch}
                      <span className="block text-[9px] text-slate-500 font-normal">
                        {j + 1}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lcs.matrix.map((rowArr, i) => (
                  <tr key={`row-${i}`}>
                    <th className="sticky left-0 z-10 bg-[#050609] border border-white/15 w-10 h-10 text-[#20BFFF] font-bold">
                      {i === 0 ? (
                        <span className="text-slate-500">ε</span>
                      ) : (
                        <>
                          {seqA[i - 1]}
                          <span className="block text-[9px] text-slate-500 font-normal">
                            {i}
                          </span>
                        </>
                      )}
                    </th>
                    {rowArr.map((val, j) => {
                      const key = `${i}:${j}`;
                      const isCurrent =
                        currentStep?.row === i && currentStep?.col === j;
                      const isPredecessor = predecessorSet.has(key);
                      const isComputed = computedCoords.has(key);
                      const isTraceback = tracebackSet.has(key);

                      let cellStyle =
                        'border border-white/10 w-10 h-10 text-center transition-all duration-150 cursor-pointer ';

                      if (isCurrent) {
                        cellStyle +=
                          'bg-[#39FF88]/30 border-[#39FF88] text-[#39FF88] font-bold ring-2 ring-[#39FF88] glow-green relative z-10';
                      } else if (isPredecessor) {
                        cellStyle +=
                          'bg-[#FF2D95]/25 border-[#FF2D95] text-[#FF2D95] font-bold glow-pink';
                      } else if (isTraceback) {
                        cellStyle +=
                          'bg-[#20BFFF]/22 border-[#20BFFF]/80 text-[#20BFFF] font-bold';
                      } else if (isComputed) {
                        cellStyle += 'bg-[#07090D] text-slate-200 hover:bg-white/10';
                      } else {
                        cellStyle += 'bg-[#030405] text-slate-700 hover:bg-white/5';
                      }

                      return (
                        <td
                          key={key}
                          onClick={() => {
                            const targetIdx = coordToStepIdx.get(key);
                            if (targetIdx !== undefined) {
                              setIsPlaying(false);
                              setCurrentStepIdx(targetIdx);
                            }
                          }}
                          className={cellStyle}
                          title={`dp[${i}][${j}] = ${val}`}
                        >
                          {isComputed ? val : '·'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT: Live Progressive Calculation Explanation */}
        <div className="xl:col-span-5 panel-elevated p-5 space-y-4 h-full flex flex-col">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#39FF88]" aria-hidden="true" />
              <h3 className="font-sans text-xs uppercase tracking-widest text-white font-bold">
                LIVE CALCULATION STREAM
              </h3>
            </div>
            <span className="font-mono-tech text-[11px] text-[#20BFFF]">
              {isComplete ? 'BACKTRACK COMPLETE' : isPlaying ? 'STREAMING...' : 'PAUSED'}
            </span>
          </div>

          {currentStep && (
            <div
              key={currentStep.stepIndex}
              className="animate-step-reveal p-4 bg-[#030405] border border-[#39FF88]/50 space-y-3 font-mono-tech"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#39FF88] tracking-widest">
                  STEP {formatStepNumber(currentStep.stepIndex)}
                </span>
                <span className="text-xs px-2 py-0.5 border border-white/15 bg-[#07090D] text-slate-200">
                  dp[{currentStep.row}][{currentStep.col}]
                </span>
              </div>

              {currentStep.row > 0 && currentStep.col > 0 ? (
                <div className="text-sm text-white">
                  Comparing{' '}
                  <span className="text-[#20BFFF] font-bold">
                    A[{currentStep.row}] = {seqA[currentStep.row - 1]}
                  </span>{' '}
                  with{' '}
                  <span className="text-[#FF2D95] font-bold">
                    B[{currentStep.col}] = {seqB[currentStep.col - 1]}
                  </span>
                </div>
              ) : (
                <div className="text-sm text-slate-300">
                  Initializing base case dp[0][0] = 0
                </div>
              )}

              <div
                className={`text-xs font-bold ${
                  currentStep.operation === 'lcs_match'
                    ? 'text-[#39FF88]'
                    : currentStep.operation === 'lcs_mismatch'
                      ? 'text-[#FF2D95]'
                      : 'text-[#20BFFF]'
                }`}
              >
                {currentStep.operation === 'lcs_match'
                  ? 'Characters match.'
                  : currentStep.operation === 'lcs_mismatch'
                    ? 'Characters do not match.'
                    : 'Base boundary initialization.'}
              </div>

              <div className="p-3 bg-[#07090D] border border-white/10 space-y-1.5">
                <div className="text-[10px] text-slate-400 uppercase">Calculation:</div>
                <div className="text-xs text-[#20BFFF] break-all">{currentStep.formula}</div>
                {currentStep.predecessors.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-3 text-[11px] text-[#FF2D95]">
                    {currentStep.predecessors.map((p, idx) => (
                      <span key={idx}>
                        {p.label} = {p.value}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-400">Result:</span>
                <span className="text-base font-bold text-[#39FF88] text-glow-green">
                  dp[{currentStep.row}][{currentStep.col}] = {currentStep.value}
                </span>
              </div>
            </div>
          )}

          {/* Progressive History Feed */}
          <div className="space-y-2">
            <div className="text-[10px] font-mono-tech text-slate-400 uppercase tracking-wider">
              RECENT COMPUTATION TRACE
            </div>
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1 font-mono-tech text-[11px]">
              {recentSteps.map((s) => (
                <button
                  key={s.stepIndex}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentStepIdx(s.stepIndex);
                  }}
                  className={[
                    'w-full text-left px-3 py-1.5 border flex items-center justify-between gap-2 transition-colors cursor-pointer',
                    s.stepIndex === currentStepIdx
                      ? 'border-[#39FF88]/60 bg-[#39FF88]/10 text-white'
                      : 'border-white/10 bg-[#030405] text-slate-400 hover:text-slate-200',
                  ].join(' ')}
                >
                  <span>
                    STEP {formatStepNumber(s.stepIndex)} // dp[{s.row}][{s.col}]
                  </span>
                  <span
                    className={
                      s.operation === 'lcs_match' ? 'text-[#39FF88]' : 'text-[#20BFFF]'
                    }
                  >
                    = {s.value}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Backtracking Result Banner (Revealed at End) */}
          {isComplete && (
            <div className="animate-step-reveal p-3.5 bg-[#20BFFF]/10 border border-[#20BFFF] glow-blue space-y-1.5 font-mono-tech">
              <div className="text-[10px] text-[#20BFFF] font-bold uppercase tracking-wider">
                BACKTRACKING RECONSTRUCTION COMPLETE
              </div>
              <div className="text-xs text-white break-all">
                LCS ({lcs.length} nt):{' '}
                <span className="text-[#39FF88] font-bold">{lcs.subsequence || '(none)'}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compact Needleman-Wunsch Matrix & Alignment Explanation */}
      <div className="panel-black border-l-4 border-l-[#20BFFF]">
        <button
          type="button"
          onClick={() => setShowNWCompact((p) => !p)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
        >
          <div className="space-y-0.5">
            <div className="font-sans text-xs font-bold text-[#20BFFF] uppercase tracking-wider">
              COMPACT NEEDLEMAN–WUNSCH GLOBAL SCORING MATRIX
            </div>
            <div className="text-xs font-mono-tech text-slate-400">
              Final Score: <span className="text-white font-bold">{nw.score}</span> | Traceback
              Path Length: {nw.tracebackPath.length} cells | Recurrence: max(diag + sub, up + gap,
              left + gap)
            </div>
          </div>
          {showNWCompact ? (
            <ChevronUp className="w-4 h-4 text-[#20BFFF]" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#20BFFF]" aria-hidden="true" />
          )}
        </button>

        {showNWCompact && (
          <div className="px-5 pb-5 pt-2 border-t border-white/10 space-y-3">
            <p className="text-xs text-slate-300 leading-relaxed">
              Unlike LCS, Needleman–Wunsch initializes row 0 and column 0 with cumulative gap
              penalties (<span className="font-mono-tech text-[#20BFFF]">k × {nw.params.gapPenalty}</span>)
              and maximizes global alignment score across all{' '}
              <span className="font-mono-tech text-white">({seqA.length + 1}) × ({seqB.length + 1})</span>{' '}
              states. Highlighted cells below show the optimal global traceback path.
            </p>
            <div className="overflow-auto max-h-72 bg-[#030405] border border-white/10 p-2">
              <table className="border-collapse font-mono-code text-[11px]">
                <thead>
                  <tr>
                    <th className="bg-[#050609] border border-white/15 w-9 h-8 text-slate-500">
                      A\B
                    </th>
                    <th className="bg-[#050609] border border-white/15 w-9 h-8 text-slate-500">
                      ε
                    </th>
                    {Array.from(seqB).map((ch, j) => (
                      <th
                        key={`nw-c-${j}`}
                        className="bg-[#050609] border border-white/15 w-9 h-8 text-[#FF2D95]"
                      >
                        {ch}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {nw.matrix.map((rowArr, i) => (
                    <tr key={`nw-r-${i}`}>
                      <th className="bg-[#050609] border border-white/15 w-9 h-8 text-[#20BFFF]">
                        {i === 0 ? 'ε' : seqA[i - 1]}
                      </th>
                      {rowArr.map((val, j) => {
                        const onPath = nw.tracebackPath.some(
                          (c) => c.row === i && c.col === j
                        );
                        return (
                          <td
                            key={`nw-${i}-${j}`}
                            className={[
                              'border border-white/10 w-9 h-8 text-center',
                              onPath
                                ? 'bg-[#20BFFF]/25 border-[#20BFFF] text-[#20BFFF] font-bold'
                                : 'bg-[#050609] text-slate-400',
                            ].join(' ')}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
