export interface UserProfile {
  id: string;
  tenant_id: string;
  email: string;
  full_name: string;
  role: string;
  plan: "free" | "pro";
}

export interface Gateway {
  id: string;
  code: string;
  label: string;
  firmware_version: string;
  status: "online" | "offline" | "degraded";
  last_seen_at: string | null;
  area_count: number;
}

export interface Area {
  id: string;
  gateway_id: string;
  name: string;
  crop_type: string | null;
}

export interface TelemetryReading {
  id: string;
  area_id: string;
  soil_moisture_pct: number;
  temperature_c: number;
  humidity_pct: number;
  npk: {
    nitrogen_ppm: number;
    phosphorus_ppm: number;
    potassium_ppm: number;
  };
  recorded_at: string;
}

export type Severity = "info" | "warning" | "critical";

export interface AIRecommendationStep {
  label: string;
  detail: string;
}

export interface AIRecommendation {
  id: string;
  area_id: string;
  severity: Severity;
  title: string;
  diagnosis: string;
  steps: AIRecommendationStep[];
  acknowledged: boolean;
  created_at: string;
}
