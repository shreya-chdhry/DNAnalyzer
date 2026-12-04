import { Download, FileSpreadsheet, ShieldCheck, X } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import type { FullAnalysisResult } from '../types';
import {
  formatMs,
  formatPct,
  generateCsvReport,
  generateTextReport,
  triggerDownload,
} from '../utils/formatting';

interface ReportModalProps {
  isOpen: boolean;
  analysis: FullAnalysisResult;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({ isOpen, analysis, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const {
    id,
    timestamp,
    labelA,
    labelB,
    seqA,
    seqB,
    lcs,
    needlemanWunsch: nw,
    mutations,
    conserved,
  } = analysis;

  const handleDownloadTxt = () => {
    triggerDownload(
      `${id}-scientific-report.txt`,
      generateTextReport(analysis),
      'text/plain;charset=utf-8'
    );
  };

  const handleDownloadCsv = () => {
    triggerDownload(
      `${id}-mutations.csv`,
      generateCsvReport(analysis),
      'text/csv;charset=utf-8'
    );
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="report-modal-title"
      className="m-auto w-[min(96vw,1000px)] max-h-[90vh] bg-[#050609] text-[#F0F6FC] border border-[#20BFFF]/50 glow-blue p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm overflow-hidden"
    >
      <div className="flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#030405] border-b border-white/15 flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="font-mono-tech text-[11px] text-[#20BFFF] uppercase tracking-widest">
              FULL SCIENTIFIC ANALYSIS REPORT // {id}
            </div>
            <h2 id="report-modal-title" className="font-display text-lg font-bold text-white">
              DYNAMIC PROGRAMMING SEQUENCE COMPARISON REPORT
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 border border-white/20 bg-[#07090D] text-slate-300 hover:border-[#FF4057] hover:text-[#FF4057] transition-colors cursor-pointer"
            aria-label="Close report modal"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* 1. Input Sequence Summary */}
          <div className="panel-black p-4 space-y-2 font-mono-tech">
            <div className="text-[#20BFFF] font-bold uppercase">1. Input Sequence Summary</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div className="p-3 bg-[#030405] border border-white/10">
                <div className="text-slate-400">
                  {labelA} ({seqA.length} nt)
                </div>
                <div className="text-white break-all mt-1">{seqA}</div>
              </div>
              <div className="p-3 bg-[#030405] border border-white/10">
                <div className="text-slate-400">
                  {labelB} ({seqB.length} nt)
                </div>
                <div className="text-white break-all mt-1">{seqB}</div>
              </div>
            </div>
            <div className="text-[11px] text-slate-500">
              Generated: {new Date(timestamp).toLocaleString()}
            </div>
          </div>

          {/* 2. LCS Recurrence & Result */}
          <div className="panel-black p-4 space-y-2">
            <div className="font-mono-tech text-[#39FF88] font-bold uppercase">
              2. LCS Recurrence &amp; Result
            </div>
            <div className="p-3 bg-[#030405] border border-white/10 font-mono-code text-[11px] text-slate-200">
              dp[i][j] = (A[i-1] === B[j-1]) ? 1 + dp[i-1][j-1] : max(dp[i-1][j], dp[i][j-1])
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono-tech pt-1">
              <div className="p-2.5 bg-[#030405] border border-white/10">
                <span className="text-slate-400 block">LCS LENGTH</span>
                <span className="text-[#39FF88] font-bold text-sm">{lcs.length} nt</span>
              </div>
              <div className="p-2.5 bg-[#030405] border border-white/10">
                <span className="text-slate-400 block">LCS SIMILARITY</span>
                <span className="text-[#39FF88] font-bold text-sm">
                  {formatPct(lcs.similarityPercent)}
                </span>
              </div>
              <div className="p-2.5 bg-[#030405] border border-white/10">
                <span className="text-slate-400 block">SUBSEQUENCE</span>
                <span className="text-white font-bold break-all">
                  {lcs.subsequence || '(none)'}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Needleman-Wunsch Scoring & Aligned Sequences */}
          <div className="panel-black p-4 space-y-2">
            <div className="font-mono-tech text-[#20BFFF] font-bold uppercase">
              3. Needleman–Wunsch Global Alignment
            </div>
            <div className="font-mono-tech text-slate-300">
              Scoring Parameters: Match = {nw.params.match >= 0 ? `+${nw.params.match}` : nw.params.match},
              Mismatch = {nw.params.mismatch}, Gap Penalty = {nw.params.gapPenalty} | Final Score:{' '}
              <span className="text-[#20BFFF] font-bold">{nw.score}</span> | Matches: {nw.matches},
              Mismatches: {nw.mismatches}, Gaps: {nw.gaps}
            </div>
            <div className="p-3 bg-[#030405] border border-white/10 font-mono-code text-[11px] space-y-1 overflow-x-auto">
              <div className="text-[#20BFFF] whitespace-nowrap">
                {labelA}: {nw.alignedA}
              </div>
              <div className="text-[#FF2D95] whitespace-nowrap">
                {labelB}: {nw.alignedB}
              </div>
            </div>
          </div>

          {/* 4. Mutation & Conserved Region Summaries */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="panel-black p-4 space-y-2 font-mono-tech">
              <div className="text-[#FF2D95] font-bold uppercase">4. Mutation Summary</div>
              <ul className="space-y-1 text-slate-300">
                <li>Substitutions: {mutations.totalSubstitutions}</li>
                <li>Total Gap Positions: {mutations.totalGapPositions}</li>
                <li>Insertion-like (vs {labelA}): {mutations.insertionLikeCount}</li>
                <li>Deletion-like (vs {labelA}): {mutations.deletionLikeCount}</li>
                <li>Grouped Gap Events: {mutations.gapEvents.length}</li>
              </ul>
            </div>

            <div className="panel-black p-4 space-y-2 font-mono-tech">
              <div className="text-[#A970FF] font-bold uppercase">5. Conserved Region Summary</div>
              <ul className="space-y-1 text-slate-300">
                <li>
                  Longest Contiguous Substring:{' '}
                  <span className="text-[#39FF88] font-bold break-all">
                    {conserved.substring || '(none)'}
                  </span>
                </li>
                <li>Length: {conserved.length} nt</li>
                <li>
                  Start in {labelA}: {conserved.startA >= 0 ? conserved.startA + 1 : 'N/A'} (1-based)
                </li>
                <li>
                  Start in {labelB}: {conserved.startB >= 0 ? conserved.startB + 1 : 'N/A'} (1-based)
                </li>
              </ul>
            </div>
          </div>

          {/* 5. Time & Space Complexity */}
          <div className="panel-black p-4 space-y-2 font-mono-tech">
            <div className="text-white font-bold uppercase">
              6. Algorithmic Complexity &amp; Measured Runtimes
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-300">
              <div className="p-2.5 bg-[#030405] border border-white/10">
                <div className="text-[#39FF88] font-bold">LCS</div>
                <div>Time: O(n · m) | Space: O(n · m)</div>
                <div className="text-slate-400">Runtime: {formatMs(lcs.executionTimeMs)}</div>
              </div>
              <div className="p-2.5 bg-[#030405] border border-white/10">
                <div className="text-[#20BFFF] font-bold">Needleman–Wunsch</div>
                <div>Time: O(n · m) | Space: O(n · m)</div>
                <div className="text-slate-400">Runtime: {formatMs(nw.executionTimeMs)}</div>
              </div>
              <div className="p-2.5 bg-[#030405] border border-white/10">
                <div className="text-[#A970FF] font-bold">Longest Common Substring</div>
                <div>Time: O(n · m) | Space: O(n · m)</div>
                <div className="text-slate-400">Runtime: {formatMs(conserved.executionTimeMs)}</div>
              </div>
            </div>
          </div>

          {/* 6. Interpretation & Methodological Limitations */}
          <div className="p-4 bg-[#030405] border border-white/15 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#39FF88] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5 text-slate-300 leading-relaxed">
              <div className="font-bold text-white">
                Short Scientific Interpretation &amp; Methodological Limitations
              </div>
              <p>
                {labelA} and {labelB} exhibit {formatPct(lcs.similarityPercent)} computational LCS
                similarity and a Needleman–Wunsch global alignment score of {nw.score} across{' '}
                {nw.columns.length} aligned columns, with a longest contiguous conserved segment of{' '}
                {conserved.length} nt.
              </p>
              <p className="text-slate-400">
                Limitations: Computational sequence similarity and pairwise alignment differences do
                not establish species identity, shared biological function, evolutionary ancestry, or
                clinical pathogenicity. Indel labels are reported relative to {labelA}.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#030405] border-t border-white/15 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-mono-tech font-bold border border-[#20BFFF] bg-[#20BFFF]/15 text-[#20BFFF] hover:bg-[#20BFFF]/25 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>DOWNLOAD TXT REPORT</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-mono-tech font-bold border border-[#39FF88] bg-[#39FF88]/15 text-[#39FF88] hover:bg-[#39FF88]/25 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>DOWNLOAD CSV DIFFERENCES</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-mono-tech border border-white/20 bg-[#07090D] text-slate-300 hover:text-white cursor-pointer"
          >
            CLOSE
          </button>
        </div>
      </div>
    </dialog>
  );
};
