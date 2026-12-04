import type { DPStep, LCSResult, MatrixCoord } from '../types';

/**
 * Computes the Longest Common Subsequence (LCS) of two DNA sequences
 * using bottom-up Dynamic Programming (tabulation) and backtracking.
 *
 * Time Complexity:  O(n * m)
 * Space Complexity: O(n * m)
 */
export function computeLCS(seqA: string, seqB: string): LCSResult {
  const startTime = performance.now();
  const n = seqA.length;
  const m = seqB.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(0)
  );
  const steps: DPStep[] = [];
  let stepIndex = 0;

  // Record base-case initialization for row 0 and col 0
  steps.push({
    stepIndex: stepIndex++,
    row: 0,
    col: 0,
    value: 0,
    operation: 'init',
    predecessors: [],
    formula: 'dp[0][0] = 0',
    explanation: 'Base case: empty prefix of Sequence A vs empty prefix of Sequence B has LCS length 0.',
  });

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const charA = seqA[i - 1];
      const charB = seqB[j - 1];

      if (charA === charB) {
        const diagVal = dp[i - 1][j - 1];
        const value = 1 + diagVal;
        dp[i][j] = value;

        steps.push({
          stepIndex: stepIndex++,
          row: i,
          col: j,
          value,
          operation: 'lcs_match',
          predecessors: [
            { row: i - 1, col: j - 1, label: `dp[${i - 1}][${j - 1}]`, value: diagVal },
          ],
          formula: `1 + dp[${i - 1}][${j - 1}] = 1 + ${diagVal} = ${value}`,
          explanation: `Character Match (${charA} === ${charB}): extend diagonal subproblem dp[${i - 1}][${j - 1}] by 1.`,
        });
      } else {
        const upVal = dp[i - 1][j];
        const leftVal = dp[i][j - 1];
        const value = Math.max(upVal, leftVal);
        dp[i][j] = value;

        steps.push({
          stepIndex: stepIndex++,
          row: i,
          col: j,
          value,
          operation: 'lcs_mismatch',
          predecessors: [
            { row: i - 1, col: j, label: `dp[${i - 1}][${j}]`, value: upVal },
            { row: i, col: j - 1, label: `dp[${i}][${j - 1}]`, value: leftVal },
          ],
          formula: `max(dp[${i - 1}][${j}], dp[${i}][${j - 1}]) = max(${upVal}, ${leftVal}) = ${value}`,
          explanation: `Mismatch (${charA} !== ${charB}): take maximum of upper cell dp[${i - 1}][${j}] (${upVal}) and left cell dp[${i}][${j - 1}] (${leftVal}).`,
        });
      }
    }
  }

  // Backtrack from dp[n][m] to reconstruct the LCS string
  const lcsChars: string[] = [];
  const tracebackPath: MatrixCoord[] = [{ row: n, col: m }];
  let i = n;
  let j = m;

  while (i > 0 && j > 0) {
    if (seqA[i - 1] === seqB[j - 1]) {
      lcsChars.push(seqA[i - 1]);
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
    tracebackPath.push({ row: i, col: j });
  }

  tracebackPath.reverse();
  const subsequence = lcsChars.reverse().join('');
  const length = dp[n][m];
  const maxLen = Math.max(n, m);
  const similarityPercent = maxLen > 0 ? (length / maxLen) * 100 : 0;
  const executionTimeMs = performance.now() - startTime;

  return {
    length,
    subsequence,
    similarityPercent,
    matrix: dp,
    steps,
    tracebackPath,
    executionTimeMs,
  };
}
