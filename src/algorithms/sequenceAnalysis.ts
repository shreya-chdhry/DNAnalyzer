import type {
  FullAnalysisResult,
  Nucleotide,
  NucleotideStats,
  ScoringParams,
} from '../types';
import { computeLCS } from './lcs';
import { computeLongestCommonSubstring } from './longestCommonSubstring';
import { detectMutations } from './mutationDetection';
import { computeNeedlemanWunsch, DEFAULT_SCORING_PARAMS } from './needlemanWunsch';

/**
 * Computes independent nucleotide composition, GC content, and AT content
 * for a validated DNA sequence.
 */
export function analyzeNucleotideComposition(sequence: string): NucleotideStats {
  const counts: Record<Nucleotide, number> = { A: 0, T: 0, G: 0, C: 0 };

  for (let i = 0; i < sequence.length; i++) {
    const ch = sequence[i] as Nucleotide;
    if (ch === 'A' || ch === 'T' || ch === 'G' || ch === 'C') {
      counts[ch]++;
    }
  }

  const length = sequence.length;
  const pct = (count: number) => (length > 0 ? (count / length) * 100 : 0);

  const percentages: Record<Nucleotide, number> = {
    A: pct(counts.A),
    T: pct(counts.T),
    G: pct(counts.G),
    C: pct(counts.C),
  };

  const gcContent = length > 0 ? ((counts.G + counts.C) / length) * 100 : 0;
  const atContent = length > 0 ? ((counts.A + counts.T) / length) * 100 : 0;

  return {
    length,
    counts,
    percentages,
    gcContent,
    atContent,
  };
}

/**
 * Executes the complete bioinformatics Dynamic Programming pipeline
 * on two validated DNA sequences.
 */
export function runFullAnalysis(
  seqA: string,
  seqB: string,
  labelA = 'Sequence A',
  labelB = 'Sequence B',
  scoringParams: ScoringParams = DEFAULT_SCORING_PARAMS
): FullAnalysisResult {
  const lcs = computeLCS(seqA, seqB);
  const needlemanWunsch = computeNeedlemanWunsch(seqA, seqB, scoringParams);
  const conserved = computeLongestCommonSubstring(seqA, seqB);
  const mutations = detectMutations(needlemanWunsch.columns);
  const statsA = analyzeNucleotideComposition(seqA);
  const statsB = analyzeNucleotideComposition(seqB);

  const shortHash = Math.abs(
    Array.from(`${seqA}:${seqB}`).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
  )
    .toString(16)
    .toUpperCase()
    .padStart(6, '0')
    .slice(0, 6);

  return {
    id: `DNA-${shortHash}`,
    timestamp: new Date().toISOString(),
    seqA,
    seqB,
    labelA,
    labelB,
    lcs,
    needlemanWunsch,
    conserved,
    mutations,
    statsA,
    statsB,
  };
}

export interface PairwiseMatrixCell {
  row: number;
  col: number;
  lcsLength: number;
  similarityPercent: number;
  executionTimeMs: number;
}

/**
 * Computes an N x N pairwise LCS similarity matrix for 2-4 sequences.
 */
export function computePairwiseLCSMatrix(
  sequences: Array<{ label: string; sequence: string }>
): PairwiseMatrixCell[][] {
  const n = sequences.length;
  const matrix: PairwiseMatrixCell[][] = Array.from({ length: n }, () => []);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) {
        matrix[i][j] = {
          row: i,
          col: j,
          lcsLength: sequences[i].sequence.length,
          similarityPercent: 100,
          executionTimeMs: 0,
        };
      } else if (j < i) {
        matrix[i][j] = {
          ...matrix[j][i],
          row: i,
          col: j,
        };
      } else {
        const res = computeLCS(sequences[i].sequence, sequences[j].sequence);
        matrix[i][j] = {
          row: i,
          col: j,
          lcsLength: res.length,
          similarityPercent: res.similarityPercent,
          executionTimeMs: res.executionTimeMs,
        };
      }
    }
  }

  return matrix;
}
