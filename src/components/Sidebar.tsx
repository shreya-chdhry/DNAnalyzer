import {
  Activity,
  BarChart3,
  Cpu,
  Dna,
  FileText,
  GitCompare,
  Grid3X3,
  Layers,
  Microscope,
  Network,
  TerminalSquare,
} from 'lucide-react';
import React from 'react';
import type { NavSection } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  hasAnalysis: boolean;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  requiresAnalysis?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'input', label: 'Sequence Input', icon: TerminalSquare },
  { id: 'alignment', label: 'Alignment Analysis', icon: GitCompare, requiresAnalysis: true },
  { id: 'mutations', label: 'Mutation Analysis', icon: Microscope, requiresAnalysis: true },
  { id: 'conserved', label: 'Conserved Regions', icon: Layers, requiresAnalysis: true },
  { id: 'composition', label: 'Composition Analysis', icon: BarChart3, requiresAnalysis: true },
  { id: 'visualizer', label: 'Algorithm Visualizer', icon: Grid3X3, requiresAnalysis: true },
  { id: 'complexity', label: 'Complexity Analysis', icon: Cpu },
  { id: 'multicompare', label: 'Multi-Compare Matrix', icon: Network },
  { id: 'reports', label: 'Scientific Reports', icon: FileText, requiresAnalysis: true },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  hasAnalysis,
}) => {
  return (
    <aside
      aria-label="Primary Navigation"
      className="w-64 shrink-0 bg-[#090B10] border-r border-slate-800/80 flex flex-col justify-between select-none"
    >
      <div>
        {/* Brand / Geometric DNA Mark */}
        <div className="h-16 px-4 border-b border-slate-800/80 flex items-center gap-3">
          <div className="w-9 h-9 bg-[#0D1117] border border-[#31B8FF]/50 flex items-center justify-center relative neon-glow-blue">
            <Dna className="w-5 h-5 text-[#31B8FF]" aria-hidden="true" />
            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-[#39FF88]" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-xs font-bold tracking-widest text-slate-100 truncate">
              DNANALYZER
            </div>
            <div className="font-mono-tech text-[10px] text-[#31B8FF] tracking-wider uppercase">
              DP-BIOINF // v2.4
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const isDisabled = Boolean(item.requiresAnalysis && !hasAnalysis);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'w-full flex items-center justify-between px-3 py-2.5 text-left text-xs font-medium transition-colors border-l-2',
                  isActive
                    ? 'border-[#31B8FF] bg-[#31B8FF]/10 text-[#31B8FF]'
                    : isDisabled
                      ? 'border-transparent text-slate-600 hover:text-slate-400 hover:bg-slate-900/40'
                      : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-[#0D1117]',
                ].join(' ')}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={[
                      'w-4 h-4 shrink-0',
                      isActive ? 'text-[#31B8FF]' : isDisabled ? 'text-slate-600' : 'text-slate-500',
                    ].join(' ')}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {isDisabled && (
                  <span className="font-mono-tech text-[9px] uppercase px-1.5 py-0.5 border border-slate-800 text-slate-600">
                    WAIT
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / System Metadata */}
      <div className="p-4 border-t border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono-tech">
          <span className="text-slate-500">MAX SEQ LEN</span>
          <span className="text-[#39FF88]">200 NT</span>
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono-tech">
          <span className="text-slate-500">ALGORITHMS</span>
          <span className="text-slate-300">LCS / NW / LCSTR</span>
        </div>
        <div className="pt-1 border-t border-slate-800/60 text-[10px] text-slate-500 leading-relaxed">
          DAA Academic Bioinformatics Workbench. Client-side deterministic DP engine.
        </div>
      </div>
    </aside>
  );
};
