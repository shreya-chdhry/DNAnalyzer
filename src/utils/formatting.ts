import type { FullAnalysisResult } from '../types';

export function formatMs(ms: number): string {
  if (ms < 0.01) return '<0.01 ms';
  return `${ms.toFixed(2)} ms`;
}

export function formatPct(val: number): string {
  return `${val.toFixed(2)}%`;
}

export function generateTextReport(result: FullAnalysisResult): string {
  const {
    id,
    timestamp,
    labelA,
    labelB,
    seqA,
    seqB,
    lcs,
    needlemanWunsch: nw,
    conserved,
    mutations,
    statsA,
    statsB,
  } = result;

  const lines: string[] = [
    '====================================================================',
    'DNA SEQUENCE ALIGNMENT & MUTATION ANALYSIS SYSTEM — SCIENTIFIC REPORT',
    '====================================================================',
    `Analysis ID: ${id}`,
    `Generated:   ${timestamp}`,
    `Reference (${labelA}): ${seqA.length} nt | GC: ${statsA.gcContent.toFixed(2)}% | AT: ${statsA.atContent.toFixed(2)}%`,
    `Compared  (${labelB}): ${seqB.length} nt | GC: ${statsB.gcContent.toFixed(2)}% | AT: ${statsB.atContent.toFixed(2)}%`,
    '',
    '--- 1. COMPUTATIONAL SIMILARITY (LCS) ---',
    `LCS Length:     ${lcs.length} nt`,
    `LCS Similarity: ${lcs.similarityPercent.toFixed(2)}% (educational common-subsequence metric)`,
    `LCS String:     ${lcs.subsequence || '(none)'}`,
    `Execution Time: ${formatMs(lcs.executionTimeMs)}`,
    '',
    '--- 2. GLOBAL ALIGNMENT (NEEDLEMAN-WUNSCH) ---',
    `Scoring:        Match=${nw.params.match}, Mismatch=${nw.params.mismatch}, Gap=${nw.params.gapPenalty}`,
    `Optimal Score:  ${nw.score}`,
    `Matches:        ${nw.matches} (${nw.identityPercent.toFixed(2)}% of alignment columns)`,
    `Mismatches:     ${nw.mismatches}`,
    `Gap Positions:  ${nw.gaps}`,
    `Aligned ${labelA}: ${nw.alignedA}`,
    `Aligned ${labelB}: ${nw.alignedB}`,
    `Execution Time: ${formatMs(nw.executionTimeMs)}`,
    '',
    '--- 3. CONSERVED REGION (LONGEST COMMON SUBSTRING) ---',
    `Longest Contiguous Substring: ${conserved.substring || '(none)'}`,
    `Length:        ${conserved.length} nt`,
    `Start in ${labelA}: ${conserved.startA >= 0 ? conserved.startA + 1 : 'N/A'} (1-based)`,
    `Start in ${labelB}: ${conserved.startB >= 0 ? conserved.startB + 1 : 'N/A'} (1-based)`,
    `Execution Time: ${formatMs(conserved.executionTimeMs)}`,
    '',
    '--- 4. MUTATION-LIKE DIFFERENCE SUMMARY ---',
    `Total Substitutions:       ${mutations.totalSubstitutions}`,
    `Total Gap Positions:       ${mutations.totalGapPositions}`,
    `Insertion-like (vs Ref A): ${mutations.insertionLikeCount}`,
    `Deletion-like  (vs Ref A): ${mutations.deletionLikeCount}`,
    `Grouped Gap Events:        ${mutations.gapEvents.length}`,
    '',
    'Detailed Differences:',
    ...mutations.records.map(
      (r) =>
        `  [Align #${r.alignmentPosition}] ${r.category}: ${r.notation} (Pos A: ${r.posA ?? '-'}, Pos B: ${r.posB ?? '-'})`
    ),
    '',
    '--- 5. METHODOLOGICAL NOTE ---',
    'Computational similarity metrics and alignment differences do not by themselves',
    'establish biological function, shared ancestry, species identity, or clinical impact.',
  ];

  return lines.join('\n');
}

export function generateCsvReport(result: FullAnalysisResult): string {
  const header = [
    'Record_ID',
    'Alignment_Position',
    'Pos_Seq_A',
    'Pos_Seq_B',
    'Original_Base_A',
    'Compared_Base_B',
    'Category',
    'Notation',
  ].join(',');

  const rows = result.mutations.records.map((r) =>
    [
      r.id,
      r.alignmentPosition,
      r.posA ?? '',
      r.posB ?? '',
      r.originalBase,
      r.comparedBase,
      `"${r.category}"`,
      `"${r.notation}"`,
    ].join(',')
  );

  return [header, ...rows].join('\n');
}

export function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
