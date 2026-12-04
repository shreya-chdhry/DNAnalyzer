export type Nucleotide = 'A' | 'T' | 'G' | 'C';

export interface ScoringParams {
  match: number;
  mismatch: number;
  gapPenalty: number;
}

export type DPOperationType =
  | 'init'
  | 'match'
  | 'mismatch'
  | 'gap_up'
  | 'gap_left'
  | 'lcs_match'
  | 'lcs_mismatch';

export interface DPPredecessor {
  row: number;
  col: number;
  label: string;
  value: number;
}

export interface DPStep {
  stepIndex: number;
  row: number;
  col: number;
  value: number;
  operation: DPOperationType;
  predecessors: DPPredecessor[];
  formula: string;
  explanation: string;
}

export interface MatrixCoord {
  row: number;
  col: number;
}

export interface LCSResult {
  length: number;
  subsequence: string;
  similarityPercent: number;
  matrix: number[][];
  steps: DPStep[];
  tracebackPath: MatrixCoord[];
  executionTimeMs: number;
}

export type NWDirection = 'diag' | 'up' | 'left' | 'none';

export interface AlignmentColumn {
  index: number;
  charA: string;
  charB: string;
  type: 'match' | 'mismatch' | 'gap_in_a' | 'gap_in_b';
}

export interface NeedlemanWunschResult {
  score: number;
  alignedA: string;
  alignedB: string;
  columns: AlignmentColumn[];
  matches: number;
  mismatches: number;
  gaps: number;
  identityPercent: number;
  matrix: number[][];
  traceback: NWDirection[][];
  tracebackPath: MatrixCoord[];
  steps: DPStep[];
  params: ScoringParams;
  executionTimeMs: number;
}

export interface ConservedMatch {
  substring: string;
  length: number;
  startA: number;
  startB: number;
}

export interface LongestCommonSubstringResult {
  substring: string;
  length: number;
  startA: number;
  startB: number;
  allMaxMatches: ConservedMatch[];
  matrix: number[][];
  executionTimeMs: number;
}

export type MutationCategory =
  | 'Substitution'
  | 'Insertion-like Difference'
  | 'Deletion-like Difference';

export interface MutationRecord {
  id: number;
  alignmentPosition: number;
  posA: number | null;
  posB: number | null;
  originalBase: string;
  comparedBase: string;
  category: MutationCategory;
  notation: string;
}

export interface GapEvent {
  id: number;
  startAlignmentPos: number;
  endAlignmentPos: number;
  length: number;
  category: 'Insertion-like Difference' | 'Deletion-like Difference';
  bases: string;
}

export interface MutationAnalysisResult {
  totalSubstitutions: number;
  totalGapPositions: number;
  insertionLikeCount: number;
  deletionLikeCount: number;
  records: MutationRecord[];
  gapEvents: GapEvent[];
}

export interface NucleotideStats {
  length: number;
  counts: Record<Nucleotide, number>;
  percentages: Record<Nucleotide, number>;
  gcContent: number;
  atContent: number;
}

export interface SampleDataset {
  id: string;
  name: string;
  category: string;
  description: string;
  labelA: string;
  labelB: string;
  sequenceA: string;
  sequenceB: string;
}

export interface FullAnalysisResult {
  id: string;
  timestamp: string;
  seqA: string;
  seqB: string;
  labelA: string;
  labelB: string;
  lcs: LCSResult;
  needlemanWunsch: NeedlemanWunschResult;
  conserved: LongestCommonSubstringResult;
  mutations: MutationAnalysisResult;
  statsA: NucleotideStats;
  statsB: NucleotideStats;
}

export type NavSection =
  | 'overview'
  | 'input'
  | 'alignment'
  | 'mutations'
  | 'conserved'
  | 'composition'
  | 'visualizer'
  | 'complexity'
  | 'multicompare'
  | 'reports';
