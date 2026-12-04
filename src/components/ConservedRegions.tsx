import { Info, Layers } from 'lucide-react';
import React from 'react';
import type { FullAnalysisResult } from '../types';
import { formatMs } from '../utils/formatting';

interface ConservedRegionsProps {
  analysis: FullAnalysisResult;
}

export const ConservedRegions: React.FC<ConservedRegionsProps> = ({ analysis }) => {
  const { conserved, lcs, seqA, seqB, labelA, labelB } = analysis;

  const renderHighlightedStrip = (
    seq: string,
    start: number,
    length: number,
    accentColor: string
  ) => {
    const end = start + length;
    return (
      <div className="flex flex-wrap gap-1 font-mono-tech text-xs">
        {Array.from(seq).map((ch, idx) => {
          const isConserved = start >= 0 && idx >= start && idx < end;
          return (
            <span
              key={idx}
              className={[
                'w-6 h-6 flex items-center justify-center border',
                isConserved
                  ? 'bg-[#39FF88]/20 border-[#39FF88] text-[#39FF88] font-bold neon-glow-green'
                  : `bg-[#050607] border-slate-800 ${accentColor}`,
              ].join(' ')}
              title={`Position ${idx + 1}: ${ch}${isConserved ? ' (Conserved Core)' : ''}`}
            >
              {ch}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Longest Common Substring Summary */}
      <div className="sci-panel-elevated p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#39FF88]" aria-hidden="true" />
            <h3 className="font-display text-xs uppercase tracking-widest text-slate-100">
              LONGEST CONTIGUOUS CONSERVED REGION (LONGEST COMMON SUBSTRING)
            </h3>
          </div>
          <span className="font-mono-tech text-[11px] text-slate-400">
            TIME: {formatMs(conserved.executionTimeMs)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono-tech">
          <div className="p-3 bg-[#050607] border border-slate-800 md:col-span-2">
            <div className="text-[10px] text-slate-500">LONGEST COMMON SUBSTRING</div>
            <div className="text-sm font-bold text-[#39FF88] mt-1 break-all">
              {conserved.substring || '(No common bases)'}
            </div>
          </div>
          <div className="p-3 bg-[#050607] border border-slate-800">
            <div className="text-[10px] text-slate-500">REGION LENGTH</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">
              {conserved.length} nt
            </div>
          </div>
          <div className="p-3 bg-[#050607] border border-slate-800">
            <div className="text-[10px] text-slate-500">START POSITIONS (1-BASED)</div>
            <div className="text-xs text-slate-200 mt-1">
              {labelA}:{' '}
              <span className="text-[#31B8FF]">
                {conserved.startA >= 0 ? conserved.startA + 1 : 'N/A'}
              </span>{' '}
              | {labelB}:{' '}
              <span className="text-[#A970FF]">
                {conserved.startB >= 0 ? conserved.startB + 1 : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Visual Sequence Highlighting */}
        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono-tech text-[#31B8FF]">
              {labelA} — CONTIGUOUS REGION HIGHLIGHTED
            </div>
            {renderHighlightedStrip(seqA, conserved.startA, conserved.length, 'text-slate-400')}
          </div>
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono-tech text-[#A970FF]">
              {labelB} — CONTIGUOUS REGION HIGHLIGHTED
            </div>
            {renderHighlightedStrip(seqB, conserved.startB, conserved.length, 'text-slate-400')}
          </div>
        </div>
      </div>

      {/* Separate LCS Display + Algorithmic Distinction */}
      <div className="sci-panel p-5 space-y-4">
        <h3 className="font-display text-xs uppercase tracking-widest text-[#31B8FF]">
          LONGEST COMMON SUBSEQUENCE (NON-CONTIGUOUS) VS SUBSTRING
        </h3>

        <div className="p-3.5 bg-[#050607] border border-slate-800 font-mono-tech space-y-1">
          <div className="text-[10px] text-slate-500">
            RECONSTRUCTED LCS STRING ({lcs.length} NT | {lcs.similarityPercent.toFixed(2)}% SIMILARITY)
          </div>
          <div className="text-xs text-[#31B8FF] break-all leading-relaxed">
            {lcs.subsequence || '(None)'}
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3 bg-[#0D1117] border border-slate-800/80">
          <Info className="w-4 h-4 text-[#31B8FF] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-slate-300 leading-relaxed space-y-1">
            <p>
              <strong className="text-slate-100">Longest Common Subsequence (LCS):</strong>{' '}
              Permits <em>non-contiguous</em> matching characters as long as relative order is
              preserved (gaps/insertions may intervene).
            </p>
            <p>
              <strong className="text-slate-100">Longest Common Substring:</strong> Requires{' '}
              <em>strictly contiguous</em> matching characters with zero intervening mismatches or
              gaps—resetting <span className="font-mono-tech text-[#39FF88]">dp[i][j] = 0</span> on
              any mismatch.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
