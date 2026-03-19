/**
 * Statistical utility functions for assessment calculations.
 * IMPORTANT: Uses sample S.D. (n-1) not population S.D. (n).
 */

export function calculateMean(scores: number[]): number {
  if (scores.length === 0) return 0;
  return scores.reduce((sum, s) => sum + s, 0) / scores.length;
}

export function calculateSD(scores: number[]): number {
  if (scores.length <= 1) return 0;
  const mean = calculateMean(scores);
  const squareDiffs = scores.map((s) => Math.pow(s - mean, 2));
  return Math.sqrt(
    squareDiffs.reduce((sum, d) => sum + d, 0) / (scores.length - 1)
  );
}

export function interpretLevel(mean: number): string {
  if (mean >= 4.51) return "มากที่สุด";
  if (mean >= 3.51) return "มาก";
  if (mean >= 2.51) return "ปานกลาง";
  if (mean >= 1.51) return "น้อย";
  return "น้อยที่สุด";
}

export function formatNumber(n: number): string {
  return n.toFixed(2);
}
