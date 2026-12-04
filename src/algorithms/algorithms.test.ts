import { describe, expect, it } from 'vitest';
import { computeLCS } from './lcs';
import { computeLongestCommonSubstring } from './longestCommonSubstring';
import { detectMutations } from './mutationDetection';
import { computeNeedlemanWunsch } from './needlemanWunsch';
import { analyzeNucleotideComposition, runFullAnalysis } from './sequenceAnalysis';

describe('DNA Dynamic Programming Algorithms', () => {
  it('computes exact LCS length, string, matrix, and similarity', () => {
    const res = computeLCS('AGGTAB', 'GXTXAYB');
    expect(res.length).toBe(4);
    expect(res.subsequence).toBe('GTAB');
    expect(res.matrix.length).toBe(7);
    expect(res.matrix[0].length).toBe(8);
    expect(res.similarityPercent).toBeCloseTo((4 / 7) * 100, 2);
    expect(res.steps.length).toBe(1 + 6 * 7);
  });

  it('computes Needleman-Wunsch global alignment with default scoring (+2, -1, -2)', () => {
    const res = computeNeedlemanWunsch('ATCGTACG', 'ATGGTACG');
    expect(res.alignedA).toBe('ATCGTACG');
    expect(res.alignedB).toBe('ATGGTACG');
    expect(res.matches).toBe(7);
    expect(res.mismatches).toBe(1);
    expect(res.gaps).toBe(0);
    expect(res.score).toBe(7 * 2 + 1 * -1); // 13
  });

  it('inserts gaps when optimal in Needleman-Wunsch', () => {
    const res = computeNeedlemanWunsch('ACGT', 'AGT');
    expect(res.alignedA).toBe('ACGT');
    expect(res.alignedB).toBe('A-GT');
    expect(res.matches).toBe(3);
    expect(res.gaps).toBe(1);
    expect(res.score).toBe(3 * 2 + 1 * -2); // 4
  });

  it('computes Longest Common Substring (contiguous) separately from LCS', () => {
    const lcs = computeLCS('GCTAGCATGC', 'GCAAGCATGC');
    const lcsStr = computeLongestCommonSubstring('GCTAGCATGC', 'GCAAGCATGC');
    expect(lcs.length).toBe(9);
    expect(lcsStr.substring).toBe('AGCATGC');
    expect(lcsStr.length).toBe(7);
    expect(lcsStr.startA).toBe(3);
    expect(lcsStr.startB).toBe(3);
  });

  it('detects substitutions and grouped gap events accurately', () => {
    const nw = computeNeedlemanWunsch('ACGTCCAA', 'ACGTAA');
    const mut = detectMutations(nw.columns);
    expect(mut.totalSubstitutions).toBe(0);
    expect(mut.totalGapPositions).toBe(2);
    expect(mut.deletionLikeCount).toBe(2);
    expect(mut.gapEvents.length).toBe(1);
    expect(mut.gapEvents[0].length).toBe(2);
  });

  it('analyzes nucleotide composition and GC/AT content', () => {
    const stats = analyzeNucleotideComposition('AATTGGCC');
    expect(stats.length).toBe(8);
    expect(stats.counts).toEqual({ A: 2, T: 2, G: 2, C: 2 });
    expect(stats.gcContent).toBe(50);
    expect(stats.atContent).toBe(50);
  });

  it('runs full pipeline cleanly on sample sequences', () => {
    const full = runFullAnalysis('ATCGTACG', 'ATGGTACG');
    expect(full.id).toMatch(/^DNA-/);
    expect(full.needlemanWunsch.score).toBe(13);
    expect(full.mutations.totalSubstitutions).toBe(1);
  });
});
