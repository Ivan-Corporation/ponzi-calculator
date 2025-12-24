export function CircularGauge({ value }: { value: number }) {
  const color =
    value < 40 ? "text-green-400" :
    value < 60 ? "text-yellow-400" :
    value < 80 ? "text-orange-400" :
    "text-red-500";

  return (
    <div className="flex flex-col items-center">
      <div className={`text-5xl font-bold ${color}`}>
        {value}%
      </div>
      <div className="text-xs text-gray-400 mt-1">
        Scam Risk
      </div>
    </div>
  );
}
