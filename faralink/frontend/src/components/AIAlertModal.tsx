import type { AIRecommendation } from "@/types";

interface Props {
  recommendation: AIRecommendation;
  onAcknowledge: () => void;
  onClose: () => void;
  acknowledging?: boolean;
}

const SEVERITY_STYLES: Record<string, { badge: string; ring: string; label: string }> = {
  critical: { badge: "bg-alert text-pine-950", ring: "border-alert", label: "Critical" },
  warning: { badge: "bg-amber text-pine-950", ring: "border-amber", label: "Warning" },
  info: { badge: "bg-signal text-pine-950", ring: "border-signal", label: "Nominal" },
};

export default function AIAlertModal({ recommendation, onAcknowledge, onClose, acknowledging }: Props) {
  const style = SEVERITY_STYLES[recommendation.severity] ?? SEVERITY_STYLES.info;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-alert-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
    >
      <div
        className={`w-full max-w-lg animate-rise-in rounded-t-3xl border-t-4 sm:rounded-3xl sm:border-4 ${style.ring}
          bg-pine-950 p-6 shadow-card max-h-[88vh] overflow-y-auto`}
      >
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${style.badge}`}>
            {style.label}
          </span>
          <span className="text-xs font-semibold text-parchmentdim">Faralink Update</span>
        </div>

        <h2 id="ai-alert-title" className="mt-3 text-2xl font-bold text-parchment">
          {recommendation.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-parchmentdim">{recommendation.diagnosis}</p>

        {recommendation.steps.length > 0 && (
          <ol className="mt-5 space-y-3">
            {recommendation.steps.map((step, i) => (
              <li key={i} className="flex gap-3 rounded-xl border border-pine-700 bg-pine-900 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-signal font-data text-sm font-bold text-pine-950">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-parchment">{step.label}</p>
                  <p className="text-sm text-parchmentdim">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        )}

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            className="btn-primary flex-1"
            onClick={onAcknowledge}
            disabled={acknowledging || recommendation.acknowledged}
          >
            {recommendation.acknowledged ? "Acknowledged" : acknowledging ? "Saving…" : "Acknowledge"}
          </button>
          <button type="button" className="btn-secondary flex-1" onClick={onClose}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
