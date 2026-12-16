import { supabase } from "./supabase";
import { currentLang, translate } from "./i18n";

// Translates text written by people (chat messages, a candidate's "about") with the AI of the
// "cv-ai" Edge Function. Results are kept in memory, so the same text is translated only once.
const cache = new Map<string, string>();

export async function translateText(text: string, target: "en" | "ru" | "kk"): Promise<string> {
  const key = target + "\u0000" + text;
  const hit = cache.get(key);
  if (hit) return hit;
  const { data, error } = await supabase.functions.invoke("cv-ai", { body: { mode: "translate", text, target } });
  let msg = "";
  if (error) {
    msg = error.message;
    try {
      const j = await (error as any).context?.json?.();
      if (j?.error) msg = j.error;
    } catch {}
  } else if ((data as any)?.error) msg = (data as any).error;
  if (msg) {
    // The raw error (model names, JSON, status codes) goes to the console only.
    console.warn("Translate failed:", msg);
    throw new Error(translate(currentLang(), "Could not translate right now. Please try again a bit later 😔"));
  }
  const reply = String((data as any)?.reply ?? "");
  cache.set(key, reply);
  return reply;
}
