"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";
import { employerSignals, isValidKzBin } from "@/lib/verify";
import { useT } from "@/lib/i18n";

const STATUS_TEXT: Record<string, { title: string; cls: string; text: string }> = {
  unverified: {
    title: "Not verified yet",
    cls: "bg-stone-100 text-stone-700",
    text: "Fill in the form and send it for review. Until then students see your vacancies as “not verified”.",
  },
  pending: {
    title: "Waiting for review",
    cls: "bg-amber-100 text-amber-800",
    text: "We received your details. A Stazhka reviewer checks them, usually within a few working days.",
  },
  verified: {
    title: "Verified employer",
    cls: "bg-emerald-100 text-emerald-800",
    text: "Students see a green “verified employer” mark on all your vacancies. If you change the company name or BIN, we will check again.",
  },
  rejected: {
    title: "Not approved",
    cls: "bg-red-100 text-red-800",
    text: "We could not verify your company. Read the note below, fix the details and send them again.",
  },
};

export default function VerificationPage() {
  const { session, profile, reload } = useEmployer();
  const { t } = useT();
  const [f, setF] = useState({ company_name: "", company_bin: "", company_website: "", company_phone: "" });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setF({
      company_name: profile.company_name ?? "",
      company_bin: profile.company_bin ?? "",
      company_website: profile.company_website ?? "",
      company_phone: profile.company_phone ?? "",
    });
  }, [profile]);

  if (!profile || !session) return null;
  const st = STATUS_TEXT[profile.verification_status] ?? STATUS_TEXT.unverified;
  const locked = profile.verification_status === "pending";
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const binOk = isValidKzBin(f.company_bin);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setDone(false);
    if (!binOk) {
      setError(t("The BIN must be 12 digits with a correct control digit. Check it on your company registration certificate."));
      return;
    }
    if (!f.company_website.trim()) {
      setError(t("Please add your company website or a public page (Instagram, 2GIS, LinkedIn)."));
      return;
    }
    if (!profile!.verification_doc_path && !file) {
      setError(t("Please upload a document: a registration certificate or a company extract (PDF, JPG or PNG, up to 5 MB)."));
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setError(t("The file is larger than 5 MB."));
      return;
    }
    setBusy(true);
    let docPath = profile!.verification_doc_path;
    if (file) {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${session!.user.id}/${Date.now()}-${safe}`;
      const up = await supabase.storage.from("employer-docs").upload(path, file, { contentType: file.type });
      if (up.error) {
        setBusy(false);
        setError(up.error.message);
        return;
      }
      docPath = path;
    }
    const { error } = await supabase
      .from("profiles")
      .update({
        company_name: f.company_name.trim(),
        company_bin: f.company_bin.trim(),
        company_website: f.company_website.trim(),
        company_phone: f.company_phone.trim() || null,
        verification_doc_path: docPath,
        verification_status: "pending",
      })
      .eq("id", session!.user.id);
    setBusy(false);
    if (error) setError(error.message);
    else {
      setDone(true);
      setFile(null);
      reload();
    }
  }

  const signals = employerSignals({ ...profile, ...f });

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">{t("Company verification")}</h1>
      <p className="mt-1 text-sm text-stone-600">
        {t("Students trust verified employers more. We check that your company exists and that you work there. It is free.")}
      </p>

      <div className={`mt-5 rounded-xl p-4 ${st.cls}`}>
        <div className="font-semibold">{t(st.title)}</div>
        <p className="mt-1 text-sm">{t(st.text)}</p>
        {profile.verification_note && (
          <p className="mt-2 text-sm">
            <b>{t("Note from the reviewer:")}</b> {t(profile.verification_note)}
          </p>
        )}
      </div>

      <form onSubmit={submit} className="card mt-5 grid gap-4">
        <div>
          <label className="label">{t("Company name (as in the registration)")}</label>
          <input className="input" value={f.company_name} onChange={set("company_name")} required disabled={locked} />
        </div>
        <div>
          <label className="label">{t("BIN (12 digits)")}</label>
          <input
            className="input"
            inputMode="numeric"
            maxLength={12}
            value={f.company_bin}
            onChange={set("company_bin")}
            required
            disabled={locked}
            placeholder="123456789012"
          />
          {f.company_bin.length === 12 && (
            <p className={`mt-1 text-xs ${binOk ? "text-emerald-700" : "text-red-600"}`}>
              {binOk ? t("Format is valid.") : t("This BIN is not valid. Check the digits.")}
            </p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">{t("Website or public page")}</label>
            <input className="input" value={f.company_website} onChange={set("company_website")} disabled={locked} placeholder="https://company.kz" />
          </div>
          <div>
            <label className="label">{t("Phone for a check call")}</label>
            <input className="input" value={f.company_phone} onChange={set("company_phone")} disabled={locked} placeholder="+7 700 000 00 00" />
          </div>
        </div>
        <div>
          <label className="label">{t("Document (certificate of registration or company extract)")}</label>
          <input
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            className="text-sm"
            disabled={locked}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          {profile.verification_doc_path && !file && (
            <p className="mt-1 text-xs text-emerald-700">{t("A document is already uploaded. Choose a file only to replace it.")}</p>
          )}
          <p className="mt-1 text-xs text-stone-500">
            {t("Only the Stazhka reviewer can see this file. Cover personal data you do not need to show.")}
          </p>
        </div>

        <div className="rounded-lg bg-brand-light p-3 text-sm">
          <div className="mb-1 font-medium">{t("What the reviewer will check")}</div>
          <ul className="space-y-1 text-xs">
            {signals.map((s, i) => (
              <li key={i} className={s.ok === true ? "text-emerald-700" : s.ok === false ? "text-red-600" : "text-stone-600"}>
                {s.ok === true ? "✓ " : s.ok === false ? "✗ " : "• "}
                {t(s.text, s.vars)}
              </li>
            ))}
          </ul>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {done && <p className="text-sm text-emerald-700">{t("Sent. We will review your company soon.")}</p>}
        <div>
          <button className="btn" disabled={busy || locked}>
            {busy ? t("Sending…") : locked ? t("Waiting for review") : t("Send for review")}
          </button>
        </div>
      </form>
    </div>
  );
}
