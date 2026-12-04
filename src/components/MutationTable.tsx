import { AlertCircle } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { FullAnalysisResult, MutationCategory } from '../types';

interface MutationTableProps {
  analysis: FullAnalysisResult;
}

type FilterOption = 'ALL' | MutationCategory;

export const MutationTable: React.FC<MutationTableProps> = ({ analysis }) => {
  const { mutations, labelA, labelB } = analysis;
  const [filter, setFilter] = useState<FilterOption>('ALL');

  const filteredRecords = useMemo(() => {
    if (filter === 'ALL') return mutations.records;
    return mutations.records.filter((r) => r.category === filter);
  }, [mutations.records, filter]);

  const getBadgeStyle = (category: MutationCategory) => {
    if (category === 'Substitution') {
      return 'border-[#FF3D9A]/60 bg-[#FF3D9A]/15 text-[#FF3D9A]';
    }
    if (category === 'Insertion-like Difference') {
      return 'border-[#31B8FF]/60 bg-[#31B8FF]/15 text-[#31B8FF]';
    }
    return 'border-[#FF4D5A]/60 bg-[#FF4D5A]/15 text-[#FF4D5A]';
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sci-panel p-4">
          <div className="text-[11px] font-mono-tech text-slate-400">SUBSTITUTIONS</div>
          <div className="font-display text-2xl font-bold text-[#FF3D9A] mt-1">
            {mutations.totalSubstitutions}
          </div>
        </div>
        <div className="sci-panel p-4">
          <div className="text-[11px] font-mono-tech text-slate-400">TOTAL GAP POSITIONS</div>
          <div className="font-display text-2xl font-bold text-[#31B8FF] mt-1">
            {mutations.totalGapPositions}
          </div>
        </div>
        <div className="sci-panel p-4">
          <div className="text-[11px] font-mono-tech text-slate-400">
            INSERTION-LIKE (VS {labelA})
          </div>
          <div className="font-display text-2xl font-bold text-[#31B8FF] mt-1">
            {mutations.insertionLikeCount}
          </div>
        </div>
        <div className="sci-panel p-4">
          <div className="text-[11px] font-mono-tech text-slate-400">
            DELETION-LIKE (VS {labelA})
          </div>
          <div className="font-display text-2xl font-bold text-[#FF4D5A] mt-1">
            {mutations.deletionLikeCount}
          </div>
        </div>
      </div>

      {/* Scientific Caveat */}
      <div className="sci-panel px-4 py-3 flex items-start gap-2.5 border-l-2 border-l-[#A970FF]">
        <AlertCircle className="w-4 h-4 text-[#A970FF] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-slate-400 leading-relaxed">
          <strong className="text-slate-200 font-medium">Reference-Relative Labeling:</strong>{' '}
          Pairwise global alignment identifies positional differences between{' '}
          <span className="font-mono-tech text-slate-200">{labelA}</span> and{' '}
          <span className="font-mono-tech text-slate-200">{labelB}</span>, but does not establish
          the biological direction of an insertion or deletion without an outgroup. Gap positions
          are reported relative to <span className="font-mono-tech text-slate-200">{labelA}</span>.
        </p>
      </div>

      {/* Grouped Gap Events */}
      {mutations.gapEvents.length > 0 && (
        <div className="sci-panel p-5 space-y-3">
          <h3 className="font-display text-xs uppercase tracking-widest text-slate-100">
            GROUPED CONSECUTIVE GAP EVENTS ({mutations.gapEvents.length})
          </h3>
          <div
            tabIndex={0}
            role="region"
            aria-label="Grouped consecutive gap events table"
            className="overflow-x-auto max-h-60"
          >
            <table className="w-full text-left border-collapse font-mono-tech text-xs">
              <thead className="sticky top-0 bg-[#0D1117] border-b border-slate-800 text-[11px] text-slate-400">
                <tr>
                  <th className="py-2.5 px-3">EVENT #</th>
                  <th className="py-2.5 px-3">CATEGORY</th>
                  <th className="py-2.5 px-3">ALIGN SPAN</th>
                  <th className="py-2.5 px-3">LENGTH</th>
                  <th className="py-2.5 px-3">BASES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {mutations.gapEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#0D1117]/70">
                    <td className="py-2 px-3 text-slate-300">GAP-{ev.id}</td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-2 py-0.5 border text-[10px] ${getBadgeStyle(ev.category)}`}
                      >
                        {ev.category}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-300">
                      {ev.startAlignmentPos} – {ev.endAlignmentPos}
                    </td>
                    <td className="py-2 px-3 text-[#31B8FF]">{ev.length} nt</td>
                    <td className="py-2 px-3 text-slate-100 tracking-wider">{ev.bases}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detailed Position-by-Position Difference Table */}
      <div className="sci-panel p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-xs uppercase tracking-widest text-slate-100">
            POSITIONAL DIFFERENCE LOG ({filteredRecords.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                'ALL',
                'Substitution',
                'Insertion-like Difference',
                'Deletion-like Difference',
              ] as FilterOption[]
            ).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFilter(opt)}
                className={[
                  'px-2.5 py-1 text-[10px] font-mono-tech border transition-colors cursor-pointer',
                  filter === opt
                    ? 'border-[#31B8FF] bg-[#31B8FF]/15 text-[#31B8FF]'
                    : 'border-slate-800 bg-[#0D1117] text-slate-400 hover:text-slate-200',
                ].join(' ')}
              >
                {opt.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-6 text-center text-xs font-mono-tech text-slate-500 border border-slate-800/80 bg-[#050607]">
            No differences recorded for the selected category.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Detailed mutation and difference table"
            className="overflow-auto max-h-96 border border-slate-800/80"
          >
            <table className="w-full text-left border-collapse font-mono-tech text-xs">
              <thead className="sticky top-0 bg-[#0D1117] border-b border-slate-800 text-[11px] text-slate-400">
                <tr>
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">ALIGN POS</th>
                  <th className="py-2.5 px-3">POS ({labelA})</th>
                  <th className="py-2.5 px-3">POS ({labelB})</th>
                  <th className="py-2.5 px-3">REF (A)</th>
                  <th className="py-2.5 px-3">COMP (B)</th>
                  <th className="py-2.5 px-3">TRANSITION</th>
                  <th className="py-2.5 px-3">CATEGORY</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#0D1117]/80">
                    <td className="py-2 px-3 text-slate-500">{rec.id}</td>
                    <td className="py-2 px-3 text-slate-200">{rec.alignmentPosition}</td>
                    <td className="py-2 px-3 text-slate-400">{rec.posA ?? '—'}</td>
                    <td className="py-2 px-3 text-slate-400">{rec.posB ?? '—'}</td>
                    <td className="py-2 px-3 font-bold text-[#31B8FF]">{rec.originalBase}</td>
                    <td className="py-2 px-3 font-bold text-[#A970FF]">{rec.comparedBase}</td>
                    <td className="py-2 px-3 text-slate-200">{rec.notation}</td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-2 py-0.5 border text-[10px] ${getBadgeStyle(rec.category)}`}
                      >
                        {rec.category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
