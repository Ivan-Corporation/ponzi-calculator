import { CircularGauge } from "./CircularGauge";
import { RiskBreakdown } from "./RiskBreakdown";
import type { ScamFactors } from "../../utils/scamEngine";

function ConfidenceBar({ value }: { value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-400 mb-1">
        <span>Confidence</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function RiskLabel({ score }: { score: number }) {
  const map = [
    { max: 30, label: "Low Risk", color: "text-green-400" },
    { max: 55, label: "Medium Risk", color: "text-yellow-400" },
    { max: 75, label: "High Risk", color: "text-orange-400" },
    { max: 100, label: "Extreme Risk", color: "text-red-500" },
  ];
  const level = map.find((l) => score <= l.max)!;

  return (
    <span className={`text-sm font-semibold ${level.color}`}>
      {level.label}
    </span>
  );
}

export function ScamScanner({
  tokenName,
  symbol,
  image,
  score,
  confidence,
  factors,
  explorerUrl,
}: {
  tokenName: string;
  symbol: string;
  image?: string;
  score: number;
  confidence: number;
  factors: ScamFactors;
  explorerUrl?: string | null;
}) {
  return (
    <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {image && <img src={image} className="w-10 h-10 rounded-full" alt={symbol} />}
          <div>
            <div className="text-lg font-bold">
              {tokenName} <span className="text-gray-400">({symbol})</span>
            </div>
            <RiskLabel score={score} />
          </div>
        </div>
        <CircularGauge value={score} />
      </div>

      {/* Confidence */}
      <ConfidenceBar value={confidence} />

      {/* Risk Breakdown */}
      <RiskBreakdown factors={factors} />

      {/* Footer */}
      {explorerUrl && (
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-xs text-purple-400 hover:text-purple-300 mt-2"
        >
          View contract →
        </a>
      )}
    </div>
  );
}
