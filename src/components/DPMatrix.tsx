import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import type { DPStep, FullAnalysisResult } from '../types';

interface DPMatrixProps {
  analysis: FullAnalysisResult;
}

type MatrixMode = 'lcs' | 'nw';

const SPEED_OPTIONS = [
  { label: '0.5x', ms: 600 },
  { label: '1x', ms: 300 },
  { label: '2x', ms: 150 },
  { label: '5x', ms: 60 },
  { label: '10x', ms: 25 },
];

export const DPMatrix: React.FC<DPMatrixProps> = ({ analysis }) => {
  const [mode, setMode] = useState<MatrixMode>('nw');
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(150);
  const [showTraceback, setShowTraceback] = useState<boolean>(true);

  const activeData = mode === 'lcs' ? analysis.lcs : analysis.needlemanWunsch;
  const steps = activeData.steps;
  const totalSteps = steps.length;

  // Reset playback when analysis or mode changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentStepIdx(steps.length > 0 ? steps.length - 1 : 0);
  }, [analysis.id, mode, steps.length]);

  // Animation loop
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

  // Map (row, col) -> stepIndex for instant cell click inspection
  const coordToStepIdx = useMemo(() => {
    const map = new Map<string, number>();
    steps.forEach((s, idx) => {
      map.set(`${s.row}:${s.col}`, idx);
    });
    return map;
  }, [steps]);

  // Set of computed cells up to currentStepIdx
  const computedCoords = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i <= currentStepIdx && i < steps.length; i++) {
      set.add(`${steps[i].row}:${steps[i].col}`);
    }
    return set;
  }, [steps, currentStepIdx]);

  const predecessorSet = useMemo(() => {
    const set = new Set<string>();
    if (currentStep) {
      currentStep.predecessors.forEach((p) => set.add(`${p.row}:${p.col}`));
    }
    return set;
  }, [currentStep]);

  const tracebackSet = useMemo(() => {
    const set = new Set<string>();
    if (showTraceback && currentStepIdx === totalSteps - 1) {
      activeData.tracebackPath.forEach((c) => set.add(`${c.row}:${c.col}`));
    }
    return set;
  }, [showTraceback, currentStepIdx, totalSteps, activeData.tracebackPath]);

  const { seqA, seqB, labelA, labelB } = analysis;
  const progressPct = totalSteps > 1 ? (currentStepIdx / (totalSteps - 1)) * 100 : 100;

  return (
    <div className="space-y-5">
      {/* Controls & Mode Switcher */}
      <div className="sci-panel p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('nw')}
            className={[
              'px-3 py-1.5 text-xs font-mono-tech border transition-colors cursor-pointer',
              mode === 'nw'
                ? 'border-[#31B8FF] bg-[#31B8FF]/15 text-[#31B8FF]'
                : 'border-slate-700 bg-[#0D1117] text-slate-400 hover:text-slate-200',
            ].join(' ')}
          >
            NEEDLEMAN-WUNSCH MATRIX
          </button>
          <button
            type="button"
            onClick={() => setMode('lcs')}
            className={[
              'px-3 py-1.5 text-xs font-mono-tech border transition-colors cursor-pointer',
              mode === 'lcs'
                ? 'border-[#39FF88] bg-[#39FF88]/15 text-[#39FF88]'
                : 'border-slate-700 bg-[#0D1117] text-slate-400 hover:text-slate-200',
            ].join(' ')}
          >
            LCS MATRIX
          </button>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentStepIdx(0);
            }}
            className="p-2 border border-slate-700 bg-[#0D1117] text-slate-300 hover:border-[#31B8FF] hover:text-[#31B8FF] cursor-pointer"
            title="Reset to Step 0"
            aria-label="Reset animation"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentStepIdx((p) => Math.max(0, p - 1));
            }}
            disabled={currentStepIdx === 0}
            className="p-2 border border-slate-700 bg-[#0D1117] text-slate-300 hover:border-[#31B8FF] disabled:opacity-40 cursor-pointer"
            title="Previous Step"
            aria-label="Previous Step"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (currentStepIdx >= totalSteps - 1) {
                setCurrentStepIdx(0);
              }
              setIsPlaying((p) => !p);
            }}
            className="px-3 py-1.5 flex items-center gap-1.5 border border-[#39FF88] bg-[#39FF88]/15 text-[#39FF88] text-xs font-mono-tech hover:bg-[#39FF88]/25 cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PLAY</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentStepIdx((p) => Math.min(totalSteps - 1, p + 1));
            }}
            disabled={currentStepIdx >= totalSteps - 1}
            className="p-2 border border-slate-700 bg-[#0D1117] text-slate-300 hover:border-[#31B8FF] disabled:opacity-40 cursor-pointer"
            title="Next Step"
            aria-label="Next Step"
          >
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentStepIdx(totalSteps - 1);
            }}
            className="p-2 border border-slate-700 bg-[#0D1117] text-slate-300 hover:border-[#31B8FF] hover:text-[#31B8FF] cursor-pointer"
            title="Jump to Final Step"
            aria-label="Jump to Final Step"
          >
            <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1 ml-2">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSpeedMs(opt.ms)}
                className={[
                  'px-2 py-1 text-[10px] font-mono-tech border cursor-pointer',
                  speedMs === opt.ms
                    ? 'border-[#A970FF] bg-[#A970FF]/20 text-[#A970FF]'
                    : 'border-slate-800 bg-[#0D1117] text-slate-400 hover:text-slate-200',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1.5 ml-2 text-[11px] font-mono-tech text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showTraceback}
              onChange={(e) => setShowTraceback(e.target.checked)}
              className="accent-[#39FF88]"
            />
            <span>TRACEBACK PATH</span>
          </label>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="sci-panel px-4 py-2.5 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono-tech">
          <span className="text-slate-400">
            COMPUTATION STEP:{' '}
            <span className="text-[#31B8FF]">
              {currentStepIdx + 1} / {totalSteps}
            </span>
          </span>
          <span className="text-slate-400">
            MATRIX DIMENSIONS:{' '}
            <span className="text-slate-200">
              ({seqA.length + 1}) × ({seqB.length + 1})
            </span>
          </span>
        </div>
        <div className="w-full h-1.5 bg-[#050607] border border-slate-800 overflow-hidden">
          <div
            className="h-full bg-[#31B8FF] transition-all duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Matrix + Cell Inspector Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* DP Table */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Dynamic programming matrix table"
          className="xl:col-span-8 sci-panel p-4 overflow-auto max-h-[540px]"
        >
          <table className="border-collapse font-mono-tech text-xs select-none">
            <thead>
              <tr>
                <th className="sticky top-0 left-0 z-30 bg-[#090B10] border border-slate-800 w-10 h-9 text-[10px] text-slate-500">
                  {labelA.slice(0, 3)}\{labelB.slice(0, 3)}
                </th>
                <th className="sticky top-0 z-20 bg-[#090B10] border border-slate-800 w-10 h-9 text-slate-500">
                  ε
                </th>
                {Array.from(seqB).map((ch, j) => (
                  <th
                    key={`col-${j}`}
                    className="sticky top-0 z-20 bg-[#090B10] border border-slate-800 w-10 h-9 text-[#A970FF] font-bold"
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
              {activeData.matrix.map((rowArr, i) => (
                <tr key={`row-${i}`}>
                  <th className="sticky left-0 z-10 bg-[#090B10] border border-slate-800 w-10 h-9 text-[#31B8FF] font-bold">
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

                    let cellClasses =
                      'border border-slate-800/80 w-10 h-9 text-center transition-colors cursor-pointer ';
                    if (isCurrent) {
                      cellClasses +=
                        'bg-[#39FF88]/25 border-[#39FF88] text-[#39FF88] font-bold ring-1 ring-[#39FF88]';
                    } else if (isPredecessor) {
                      cellClasses +=
                        'bg-[#FF3D9A]/20 border-[#FF3D9A]/80 text-[#FF3D9A] font-semibold';
                    } else if (isTraceback) {
                      cellClasses +=
                        'bg-[#31B8FF]/20 border-[#31B8FF]/70 text-[#31B8FF] font-bold';
                    } else if (isComputed) {
                      cellClasses += 'bg-[#0D1117] text-slate-200 hover:bg-slate-800/70';
                    } else {
                      cellClasses += 'bg-[#050607] text-slate-700 hover:bg-slate-900/50';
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
                        className={cellClasses}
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

        {/* Cell Explanation Inspector */}
        <div className="xl:col-span-4 sci-panel-elevated p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-800/80 pb-3">
              <h3 className="font-display text-xs uppercase tracking-widest text-[#31B8FF]">
                CELL COMPUTATION INSPECTOR
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">
                Click any matrix cell or step through playback to inspect its recurrence.
              </p>
            </div>

            {currentStep ? (
              <div className="space-y-3 font-mono-tech text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 bg-[#050607] border border-slate-800">
                    <div className="text-[10px] text-slate-500">CELL</div>
                    <div className="text-[#39FF88] font-bold mt-0.5">
                      dp[{currentStep.row}][{currentStep.col}]
                    </div>
                  </div>
                  <div className="p-2.5 bg-[#050607] border border-slate-800">
                    <div className="text-[10px] text-slate-500">RESULT VALUE</div>
                    <div className="text-[#31B8FF] font-bold mt-0.5">
                      {currentStep.value}
                    </div>
                  </div>
                </div>

                <div className="p-2.5 bg-[#050607] border border-slate-800">
                  <div className="text-[10px] text-slate-500">OPERATION</div>
                  <div className="text-slate-100 uppercase mt-0.5">
                    {currentStep.operation.replace('_', ' ')}
                  </div>
                </div>

                <div className="p-2.5 bg-[#050607] border border-slate-800">
                  <div className="text-[10px] text-slate-500">PREDECESSOR CELLS</div>
                  {currentStep.predecessors.length > 0 ? (
                    <ul className="mt-1 space-y-1">
                      {currentStep.predecessors.map((p, idx) => (
                        <li key={idx} className="text-[#FF3D9A] flex justify-between">
                          <span>
                            dp[{p.row}][{p.col}] ({p.label})
                          </span>
                          <span>{p.value}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-slate-500 mt-0.5">None (base case)</div>
                  )}
                </div>

                <div className="p-2.5 bg-[#050607] border border-[#31B8FF]/30">
                  <div className="text-[10px] text-[#31B8FF]">RECURRENCE CALCULATION</div>
                  <div className="text-slate-100 mt-1 break-all">{currentStep.formula}</div>
                </div>

                <p className="font-sans text-xs text-slate-300 leading-relaxed pt-1">
                  {currentStep.explanation}
                </p>
              </div>
            ) : (
              <div className="text-xs text-slate-500">No step selected.</div>
            )}
          </div>

          {/* Color Key */}
          <div className="pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-[10px] font-mono-tech">
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 bg-[#39FF88]/40 border border-[#39FF88]" />
              <span>ACTIVE CELL</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 bg-[#FF3D9A]/30 border border-[#FF3D9A]" />
              <span>PREDECESSORS</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 bg-[#31B8FF]/30 border border-[#31B8FF]" />
              <span>TRACEBACK PATH</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 bg-[#0D1117] border border-slate-700" />
              <span>COMPUTED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
