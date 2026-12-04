import type {
  AlignmentColumn,
  DPStep,
  MatrixCoord,
  NWDirection,
  NeedlemanWunschResult,
  ScoringParams,
} from '../types';

export const DEFAULT_SCORING_PARAMS: ScoringParams = {
  match: 2,
  mismatch: -1,
  gapPenalty: -2,
};

/**
 * Computes optimal global alignment of two DNA sequences using
 * the Needleman-Wunsch Dynamic Programming algorithm.
 *
 * Time Complexity:  O(n * m)
 * Space Complexity: O(n * m)
 */
export function computeNeedlemanWunsch(
  seqA: string,
  seqB: string,
  params: ScoringParams = DEFAULT_SCORING_PARAMS
): NeedlemanWunschResult {
  const startTime = performance.now();
  const { match, mismatch, gapPenalty } = params;
  const n = seqA.length;
  const m = seqB.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(0)
  );
  const traceback: NWDirection[][] = Array.from({ length: n + 1 }, () =>
    new Array<NWDirection>(m + 1).fill('none')
  );
  const steps: DPStep[] = [];
  let stepIndex = 0;

  // Initialization: dp[0][0] = 0
  steps.push({
    stepIndex: stepIndex++,
    row: 0,
    col: 0,
    value: 0,
    operation: 'init',
    predecessors: [],
    formula: 'dp[0][0] = 0',
    explanation: 'Origin cell initialized to 0 for global alignment.',
  });

  // First column: dp[i][0] = i * gapPenalty
  for (let i = 1; i <= n; i++) {
    dp[i][0] = i * gapPenalty;
    traceback[i][0] = 'up';
    steps.push({
      stepIndex: stepIndex++,
      row: i,
      col: 0,
      value: dp[i][0],
      operation: 'init',
      predecessors: [{ row: i - 1, col: 0, label: `dp[${i - 1}][0]`, value: dp[i - 1][0] }],
      formula: `${i} * (${gapPenalty}) = ${dp[i][0]}`,
      explanation: `Boundary initialization: aligning ${i} leading base(s) of Sequence A against gaps.`,
    });
  }

  // First row: dp[0][j] = j * gapPenalty
  for (let j = 1; j <= m; j++) {
    dp[0][j] = j * gapPenalty;
    traceback[0][j] = 'left';
    steps.push({
      stepIndex: stepIndex++,
      row: 0,
      col: j,
      value: dp[0][j],
      operation: 'init',
      predecessors: [{ row: 0, col: j - 1, label: `dp[0][${j - 1}]`, value: dp[0][j - 1] }],
      formula: `${j} * (${gapPenalty}) = ${dp[0][j]}`,
      explanation: `Boundary initialization: aligning ${j} leading base(s) of Sequence B against gaps.`,
    });
  }

  // Fill scoring matrix
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const charA = seqA[i - 1];
      const charB = seqB[j - 1];
      const isMatch = charA === charB;
      const subScore = isMatch ? match : mismatch;

      const diagScore = dp[i - 1][j - 1] + subScore;
      const upScore = dp[i - 1][j] + gapPenalty;
      const leftScore = dp[i][j - 1] + gapPenalty;

      const bestScore = Math.max(diagScore, upScore, leftScore);
      dp[i][j] = bestScore;

      let dir: NWDirection;
      let operation: DPStep['operation'];
      let explanation: string;

      // Deterministic tie-breaking: diagonal > up > left
      if (bestScore === diagScore) {
        dir = 'diag';
        operation = isMatch ? 'match' : 'mismatch';
        explanation = isMatch
          ? `Match (${charA} === ${charB}, +${match}): diagonal transition yields ${diagScore} (up: ${upScore}, left: ${leftScore}).`
          : `Mismatch (${charA} !== ${charB}, ${mismatch}): diagonal substitution yields ${diagScore} (up: ${upScore}, left: ${leftScore}).`;
      } else if (bestScore === upScore) {
        dir = 'up';
        operation = 'gap_up';
        explanation = `Gap in Sequence B (align ${charA} with '-', ${gapPenalty}): upper transition yields ${upScore} (diag: ${diagScore}, left: ${leftScore}).`;
      } else {
        dir = 'left';
        operation = 'gap_left';
        explanation = `Gap in Sequence A (align '-' with ${charB}, ${gapPenalty}): left transition yields ${leftScore} (diag: ${diagScore}, up: ${upScore}).`;
      }

      traceback[i][j] = dir;

      steps.push({
        stepIndex: stepIndex++,
        row: i,
        col: j,
        value: bestScore,
        operation,
        predecessors: [
          { row: i - 1, col: j - 1, label: `diag (${diagScore})`, value: dp[i - 1][j - 1] },
          { row: i - 1, col: j, label: `up (${upScore})`, value: dp[i - 1][j] },
          { row: i, col: j - 1, label: `left (${leftScore})`, value: dp[i][j - 1] },
        ],
        formula: `max(diag: ${diagScore}, up: ${upScore}, left: ${leftScore}) = ${bestScore}`,
        explanation,
      });
    }
  }

  // Traceback from dp[n][m] to dp[0][0]
  const alignedAChars: string[] = [];
  const alignedBChars: string[] = [];
  const tracebackPath: MatrixCoord[] = [{ row: n, col: m }];

  let i = n;
  let j = m;

  while (i > 0 || j > 0) {
    const dir = traceback[i][j];
    if (dir === 'diag' && i > 0 && j > 0) {
      alignedAChars.push(seqA[i - 1]);
      alignedBChars.push(seqB[j - 1]);
      i--;
      j--;
    } else if (dir === 'up' && i > 0) {
      alignedAChars.push(seqA[i - 1]);
      alignedBChars.push('-');
      i--;
    } else if (j > 0) {
      alignedAChars.push('-');
      alignedBChars.push(seqB[j - 1]);
      j--;
    } else if (i > 0) {
      alignedAChars.push(seqA[i - 1]);
      alignedBChars.push('-');
      i--;
    }
    tracebackPath.push({ row: i, col: j });
  }

  tracebackPath.reverse();
  const alignedA = alignedAChars.reverse().join('');
  const alignedB = alignedBChars.reverse().join('');

  let matches = 0;
  let mismatches = 0;
  let gaps = 0;
  const columns: AlignmentColumn[] = [];

  for (let k = 0; k < alignedA.length; k++) {
    const charA = alignedA[k];
    const charB = alignedB[k];
    let type: AlignmentColumn['type'];

    if (charA === '-' || charB === '-') {
      gaps++;
      type = charA === '-' ? 'gap_in_a' : 'gap_in_b';
    } else if (charA === charB) {
      matches++;
      type = 'match';
    } else {
      mismatches++;
      type = 'mismatch';
    }

    columns.push({ index: k, charA, charB, type });
  }

  const identityPercent = columns.length > 0 ? (matches / columns.length) * 100 : 0;
  const executionTimeMs = performance.now() - startTime;

  return {
    score: dp[n][m],
    alignedA,
    alignedB,
    columns,
    matches,
    mismatches,
    gaps,
    identityPercent,
    matrix: dp,
    traceback,
    tracebackPath,
    steps,
    params: { ...params },
    executionTimeMs,
  };
}
