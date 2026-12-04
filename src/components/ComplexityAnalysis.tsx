import { Cpu } from 'lucide-react';
import React from 'react';
import type { FullAnalysisResult } from '../types';
import { formatMs } from '../utils/formatting';

interface ComplexityAnalysisProps {
  analysis: FullAnalysisResult | null;
}

export const ComplexityAnalysis: React.FC<ComplexityAnalysisProps> = ({ analysis }) => {
  const n = analysis?.seqA.length ?? 0;
  const m = analysis?.seqB.length ?? 0;

  return (
    <div className="space-y-6">
      {/* Asymptotic Complexity Table */}
      <div className="sci-panel-elevated p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <Cpu className="w-4 h-4 text-[#31B8FF]" aria-hidden="true" />
          <h2 className="font-display text-xs uppercase tracking-widest text-slate-100">
            ASYMPTOTIC COMPLEXITY &amp; MEASURED EXECUTION TIME
          </h2>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Algorithm complexity comparison table"
          className="overflow-x-auto"
        >
          <table className="w-full text-left border-collapse font-mono-tech text-xs">
            <thead className="bg-[#050607] border-b border-slate-800 text-[11px] text-slate-400">
              <tr>
                <th className="py-2.5 px-3">ALGORITHM</th>
                <th className="py-2.5 px-3">TIME COMPLEXITY</th>
                <th className="py-2.5 px-3">SPACE COMPLEXITY</th>
                <th className="py-2.5 px-3">MATRIX DIMENSIONS</th>
                <th className="py-2.5 px-3">MEASURED RUNTIME</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              <tr className="hover:bg-[#0D1117]">
                <td className="py-3 px-3 text-[#39FF88] font-bold">
                  Longest Common Subsequence (LCS)
                </td>
                <td className="py-3 px-3 text-slate-200">O(n · m)</td>
                <td className="py-3 px-3 text-slate-200">O(n · m)</td>
                <td className="py-3 px-3 text-slate-400">
                  {analysis ? `${n + 1} × ${m + 1} (${(n + 1) * (m + 1)} cells)` : '(n+1) × (m+1)'}
                </td>
                <td className="py-3 px-3 text-[#39FF88]">
                  {analysis ? formatMs(analysis.lcs.executionTimeMs) : 'Run analysis'}
                </td>
              </tr>
              <tr className="hover:bg-[#0D1117]">
                <td className="py-3 px-3 text-[#31B8FF] font-bold">
                  Needleman–Wunsch Global Alignment
                </td>
                <td className="py-3 px-3 text-slate-200">O(n · m)</td>
                <td className="py-3 px-3 text-slate-200">O(n · m)</td>
                <td className="py-3 px-3 text-slate-400">
                  {analysis ? `${n + 1} × ${m + 1} (${(n + 1) * (m + 1)} cells)` : '(n+1) × (m+1)'}
                </td>
                <td className="py-3 px-3 text-[#31B8FF]">
                  {analysis ? formatMs(analysis.needlemanWunsch.executionTimeMs) : 'Run analysis'}
                </td>
              </tr>
              <tr className="hover:bg-[#0D1117]">
                <td className="py-3 px-3 text-[#A970FF] font-bold">
                  Longest Common Substring
                </td>
                <td className="py-3 px-3 text-slate-200">O(n · m)</td>
                <td className="py-3 px-3 text-slate-200">O(n · m)</td>
                <td className="py-3 px-3 text-slate-400">
                  {analysis ? `${n + 1} × ${m + 1} (${(n + 1) * (m + 1)} cells)` : '(n+1) × (m+1)'}
                </td>
                <td className="py-3 px-3 text-[#A970FF]">
                  {analysis ? formatMs(analysis.conserved.executionTimeMs) : 'Run analysis'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-400">
          Note: Measured runtime reflects actual client-side execution in milliseconds for the
          current input; asymptotic Big-O bounds describe growth as sequence lengths{' '}
          <span className="font-mono-tech text-slate-200">n</span> and{' '}
          <span className="font-mono-tech text-slate-200">m</span> scale.
        </p>
      </div>

      {/* DAA Core Concepts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="sci-panel p-4 space-y-2">
          <div className="font-display text-xs text-[#39FF88] uppercase">
            1. OPTIMAL SUBSTRUCTURE
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            An optimal alignment or LCS of prefixes <span className="font-mono-tech">A[1..i]</span>{' '}
            and <span className="font-mono-tech">B[1..j]</span> contains optimal solutions to
            smaller prefix subproblems <span className="font-mono-tech">(i-1, j-1)</span>,{' '}
            <span className="font-mono-tech">(i-1, j)</span>, and{' '}
            <span className="font-mono-tech">(i, j-1)</span>.
          </p>
        </div>

        <div className="sci-panel p-4 space-y-2">
          <div className="font-display text-xs text-[#31B8FF] uppercase">
            2. OVERLAPPING SUBPROBLEMS
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Naive recursion recomputes the same prefix pairs exponentially many times. Storing
            each <span className="font-mono-tech">dp[i][j]</span> once reduces complexity from
            exponential <span className="font-mono-tech">O(2^(n+m))</span> to polynomial{' '}
            <span className="font-mono-tech">O(n·m)</span>.
          </p>
        </div>

        <div className="sci-panel p-4 space-y-2">
          <div className="font-display text-xs text-[#A970FF] uppercase">
            3. (n + 1) × (m + 1) DIMENSIONS
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Row <span className="font-mono-tech">0</span> and Column{' '}
            <span className="font-mono-tech">0</span> represent the empty prefix{' '}
            <span className="font-mono-tech">ε</span>. They encode base cases (0 for LCS;
            cumulative gap penalties <span className="font-mono-tech">k × gap</span> for
            Needleman–Wunsch).
          </p>
        </div>

        <div className="sci-panel p-4 space-y-2">
          <div className="font-display text-xs text-[#39FF88] uppercase">
            4. BOTTOM-UP TABULATION
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            The matrix is populated iteratively row-by-row from{' '}
            <span className="font-mono-tech">dp[0][0]</span> to{' '}
            <span className="font-mono-tech">dp[n][m]</span>, guaranteeing every predecessor cell is
            resolved before it is read.
          </p>
        </div>

        <div className="sci-panel p-4 space-y-2">
          <div className="font-display text-xs text-[#FF3D9A] uppercase">
            5. BACKTRACKING / TRACEBACK
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            After tabulation, tracing pointers from <span className="font-mono-tech">dp[n][m]</span>{' '}
            back to <span className="font-mono-tech">dp[0][0]</span> reconstructs the actual LCS
            or aligned sequences in <span className="font-mono-tech">O(n + m)</span> time.
          </p>
        </div>

        <div className="sci-panel p-4 space-y-2">
          <div className="font-display text-xs text-[#31B8FF] uppercase">
            6. WHY DP APPLIES HERE
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Both sequence alignment and subsequence extraction exhibit strict prefix-based
            optimal substructure and a small <span className="font-mono-tech">(n+1)×(m+1)</span>{' '}
            state space, making Dynamic Programming exact and deterministic.
          </p>
        </div>
      </div>
    </div>
  );
};
