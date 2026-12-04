import type { SampleDataset } from '../types';

export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    id: 'point-indel-demo',
    name: 'Point Substitution & Indel Benchmark',
    category: 'Educational / DAA',
    description:
      'Compact 24-nt pair ideal for inspecting every DP matrix cell, substitution, and gap event.',
    labelA: 'SEQ-REF-01',
    labelB: 'SEQ-VAR-02',
    sequenceA: 'ATCGTACGATGCATGCCGTAGCTA',
    sequenceB: 'ATGGTACGATCATTGCCGTTGCTA',
  },
  {
    id: 'conserved-motif',
    name: 'Conserved Motif & Flanking Divergence',
    category: 'Conserved Region',
    description:
      'Shares a 14-nt contiguous conserved core flanked by substitutions and an insertion-like region.',
    labelA: 'MOTIF-A',
    labelB: 'MOTIF-B',
    sequenceA: 'GCTAGCATGCGTACGTAGCTTAGGCATGCC',
    sequenceB: 'GCAAGCATGCGTACGTAGCTTACCGATGCC',
  },
  {
    id: 'gc-rich-shift',
    name: 'GC-Rich vs AT-Rich Structural Pair',
    category: 'Composition Contrast',
    description:
      'Demonstrates composition divergence alongside scattered local nucleotide matches.',
    labelA: 'GC-DOMINANT',
    labelB: 'AT-DOMINANT',
    sequenceA: 'GCGCATGCGCCGTAGCGCCGTAGGCGCGAT',
    sequenceB: 'ATATGCGCATTATAGCGCCATATATATGAT',
  },
  {
    id: 'matrix-compact',
    name: 'Compact 12-nt Matrix Walkthrough',
    category: 'Step-by-Step DP',
    description:
      'Short 12-nt sequences designed for rapid step-by-step DP matrix playback and hand-verification.',
    labelA: 'COMPACT-A',
    labelB: 'COMPACT-B',
    sequenceA: 'ACGTAGCATGCA',
    sequenceB: 'ACGATGCAATCA',
  },
];
