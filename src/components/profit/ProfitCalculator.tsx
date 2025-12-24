import { useState } from "react";

export function ProfitCalculator() {
  const [investment, setInvestment] = useState("100");
  const [percent, setPercent] = useState("100");

  const invest = Math.max(0, Number(investment) || 0);

  let pct = Number(percent);
  if (isNaN(pct)) pct = 0;
  if (pct < -100) pct = -100;

  const multiplier = 1 + pct / 100;
  const finalValue = invest * multiplier;
  const pnl = finalValue - invest;

  const positive = pnl >= 0;

  return (
    <div className="glass rounded-2xl p-6 space-y-6 animate-fadeIn">
      <h2 className="text-lg font-semibold tracking-wide">
        Profit Calculator
      </h2>

      {/* INPUTS */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-gray-400 uppercase">
            Investment ($)
          </label>
          <input
            value={investment}
            onChange={(e) => setInvestment(e.target.value)}
            inputMode="decimal"
            className="w-full mt-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3
              focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
        </div>

        <div>
          <label className="text-xs text-gray-400 uppercase">
            Price Change (%)
          </label>
          <input
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            inputMode="decimal"
            placeholder="-100 … 1000"
            className="w-full mt-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3
              focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
        </div>
      </div>

      {/* BIG RESULT */}
      <div
        className={`rounded-2xl p-6 text-center transition
          ${
            positive
              ? "bg-green-500/10 border border-green-500/30"
              : "bg-red-500/10 border border-red-500/30"
          }`}
      >
        <div className="text-xs uppercase text-gray-400 mb-1">
          Final Value
        </div>

        <div
          className={`text-4xl font-extrabold tracking-tight
            ${positive ? "text-green-400" : "text-red-400"}`}
        >
          ${finalValue.toFixed(2)}
        </div>

        <div
          className={`mt-2 text-lg font-semibold
            ${positive ? "text-green-300" : "text-red-300"}`}
        >
          {positive ? "+" : ""}
          ${pnl.toFixed(2)} ({pct}%)
        </div>
      </div>

      {/* META */}
      <div className="flex justify-between text-sm text-gray-400">
        <span>Multiplier</span>
        <span className="font-mono">x{multiplier.toFixed(2)}</span>
      </div>

      {pct <= -90 && (
        <div className="text-xs text-red-400 text-center">
          ⚠ Almost total loss
        </div>
      )}
    </div>
  );
}
