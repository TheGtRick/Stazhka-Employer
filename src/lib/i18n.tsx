"use client";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ru } from "./locales/ru";
import { kk } from "./locales/kk";

// The English text is the key. A missing translation falls back to English.
export type Lang = "en" | "ru" | "kk";
export const LANGS: { key: Lang; label: string }[] = [
  { key: "kk", label: "Қаз" },
  { key: "ru", label: "Рус" },
  { key: "en", label: "Eng" },
];

const DICTS: Record<Lang, Record<string, string>> = { en: {}, ru, kk };
const LOCALES: Record<Lang, string> = { en: "en-GB", ru: "ru-RU", kk: "kk-KZ" };
const STORAGE_KEY = "stazhka_lang";

// Kept at module level so date helpers outside React follow the chosen language.
let current: Lang = "en";
export const currentLocale = () => LOCALES[current];
export const currentLang = () => current;

// Short dates like "10 дек." or "10 жел. 2026". Browsers often have no Kazakh month names
// (they print "M12"), so Kazakh is formatted by hand.
const KK_MONTHS = ["қаң.", "ақп.", "нау.", "сәу.", "мам.", "мау.", "шіл.", "там.", "қыр.", "қаз.", "қар.", "жел."];
export function formatDate(value: string | Date, opts: { year?: boolean; time?: boolean } = {}): string {
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  if (current === "kk") {
    let out = `${d.getDate()} ${KK_MONTHS[d.getMonth()]}`;
    if (opts.year) out += ` ${d.getFullYear()}`;
    if (opts.time) out += `, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    return out;
  }
  return d.toLocaleString(LOCALES[current], {
    day: "numeric",
    month: "short",
    ...(opts.year ? { year: "numeric" } : {}),
    ...(opts.time ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export type Vars = Record<string, string | number | null | undefined>;

export function translate(lang: Lang, text: string, vars?: Vars): string {
  let out = DICTS[lang][text] ?? text;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v ?? ""));
  return out;
}

// Finds a known text written in any language (for example a ready-made reason) and shows it in `lang`.
export function translateKnown(lang: Lang, text: string): string {
  if (DICTS[lang][text]) return DICTS[lang][text];
  for (const d of [ru, kk]) {
    const en = Object.keys(d).find((k) => d[k] === text);
    if (en) return translate(lang, en);
  }
  return text;
}

// The database writes the reminder message in English ("Reminder: I applied on 10 Dec 2026 and ...").
// Show it in the reader's language.
const REMINDER = /^Reminder: I applied on (\d{1,2}) ([A-Za-z]{3}) (\d{4}) and I am still waiting for a reply\. Thank you!$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function translateMessage(lang: Lang, body: string): string {
  const m = body.trim().match(REMINDER);
  if (!m || lang === "en") return body;
  const month = MONTHS.indexOf(m[2][0].toUpperCase() + m[2].slice(1).toLowerCase());
  if (month < 0) return body;
  const prev = current;
  current = lang;
  const date = formatDate(new Date(Number(m[3]), month, Number(m[1])), { year: true });
  current = prev;
  return translate(lang, "Reminder: I applied on {date} and I am still waiting for a reply. Thank you!", { date });
}

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (text: string, vars?: Vars) => string;
}

const LangContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (s) => s });

function detect(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ru" || saved === "kk") return saved;
  } catch {}
  const nav = (typeof navigator !== "undefined" ? navigator.language : "").toLowerCase();
  if (nav.startsWith("kk")) return "kk";
  if (nav.startsWith("ru")) return "ru";
  return "en";
}

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const l = detect();
    current = l;
    setLangState(l);
  }, []);

  useEffect(() => {
    current = lang;
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    current = l;
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {}
  }, []);

  const t = useCallback((text: string, vars?: Vars) => translate(lang, text, vars), [lang]);

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useT = () => useContext(LangContext);

export function LangSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang } = useT();
  return (
    <div className={`inline-flex rounded-lg bg-stone-100 p-0.5 text-xs ${className}`}>
      {LANGS.map((l) => (
        <button
          key={l.key}
          type="button"
          onClick={() => setLang(l.key)}
          className={`rounded-md px-2 py-1 font-medium ${
            lang === l.key ? "bg-white text-brand-dark shadow-sm" : "text-stone-500 hover:text-stone-800"
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
