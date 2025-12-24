type Mode = "scam" | "profit";

export function ModeTabs({
  value,
  onChange,
}: {
  value: Mode;
  onChange: (v: Mode) => void;
}) {
  return (
    <div className="flex gap-1 p-1 rounded-xl glass mb-6">
      {[
        { id: "scam", label: "Scam Scanner" },
        { id: "profit", label: "Profit Calculator" },
      ].map((t) => {
        const active = value === t.id;

        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id as Mode)}
            className={`
              flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${
                active
                  ? "bg-purple-600/20 text-purple-300 shadow-inner"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }
            `}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
