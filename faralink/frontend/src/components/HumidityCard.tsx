interface Props {
  valuePct: number;
}

export default function HumidityCard({ valuePct }: Props) {
  const clamped = Math.max(0, Math.min(100, valuePct));
  const clipHeight = 100 - clamped; // percent of drop (from top) left unfilled

  return (
    <div className="card animate-rise-in">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-parchmentdim">
          Humidity
        </h3>
        <span className="text-xs font-bold text-mist">Vapor</span>
      </div>

      <div className="mt-2 flex items-center gap-4">
        <svg viewBox="0 0 60 70" className="h-16 w-14 shrink-0" aria-hidden="true">
          <defs>
            <clipPath id="dropClip">
              <path d="M30 4 C30 4 50 32 50 46 A20 20 0 1 1 10 46 C10 32 30 4 30 4Z" />
            </clipPath>
          </defs>
          <path
            d="M30 4 C30 4 50 32 50 46 A20 20 0 1 1 10 46 C10 32 30 4 30 4Z"
            fill="#16301F"
            stroke="#2C5837"
            strokeWidth="2"
          />
          <rect
            x="8"
            y={clipHeight * 0.66}
            width="44"
            height="70"
            fill="#8FD9C4"
            clipPath="url(#dropClip)"
          />
        </svg>
        <div>
          <p className="font-data text-3xl font-semibold text-parchment">
            {clamped.toFixed(0)}<span className="text-lg text-parchmentdim">%</span>
          </p>
          <p className="mt-1 text-xs text-parchmentdim">
            {clamped > 85 ? "Elevated — fungal risk" : clamped < 30 ? "Low — vapor deficit" : "Within range"}
          </p>
        </div>
      </div>
    </div>
  );
}
