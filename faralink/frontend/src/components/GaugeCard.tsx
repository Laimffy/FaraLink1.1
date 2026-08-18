interface Props {
  valuePct: number; // 0-100
}

// Semi-circular gauge: Low (0-30) / Mid (30-75) / High (75-100), needle rotates -90deg to +90deg
export default function GaugeCard({ valuePct }: Props) {
  const clamped = Math.max(0, Math.min(100, valuePct));
  const angle = -90 + (clamped / 100) * 180;
  const zoneLabel = clamped < 30 ? "Low" : clamped <= 75 ? "Mid" : "High";
  const zoneColor = clamped < 30 ? "text-alert" : clamped <= 75 ? "text-signal" : "text-amber";

  return (
    <div className="card animate-rise-in">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-parchmentdim">
          Soil Moisture
        </h3>
        <span className={`text-xs font-bold ${zoneColor}`}>{zoneLabel}</span>
      </div>

      <svg viewBox="0 0 200 110" className="mx-auto mt-2 w-full max-w-[220px]" aria-hidden="true">
        <path d="M 15 100 A 85 85 0 0 1 185 100" fill="none" stroke="#2C5837" strokeWidth="14" strokeLinecap="round" />
        <path d="M 15 100 A 85 85 0 0 1 66 22" fill="none" stroke="#FF5A4E" strokeWidth="14" strokeLinecap="round" opacity="0.85" />
        <path d="M 66 22 A 85 85 0 0 1 134 22" fill="none" stroke="#6BCB3A" strokeWidth="14" strokeLinecap="round" opacity="0.85" />
        <path d="M 134 22 A 85 85 0 0 1 185 100" fill="none" stroke="#FFB020" strokeWidth="14" strokeLinecap="round" opacity="0.85" />
        <g transform={`rotate(${angle} 100 100)`}>
          <line x1="100" y1="100" x2="100" y2="30" stroke="#F4F7F2" strokeWidth="4" strokeLinecap="round" />
        </g>
        <circle cx="100" cy="100" r="8" fill="#F4F7F2" />
      </svg>

      <p className="text-center font-data text-3xl font-semibold text-parchment">
        {clamped.toFixed(0)}<span className="text-lg text-parchmentdim">%</span>
      </p>
      <div className="mt-1 flex justify-between text-[11px] text-parchmentdim">
        <span>Low</span>
        <span>Mid</span>
        <span>High</span>
      </div>
    </div>
  );
}
