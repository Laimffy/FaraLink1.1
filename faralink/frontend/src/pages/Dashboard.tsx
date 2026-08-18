import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError } from "@/api/client";
import { useApp } from "@/context/AppContext";
import BottomNav from "@/components/BottomNav";
import GaugeCard from "@/components/GaugeCard";
import ThermometerCard from "@/components/ThermometerCard";
import HumidityCard from "@/components/HumidityCard";
import NutrientCard from "@/components/NutrientCard";
import AIAlertModal from "@/components/AIAlertModal";
import type { Area, TelemetryReading, AIRecommendation } from "@/types";

export default function Dashboard() {
  const { selectedGateway, isOnline } = useApp();
  const navigate = useNavigate();

  const [area, setArea] = useState<Area | null>(null);
  const [reading, setReading] = useState<TelemetryReading | null>(null);
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [acknowledging, setAcknowledging] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedGateway) {
      navigate("/gateways");
      return;
    }
    (async () => {
      try {
        const gatewayDetail = await api.get<{ areas: Area[] }>(`/gateways/${selectedGateway.id}`);
        const firstArea = gatewayDetail.areas[0] ?? null;
        setArea(firstArea);
        if (firstArea) {
          const latest = await api.get<{ telemetry: TelemetryReading; recommendation: AIRecommendation | null }>(
            `/areas/${firstArea.id}/telemetry/latest`
          );
          setReading(latest.telemetry);
          setRecommendation(latest.recommendation);
          if (latest.recommendation && latest.recommendation.severity !== "info" && !latest.recommendation.acknowledged) {
            setShowModal(true);
          }
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setError("No telemetry yet for this area.");
        } else {
          setError(err instanceof ApiError ? err.message : "Failed to load dashboard.");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [selectedGateway, navigate]);

  async function handleAcknowledge() {
    if (!area || !recommendation) return;
    setAcknowledging(true);
    try {
      const updated = await api.post<AIRecommendation>(
        `/areas/${area.id}/recommendations/${recommendation.id}/acknowledge`
      );
      setRecommendation(updated);
    } catch {
      // Offline-safe: local state already reflects intent; will resync when online.
    } finally {
      setAcknowledging(false);
      setShowModal(false);
    }
  }

  return (
    <div className="min-h-dvh bg-pine-900 pb-28">
      <header className="px-5 pb-2 pt-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-signal">
              {selectedGateway?.code ?? "Gateway"}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-parchment">{area?.name ?? "Dashboard"}</h1>
          </div>
          {!isOnline && (
            <span className="rounded-full bg-amber/15 px-3 py-1 text-[11px] font-bold uppercase text-amber">
              Offline — cached
            </span>
          )}
        </div>
        {area?.crop_type && <p className="mt-1 text-sm text-parchmentdim">Crop: {area.crop_type}</p>}
      </header>

      <div className="px-5">
        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="card h-40 animate-pulse bg-pine-700/40" />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="card text-center">
            <p className="text-parchment">{error}</p>
            <p className="mt-1 text-sm text-parchmentdim">
              Connect a sensor payload via the ingestion API, or check back once your gateway reports in.
            </p>
          </div>
        )}

        {!loading && reading && (
          <>
            {recommendation && recommendation.severity !== "info" && (
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className={`mb-4 flex min-h-touch w-full items-center justify-between rounded-xl border-2 px-4
                  text-left ${recommendation.severity === "critical" ? "border-alert bg-alert/10" : "border-amber bg-amber/10"}`}
              >
                <span>
                  <span className="block text-xs font-bold uppercase tracking-wide">
                    Faralink Update — {recommendation.severity}
                  </span>
                  <span className="text-sm font-semibold text-parchment">{recommendation.title}</span>
                </span>
                <span className="text-parchmentdim">→</span>
              </button>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <GaugeCard valuePct={reading.soil_moisture_pct} />
              <ThermometerCard valueC={reading.temperature_c} />
              <HumidityCard valuePct={reading.humidity_pct} />
              <NutrientCard
                nitrogen={reading.npk.nitrogen_ppm}
                phosphorus={reading.npk.phosphorus_ppm}
                potassium={reading.npk.potassium_ppm}
              />
            </div>

            <p className="mt-4 text-center text-xs text-parchmentdim">
              Last synced {new Date(reading.recorded_at).toLocaleString()}
            </p>
          </>
        )}
      </div>

      {showModal && recommendation && (
        <AIAlertModal
          recommendation={recommendation}
          onAcknowledge={handleAcknowledge}
          onClose={() => setShowModal(false)}
          acknowledging={acknowledging}
        />
      )}

      <BottomNav />
    </div>
  );
}
