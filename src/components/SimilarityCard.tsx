import { Clock, GitCompare, Info, Layers, Percent } from 'lucide-react';
import React from 'react';
import type { FullAnalysisResult } from '../types';
import { formatMs, formatPct } from '../utils/formatting';

interface SimilarityCardProps {
  analysis: FullAnalysisResult;
}

export const SimilarityCard: React.FC<SimilarityCardProps> = ({ analysis }) => {
  const { lcs, needlemanWunsch: nw, conserved, mutations } = analysis;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* LCS Similarity */}
        <div className="sci-panel-elevated p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono-tech text-slate-400 uppercase">
              LCS Similarity
            </span>
            <Percent className="w-4 h-4 text-[#39FF88]" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold text-[#39FF88]">
            {formatPct(lcs.similarityPercent)}
          </div>
          <div className="text-[11px] font-mono-tech text-slate-400">
            LCS Length: <span className="text-slate-200">{lcs.length} nt</span> | Time:{' '}
            {formatMs(lcs.executionTimeMs)}
          </div>
        </div>

        {/* Needleman-Wunsch Score */}
        <div className="sci-panel-elevated p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono-tech text-slate-400 uppercase">
              Global Alignment Score
            </span>
            <GitCompare className="w-4 h-4 text-[#31B8FF]" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold text-[#31B8FF]">
            {nw.score > 0 ? `+${nw.score}` : nw.score}
          </div>
          <div className="text-[11px] font-mono-tech text-slate-400">
            Matches: <span className="text-[#39FF88]">{nw.matches}</span> | Mismatches:{' '}
            <span className="text-[#FF3D9A]">{nw.mismatches}</span> | Gaps:{' '}
            <span className="text-[#31B8FF]">{nw.gaps}</span>
          </div>
        </div>

        {/* Conserved Substring */}
        <div className="sci-panel-elevated p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono-tech text-slate-400 uppercase">
              Conserved Substring
            </span>
            <Layers className="w-4 h-4 text-[#A970FF]" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold text-[#A970FF]">
            {conserved.length} NT
          </div>
          <div className="text-[11px] font-mono-tech text-slate-400 truncate">
            Motif:{' '}
            <span className="text-slate-200">
              {conserved.substring || 'None'}
            </span>
          </div>
        </div>

        {/* Mutation-like Differences */}
        <div className="sci-panel-elevated p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono-tech text-slate-400 uppercase">
              Total Differences
            </span>
            <Clock className="w-4 h-4 text-[#FF3D9A]" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold text-[#FF3D9A]">
            {mutations.totalSubstitutions + mutations.totalGapPositions}
          </div>
          <div className="text-[11px] font-mono-tech text-slate-400">
            Sub: {mutations.totalSubstitutions} | Gap Events: {mutations.gapEvents.length} | NW:{' '}
            {formatMs(nw.executionTimeMs)}
          </div>
        </div>
      </div>

      {/* Educational Disclaimer */}
      <div className="sci-panel px-4 py-2.5 flex items-start gap-2.5 border-l-2 border-l-[#31B8FF]">
        <Info className="w-4 h-4 text-[#31B8FF] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-slate-400 leading-relaxed">
          <strong className="text-slate-200 font-medium">Methodological Note:</strong> LCS
          similarity (<span className="font-mono-tech text-[#39FF88]">{formatPct(lcs.similarityPercent)}</span>)
          is an educational common-subsequence metric measuring non-contiguous character order
          overlap relative to the longer sequence—not a standardized biological identity percentage.
        </p>
      </div>
    </div>
  );
};
