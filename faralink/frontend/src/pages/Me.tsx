import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import BottomNav from "@/components/BottomNav";

export default function Me() {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="min-h-dvh bg-pine-900 pb-28">
      <header className="px-5 pb-2 pt-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-signal">Account</p>
        <h1 className="mt-1 text-2xl font-bold text-parchment">Me</h1>
      </header>

      <div className="space-y-4 px-5 pt-4">
        <section className="card flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-signal font-display text-xl font-bold text-pine-950">
            {(user?.full_name ?? "?").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-parchment">{user?.full_name ?? "Guest"}</p>
            <p className="text-sm text-parchmentdim">{user?.email}</p>
          </div>
        </section>

        <section className="card">
          <h2 className="font-display text-base font-semibold text-parchment">Subscription</h2>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm text-parchmentdim">Current plan</span>
            <span className="rounded-full bg-signal/15 px-3 py-1 text-xs font-bold uppercase text-signal">
              {user?.plan ?? "free"}
            </span>
          </div>
          {user?.plan === "free" && (
            <>
              <p className="mt-2 text-sm text-parchmentdim">
                Upgrade to Faralink Cloud for multi-gateway management and custom AI agronomist
                reports.
              </p>
              <button type="button" className="btn-primary mt-3 w-full">
                Upgrade to Cloud
              </button>
            </>
          )}
        </section>

        <section className="card">
          <h2 className="font-display text-base font-semibold text-parchment">Data & Privacy</h2>
          <p className="mt-1 text-sm text-parchmentdim">
            Your farm data is isolated from every other Faralink account. Request an export or
            deletion any time.
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn-secondary flex-1">Export data</button>
            <button type="button" className="btn-secondary flex-1">Delete account</button>
          </div>
        </section>

        <button type="button" className="btn-secondary w-full" onClick={handleLogout}>
          Log out
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
