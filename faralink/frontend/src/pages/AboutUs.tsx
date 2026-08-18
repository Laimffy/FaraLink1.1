import BottomNav from "@/components/BottomNav";

const TEAM = [
  { initials: "MR", name: "M. Reyes", role: "Product & Agronomy" },
  { initials: "JD", name: "J. Dela Cruz", role: "Firmware & Gateways" },
  { initials: "AS", name: "A. Santos", role: "AI & Backend" },
  { initials: "KP", name: "K. Panganiban", role: "Design & Frontend" },
];

export default function AboutUs() {
  return (
    <div className="min-h-dvh bg-pine-900 pb-28">
      <header className="px-5 pb-2 pt-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-signal">Faralink</p>
        <h1 className="mt-1 text-2xl font-bold text-parchment">About Us</h1>
      </header>

      <div className="space-y-4 px-5 pt-4">
        <section className="card">
          <h2 className="font-display text-lg font-semibold text-parchment">Vision</h2>
          <p className="mt-1 text-sm text-parchmentdim">
            A future where every farm, regardless of size or connectivity, has the same early
            warning intelligence as the largest agribusiness operations.
          </p>
        </section>

        <section className="card">
          <h2 className="font-display text-lg font-semibold text-parchment">Mission</h2>
          <p className="mt-1 text-sm text-parchmentdim">
            We build rugged, affordable field-monitoring hardware paired with AI that turns raw
            sensor noise into a clear, actionable next step — so farmers can act before a yield is
            lost, not after.
          </p>
        </section>

        <section className="card">
          <h2 className="font-display text-lg font-semibold text-parchment">Team</h2>
          <div className="mt-3 grid grid-cols-2 gap-4">
            {TEAM.map((member) => (
              <div key={member.initials} className="flex flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-signal bg-pine-700 font-display text-lg font-bold text-signal">
                  {member.initials}
                </div>
                <p className="mt-2 text-sm font-semibold text-parchment">{member.name}</p>
                <p className="text-xs text-parchmentdim">{member.role}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <BottomNav />
    </div>
  );
}
