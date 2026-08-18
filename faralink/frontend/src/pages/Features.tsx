import BottomNav from "@/components/BottomNav";

const FEATURES = [
  {
    title: "Real-Time Monitoring",
    detail: "Live soil moisture, temperature, humidity, and nutrient readings streamed straight from your field gateways.",
  },
  {
    title: "AI-Driven Insights",
    detail: "Faralink's AI service layer diagnoses environmental risk the moment a reading crosses a safe threshold and hands you a step-by-step recovery plan.",
  },
  {
    title: "Wireless Data Transmission",
    detail: "Long-range FRLNK-GW_1.x gateways relay sensor data over low-power wireless, built for rural coverage gaps.",
  },
  {
    title: "Cloud Management",
    detail: "Manage multiple gateways and areas from one account with the Faralink Cloud tier, with data isolated per farm.",
  },
  {
    title: "Trend Analysis",
    detail: "Review telemetry history per area to spot slow-moving issues, like nutrient drift, before they become crop losses.",
  },
];

export default function Features() {
  return (
    <div className="min-h-dvh bg-pine-900 pb-28">
      <header className="px-5 pb-2 pt-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-signal">Platform</p>
        <h1 className="mt-1 text-2xl font-bold text-parchment">Features</h1>
      </header>

      <ul className="space-y-3 px-5 pt-4">
        {FEATURES.map((f, i) => (
          <li key={f.title} className="card animate-rise-in" style={{ animationDelay: `${i * 60}ms` }}>
            <h2 className="font-display text-lg font-semibold text-parchment">{f.title}</h2>
            <p className="mt-1 text-sm text-parchmentdim">{f.detail}</p>
          </li>
        ))}
      </ul>

      <BottomNav />
    </div>
  );
}
