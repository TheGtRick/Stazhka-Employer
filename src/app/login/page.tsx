"use client";
import { useEffect, useState } from "react";
import { FormSideDecor, HiringIllustration, PanelPattern } from "@/components/LoginArt";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";
import { LangSwitcher, useT } from "@/lib/i18n";

export default function LoginPage() {
  const router = useRouter();
  const { session, profile } = useEmployer();
  const { t } = useT();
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
      else if (!data.session) setInfo(t("Account created. Check your email to confirm it, then sign in."));
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setError(error.message);
    }
    setBusy(false);
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden flex-col justify-center overflow-hidden bg-brand p-12 text-white md:flex">
        <PanelPattern />
        <div className="relative z-10 mx-auto w-full max-w-xl">
        <HiringIllustration className="mb-10 w-full max-w-lg drop-shadow-xl" />
        <div className="text-3xl font-bold">Stazhka</div>
        <h1 className="mt-6 text-2xl font-semibold leading-snug">
          {t("Meet motivated students and graduates who are ready for a first role.")}
        </h1>
        <ul className="mt-6 space-y-2 text-orange-50">
          <li>• {t("Post a beginner-friendly role in minutes")}</li>
          <li>• {t("Receive applications with a PDF resume")}</li>
          <li>• {t("Chat with candidates and update their status")}</li>
          <li>• {t("Search the talent pool for suitable interns")}</li>
        </ul>
        </div>
      </div>

      <div className="relative flex items-center justify-center overflow-hidden p-6">
        <FormSideDecor />
        <LangSwitcher className="absolute right-6 top-6 z-10" />
        <form onSubmit={submit} className="card relative z-10 w-full max-w-sm space-y-3 shadow-lg">
          <h2 className="text-xl font-bold">{mode === "login" ? t("Employer sign in") : t("Register your company")}</h2>
          {mode === "signup" && (
            <>
              <div>
                <label className="label">{t("Company name")}</label>
                <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} required />
              </div>
              <div>
                <label className="label">{t("Your name")}</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </>
          )}
          <div>
            <label className="label">{t("Work email")}</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">{t("Password")}</label>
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
            {busy ? t("Please wait…") : mode === "login" ? t("Sign in") : t("Create employer account")}
          </button>
          <button
            type="button"
            className="w-full text-center text-sm text-stone-500 underline"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
          >
            {mode === "login" ? t("New here? Register your company") : t("Already registered? Sign in")}
          </button>
        </form>
      </div>
    </div>
  );
}
