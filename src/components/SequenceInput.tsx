import { AlertTriangle, CheckCircle2, Play, Settings2, Sparkles, Trash2 } from 'lucide-react';
import React, { useId, useState } from 'react';
import type { ScoringParams } from '../types';
import { SAMPLE_DATASETS } from '../utils/samples';
import { MAX_SEQUENCE_LENGTH, validateSequence } from '../utils/validation';

interface SequenceInputProps {
  rawSeqA: string;
  rawSeqB: string;
  labelA: string;
  labelB: string;
  scoringParams: ScoringParams;
  hasAnalysis: boolean;
  onChangeSeqA: (val: string) => void;
  onChangeSeqB: (val: string) => void;
  onChangeLabelA: (val: string) => void;
  onChangeLabelB: (val: string) => void;
  onChangeScoring: (params: ScoringParams) => void;
  onLoadSample: (sampleId: string) => void;
  onAnalyze: () => void;
}

export const SequenceInput: React.FC<SequenceInputProps> = ({
  rawSeqA,
  rawSeqB,
  labelA,
  labelB,
  scoringParams,
  hasAnalysis,
  onChangeSeqA,
  onChangeSeqB,
  onChangeLabelA,
  onChangeLabelB,
  onChangeScoring,
  onLoadSample,
  onAnalyze,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [touchedA, setTouchedA] = useState(false);
  const [touchedB, setTouchedB] = useState(false);

  const errIdA = useId();
  const errIdB = useId();

  const valA = validateSequence(rawSeqA, labelA || 'Sequence A');
  const valB = validateSequence(rawSeqB, labelB || 'Sequence B');
  const canAnalyze = valA.isValid && valB.isValid;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouchedA(true);
    setTouchedB(true);
    if (canAnalyze) {
      onAnalyze();
    }
  };

  return (
    <section id="section-input" className="scroll-mt-20 pt-10 pb-16 space-y-10">
      {/* Hero Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 px-3 py-1 border border-[#20BFFF]/50 bg-[#20BFFF]/10 text-[#20BFFF] font-mono-tech text-xs font-bold tracking-wider">
            <span className="w-2 h-2 bg-[#39FF88] glow-green" />
            <span>DAA BIOINFORMATICS LAB // DETERMINISTIC DP ENGINE</span>
          </div>

          <div className="font-mono-tech text-xs text-slate-400">
            STATUS:{' '}
            <span className={hasAnalysis ? 'text-[#39FF88] font-bold' : 'text-[#20BFFF] font-bold'}>
              {hasAnalysis ? 'ACTIVE SEQUENCE PAIR LOADED' : 'READY FOR INPUT'}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
            DNA SEQUENCE
            <span className="block text-[#20BFFF] text-glow-blue">ALIGNMENT SYSTEM</span>
          </h1>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              Dynamic Programming Based Sequence Comparison &amp; Mutation Analysis
            </p>
            <p className="font-display text-xs sm:text-sm font-bold tracking-wider text-[#20BFFF]/90">
              Made by: Shreya Chaudhary, Khushi Jain and Aryan Maurya
            </p>
          </div>
        </div>

      </div>

      <div className="h-px w-full bg-gradient-to-r from-[#20BFFF]/60 via-[#39FF88]/40 to-transparent" />

      {/* Sample Presets + Inputs Wrapper */}
      <div className="space-y-8">
      {/* Sample Presets */}
      <div className="panel-black p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-l-4 border-l-[#20BFFF]">
        <div className="flex items-center gap-2 text-xs font-mono-tech text-slate-300">
          <Sparkles className="w-4 h-4 text-[#20BFFF] shrink-0" aria-hidden="true" />
          <span className="font-bold text-white uppercase">Load Sample Dataset:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_DATASETS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setTouchedA(true);
                setTouchedB(true);
                onLoadSample(sample.id);
              }}
              className="px-3 py-1.5 text-xs font-mono-tech border border-white/15 bg-[#07090D] text-slate-200 hover:border-[#20BFFF] hover:text-[#20BFFF] hover:glow-blue transition-all cursor-pointer"
              title={sample.description}
            >
              {sample.name}
            </button>
          ))}
        </div>
      </div>

      {/* Dual Sequence Input Panels */}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SEQUENCE A */}
          <div className="panel-elevated p-5 space-y-3 border-t-2 border-t-[#20BFFF] min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 bg-[#20BFFF] glow-blue shrink-0" />
                <label
                  htmlFor="seq-a-input"
                  className="font-sans text-sm font-bold tracking-wider text-white"
                >
                  SEQUENCE A
                </label>
                <span className="text-[11px] font-mono-tech text-[#20BFFF] uppercase">
                  [Reference]
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                <input
                  type="text"
                  aria-label="Sequence A Identifier"
                  value={labelA}
                  onChange={(e) => onChangeLabelA(e.target.value)}
                  maxLength={24}
                  className="w-28 min-w-0 max-w-full flex-1 sm:flex-none px-2.5 py-1 text-xs font-sans bg-[#030405] border border-white/15 text-slate-200 focus:outline-none focus:border-[#20BFFF]"
                  placeholder="SEQ-A"
                />
                <button
                  type="button"
                  onClick={() => {
                    setTouchedA(true);
                    onChangeSeqA('');
                  }}
                  className="shrink-0 px-2.5 py-1 text-xs font-sans font-medium text-slate-300 hover:text-[#FF4057] border border-white/15 bg-[#030405] hover:border-[#FF4057]/60 transition-colors flex items-center gap-1 cursor-pointer"
                  aria-label="Clear Sequence A"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CLEAR</span>
                </button>
              </div>
            </div>

            <textarea
              id="seq-a-input"
              rows={4}
              value={rawSeqA}
              onChange={(e) => {
                setTouchedA(true);
                onChangeSeqA(e.target.value);
              }}
              onBlur={() => setTouchedA(true)}
              aria-invalid={touchedA && !valA.isValid ? 'true' : 'false'}
              aria-describedby={touchedA && valA.error ? errIdA : undefined}
              spellCheck={false}
              placeholder="Enter DNA nucleotides (A, T, G, C)... Whitespace and lowercase are normalized automatically."
              className={[
                'w-full p-3.5 font-mono-code text-sm leading-relaxed bg-[#030405] border text-white placeholder:text-slate-600 focus:outline-none resize-y transition-colors',
                touchedA && !valA.isValid
                  ? 'border-[#FF4057] focus:border-[#FF4057]'
                  : 'border-white/15 focus:border-[#20BFFF]',
              ].join(' ')}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans">
              <span className="text-slate-400">
                NUCLEOTIDES:{' '}
                <span
                  className={`font-bold ${
                    valA.length > MAX_SEQUENCE_LENGTH ? 'text-[#FF4057]' : 'text-[#39FF88]'
                  }`}
                >
                  {valA.length}
                </span>{' '}
                / {MAX_SEQUENCE_LENGTH}
              </span>
              {valA.isValid ? (
                <span className="flex items-center gap-1.5 text-[#39FF88] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  VALID DNA
                </span>
              ) : (
                touchedA && (
                  <span className="flex items-center gap-1.5 text-[#FF4057] font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    INVALID INPUT
                  </span>
                )
              )}
            </div>

            {touchedA && valA.error && (
              <div
                id={errIdA}
                role="alert"
                className="p-2.5 bg-[#FF4057]/10 border border-[#FF4057]/60 text-xs text-[#FF4057] font-sans"
              >
                {valA.error}
              </div>
            )}
          </div>

          {/* SEQUENCE B */}
          <div className="panel-elevated p-5 space-y-3 border-t-2 border-t-[#FF2D95] min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 bg-[#FF2D95] glow-pink shrink-0" />
                <label
                  htmlFor="seq-b-input"
                  className="font-sans text-sm font-bold tracking-wider text-white"
                >
                  SEQUENCE B
                </label>
                <span className="text-[11px] font-mono-tech text-[#FF2D95] uppercase">
                  [Compared]
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                <input
                  type="text"
                  aria-label="Sequence B Identifier"
                  value={labelB}
                  onChange={(e) => onChangeLabelB(e.target.value)}
                  maxLength={24}
                  className="w-28 min-w-0 max-w-full flex-1 sm:flex-none px-2.5 py-1 text-xs font-sans bg-[#030405] border border-white/15 text-slate-200 focus:outline-none focus:border-[#FF2D95]"
                  placeholder="SEQ-B"
                />
                <button
                  type="button"
                  onClick={() => {
                    setTouchedB(true);
                    onChangeSeqB('');
                  }}
                  className="shrink-0 px-2.5 py-1 text-xs font-sans font-medium text-slate-300 hover:text-[#FF4057] border border-white/15 bg-[#030405] hover:border-[#FF4057]/60 transition-colors flex items-center gap-1 cursor-pointer"
                  aria-label="Clear Sequence B"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CLEAR</span>
                </button>
              </div>
            </div>

            <textarea
              id="seq-b-input"
              rows={4}
              value={rawSeqB}
              onChange={(e) => {
                setTouchedB(true);
                onChangeSeqB(e.target.value);
              }}
              onBlur={() => setTouchedB(true)}
              aria-invalid={touchedB && !valB.isValid ? 'true' : 'false'}
              aria-describedby={touchedB && valB.error ? errIdB : undefined}
              spellCheck={false}
              placeholder="Enter DNA nucleotides (A, T, G, C)... Whitespace and lowercase are normalized automatically."
              className={[
                'w-full p-3.5 font-mono-code text-sm leading-relaxed bg-[#030405] border text-white placeholder:text-slate-600 focus:outline-none resize-y transition-colors',
                touchedB && !valB.isValid
                  ? 'border-[#FF4057] focus:border-[#FF4057]'
                  : 'border-white/15 focus:border-[#FF2D95]',
              ].join(' ')}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans">
              <span className="text-slate-400">
                NUCLEOTIDES:{' '}
                <span
                  className={`font-bold ${
                    valB.length > MAX_SEQUENCE_LENGTH ? 'text-[#FF4057]' : 'text-[#39FF88]'
                  }`}
                >
                  {valB.length}
                </span>{' '}
                / {MAX_SEQUENCE_LENGTH}
              </span>
              {valB.isValid ? (
                <span className="flex items-center gap-1.5 text-[#39FF88] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  VALID DNA
                </span>
              ) : (
                touchedB && (
                  <span className="flex items-center gap-1.5 text-[#FF4057] font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    INVALID INPUT
                  </span>
                )
              )}
            </div>

            {touchedB && valB.error && (
              <div
                id={errIdB}
                role="alert"
                className="p-2.5 bg-[#FF4057]/10 border border-[#FF4057]/60 text-xs text-[#FF4057] font-sans"
              >
                {valB.error}
              </div>
            )}
          </div>
        </div>

        {/* Scoring Config & Prominent Analyze CTA */}
        <div className="panel-black p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="flex flex-wrap items-center gap-2 text-left text-xs font-mono-tech text-slate-300 hover:text-[#20BFFF] transition-colors cursor-pointer min-w-0 max-w-full"
            >
              <Settings2 className="w-4 h-4 text-[#20BFFF] shrink-0" aria-hidden="true" />
              <span className="font-bold">
                {showAdvanced ? 'HIDE' : 'NEEDLEMAN–WUNSCH'} SCORING PARAMETERS
              </span>
              <span className="text-slate-400">
                (Match: {scoringParams.match >= 0 ? `+${scoringParams.match}` : scoringParams.match}
                , Mismatch: {scoringParams.mismatch}, Gap: {scoringParams.gapPenalty})
              </span>
            </button>

            <button
              type="submit"
              disabled={!canAnalyze}
              className={[
                'w-full sm:w-auto shrink-0 px-8 py-3.5 font-sans text-sm font-bold tracking-widest uppercase flex items-center justify-center gap-2.5 transition-all border-2',
                canAnalyze
                  ? 'bg-[#39FF88]/18 border-[#39FF88] text-[#39FF88] hover:bg-[#39FF88]/28 glow-green cursor-pointer'
                  : 'bg-[#07090D] border-white/10 text-slate-600 cursor-not-allowed',
              ].join(' ')}
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>ANALYZE SEQUENCES</span>
            </button>
          </div>

          {showAdvanced && (
            <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block space-y-1.5">
                <span className="block text-xs font-sans text-slate-300 uppercase font-bold">
                  Match Score
                </span>
                <input
                  type="number"
                  value={scoringParams.match}
                  onChange={(e) =>
                    onChangeScoring({
                      ...scoringParams,
                      match: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-sans font-semibold bg-[#030405] border border-white/15 text-[#39FF88] focus:outline-none focus:border-[#20BFFF]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="block text-xs font-sans text-slate-300 uppercase font-bold">
                  Mismatch Penalty
                </span>
                <input
                  type="number"
                  value={scoringParams.mismatch}
                  onChange={(e) =>
                    onChangeScoring({
                      ...scoringParams,
                      mismatch: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-sans font-semibold bg-[#030405] border border-white/15 text-[#FF2D95] focus:outline-none focus:border-[#20BFFF]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="block text-xs font-sans text-slate-300 uppercase font-bold">
                  Gap Penalty
                </span>
                <input
                  type="number"
                  value={scoringParams.gapPenalty}
                  onChange={(e) =>
                    onChangeScoring({
                      ...scoringParams,
                      gapPenalty: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-sans font-semibold bg-[#030405] border border-white/15 text-[#20BFFF] focus:outline-none focus:border-[#20BFFF]"
                />
              </label>
            </div>
          )}
        </div>
      </form>
      </div>
    </section>
  );
};
