import type {
  AlignmentColumn,
  GapEvent,
  MutationAnalysisResult,
  MutationRecord,
} from '../types';

/**
 * Categorizes nucleotide differences from a Needleman-Wunsch global alignment
 * relative to Sequence A (reference) vs Sequence B (query).
 *
 * Note: Computational alignment alone does not establish the biological direction
 * of an insertion or deletion; gap positions are labeled as insertion-like or
 * deletion-like differences relative to Sequence A.
 */
export function detectMutations(columns: AlignmentColumn[]): MutationAnalysisResult {
  const records: MutationRecord[] = [];
  const gapEvents: GapEvent[] = [];

  let totalSubstitutions = 0;
  let totalGapPositions = 0;
  let insertionLikeCount = 0;
  let deletionLikeCount = 0;

  let posA = 0;
  let posB = 0;
  let recordId = 1;
  let gapEventId = 1;

  let activeGap: {
    startAlignmentPos: number;
    category: 'Insertion-like Difference' | 'Deletion-like Difference';
    bases: string[];
  } | null = null;

  const flushGap = (endAlignmentPos: number) => {
    if (!activeGap) return;
    gapEvents.push({
      id: gapEventId++,
      startAlignmentPos: activeGap.startAlignmentPos,
      endAlignmentPos,
      length: activeGap.bases.length,
      category: activeGap.category,
      bases: activeGap.bases.join(''),
    });
    activeGap = null;
  };

  for (let idx = 0; idx < columns.length; idx++) {
    const col = columns[idx];
    const alignPos = idx + 1;

    const currentPosA = col.charA !== '-' ? ++posA : null;
    const currentPosB = col.charB !== '-' ? ++posB : null;

    if (col.type === 'match') {
      flushGap(alignPos - 1);
      continue;
    }

    if (col.type === 'mismatch') {
      flushGap(alignPos - 1);
      totalSubstitutions++;
      records.push({
        id: recordId++,
        alignmentPosition: alignPos,
        posA: currentPosA,
        posB: currentPosB,
        originalBase: col.charA,
        comparedBase: col.charB,
        category: 'Substitution',
        notation: `${col.charA} -> ${col.charB}`,
      });
      continue;
    }

    // Gap position
    totalGapPositions++;
    const category: 'Insertion-like Difference' | 'Deletion-like Difference' =
      col.type === 'gap_in_a' ? 'Insertion-like Difference' : 'Deletion-like Difference';
    const gapBase = col.type === 'gap_in_a' ? col.charB : col.charA;

    if (col.type === 'gap_in_a') {
      insertionLikeCount++;
    } else {
      deletionLikeCount++;
    }

    records.push({
      id: recordId++,
      alignmentPosition: alignPos,
      posA: currentPosA,
      posB: currentPosB,
      originalBase: col.charA,
      comparedBase: col.charB,
      category,
      notation: `${col.charA} -> ${col.charB}`,
    });

    if (activeGap && activeGap.category === category) {
      activeGap.bases.push(gapBase);
    } else {
      flushGap(alignPos - 1);
      activeGap = {
        startAlignmentPos: alignPos,
        category,
        bases: [gapBase],
      };
    }
  }

  flushGap(columns.length);

  return {
    totalSubstitutions,
    totalGapPositions,
    insertionLikeCount,
    deletionLikeCount,
    records,
    gapEvents,
  };
}
