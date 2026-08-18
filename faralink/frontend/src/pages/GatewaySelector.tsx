import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError } from "@/api/client";
import { useApp } from "@/context/AppContext";
import BottomNav from "@/components/BottomNav";
import type { Gateway } from "@/types";

export default function GatewaySelector() {
  const { setSelectedGateway } = useApp();
  const navigate = useNavigate();
  const [gateways, setGateways] = useState<Gateway[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get<Gateway[]>("/gateways");
        setGateways(data);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Failed to load gateways.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  function handleSelect(gateway: Gateway) {
    setSelectedGateway(gateway);
    navigate("/dashboard");
  }

  return (
    <div className="min-h-dvh bg-pine-900 pb-28">
      <header className="px-5 pb-2 pt-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-signal">Connect</p>
        <h1 className="mt-1 text-2xl font-bold text-parchment">Select a Gateway</h1>
        <p className="mt-1 text-sm text-parchmentdim">
          Choose a long-range wireless gateway to view its live field dashboard.
        </p>
      </header>

      <div className="relative px-5 pt-4">
        {loading && <SkeletonList />}
        {error && (
          <p role="alert" className="rounded-lg bg-alert/15 px-3 py-2 text-sm text-alert">
            {error}
          </p>
        )}

        {!loading && !error && (
          <ol className="relative space-y-4">
            {/* Circuit trace connecting each gateway node — signature element representing the
                long-range wireless mesh linking gateways back to the dashboard. */}
            {gateways.length > 1 && (
              <svg
                className="pointer-events-none absolute left-[27px] top-6 h-[calc(100%-48px)] w-1"
                aria-hidden="true"
              >
                <line
                  x1="1" y1="0" x2="1" y2="100%"
                  stroke="#2C5837" strokeWidth="2"
                />
                <line
                  x1="1" y1="0" x2="1" y2="100%"
                  stroke="#6BCB3A" strokeWidth="2" strokeDasharray="4 6"
                  className="animate-trace"
                />
              </svg>
            )}

            {gateways.map((gw) => (
              <li key={gw.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(gw)}
                  className="card relative flex w-full min-h-touch items-center gap-4 text-left transition-colors
                    hover:border-signal"
                >
                  <span
                    className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full
                      border-2 ${gw.status === "online" ? "border-signal" : "border-pine-600"}`}
                  >
                    <GatewayIcon className="h-6 w-6 text-parchment" />
                    <span
                      className={`absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-pine-800 ${
                        gw.status === "online" ? "bg-signal" : "bg-parchmentdim/40"
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-data text-base font-semibold text-parchment">{gw.code}</p>
                    <p className="truncate text-sm text-parchmentdim">{gw.label}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                      gw.status === "online" ? "bg-signal/15 text-signal" : "bg-pine-700 text-parchmentdim"
                    }`}
                  >
                    {gw.status}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        )}

        {!loading && !error && gateways.length === 0 && (
          <div className="card mt-2 text-center">
            <p className="text-parchment">No gateways registered yet.</p>
            <p className="mt-1 text-sm text-parchmentdim">
              Register a physical FRLNK-GW device from the Me tab to get started.
            </p>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="card h-[76px] animate-pulse bg-pine-700/40" />
      ))}
    </div>
  );
}

function GatewayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 2v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" />
      <path d="M7 14c-2 2-2 6 0 8M17 14c2 2 2 6 0 8M4 11c-3 3-3 9 0 12M20 11c3 3 3 9 0 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
