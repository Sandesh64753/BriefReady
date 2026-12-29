/**
 * Count words in a trimmed string.
 */
export function countWords(text) {
  const trimmed = (text || "").trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Format a number with locale separators.
 */
export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value || 0);
}
