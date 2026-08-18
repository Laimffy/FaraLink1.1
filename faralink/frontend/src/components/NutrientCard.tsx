interface Props {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
}

const MAX_PPM = 100;

const BARS = [
  { key: "nitrogen", label: "N", full: "Nitrogen", color: "#6BCB3A" },
  { key: "phosphorus", label: "P", full: "Phosphorus", color: "#B9895B" },
  { key: "potassium", label: "K", full: "Potassium", color: "#8FD9C4" },
] as const;

export default function NutrientCard({ nitrogen, phosphorus, potassium }: Props) {
  const values = { nitrogen, phosphorus, potassium };

  return (
    <div className="card animate-rise-in">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-parchmentdim">
        Soil Nutrients
      </h3>

      <div className="mt-3 flex items-end justify-around gap-3" style={{ height: 96 }}>
        {BARS.map((bar) => {
          const value = values[bar.key];
          const heightPct = Math.max(4, Math.min(100, (value / MAX_PPM) * 100));
          return (
            <div key={bar.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="font-data text-xs text-parchmentdim">{value.toFixed(0)}</span>
              <div className="flex h-full w-full items-end rounded-md bg-pine-700/60">
                <div
                  className="w-full rounded-md transition-[height]"
                  style={{ height: `${heightPct}%`, backgroundColor: bar.color }}
                  title={`${bar.full}: ${value.toFixed(0)} ppm`}
                />
              </div>
              <span className="text-xs font-bold text-parchment">{bar.label}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-center text-[11px] text-parchmentdim">ppm — Nitrogen · Phosphorus · Potassium</p>
    </div>
  );
}
