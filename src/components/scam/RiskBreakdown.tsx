import type { ScamFactors } from "../../utils/scamEngine";

function Row({
  label,
  value,
  hint,
  riskLevel,
  barValue,
}: {
  label: string;
  value: string;
  hint: string;
  riskLevel?: "low" | "medium" | "high" | "extreme";
  barValue?: number; // 0–100
}) {
  const colors: Record<string, string> = {
    low: "green-500",
    medium: "yellow-400",
    high: "orange-400",
    extreme: "red-500",
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-sm">
        <div>
          <div className="text-gray-300 font-medium">{label}</div>
          <div className="text-xs text-gray-500">{hint}</div>
        </div>
        <div
          className={`font-semibold ${
            riskLevel ? `text-${colors[riskLevel]}` : "text-gray-200"
          }`}
        >
          {value}
        </div>
      </div>
      {riskLevel && barValue !== undefined && (
        <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full bg-${colors[riskLevel]}`}
            style={{ width: `${barValue}%` }}
          />
        </div>
      )}
    </div>
  );
}

export function RiskBreakdown({ factors }: { factors: ScamFactors }) {
  const getRiskLevel = (factor: string, value: number | null) => {
    if (value === null || value === undefined) return undefined;
    switch (factor) {
      case "ageDays":
        if (value < 30) return "extreme";
        if (value < 90) return "high";
        if (value < 180) return "medium";
        return "low";
      case "vMc":
        if (value > 0.25) return "extreme";
        if (value > 0.15) return "high";
        if (value > 0.05) return "medium";
        return "low";
      case "liquidityRatio":
        if (value < 0.02) return "extreme";
        if (value < 0.05) return "high";
        if (value < 0.1) return "medium";
        return "low";
      case "volatility":
        if (value > 50) return "extreme";
        if (value > 25) return "high";
        if (value > 10) return "medium";
        return "low";
      case "devActivityScore":
        if (value < 3) return "extreme";
        if (value < 5) return "high";
        if (value < 7) return "medium";
        return "low";
      default:
        return undefined;
    }
  };

  const getBarValue = (factor: string, value: number | null) => {
    if (value === null || value === undefined) return 0;
    switch (factor) {
      case "ageDays":
        return Math.min((value / 365) * 100, 100);
      case "vMc":
        return Math.min(value * 400, 100); // нормируем 0–0.25 → 0–100%
      case "liquidityRatio":
        return Math.min(value * 1000, 100); // 0–0.1 → 0–100%
      case "volatility":
        return Math.min(value * 2, 100); // 0–50% → 0–100%
      case "devActivityScore":
        return Math.min((value / 10) * 100, 100);
      default:
        return 0;
    }
  };

  return (
    <div className="bg-black/40 rounded-lg p-4 space-y-3 border border-gray-800">
      <div className="text-xs uppercase text-gray-500 mb-2 font-semibold">
        Risk Breakdown
      </div>

      <Row
        label="Token Age"
        value={factors.ageDays != null ? `${factors.ageDays} days` : "Unknown"}
        hint="New tokens are riskier"
        riskLevel={getRiskLevel("ageDays", factors.ageDays)}
        barValue={getBarValue("ageDays", factors.ageDays)}
      />

      <Row
        label="Volume / Market Cap"
        value={`${(factors.vMc * 100).toFixed(2)}%`}
        hint="High ratio = hype / bots"
        riskLevel={getRiskLevel("vMc", factors.vMc)}
        barValue={getBarValue("vMc", factors.vMc)}
      />

      <Row
        label="Liquidity Ratio"
        value={`${(factors.liquidityRatio * 100).toFixed(2)}%`}
        hint="Low liquidity = rug risk"
        riskLevel={getRiskLevel("liquidityRatio", factors.liquidityRatio)}
        barValue={getBarValue("liquidityRatio", factors.liquidityRatio)}
      />

      <Row
        label="Volatility (24h)"
        value={`${factors.volatility.toFixed(1)}%`}
        hint="Extreme swings = manipulation"
        riskLevel={getRiskLevel("volatility", factors.volatility)}
        barValue={getBarValue("volatility", factors.volatility)}
      />

      <Row
        label="Dev Activity"
        value={`${factors.devActivityScore}/10`}
        hint="Commits & socials"
        riskLevel={getRiskLevel("devActivityScore", factors.devActivityScore)}
        barValue={getBarValue("devActivityScore", factors.devActivityScore)}
      />

      {factors.isMeme && (
        <Row
          label="Meme Token"
          value="+ risk"
          hint="Memes are highly speculative"
          riskLevel="high"
          barValue={70}
        />
      )}

      {factors.lpLocked && (
        <Row
          label="LP Locked"
          value="Yes"
          hint="Reduces rug risk"
          riskLevel="low"
          barValue={30}
        />
      )}
    </div>
  );
}
