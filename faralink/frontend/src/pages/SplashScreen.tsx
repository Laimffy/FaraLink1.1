import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";

export default function SplashScreen() {
  const navigate = useNavigate();
  const { user } = useApp();

  function handleEnter() {
    navigate(user ? "/gateways" : "/login");
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-pine-900 px-6 text-center">
      <FaralinkMark className="h-28 w-28" />
      <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-parchment">
        Faralink
      </h1>
      <p className="mt-2 max-w-xs text-sm text-parchmentdim">
        Real-time field intelligence for the smart farming transition.
      </p>
      <button type="button" onClick={handleEnter} className="btn-primary mt-10 w-full max-w-xs">
        Enter
      </button>
    </div>
  );
}

/** Digital leaf/circuit motif logo. */
export function FaralinkMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="58" fill="#16301F" stroke="#2C5837" strokeWidth="2" />
      <path
        d="M60 96C40 96 26 82 26 60c0-24 18-40 46-40 0 28-6 44-12 52"
        fill="none"
        stroke="#6BCB3A"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M60 96C68 84 72 68 72 52" fill="none" stroke="#6BCB3A" strokeWidth="4" strokeLinecap="round" />
      <circle cx="72" cy="52" r="4" fill="#F4F7F2" />
      <circle cx="86" cy="38" r="4" fill="#F4F7F2" />
      <circle cx="60" cy="96" r="4" fill="#F4F7F2" />
      <path d="M72 52 86 38" stroke="#F4F7F2" strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" />
    </svg>
  );
}
