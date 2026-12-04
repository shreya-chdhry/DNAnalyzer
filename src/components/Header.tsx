import { RotateCcw } from 'lucide-react';
import React from 'react';
import type { FullAnalysisResult } from '../types';

interface HeaderProps {
  analysis: FullAnalysisResult | null;
  hasValidationError: boolean;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  analysis,
  hasValidationError,
  onReset,
}) => {
  const statusLabel = hasValidationError
    ? 'INPUT ERROR'
    : analysis
      ? 'ANALYSIS COMPLETE'
      : 'AWAITING INPUT';

  const statusClasses = hasValidationError
    ? 'border-[#FF4D5A]/50 bg-[#FF4D5A]/10 text-[#FF4D5A]'
    : analysis
      ? 'border-[#39FF88]/50 bg-[#39FF88]/10 text-[#39FF88]'
      : 'border-[#31B8FF]/40 bg-[#31B8FF]/10 text-[#31B8FF]';

  const dotClasses = hasValidationError
    ? 'bg-[#FF4D5A]'
    : analysis
      ? 'bg-[#39FF88]'
      : 'bg-[#31B8FF]';

  return (
    <header className="h-16 px-6 bg-[#090B10]/95 border-b border-slate-800/80 flex items-center justify-between gap-4 shrink-0">
      <div className="min-w-0">
        <h1 className="font-display text-sm md:text-base font-semibold text-slate-100 tracking-wide truncate">
          DNA SEQUENCE ALIGNMENT &amp; MUTATION ANALYSIS SYSTEM
        </h1>
        <div className="flex items-center gap-3 text-[11px] font-mono-tech text-slate-400">
          <span>
            COMPARISON ID:{' '}
            <span className="text-slate-200">{analysis ? analysis.id : 'UNASSIGNED'}</span>
          </span>
          {analysis && (
            <>
              <span className="text-slate-700">|</span>
              <span>
                {analysis.labelA} ({analysis.seqA.length} nt) vs {analysis.labelB} (
                {analysis.seqB.length} nt)
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {/* Compact system status */}
        <div
          className={`hidden sm:flex items-center gap-2 px-2.5 py-1 border text-[11px] font-mono-tech ${statusClasses}`}
        >
          <span className={`w-1.5 h-1.5 ${dotClasses}`} />
          <span>{statusLabel}</span>
        </div>

        {/* Reset button */}
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-tech border border-slate-700 bg-[#0D1117] text-slate-300 hover:border-[#FF4D5A]/60 hover:text-[#FF4D5A] transition-colors cursor-pointer"
          title="Reset sequences and clear analysis"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>RESET</span>
        </button>
      </div>
    </header>
  );
};
