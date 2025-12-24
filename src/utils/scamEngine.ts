export type ScamFactors = {
  ageDays: number | null;
  vMc: number;
  liquidityRatio: number;
  concentration: number | null;
  volatility: number;
  sentiment: number | null; // 0–100
  devActivityScore: number; // 0–10
  isMeme: boolean;
  lpLocked?: boolean | null;
};

function logScale(value: number, max: number) {
  return Math.min(1, Math.log10(1 + value) / Math.log10(1 + max));
}

export function calculateAdvancedScamScore(f: ScamFactors) {
  let score = 0;

  // 1. Age risk (max 20)
  if (f.ageDays !== null) {
    if (f.ageDays < 7) score += 20;
    else if (f.ageDays < 30) score += 12;
    else if (f.ageDays < 90) score += 5;
  } else score += 10;

  // 2. Liquidity risk (max 25)
  if (f.liquidityRatio < 0.02) score += 25;
  else if (f.liquidityRatio < 0.05) score += 15;
  else if (f.liquidityRatio < 0.1) score += 7;

  // LP locked bonus
  if (f.lpLocked === true) score -= 5;

  // 3. Concentration risk (max 20)
  if (f.concentration !== null) {
    if (f.concentration > 80) score += 20;
    else if (f.concentration > 60) score += 12;
    else if (f.concentration > 40) score += 6;
  } else score += 10;

  // 4. Volatility (log scale, max 15)
  score += logScale(Math.abs(f.volatility), 300) * 15;

  // 5. Volume anomaly (max 15)
  if (f.vMc > 1) score += 15;
  else if (f.vMc > 0.5) score += 10;
  else if (f.vMc > 0.25) score += 5;

  // 6. Sentiment (can reduce risk)
  if (f.sentiment !== null) {
    if (f.sentiment > 70) score -= 10;
    else if (f.sentiment > 50) score -= 5;
    else if (f.sentiment < 20) score += 5;
  }

  // 7. Dev activity (reduce risk)
  score -= Math.min(10, f.devActivityScore);

  // 8. Meme adjustment
  if (f.isMeme) score += 5;

  return Math.min(100, Math.max(0, Math.round(score)));
}