"use client";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { translateText } from "@/lib/ai";

// Text written by a person with a small "Translate" link. The AI translates it into the site language.
export default function Translatable({
  text,
  className = "",
  linkClassName = "text-brand",
}: {
  text: string;
  className?: string;
  linkClassName?: string;
}) {
  const { t, lang } = useT();
  const [shown, setShown] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setShown(null);
    setError("");
  }, [lang, text]);

  async function run() {
    setBusy(true);
    setError("");
    try {
      setShown(await translateText(text, lang));
    } catch (e: any) {
      setError(e.message ?? String(e));
    }
    setBusy(false);
  }

  return (
    <div>
      <div className={className}>{shown ?? text}</div>
      <div className="mt-1 flex items-center gap-2 text-xs">
        <button
          type="button"
          className={`font-medium underline disabled:opacity-50 ${linkClassName}`}
          disabled={busy}
          onClick={() => (shown ? setShown(null) : run())}
        >
          {busy ? t("Translating…") : shown ? t("Show original") : t("Translate")}
        </button>
        {shown && <span className="opacity-60">{t("Translated by AI")}</span>}
      </div>
      {error && !busy && (
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <span className="opacity-70">{error}</span>
          <button type="button" className={`font-medium underline ${linkClassName}`} onClick={run}>
            {t("Try again")}
          </button>
        </div>
      )}
    </div>
  );
}
