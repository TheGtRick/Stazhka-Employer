"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";

export default function LoginPage() {
  const router = useRouter();
  const { session, profile } = useEmployer();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [company, setCompany] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (session && profile) router.replace("/");
  }, [session, profile, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setInfo("");
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { role: "employer", company_name: company.trim(), full_name: name.trim() } },
      });
      if (error) setError(error.message);
      else if (!data.session) setInfo("Account created. Check your email to confirm it, then sign in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setError(error.message);
    }
    setBusy(false);
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="hidden flex-col justify-center bg-brand p-12 text-white md:flex">
        <div className="text-3xl font-bold">Stazhka</div>
        <h1 className="mt-6 text-2xl font-semibold leading-snug">
          Meet motivated students and graduates who are ready for a first role.
        </h1>
        <ul className="mt-6 space-y-2 text-orange-50">
          <li>• Post a beginner-friendly role in minutes</li>
          <li>• Receive applications with a PDF resume</li>
          <li>• Chat with candidates and update their status</li>
          <li>• Search the talent pool for suitable interns</li>
        </ul>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
          <h2 className="text-xl font-bold">{mode === "login" ? "Employer sign in" : "Register your company"}</h2>
          {mode === "signup" && (
            <>
              <div>
                <label className="label">Company name</label>
                <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} required />
              </div>
              <div>
                <label className="label">Your name</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </>
          )}
          <div>
            <label className="label">Work email</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {info && <p className="text-sm text-emerald-700">{info}</p>}
          <button className="btn w-full" disabled={busy}>
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create employer account"}
          </button>
          <button
            type="button"
            className="w-full text-center text-sm text-stone-500 underline"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
          >
            {mode === "login" ? "New here? Register your company" : "Already registered? Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
