import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { ApiError } from "@/api/client";
import { FaralinkMark } from "@/pages/SplashScreen";

export default function Login() {
  const { login, register } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("demo@faralink.app");
  const [password, setPassword] = useState("faralink-demo-2026");
  const [fullName, setFullName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password, fullName, farmName);
      }
      navigate("/gateways");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-pine-900 px-6 py-10">
      <FaralinkMark className="h-16 w-16" />
      <h1 className="mt-4 font-display text-2xl font-bold text-parchment">
        {mode === "login" ? "Welcome back" : "Create your farm account"}
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 w-full max-w-sm space-y-3">
        {mode === "register" && (
          <>
            <Field label="Full name" value={fullName} onChange={setFullName} required />
            <Field label="Farm name" value={farmName} onChange={setFarmName} required />
          </>
        )}
        <Field label="Email" type="email" value={email} onChange={setEmail} required />
        <Field label="Password" type="password" value={password} onChange={setPassword} required minLength={8} />

        {error && (
          <p role="alert" className="rounded-lg bg-alert/15 px-3 py-2 text-sm text-alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>

      <button
        type="button"
        className="mt-4 text-sm font-semibold text-signal underline underline-offset-2"
        onClick={() => setMode(mode === "login" ? "register" : "login")}
      >
        {mode === "login" ? "New here? Create a farm account" : "Already have an account? Log in"}
      </button>

      <p className="mt-6 max-w-sm text-center text-xs text-parchmentdim">
        Demo login is pre-filled — just press Log in.
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-parchmentdim">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        minLength={minLength}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-touch w-full rounded-xl border border-pine-600 bg-pine-800 px-4 text-parchment
          placeholder:text-parchmentdim/60 focus:border-signal"
      />
    </label>
  );
}
