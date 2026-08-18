interface Props {
  valueC: number;
}

const MIN_C = -10;
const MAX_C = 50;
const WARN_HIGH = 34;
const WARN_LOW = 10;

export default function ThermometerCard({ valueC }: Props) {
  const clamped = Math.max(MIN_C, Math.min(MAX_C, valueC));
  const fillPct = ((clamped - MIN_C) / (MAX_C - MIN_C)) * 100;
  const isHot = valueC > WARN_HIGH;
  const isCold = valueC < WARN_LOW;
  const fillColor = isHot ? "#FF5A4E" : isCold ? "#8FD9C4" : "#6BCB3A";

  return (
    <div className="card animate-rise-in">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-parchmentdim">
          Temperature
        </h3>
        {(isHot || isCold) && (
          <span className={`text-xs font-bold ${isHot ? "text-alert" : "text-mist"}`}>
            {isHot ? "High" : "Low"}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center gap-4">
        <svg viewBox="0 0 40 120" className="h-28 w-10 shrink-0" aria-hidden="true">
          <rect x="14" y="6" width="12" height="90" rx="6" fill="#16301F" stroke="#2C5837" strokeWidth="2" />
          <circle cx="20" cy="104" r="14" fill="#16301F" stroke="#2C5837" strokeWidth="2" />
          <rect
            x="16"
            y={96 - (fillPct / 100) * 84}
            width="8"
            height={(fillPct / 100) * 84 + 14}
            rx="4"
            fill={fillColor}
          />
          <circle cx="20" cy="104" r="9" fill={fillColor} />
        </svg>
        <div>
          <p className="font-data text-3xl font-semibold text-parchment">
            {valueC.toFixed(1)}<span className="text-lg text-parchmentdim">°C</span>
          </p>
          <p className="mt-1 text-xs text-parchmentdim">
            Safe range {WARN_LOW}°–{WARN_HIGH}°C
          </p>
        </div>
      </div>
    </div>
  );
}
