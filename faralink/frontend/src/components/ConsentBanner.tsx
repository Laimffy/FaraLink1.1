import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { api } from "@/api/client";

export default function ConsentBanner() {
  const { consentAccepted, acceptConsent, user } = useApp();
  const [dismissedOnly, setDismissedOnly] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (consentAccepted || dismissedOnly) return null;

  async function handleAccept() {
    acceptConsent();
    if (user) {
      try {
        await api.post("/auth/consent");
      } catch {
        // Non-blocking — consent is already recorded locally; will resync when online.
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-label="Privacy consent"
      className="fixed inset-x-0 bottom-[64px] z-50 mx-3 mb-3 rounded-2xl border border-pine-600
        bg-pine-950 p-4 shadow-card animate-rise-in sm:mx-auto sm:max-w-xl"
    >
      <p className="text-sm text-parchmentdim">
        Faralink stores your field telemetry and farm profile to power dashboards and AI
        recommendations. We never sell your data.{" "}
        {expanded && (
          <span>
            Data is isolated per farm account, encrypted in transit, and retained only as long as
            your account is active. You can request export or deletion any time from the{" "}
            <strong className="text-parchment">Me</strong> tab.
          </span>
        )}{" "}
        <button
          type="button"
          className="font-semibold text-signal underline underline-offset-2"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" className="btn-primary flex-1" onClick={handleAccept}>
          Accept
        </button>
        <button
          type="button"
          className="btn-secondary flex-1"
          onClick={() => setDismissedOnly(true)}
        >
          Not now
        </button>
      </div>
    </div>
  );
}
