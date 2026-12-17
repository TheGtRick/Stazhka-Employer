"use client";
import { useEffect, useState } from "react";
import { FormSideDecor, HiringIllustration, PanelPattern } from "@/components/LoginArt";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";
import { LangSwitcher, useT } from "@/lib/i18n";
import { checkPassword } from "@/lib/password";
import PasswordStrength from "@/components/PasswordStrength";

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
  const [invite, setInvite] = useState("");
  const [inviteState, setInviteState] = useState<"none" | "checking" | "valid" | "invalid">("none");
  const [inviteCompany, setInviteCompany] = useState<string | null>(null);

  // After the confirmation email link, Supabase adds the result to the address (#error=... or #access_token=...).
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (hash.get("error_code") === "otp_expired") {
      setError(t("This confirmation link has already been used or has expired. If you already confirmed your email, just sign in."));
    } else if (hash.get("error")) {
      setError(t("Could not confirm your email. Please try the link again or register again to get a new one."));
    } else if (hash.get("access_token") && hash.get("type") === "signup") {
      setInfo(t("Your email is confirmed. You can sign in now."));
    }
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A link like /login?invite=STZ-XXXX-... opens the signup form with the code filled in.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("invite");
    if (code) {
      setMode("signup");
      setInvite(code.trim().toUpperCase());
    }
  }, []);

  // Check the code on the server (only says valid or not, and the company name).
  useEffect(() => {
    const code = invite.trim();
    if (!code) {
      setInviteState("none");
      setInviteCompany(null);
      return;
    }
    setInviteState("checking");
    let active = true;
    const timer = setTimeout(async () => {
      const { data, error } = await supabase.rpc("check_company_invite", { p_code: code });
      if (!active) return;
      const row = Array.isArray(data) ? data[0] : null;
      if (error || !row?.valid) {
        setInviteState("invalid");
        setInviteCompany(null);
      } else {
        setInviteState("valid");
        setInviteCompany(row.company_name ?? null);
        if (row.company_name) setCompany(row.company_name);
      }
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [invite]);

  useEffect(() => {
    if (session && profile) router.replace("/");
  }, [session, profile, router]);

  const pwCheck = checkPassword(password, [email.split("@")[0], company.trim(), name.trim()]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "signup" && pwCheck.strength === "weak") {
      setError(t("The password is too weak. Make it longer and add a number, a capital letter or a symbol."));
      return;
    }
    setBusy(true);
    setError("");
    setInfo("");
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          // Bring employers back to this site after they confirm the email (not to the student app).
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            role: "employer",
            company_name: company.trim(),
            full_name: name.trim(),
            ...(invite.trim() ? { invite_code: invite.trim().toUpperCase() } : {}),
          },
        },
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
          {mode === "signup" && inviteState === "valid" && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <b>{t("You were invited to Stazhka.")}</b>{" "}
              {t("Your company will be verified right away, no documents needed.")}
            </div>
          )}
          {mode === "signup" && (
            <>
              <div>
                <label className="label">{t("Company name")}</label>
                <input
                  className="input disabled:bg-stone-100 disabled:text-stone-600"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  disabled={inviteState === "valid" && !!inviteCompany}
                  required
                />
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
              minLength={mode === "signup" ? 8 : 6}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {mode === "signup" && password.length > 0 && <PasswordStrength check={pwCheck} />}
          </div>
          {mode === "signup" && (
            <div>
              <label className="label">{t("Invitation code (optional)")}</label>
              <input
                className="input font-mono"
                placeholder="STZ-XXXX-XXXX-XXXX-XXXX"
                value={invite}
                onChange={(e) => setInvite(e.target.value.toUpperCase())}
              />
              {inviteState === "checking" && <p className="mt-1 text-xs text-stone-500">{t("Checking the code…")}</p>}
              {inviteState === "invalid" && (
                <p className="mt-1 text-xs text-amber-700">
                  {t("This invitation is not valid, already used or expired. You can still register and verify your company the usual way.")}
                </p>
              )}
            </div>
          )}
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
