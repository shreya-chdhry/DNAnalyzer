import { Download, FileSpreadsheet, FileText, ShieldCheck } from 'lucide-react';
import React from 'react';
import type { FullAnalysisResult } from '../types';
import {
  formatMs,
  formatPct,
  generateCsvReport,
  generateTextReport,
  triggerDownload,
} from '../utils/formatting';

interface AnalysisSummaryProps {
  analysis: FullAnalysisResult;
}

export const AnalysisSummary: React.FC<AnalysisSummaryProps> = ({ analysis }) => {
  const {
    id,
    timestamp,
    labelA,
    labelB,
    seqA,
    seqB,
    lcs,
    needlemanWunsch: nw,
    conserved,
    mutations,
    statsA,
    statsB,
  } = analysis;

  const handleDownloadTxt = () => {
    const txt = generateTextReport(analysis);
    triggerDownload(`${id}-scientific-report.txt`, txt, 'text/plain;charset=utf-8');
  };

  const handleDownloadCsv = () => {
    const csv = generateCsvReport(analysis);
    triggerDownload(`${id}-mutations.csv`, csv, 'text/csv;charset=utf-8');
  };

  const gcDelta = Math.abs(statsA.gcContent - statsB.gcContent);

  return (
    <div className="space-y-6">
      {/* Header + Export Actions */}
      <div className="sci-panel-elevated p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#31B8FF]" aria-hidden="true" />
            <h2 className="font-display text-xs uppercase tracking-widest text-slate-100">
              SCIENTIFIC ANALYSIS REPORT // {id}
            </h2>
          </div>
          <p className="text-xs font-mono-tech text-slate-400 mt-1">
            Generated: {new Date(timestamp).toLocaleString()} | Pair: {labelA} ({seqA.length} nt)
            vs {labelB} ({seqB.length} nt)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono-tech border border-[#31B8FF] bg-[#31B8FF]/15 text-[#31B8FF] hover:bg-[#31B8FF]/25 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>EXPORT TXT REPORT</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono-tech border border-[#39FF88] bg-[#39FF88]/15 text-[#39FF88] hover:bg-[#39FF88]/25 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>EXPORT MUTATIONS CSV</span>
          </button>
        </div>
      </div>

      {/* 9-Point Structured Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono-tech text-xs">
        <div className="sci-panel p-4 space-y-1">
          <div className="text-[10px] text-slate-500">1. LCS SIMILARITY</div>
          <div className="text-lg font-bold text-[#39FF88]">{formatPct(lcs.similarityPercent)}</div>
          <div className="text-slate-400">
            LCS Length: {lcs.length} nt | Runtime: {formatMs(lcs.executionTimeMs)}
          </div>
        </div>

        <div className="sci-panel p-4 space-y-1">
          <div className="text-[10px] text-slate-500">2. GLOBAL ALIGNMENT SCORE</div>
          <div className="text-lg font-bold text-[#31B8FF]">
            {nw.score >= 0 ? `+${nw.score}` : nw.score}
          </div>
          <div className="text-slate-400">
            Identity: {formatPct(nw.identityPercent)} | Runtime: {formatMs(nw.executionTimeMs)}
          </div>
        </div>

        <div className="sci-panel p-4 space-y-1">
          <div className="text-[10px] text-slate-500">3. EXACT ALIGNED MATCHES</div>
          <div className="text-lg font-bold text-[#39FF88]">{nw.matches}</div>
          <div className="text-slate-400">Out of {nw.columns.length} alignment columns</div>
        </div>

        <div className="sci-panel p-4 space-y-1">
          <div className="text-[10px] text-slate-500">4. MISMATCHES (SUBSTITUTIONS)</div>
          <div className="text-lg font-bold text-[#FF3D9A]">{nw.mismatches}</div>
          <div className="text-slate-400">Positional nucleotide substitutions</div>
        </div>

        <div className="sci-panel p-4 space-y-1">
          <div className="text-[10px] text-slate-500">5. GAP POSITIONS &amp; EVENTS</div>
          <div className="text-lg font-bold text-[#31B8FF]">
            {mutations.totalGapPositions} pos / {mutations.gapEvents.length} events
          </div>
          <div className="text-slate-400">
            Ins-like: {mutations.insertionLikeCount} | Del-like: {mutations.deletionLikeCount}
          </div>
        </div>

        <div className="sci-panel p-4 space-y-1">
          <div className="text-[10px] text-slate-500">6. LONGEST CONSERVED SUBSTRING</div>
          <div className="text-lg font-bold text-[#A970FF]">{conserved.length} nt</div>
          <div className="text-slate-400 truncate">
            {conserved.substring || 'None'} (Start A:{' '}
            {conserved.startA >= 0 ? conserved.startA + 1 : '—'}, B:{' '}
            {conserved.startB >= 0 ? conserved.startB + 1 : '—'})
          </div>
        </div>

        <div className="sci-panel p-4 space-y-1">
          <div className="text-[10px] text-slate-500">7. GC CONTENT (A vs B)</div>
          <div className="text-sm font-bold text-[#39FF88]">
            {labelA}: {formatPct(statsA.gcContent)} | {labelB}: {formatPct(statsB.gcContent)}
          </div>
          <div className="text-slate-400">Absolute GC divergence: {formatPct(gcDelta)}</div>
        </div>

        <div className="sci-panel p-4 space-y-1">
          <div className="text-[10px] text-slate-500">8. AT CONTENT (A vs B)</div>
          <div className="text-sm font-bold text-[#FF3D9A]">
            {labelA}: {formatPct(statsA.atContent)} | {labelB}: {formatPct(statsB.atContent)}
          </div>
          <div className="text-slate-400">Complementary to GC% across A/T/G/C</div>
        </div>

        <div className="sci-panel p-4 space-y-1">
          <div className="text-[10px] text-slate-500">9. TOTAL COMPUTE LATENCY</div>
          <div className="text-lg font-bold text-slate-100">
            {formatMs(lcs.executionTimeMs + nw.executionTimeMs + conserved.executionTimeMs)}
          </div>
          <div className="text-slate-400">Combined LCS + NW + LCSubstring</div>
        </div>
      </div>

      {/* Dynamic Observations */}
      <div className="sci-panel p-5 space-y-3">
        <h3 className="font-display text-xs uppercase tracking-widest text-slate-100">
          OBSERVATIONS &amp; SCIENTIFIC SCOPE
        </h3>
        <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-5">
          <li>
            Sequence <span className="font-mono-tech text-[#31B8FF]">{labelA}</span> ({seqA.length}{' '}
            nt) and <span className="font-mono-tech text-[#A970FF]">{labelB}</span> ({seqB.length}{' '}
            nt) share a Longest Common Subsequence of{' '}
            <span className="font-mono-tech text-[#39FF88]">{lcs.length}</span> nucleotides (
            {formatPct(lcs.similarityPercent)} educational LCS similarity).
          </li>
          <li>
            Under Needleman–Wunsch global alignment (Match={nw.params.match}, Mismatch=
            {nw.params.mismatch}, Gap={nw.params.gapPenalty}), the optimal alignment spans{' '}
            {nw.columns.length} columns with {nw.matches} exact matches, {nw.mismatches}{' '}
            substitutions, and {nw.gaps} gap positions grouped into {mutations.gapEvents.length}{' '}
            contiguous gap event(s).
          </li>
          <li>
            The longest contiguous conserved region is{' '}
            <span className="font-mono-tech text-[#A970FF]">{conserved.length} nt</span>
            {conserved.length > 0
              ? ` (${conserved.substring}), starting at 1-based position ${conserved.startA + 1} in ${labelA} and ${conserved.startB + 1} in ${labelB}.`
              : '.'}
          </li>
          <li>
            Nucleotide composition shows a GC content difference of {formatPct(gcDelta)} between
            the two samples.
          </li>
        </ul>

        <div className="mt-4 p-3 bg-[#050607] border border-slate-800 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#39FF88] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200 font-medium">
              Computational vs. Biological Interpretation:
            </strong>{' '}
            These metrics quantify mathematical string similarity and positional alignment
            differences. They do not establish species membership, shared biological function,
            confirm evolutionary ancestry, or imply clinical pathogenicity.
          </p>
        </div>
      </div>
    </div>
  );
};
