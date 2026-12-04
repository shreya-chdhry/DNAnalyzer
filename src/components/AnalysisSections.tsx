import { AlertCircle, Check, Copy, Info } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { FullAnalysisResult, MutationCategory } from '../types';
import { formatMs, formatPct } from '../utils/formatting';

interface AnalysisSectionsProps {
  analysis: FullAnalysisResult;
}

type MutationFilter = 'ALL' | MutationCategory;

export const AnalysisSections: React.FC<AnalysisSectionsProps> = ({ analysis }) => {
  const { lcs, needlemanWunsch: nw, mutations, conserved, seqA, seqB, labelA, labelB } = analysis;

  const [copied, setCopied] = useState(false);
  const [mutFilter, setMutFilter] = useState<MutationFilter>('ALL');

  // Derive exact 0-based indices of LCS-matched nucleotides in Seq A and Seq B from tracebackPath
  const { lcsIndicesA, lcsIndicesB } = useMemo(() => {
    const setA = new Set<number>();
    const setB = new Set<number>();
    for (let k = 1; k < lcs.tracebackPath.length; k++) {
      const prev = lcs.tracebackPath[k - 1];
      const curr = lcs.tracebackPath[k];
      if (curr.row === prev.row + 1 && curr.col === prev.col + 1) {
        setA.add(curr.row - 1);
        setB.add(curr.col - 1);
      }
    }
    return { lcsIndicesA: setA, lcsIndicesB: setB };
  }, [lcs.tracebackPath]);

  const filteredMutations = useMemo(() => {
    if (mutFilter === 'ALL') return mutations.records;
    return mutations.records.filter((r) => r.category === mutFilter);
  }, [mutations.records, mutFilter]);

  const handleCopyAlignment = async () => {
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
      // Ignore if clipboard unavailable
    }
  };

  const getMutationBadge = (category: MutationCategory) => {
    if (category === 'Substitution') {
      return 'border-[#FF2D95] bg-[#FF2D95]/15 text-[#FF2D95]';
    }
    if (category === 'Insertion-like Difference') {
      return 'border-[#20BFFF] bg-[#20BFFF]/15 text-[#20BFFF]';
    }
    return 'border-[#FF4057] bg-[#FF4057]/15 text-[#FF4057]';
  };

  return (
    <div className="space-y-28 pt-10">
      {/* =====================================================================
          01. LCS SIMILARITY ANALYSIS
         ===================================================================== */}
      <section id="section-lcs" className="scroll-mt-20 pt-16 border-t border-white/15 space-y-8">
        <div className="space-y-1">
          <div className="font-mono-tech text-xs font-bold text-[#39FF88] uppercase tracking-widest">
            01 // LONGEST COMMON SUBSEQUENCE
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            LCS SIMILARITY ANALYSIS
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Hero Metric Left */}
          <div className="lg:col-span-4 panel-elevated p-6 border-l-4 border-l-[#39FF88] flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="font-mono-tech text-xs text-slate-400 uppercase font-bold">
                COMPUTATIONAL LCS SIMILARITY
              </div>
              <div className="font-sans text-5xl sm:text-6xl font-extrabold text-[#39FF88] text-glow-green">
                {formatPct(lcs.similarityPercent)}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-3 font-mono-tech text-xs">
              <div>
                <div className="text-slate-500">LCS LENGTH</div>
                <div className="text-lg font-bold text-white">{lcs.length} nt</div>
              </div>
              <div>
                <div className="text-slate-500">RUNTIME</div>
                <div className="text-lg font-bold text-[#20BFFF]">
                  {formatMs(lcs.executionTimeMs)}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 leading-relaxed flex items-start gap-2 pt-2 border-t border-white/10">
              <Info className="w-3.5 h-3.5 text-[#39FF88] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Educational common-subsequence metric (<code className="text-slate-200">LCS / max(|A|, |B|)</code>), not a standardized biological identity percentage.
              </span>
            </div>
          </div>

          {/* Reconstructed Subsequence & Highlighted Nucleotides Right */}
          <div className="lg:col-span-8 panel-black p-6 space-y-5">
            <div className="space-y-2">
              <div className="font-mono-tech text-xs font-bold text-slate-300 uppercase">
                RECONSTRUCTED COMMON SUBSEQUENCE ({lcs.length} NT)
              </div>
              <div className="p-3.5 bg-[#030405] border border-[#39FF88]/40 font-mono-code text-sm text-[#39FF88] break-all tracking-wider">
                {lcs.subsequence || '(No common subsequence)'}
              </div>
            </div>

            <div className="space-y-3">
              <div className="font-mono-tech text-[11px] text-slate-400 uppercase">
                COMMON NUCLEOTIDES HIGHLIGHTED IN INPUT SEQUENCES
              </div>

              <div className="space-y-1.5">
                <div className="font-mono-tech text-xs text-[#20BFFF] font-bold">{labelA}</div>
                <div className="flex flex-wrap gap-1 font-mono-code text-xs">
                  {Array.from(seqA).map((ch, idx) => {
                    const matched = lcsIndicesA.has(idx);
                    return (
                      <span
                        key={`lcs-a-${idx}`}
                        className={[
                          'w-6 h-6 flex items-center justify-center border',
                          matched
                            ? 'bg-[#39FF88]/25 border-[#39FF88] text-[#39FF88] font-bold'
                            : 'bg-[#030405] border-white/10 text-slate-600',
                        ].join(' ')}
                        title={`${labelA}[${idx + 1}] = ${ch}${matched ? ' (In LCS)' : ''}`}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono-tech text-xs text-[#FF2D95] font-bold">{labelB}</div>
                <div className="flex flex-wrap gap-1 font-mono-code text-xs">
                  {Array.from(seqB).map((ch, idx) => {
                    const matched = lcsIndicesB.has(idx);
                    return (
                      <span
                        key={`lcs-b-${idx}`}
                        className={[
                          'w-6 h-6 flex items-center justify-center border',
                          matched
                            ? 'bg-[#39FF88]/25 border-[#39FF88] text-[#39FF88] font-bold'
                            : 'bg-[#030405] border-white/10 text-slate-600',
                        ].join(' ')}
                        title={`${labelB}[${idx + 1}] = ${ch}${matched ? ' (In LCS)' : ''}`}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          02. GLOBAL SEQUENCE ALIGNMENT (NEEDLEMAN-WUNSCH)
         ===================================================================== */}
      <section id="section-alignment" className="scroll-mt-20 pt-16 border-t border-white/15 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="font-mono-tech text-xs font-bold text-[#20BFFF] uppercase tracking-widest">
              02 // NEEDLEMAN–WUNSCH ALGORITHM
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              GLOBAL SEQUENCE ALIGNMENT
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopyAlignment}
            className="self-start md:self-auto flex items-center gap-2 px-4 py-2 text-xs font-mono-tech font-bold border border-[#20BFFF] bg-[#20BFFF]/12 text-[#20BFFF] hover:bg-[#20BFFF]/22 glow-blue transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#39FF88]" aria-hidden="true" />
                <span className="text-[#39FF88]">ALIGNED SEQUENCES COPIED</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>COPY ALIGNED SEQUENCES</span>
              </>
            )}
          </button>
        </div>

        {/* Score + Breakdown Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="panel-elevated p-4 border-t-2 border-t-[#20BFFF]">
            <div className="font-mono-tech text-[11px] text-slate-400 font-bold">
              ALIGNMENT SCORE
            </div>
            <div className="font-sans text-3xl font-extrabold text-[#20BFFF] text-glow-blue mt-1">
              {nw.score > 0 ? `+${nw.score}` : nw.score}
            </div>
          </div>
          <div className="panel-black p-4 border-t-2 border-t-[#39FF88]">
            <div className="font-mono-tech text-[11px] text-slate-400 font-bold">
              EXACT MATCHES
            </div>
            <div className="font-sans text-3xl font-extrabold text-[#39FF88] mt-1">
              {nw.matches}
            </div>
          </div>
          <div className="panel-black p-4 border-t-2 border-t-[#FF2D95]">
            <div className="font-mono-tech text-[11px] text-slate-400 font-bold">
              MISMATCHES
            </div>
            <div className="font-sans text-3xl font-extrabold text-[#FF2D95] mt-1">
              {nw.mismatches}
            </div>
          </div>
          <div className="panel-black p-4 border-t-2 border-t-[#A970FF]">
            <div className="font-mono-tech text-[11px] text-slate-400 font-bold">
              GAP POSITIONS
            </div>
            <div className="font-sans text-3xl font-extrabold text-[#A970FF] mt-1">
              {nw.gaps}
            </div>
          </div>
        </div>

        {/* Alignment Grid + Legend */}
        <div className="panel-black p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono-tech">
            <div className="flex flex-wrap items-center gap-5">
              <span className="flex items-center gap-2 text-white font-bold">
                <span className="w-3.5 h-3.5 bg-[#39FF88]/25 border border-[#39FF88]" />
                MATCH ({nw.matches})
              </span>
              <span className="flex items-center gap-2 text-white font-bold">
                <span className="w-3.5 h-3.5 bg-[#FF2D95]/25 border border-[#FF2D95]" />
                MISMATCH ({nw.mismatches})
              </span>
              <span className="flex items-center gap-2 text-white font-bold">
                <span className="w-3.5 h-3.5 bg-[#20BFFF]/25 border border-[#20BFFF]" />
                GAP ({nw.gaps})
              </span>
            </div>
            <span className="text-slate-400">
              Scoring: Match {nw.params.match >= 0 ? `+${nw.params.match}` : nw.params.match} |
              Mismatch {nw.params.mismatch} | Gap {nw.params.gapPenalty}
            </span>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Global sequence alignment viewer"
            className="overflow-x-auto bg-[#030405] border border-white/15 p-4"
          >
            <div className="inline-flex flex-col gap-1.5 min-w-max font-mono-code text-xs">
              <div className="flex items-center">
                <div className="w-28 shrink-0 text-[10px] text-slate-500 pr-3">POSITION</div>
                <div className="flex gap-1">
                  {nw.columns.map((col) => (
                    <div
                      key={`pos-${col.index}`}
                      className="w-7 text-center text-[10px] text-slate-500"
                    >
                      {(col.index + 1) % 5 === 0 || col.index === 0 ? col.index + 1 : ''}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center">
                <div className="w-28 shrink-0 text-xs text-[#20BFFF] font-bold pr-3 truncate">
                  {labelA}
                </div>
                <div className="flex gap-1">
                  {nw.columns.map((col) => {
                    const cls =
                      col.type === 'match'
                        ? 'bg-[#39FF88]/20 border-[#39FF88]/80 text-[#39FF88]'
                        : col.type === 'mismatch'
                          ? 'bg-[#FF2D95]/20 border-[#FF2D95]/80 text-[#FF2D95]'
                          : 'bg-[#20BFFF]/20 border-[#20BFFF]/80 text-[#20BFFF]';
                    return (
                      <div
                        key={`al-a-${col.index}`}
                        className={`w-7 h-8 flex items-center justify-center border font-bold ${cls}`}
                      >
                        {col.charA}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center">
                <div className="w-28 shrink-0 text-[10px] text-slate-500 pr-3">MATCH / DIFF</div>
                <div className="flex gap-1">
                  {nw.columns.map((col) => {
                    const sym = col.type === 'match' ? '|' : col.type === 'mismatch' ? '×' : '·';
                    const color =
                      col.type === 'match'
                        ? 'text-[#39FF88]'
                        : col.type === 'mismatch'
                          ? 'text-[#FF2D95]'
                          : 'text-[#20BFFF]';
                    return (
                      <div
                        key={`al-m-${col.index}`}
                        className={`w-7 h-5 flex items-center justify-center font-bold ${color}`}
                      >
                        {sym}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center">
                <div className="w-28 shrink-0 text-xs text-[#FF2D95] font-bold pr-3 truncate">
                  {labelB}
                </div>
                <div className="flex gap-1">
                  {nw.columns.map((col) => {
                    const cls =
                      col.type === 'match'
                        ? 'bg-[#39FF88]/20 border-[#39FF88]/80 text-[#39FF88]'
                        : col.type === 'mismatch'
                          ? 'bg-[#FF2D95]/20 border-[#FF2D95]/80 text-[#FF2D95]'
                          : 'bg-[#20BFFF]/20 border-[#20BFFF]/80 text-[#20BFFF]';
                    return (
                      <div
                        key={`al-b-${col.index}`}
                        className={`w-7 h-8 flex items-center justify-center border font-bold ${cls}`}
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
      </section>

      {/* =====================================================================
          03. MUTATION / DIFFERENCE DETECTION
         ===================================================================== */}
      <section id="section-mutations" className="scroll-mt-20 pt-16 border-t border-white/15 space-y-8">
        <div className="space-y-1">
          <div className="font-mono-tech text-xs font-bold text-[#FF2D95] uppercase tracking-widest">
            03 // POSITIONAL DIFFERENCE MAPPING
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            MUTATION &amp; DIFFERENCE DETECTION
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Summary Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="panel-elevated p-5 border-l-4 border-l-[#FF2D95] space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="font-mono-tech text-xs text-slate-400 font-bold">
                  TOTAL DIFFERENCES
                </span>
                <span className="font-sans text-4xl font-extrabold text-[#FF2D95] text-glow-pink">
                  {mutations.totalSubstitutions + mutations.totalGapPositions}
                </span>
              </div>

              <div className="space-y-2 pt-3 border-t border-white/10 font-mono-tech text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-300">Substitutions</span>
                  <span className="text-[#FF2D95] font-bold">{mutations.totalSubstitutions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Insertion-like (vs {labelA})</span>
                  <span className="text-[#20BFFF] font-bold">{mutations.insertionLikeCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Deletion-like (vs {labelA})</span>
                  <span className="text-[#FF4057] font-bold">{mutations.deletionLikeCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Grouped Gap Events</span>
                  <span className="text-white font-bold">{mutations.gapEvents.length}</span>
                </div>
              </div>
            </div>

            <div className="panel-black p-4 flex items-start gap-2.5 border-l-2 border-l-[#A970FF]">
              <AlertCircle className="w-4 h-4 text-[#A970FF] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-slate-400 leading-relaxed">
                Pairwise alignment reports differences relative to{' '}
                <span className="font-mono-tech text-slate-200">{labelA}</span> and does not by
                itself establish the biological direction of an indel.
              </p>
            </div>
          </div>

          {/* Right Compact Position-Wise Difference Table */}
          <div className="lg:col-span-8 panel-black p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="font-sans text-xs font-bold text-white uppercase tracking-wide">
                POSITION-WISE DIFFERENCE TABLE ({filteredMutations.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'ALL',
                    'Substitution',
                    'Insertion-like Difference',
                    'Deletion-like Difference',
                  ] as MutationFilter[]
                ).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setMutFilter(opt)}
                    className={[
                      'px-2.5 py-1 text-[11px] font-sans border transition-colors cursor-pointer',
                      mutFilter === opt
                        ? 'border-[#FF2D95] bg-[#FF2D95]/15 text-[#FF2D95] font-bold'
                        : 'border-white/15 bg-[#030405] text-slate-400 hover:text-white',
                    ].join(' ')}
                  >
                    {opt === 'ALL' ? 'ALL' : opt.replace(' Difference', '').toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {filteredMutations.length === 0 ? (
              <div className="p-6 text-center font-sans text-xs text-slate-500 bg-[#030405] border border-white/10">
                No positional differences found for this category.
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-label="Position-wise mutation table"
                className="overflow-auto max-h-80 bg-[#030405] border border-white/10"
              >
                <table className="w-full text-left border-collapse font-sans text-xs">
                  <thead className="sticky top-0 bg-[#07090D] border-b border-white/15 text-[11px] text-slate-300">
                    <tr>
                      <th className="py-2.5 px-3">ALIGN POS</th>
                      <th className="py-2.5 px-3">POS A</th>
                      <th className="py-2.5 px-3">POS B</th>
                      <th className="py-2.5 px-3">CHANGE</th>
                      <th className="py-2.5 px-3">CATEGORY</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredMutations.map((rec) => (
                      <tr key={rec.id} className="hover:bg-white/[0.03]">
                        <td className="py-2 px-3 text-white font-bold">#{rec.alignmentPosition}</td>
                        <td className="py-2 px-3 text-slate-400">{rec.posA ?? '—'}</td>
                        <td className="py-2 px-3 text-slate-400">{rec.posB ?? '—'}</td>
                        <td className="py-2 px-3 font-mono-code font-bold">
                          <span className="text-[#20BFFF]">{rec.originalBase}</span>
                          <span className="text-slate-500 mx-1.5">→</span>
                          <span className="text-[#FF2D95]">{rec.comparedBase}</span>
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-0.5 border text-[10px] font-bold ${getMutationBadge(rec.category)}`}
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
      </section>

      {/* =====================================================================
          04. CONSERVED REGION ANALYSIS (LONGEST COMMON SUBSTRING)
         ===================================================================== */}
      <section id="section-conserved" className="scroll-mt-20 pt-16 border-t border-white/15 space-y-8">
        <div className="space-y-1">
          <div className="font-mono-tech text-xs font-bold text-[#A970FF] uppercase tracking-widest">
            04 // LONGEST COMMON SUBSTRING (DP)
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            CONSERVED REGION ANALYSIS
          </h2>
        </div>

        <div className="panel-elevated p-6 border-t-2 border-t-[#A970FF] space-y-6">
          {/* Top Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono-tech">
            <div className="md:col-span-2 p-4 bg-[#030405] border border-[#A970FF]/50 glow-violet">
              <div className="text-[11px] text-slate-400 font-bold">
                LONGEST CONTINUOUS SUBSTRING
              </div>
              <div className="font-mono-code text-lg font-bold text-[#39FF88] mt-1 break-all">
                {conserved.substring || '(None)'}
              </div>
            </div>

            <div className="p-4 bg-[#030405] border border-white/15">
              <div className="text-[11px] text-slate-400 font-bold">REGION LENGTH</div>
              <div className="font-sans text-3xl font-extrabold text-[#A970FF] mt-1">
                {conserved.length} <span className="text-sm">NT</span>
              </div>
            </div>

            <div className="p-4 bg-[#030405] border border-white/15 space-y-1">
              <div className="text-[11px] text-slate-400 font-bold">START POSITIONS (1-BASED)</div>
              <div className="text-xs text-slate-200 pt-1">
                {labelA}:{' '}
                <span className="text-[#20BFFF] font-bold">
                  {conserved.startA >= 0 ? conserved.startA + 1 : 'N/A'}
                </span>
              </div>
              <div className="text-xs text-slate-200">
                {labelB}:{' '}
                <span className="text-[#FF2D95] font-bold">
                  {conserved.startB >= 0 ? conserved.startB + 1 : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Highlighted Sequences */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="font-mono-tech text-xs text-[#20BFFF] font-bold">
                {labelA} — CONSERVED SEGMENT HIGHLIGHTED
              </div>
              <div className="flex flex-wrap gap-1 font-mono-code text-xs">
                {Array.from(seqA).map((ch, idx) => {
                  const inConserved =
                    conserved.startA >= 0 &&
                    idx >= conserved.startA &&
                    idx < conserved.startA + conserved.length;
                  return (
                    <span
                      key={`cons-a-${idx}`}
                      className={[
                        'w-6 h-6 flex items-center justify-center border',
                        inConserved
                          ? 'bg-[#A970FF]/30 border-[#A970FF] text-white font-bold glow-violet'
                          : 'bg-[#030405] border-white/10 text-slate-500',
                      ].join(' ')}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-mono-tech text-xs text-[#FF2D95] font-bold">
                {labelB} — CONSERVED SEGMENT HIGHLIGHTED
              </div>
              <div className="flex flex-wrap gap-1 font-mono-code text-xs">
                {Array.from(seqB).map((ch, idx) => {
                  const inConserved =
                    conserved.startB >= 0 &&
                    idx >= conserved.startB &&
                    idx < conserved.startB + conserved.length;
                  return (
                    <span
                      key={`cons-b-${idx}`}
                      className={[
                        'w-6 h-6 flex items-center justify-center border',
                        inConserved
                          ? 'bg-[#A970FF]/30 border-[#A970FF] text-white font-bold glow-violet'
                          : 'bg-[#030405] border-white/10 text-slate-500',
                      ].join(' ')}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 pt-2 border-t border-white/10">
            <strong className="text-slate-200">LCS vs. Longest Common Substring:</strong> LCS
            allows non-contiguous matching nucleotides, whereas Longest Common Substring requires an
            unbroken contiguous block (<code className="text-[#A970FF]">dp[i][j] = 0</code> on any
            mismatch).
          </div>
        </div>
      </section>
    </div>
  );
};
