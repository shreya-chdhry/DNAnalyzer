import { Check, Copy } from 'lucide-react';
import React, { useState } from 'react';
import type { FullAnalysisResult } from '../types';

interface AlignmentViewerProps {
  analysis: FullAnalysisResult;
}

export const AlignmentViewer: React.FC<AlignmentViewerProps> = ({ analysis }) => {
  const { needlemanWunsch: nw, labelA, labelB } = analysis;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = [
      `>${labelA} (aligned)`,
      nw.alignedA,
      `>${labelB} (aligned)`,
      nw.alignedB,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  return (
    <div className="sci-panel p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div>
          <h3 className="font-display text-xs uppercase tracking-widest text-slate-100">
            NEEDLEMAN-WUNSCH GLOBAL ALIGNMENT VIEWER
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Optimal end-to-end alignment ({nw.columns.length} columns | Score: {nw.score} |
            Match: {nw.params.match >= 0 ? `+${nw.params.match}` : nw.params.match}, Mismatch:{' '}
            {nw.params.mismatch}, Gap: {nw.params.gapPenalty})
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-tech border border-slate-700 bg-[#0D1117] text-slate-300 hover:border-[#39FF88] hover:text-[#39FF88] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#39FF88]" aria-hidden="true" />
              <span className="text-[#39FF88]">COPIED</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>COPY ALIGNED SEQUENCES</span>
            </>
          )}
        </button>
      </div>

      {/* Color Legend */}
      <div className="flex flex-wrap items-center gap-5 text-[11px] font-mono-tech">
        <span className="flex items-center gap-1.5 text-slate-300">
          <span className="w-3 h-3 bg-[#39FF88]/20 border border-[#39FF88]" />
          MATCH ({nw.matches})
        </span>
        <span className="flex items-center gap-1.5 text-slate-300">
          <span className="w-3 h-3 bg-[#FF3D9A]/20 border border-[#FF3D9A]" />
          MISMATCH ({nw.mismatches})
        </span>
        <span className="flex items-center gap-1.5 text-slate-300">
          <span className="w-3 h-3 bg-[#31B8FF]/20 border border-[#31B8FF]" />
          GAP POSITION ({nw.gaps})
        </span>
      </div>

      {/* Horizontally Scrollable Compact Cell Alignment */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Global sequence alignment grid"
        className="overflow-x-auto pb-2 bg-[#050607] border border-slate-800/80 p-4"
      >
        <div className="inline-flex flex-col gap-1 min-w-max font-mono-tech text-xs">
          {/* Position Ruler */}
          <div className="flex items-center">
            <div className="w-28 shrink-0 text-[10px] text-slate-500 pr-3">COL INDEX</div>
            <div className="flex gap-1">
              {nw.columns.map((col) => (
                <div
                  key={`idx-${col.index}`}
                  className="w-7 text-center text-[10px] text-slate-500 select-none"
                >
                  {(col.index + 1) % 5 === 0 || col.index === 0 ? col.index + 1 : ''}
                </div>
              ))}
            </div>
          </div>

          {/* Sequence A Row */}
          <div className="flex items-center">
            <div className="w-28 shrink-0 text-[11px] text-[#31B8FF] pr-3 truncate">
              {labelA}
            </div>
            <div className="flex gap-1">
              {nw.columns.map((col) => {
                const cellStyle =
                  col.type === 'match'
                    ? 'bg-[#39FF88]/15 border-[#39FF88]/60 text-[#39FF88]'
                    : col.type === 'mismatch'
                      ? 'bg-[#FF3D9A]/15 border-[#FF3D9A]/60 text-[#FF3D9A]'
                      : 'bg-[#31B8FF]/15 border-[#31B8FF]/60 text-[#31B8FF]';
                return (
                  <div
                    key={`a-${col.index}`}
                    className={`w-7 h-7 flex items-center justify-center border font-bold ${cellStyle}`}
                    title={`Col ${col.index + 1}: ${col.charA} vs ${col.charB}`}
                  >
                    {col.charA}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Comparison Indicator Row */}
          <div className="flex items-center">
            <div className="w-28 shrink-0 text-[10px] text-slate-500 pr-3">COMPARISON</div>
            <div className="flex gap-1">
              {nw.columns.map((col) => {
                const symbol =
                  col.type === 'match' ? '|' : col.type === 'mismatch' ? '×' : '·';
                const color =
                  col.type === 'match'
                    ? 'text-[#39FF88]'
                    : col.type === 'mismatch'
                      ? 'text-[#FF3D9A]'
                      : 'text-[#31B8FF]';
                return (
                  <div
                    key={`cmp-${col.index}`}
                    className={`w-7 h-5 flex items-center justify-center font-bold ${color}`}
                  >
                    {symbol}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sequence B Row */}
          <div className="flex items-center">
            <div className="w-28 shrink-0 text-[11px] text-[#A970FF] pr-3 truncate">
              {labelB}
            </div>
            <div className="flex gap-1">
              {nw.columns.map((col) => {
                const cellStyle =
                  col.type === 'match'
                    ? 'bg-[#39FF88]/15 border-[#39FF88]/60 text-[#39FF88]'
                    : col.type === 'mismatch'
                      ? 'bg-[#FF3D9A]/15 border-[#FF3D9A]/60 text-[#FF3D9A]'
                      : 'bg-[#31B8FF]/15 border-[#31B8FF]/60 text-[#31B8FF]';
                return (
                  <div
                    key={`b-${col.index}`}
                    className={`w-7 h-7 flex items-center justify-center border font-bold ${cellStyle}`}
                    title={`Col ${col.index + 1}: ${col.charA} vs ${col.charB}`}
                  >
                    {col.charB}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
