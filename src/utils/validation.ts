export const MAX_SEQUENCE_LENGTH = 200;

export interface SequenceValidationResult {
  isValid: boolean;
  cleaned: string;
  length: number;
  error: string | null;
  invalidChars: string[];
}

/**
 * Normalizes a raw DNA sequence string by stripping whitespace/line breaks
 * and converting to uppercase.
 */
export function normalizeSequence(raw: string): string {
  return raw.replace(/\s+/g, '').toUpperCase();
}

/**
 * Validates a DNA sequence against A, T, G, C and the 200-nucleotide limit.
 */
export function validateSequence(raw: string, label = 'Sequence'): SequenceValidationResult {
  const cleaned = normalizeSequence(raw);
  const length = cleaned.length;

  if (length === 0) {
    return {
      isValid: false,
      cleaned,
      length: 0,
      error: `${label} cannot be empty. Enter A, T, G, or C nucleotides.`,
      invalidChars: [],
    };
  }

  const invalidMatches = cleaned.match(/[^ATGC]/g);
  if (invalidMatches && invalidMatches.length > 0) {
    const uniqueInvalid = Array.from(new Set(invalidMatches));
    return {
      isValid: false,
      cleaned,
      length,
      error: `${label} contains invalid character(s): ${uniqueInvalid.join(', ')}. Only A, T, G, C are permitted.`,
      invalidChars: uniqueInvalid,
    };
  }

  if (length > MAX_SEQUENCE_LENGTH) {
    return {
      isValid: false,
      cleaned,
      length,
      error: `${label} exceeds the ${MAX_SEQUENCE_LENGTH}-nucleotide limit (${length}/${MAX_SEQUENCE_LENGTH}) for DP matrix visualization.`,
      invalidChars: [],
    };
  }

  return {
    isValid: true,
    cleaned,
    length,
    error: null,
    invalidChars: [],
  };
}
