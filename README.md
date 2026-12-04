# DNAnalyzer — DNA Sequence Alignment & Mutation Analysis System

Made by: Shreya Chaudhary (09414802724), Khushi Jain (06914813124) and Aryan Maurya (12714802724)

An interactive, client-side bioinformatics and Design and Analysis of Algorithms (DAA) workbench built with React, TypeScript, Vite, and Tailwind CSS. It compares DNA sequences using exact Dynamic Programming algorithms, visualizes step-by-step DP matrix computation, and summarizes alignment and mutation metrics.

---

## Core Algorithms (`src/algorithms/`)

1. **Longest Common Subsequence (LCS)** — [`src/algorithms/lcs.ts`](src/algorithms/lcs.ts)
   - Bottom-up DP tabulation (`O(n·m)` time and space) with deterministic step recording and backtracking reconstruction.
   - Computes LCS length, reconstructed common subsequence, and educational LCS similarity percentage (`(LCS Length / max(|A|, |B|)) × 100`).

2. **Needleman–Wunsch Global Alignment** — [`src/algorithms/needlemanWunsch.ts`](src/algorithms/needlemanWunsch.ts)
   - End-to-end global sequence alignment (`O(n·m)` time and space) with configurable Match (`+2`), Mismatch (`-1`), and Gap (`-2`) scoring parameters.
   - Reconstructs optimal aligned sequences and counts exact matches, mismatches, and gap positions.

3. **Mutation / Difference Detection** — [`src/algorithms/mutationDetection.ts`](src/algorithms/mutationDetection.ts)
   - Maps positional differences from the Needleman–Wunsch alignment into Substitutions, Insertion-like Differences, and Deletion-like Differences relative to Sequence A, grouping consecutive gaps into gap events.

4. **Conserved Region Analysis (Longest Common Substring)** — [`src/algorithms/longestCommonSubstring.ts`](src/algorithms/longestCommonSubstring.ts)
   - Identifies the longest contiguous common nucleotide segment (`O(n·m)` time and space), reporting its sequence, length, and 1-based starting positions in both input sequences.

---

## Key Features

- **Single-Page Scientific Interface**: Deep-black (`#030405`) and neon (`#39FF88`, `#20BFFF`, `#FF2D95`, `#A970FF`) layout with sticky section navigation.
- **Validated DNA Input**: Supports manual `A/T/G/C` input (up to 200 nucleotides), automatic uppercase/whitespace normalization, sample benchmark datasets, and configurable Needleman–Wunsch scoring.
- **Progressive DP Matrix Visualizer**: Replays LCS tabulation cell-by-cell with Play, Pause, Next, Previous, Restart, Jump-to-End, speed controls (`0.5x`–`10x`), live calculation stream, and backtracking path highlighting.
- **Full Scientific Report Modal**: Summarizes inputs, recurrences, alignment scores, mutation counts, conserved regions, `O(n·m)` complexity, measured runtimes, methodological limitations, and TXT report download.

---

## Project Structure

```text
src/
  algorithms/
    lcs.ts
    needlemanWunsch.ts
    longestCommonSubstring.ts
    mutationDetection.ts
    sequenceAnalysis.ts
    algorithms.test.ts
  components/
    StickyNav.tsx
    SequenceInput.tsx
    DPVisualizer.tsx
    AnalysisSections.tsx
    ReportModal.tsx
  types/
    index.ts
  utils/
    validation.ts
    samples.ts
    formatting.ts
  App.tsx
  main.tsx
```

---

## Getting Started

### Install dependencies
```bash
npm install
```

### Run development server
```bash
npm run dev
```

### Run algorithm unit tests
```bash
npx vitest run
```

### Build for production
```bash
npm run build
```
