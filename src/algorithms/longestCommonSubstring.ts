import type { ConservedMatch, LongestCommonSubstringResult } from '../types';

/**
 * Computes the Longest Common Substring (contiguous conserved region)
 * between two DNA sequences using Dynamic Programming.
 *
 * Recurrence:
 *   if A[i-1] === B[j-1]: dp[i][j] = 1 + dp[i-1][j-1]
 *   else: dp[i][j] = 0
 *
 * Time Complexity:  O(n * m)
 * Space Complexity: O(n * m)
 */
export function computeLongestCommonSubstring(
  seqA: string,
  seqB: string
): LongestCommonSubstringResult {
  const startTime = performance.now();
  const n = seqA.length;
  const m = seqB.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(0)
  );

  let maxLength = 0;
  let endIndexA = 0;
  let endIndexB = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (seqA[i - 1] === seqB[j - 1]) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
        if (dp[i][j] > maxLength) {
          maxLength = dp[i][j];
          endIndexA = i;
          endIndexB = j;
        }
      } else {
        dp[i][j] = 0;
      }
    }
  }

  const allMaxMatches: ConservedMatch[] = [];
  if (maxLength > 0) {
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (dp[i][j] === maxLength) {
          const startA = i - maxLength;
          const startB = j - maxLength;
          allMaxMatches.push({
            substring: seqA.slice(startA, i),
            length: maxLength,
            startA,
            startB,
          });
        }
      }
    }
  }

  const startA = maxLength > 0 ? endIndexA - maxLength : -1;
  const startB = maxLength > 0 ? endIndexB - maxLength : -1;
  const substring = maxLength > 0 ? seqA.slice(startA, endIndexA) : '';
  const executionTimeMs = performance.now() - startTime;

  return {
    substring,
    length: maxLength,
    startA,
    startB,
    allMaxMatches,
    matrix: dp,
    executionTimeMs,
  };
}
