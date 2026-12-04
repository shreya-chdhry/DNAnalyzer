import { Network, Plus, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { computePairwiseLCSMatrix } from '../algorithms/sequenceAnalysis';
import { SAMPLE_DATASETS } from '../utils/samples';
import { validateSequence } from '../utils/validation';

interface SeqEntry {
  id: string;
  label: string;
  sequence: string;
}

const INITIAL_ENTRIES: SeqEntry[] = [
  { id: 'm1', label: 'SEQ-1', sequence: SAMPLE_DATASETS[0].sequenceA },
  { id: 'm2', label: 'SEQ-2', sequence: SAMPLE_DATASETS[0].sequenceB },
  { id: 'm3', label: 'SEQ-3', sequence: SAMPLE_DATASETS[1].sequenceA.slice(0, 24) },
];

export const MultiCompareMatrix: React.FC = () => {
  const [entries, setEntries] = useState<SeqEntry[]>(INITIAL_ENTRIES);

  const validations = useMemo(
    () => entries.map((e) => validateSequence(e.sequence, e.label)),
    [entries]
  );

  const allValid = validations.every((v) => v.isValid);

  const matrix = useMemo(() => {
    if (!allValid) return null;
    return computePairwiseLCSMatrix(
      entries.map((e, idx) => ({
        label: e.label || `SEQ-${idx + 1}`,
        sequence: validations[idx].cleaned,
      }))
    );
  }, [allValid, entries, validations]);

  const handleAdd = () => {
    if (entries.length >= 4) return;
    setEntries((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        label: `SEQ-${prev.length + 1}`,
        sequence: SAMPLE_DATASETS[1].sequenceB.slice(0, 24),
      },
    ]);
  };

  const handleRemove = (id: string) => {
    if (entries.length <= 2) return;
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const getHeatColor = (pct: number) => {
    if (pct >= 90) return 'bg-[#39FF88]/25 border-[#39FF88]/60 text-[#39FF88]';
    if (pct >= 70) return 'bg-[#31B8FF]/20 border-[#31B8FF]/50 text-[#31B8FF]';
    if (pct >= 50) return 'bg-[#A970FF]/20 border-[#A970FF]/50 text-[#A970FF]';
    return 'bg-[#FF3D9A]/15 border-[#FF3D9A]/50 text-[#FF3D9A]';
  };

  return (
    <div className="space-y-6">
      <div className="sci-panel p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Network className="w-4 h-4 text-[#A970FF]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xs uppercase tracking-widest text-slate-100">
                MULTIPLE SEQUENCE PAIRWISE LCS MATRIX (2–4 SEQUENCES)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Computes pairwise LCS similarity across 2 to 4 sequences. This is a computational
                similarity heatmap, not a phylogenetic tree.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={entries.length >= 4}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-tech border border-[#31B8FF] bg-[#31B8FF]/15 text-[#31B8FF] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ADD SEQUENCE ({entries.length}/4)</span>
          </button>
        </div>

        {/* Sequence Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {entries.map((entry, idx) => {
            const val = validations[idx];
            return (
              <div key={entry.id} className="p-3 bg-[#050607] border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={entry.label}
                    onChange={(e) =>
                      setEntries((prev) =>
                        prev.map((item) =>
                          item.id === entry.id ? { ...item, label: e.target.value } : item
                        )
                      )
                    }
                    className="w-28 px-2 py-1 text-xs font-mono-tech bg-[#0D1117] border border-slate-700 text-slate-200 focus:outline-none focus:border-[#31B8FF]"
                    aria-label={`Sequence ${idx + 1} label`}
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono-tech text-slate-400">
                      {val.length} nt
                    </span>
                    {entries.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemove(entry.id)}
                        className="p-1 text-slate-500 hover:text-[#FF4D5A] cursor-pointer"
                        aria-label={`Remove ${entry.label}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  value={entry.sequence}
                  onChange={(e) =>
                    setEntries((prev) =>
                      prev.map((item) =>
                        item.id === entry.id ? { ...item, sequence: e.target.value } : item
                      )
                    )
                  }
                  spellCheck={false}
                  className="w-full px-2.5 py-1.5 text-xs font-mono-tech bg-[#090B10] border border-slate-700 text-slate-100 focus:outline-none focus:border-[#31B8FF]"
                  aria-label={`Sequence ${idx + 1} nucleotides`}
                />
                {val.error && (
                  <div className="text-[11px] font-mono-tech text-[#FF4D5A]">{val.error}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Heatmap Matrix */}
      {matrix && (
        <div className="sci-panel-elevated p-5 space-y-4">
          <h3 className="font-display text-xs uppercase tracking-widest text-slate-100">
            PAIRWISE LCS SIMILARITY HEATMAP (%)
          </h3>
          <div className="overflow-x-auto">
            <table className="border-collapse font-mono-tech text-xs">
              <thead>
                <tr>
                  <th className="p-3 border border-slate-800 bg-[#050607] text-slate-500">
                    PAIRWISE
                  </th>
                  {entries.map((e) => (
                    <th
                      key={`h-${e.id}`}
                      className="p-3 border border-slate-800 bg-[#0D1117] text-[#31B8FF] min-w-[110px]"
                    >
                      {e.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, i) => (
                  <tr key={entries[i].id}>
                    <th className="p-3 border border-slate-800 bg-[#0D1117] text-[#A970FF] text-left">
                      {entries[i].label}
                    </th>
                    {row.map((cell, j) => (
                      <td
                        key={`${i}-${j}`}
                        className={`p-3 border text-center ${getHeatColor(cell.similarityPercent)}`}
                      >
                        <div className="font-bold">{cell.similarityPercent.toFixed(1)}%</div>
                        <div className="text-[10px] opacity-80">LCS: {cell.lcsLength} nt</div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
