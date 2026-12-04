import { Dna, RotateCcw } from 'lucide-react';
import React from 'react';
import type { FullAnalysisResult } from '../types';

interface StickyNavProps {
  analysis: FullAnalysisResult | null;
  hasValidationError: boolean;
  isAnimating: boolean;
  onReset: () => void;
}

const ANCHOR_LINKS = [
  { href: '#section-input', label: '00 // INPUT' },
  { href: '#section-visualizer', label: 'DP VISUALIZER' },
  { href: '#section-lcs', label: '01 // LCS' },
  { href: '#section-alignment', label: '02 // ALIGNMENT' },
  { href: '#section-mutations', label: '03 // MUTATIONS' },
  { href: '#section-conserved', label: '04 // CONSERVED' },
];

export const StickyNav: React.FC<StickyNavProps> = ({
  analysis,
  hasValidationError,
  isAnimating,
  onReset,
}) => {
  const statusLabel = hasValidationError
    ? 'INPUT ERROR'
    : isAnimating
      ? 'EXECUTING DP'
      : analysis
        ? 'ANALYSIS READY'
        : 'STANDBY';

  const statusStyle = hasValidationError
    ? 'border-[#FF4057] text-[#FF4057] bg-[#FF4057]/10'
    : isAnimating
      ? 'border-[#20BFFF] text-[#20BFFF] bg-[#20BFFF]/10 glow-blue'
      : analysis
        ? 'border-[#39FF88] text-[#39FF88] bg-[#39FF88]/10'
        : 'border-white/20 text-slate-300 bg-white/5';

  const dotStyle = hasValidationError
    ? 'bg-[#FF4057]'
    : isAnimating
      ? 'bg-[#20BFFF] animate-pulse'
      : analysis
        ? 'bg-[#39FF88]'
        : 'bg-slate-400';

  return (
    <header className="sticky top-0 z-40 bg-[#030405]/92 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-4">
        {/* Compact Brand */}
        <a
          href="#section-input"
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
        >
          <div className="w-8 h-8 bg-[#07090D] border border-[#20BFFF]/60 flex items-center justify-center glow-blue">
            <Dna className="w-4 h-4 text-[#20BFFF]" aria-hidden="true" />
          </div>
          <span className="font-sans text-sm font-bold tracking-widest text-white group-hover:text-[#20BFFF] transition-colors">
            DNANALYZER
          </span>
        </a>

        {/* Smooth Anchor Links */}
        <nav
          aria-label="Section anchors"
          className="hidden xl:flex items-center gap-1 font-sans text-xs font-medium"
        >
          {ANCHOR_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-3 py-1.5 text-slate-400 hover:text-[#39FF88] hover:bg-white/[0.04] border border-transparent hover:border-[#39FF88]/30 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Status & Reset */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className={`hidden sm:flex items-center gap-2 px-2.5 py-1 border text-[11px] font-mono-tech font-bold ${statusStyle}`}
          >
            <span className={`w-1.5 h-1.5 ${dotStyle}`} />
            <span>{statusLabel}</span>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-tech border border-white/20 bg-[#07090D] text-slate-300 hover:border-[#FF4057] hover:text-[#FF4057] transition-colors cursor-pointer"
            title="Reset sequences and clear analysis"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>RESET</span>
          </button>
        </div>
      </div>
    </header>
  );
};
