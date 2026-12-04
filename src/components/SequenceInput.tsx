import { AlertTriangle, CheckCircle2, Play, Settings2, Trash2 } from 'lucide-react';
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
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Sample Dataset Bar */}
      <div className="sci-panel p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="font-display text-xs uppercase tracking-widest text-[#31B8FF]">
            BENCHMARK &amp; SAMPLE DATASETS
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Load a curated DNA pair or enter custom nucleotide sequences (A, T, G, C; max{' '}
            {MAX_SEQUENCE_LENGTH} nt) below.
          </p>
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
              className="px-3 py-1.5 text-xs font-mono-tech border border-slate-700 bg-[#0D1117] text-slate-300 hover:border-[#31B8FF] hover:text-[#31B8FF] transition-colors cursor-pointer"
              title={sample.description}
            >
              {sample.name}
            </button>
          ))}
        </div>
      </div>

      {/* Dual Sequence Input Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Sequence A */}
        <div className="sci-panel p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#31B8FF]" />
              <label htmlFor="seq-a-input" className="font-display text-xs tracking-wider text-slate-100">
                SEQUENCE A (REFERENCE)
              </label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Sequence A Identifier"
                value={labelA}
                onChange={(e) => onChangeLabelA(e.target.value)}
                maxLength={24}
                className="w-28 px-2 py-1 text-[11px] font-mono-tech bg-[#0D1117] border border-slate-700 text-slate-300 focus:outline-none focus:border-[#31B8FF]"
                placeholder="SEQ-A"
              />
              <button
                type="button"
                onClick={() => {
                  setTouchedA(true);
                  onChangeSeqA('');
                }}
                className="p-1.5 text-slate-400 hover:text-[#FF4D5A] border border-slate-800 bg-[#0D1117] transition-colors cursor-pointer"
                title="Clear Sequence A"
                aria-label="Clear Sequence A"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <textarea
            id="seq-a-input"
            rows={5}
            value={rawSeqA}
            onChange={(e) => {
              setTouchedA(true);
              onChangeSeqA(e.target.value);
            }}
            onBlur={() => setTouchedA(true)}
            aria-invalid={touchedA && !valA.isValid ? 'true' : 'false'}
            aria-describedby={touchedA && valA.error ? errIdA : undefined}
            spellCheck={false}
            placeholder="Enter DNA nucleotides (A, T, G, C)... Lowercase and whitespace are normalized automatically."
            className={[
              'w-full p-3 font-mono-tech text-xs leading-relaxed bg-[#050607] border text-slate-100 placeholder:text-slate-600 focus:outline-none resize-y',
              touchedA && !valA.isValid
                ? 'border-[#FF4D5A] focus:border-[#FF4D5A]'
                : 'border-slate-700 focus:border-[#31B8FF]',
            ].join(' ')}
          />

          <div className="flex items-center justify-between text-[11px] font-mono-tech">
            <span className="text-slate-400">
              LENGTH:{' '}
              <span
                className={
                  valA.length > MAX_SEQUENCE_LENGTH ? 'text-[#FF4D5A]' : 'text-[#39FF88]'
                }
              >
                {valA.length}
              </span>{' '}
              / {MAX_SEQUENCE_LENGTH} NT
            </span>
            {valA.isValid ? (
              <span className="flex items-center gap-1 text-[#39FF88]">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                VALID DNA
              </span>
            ) : (
              touchedA && (
                <span className="flex items-center gap-1 text-[#FF4D5A]">
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  INVALID
                </span>
              )
            )}
          </div>

          {touchedA && valA.error && (
            <div
              id={errIdA}
              role="alert"
              className="p-2.5 bg-[#FF4D5A]/10 border border-[#FF4D5A]/40 text-xs text-[#FF4D5A] font-mono-tech"
            >
              {valA.error}
            </div>
          )}
        </div>

        {/* Sequence B */}
        <div className="sci-panel p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#A970FF]" />
              <label htmlFor="seq-b-input" className="font-display text-xs tracking-wider text-slate-100">
                SEQUENCE B (COMPARED)
              </label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Sequence B Identifier"
                value={labelB}
                onChange={(e) => onChangeLabelB(e.target.value)}
                maxLength={24}
                className="w-28 px-2 py-1 text-[11px] font-mono-tech bg-[#0D1117] border border-slate-700 text-slate-300 focus:outline-none focus:border-[#A970FF]"
                placeholder="SEQ-B"
              />
              <button
                type="button"
                onClick={() => {
                  setTouchedB(true);
                  onChangeSeqB('');
                }}
                className="p-1.5 text-slate-400 hover:text-[#FF4D5A] border border-slate-800 bg-[#0D1117] transition-colors cursor-pointer"
                title="Clear Sequence B"
                aria-label="Clear Sequence B"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <textarea
            id="seq-b-input"
            rows={5}
            value={rawSeqB}
            onChange={(e) => {
              setTouchedB(true);
              onChangeSeqB(e.target.value);
            }}
            onBlur={() => setTouchedB(true)}
            aria-invalid={touchedB && !valB.isValid ? 'true' : 'false'}
            aria-describedby={touchedB && valB.error ? errIdB : undefined}
            spellCheck={false}
            placeholder="Enter DNA nucleotides (A, T, G, C)... Lowercase and whitespace are normalized automatically."
            className={[
              'w-full p-3 font-mono-tech text-xs leading-relaxed bg-[#050607] border text-slate-100 placeholder:text-slate-600 focus:outline-none resize-y',
              touchedB && !valB.isValid
                ? 'border-[#FF4D5A] focus:border-[#FF4D5A]'
                : 'border-slate-700 focus:border-[#A970FF]',
            ].join(' ')}
          />

          <div className="flex items-center justify-between text-[11px] font-mono-tech">
            <span className="text-slate-400">
              LENGTH:{' '}
              <span
                className={
                  valB.length > MAX_SEQUENCE_LENGTH ? 'text-[#FF4D5A]' : 'text-[#39FF88]'
                }
              >
                {valB.length}
              </span>{' '}
              / {MAX_SEQUENCE_LENGTH} NT
            </span>
            {valB.isValid ? (
              <span className="flex items-center gap-1 text-[#39FF88]">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                VALID DNA
              </span>
            ) : (
              touchedB && (
                <span className="flex items-center gap-1 text-[#FF4D5A]">
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  INVALID
                </span>
              )
            )}
          </div>

          {touchedB && valB.error && (
            <div
              id={errIdB}
              role="alert"
              className="p-2.5 bg-[#FF4D5A]/10 border border-[#FF4D5A]/40 text-xs text-[#FF4D5A] font-mono-tech"
            >
              {valB.error}
            </div>
          )}
        </div>
      </div>

      {/* Advanced Scoring Settings + Primary Analyze Action */}
      <div className="sci-panel p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="flex items-center gap-2 text-xs font-mono-tech text-slate-300 hover:text-[#31B8FF] transition-colors cursor-pointer"
          >
            <Settings2 className="w-4 h-4 text-[#31B8FF]" aria-hidden="true" />
            <span>
              {showAdvanced ? 'HIDE' : 'CONFIGURE'} NEEDLEMAN-WUNSCH SCORING PARAMETERS
            </span>
            <span className="text-slate-500">
              (Match: {scoringParams.match >= 0 ? `+${scoringParams.match}` : scoringParams.match},
              Mismatch: {scoringParams.mismatch}, Gap: {scoringParams.gapPenalty})
            </span>
          </button>

          <button
            type="submit"
            disabled={!canAnalyze}
            className={[
              'px-6 py-3 font-display text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 transition-all border',
              canAnalyze
                ? 'bg-[#39FF88]/15 border-[#39FF88] text-[#39FF88] hover:bg-[#39FF88]/25 neon-glow-green cursor-pointer'
                : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed',
            ].join(' ')}
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>ANALYZE SEQUENCES</span>
          </button>
        </div>

        {showAdvanced && (
          <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="block text-[11px] font-mono-tech text-slate-400 uppercase">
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
                className="w-full px-3 py-2 text-xs font-mono-tech bg-[#050607] border border-slate-700 text-[#39FF88] focus:outline-none focus:border-[#31B8FF]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="block text-[11px] font-mono-tech text-slate-400 uppercase">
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
                className="w-full px-3 py-2 text-xs font-mono-tech bg-[#050607] border border-slate-700 text-[#FF3D9A] focus:outline-none focus:border-[#31B8FF]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="block text-[11px] font-mono-tech text-slate-400 uppercase">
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
                className="w-full px-3 py-2 text-xs font-mono-tech bg-[#050607] border border-slate-700 text-[#31B8FF] focus:outline-none focus:border-[#31B8FF]"
              />
            </label>
          </div>
        )}
      </div>
    </form>
  );
};
