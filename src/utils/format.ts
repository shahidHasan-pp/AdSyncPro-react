/**
 * Formats a number with compact notation (e.g. 1.2K, 3.4M).
 */
export function formatCompactNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return "--";
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

