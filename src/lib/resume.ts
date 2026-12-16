import { supabase } from "./supabase";
import { currentLang, translate } from "./i18n";

// Opens a resume PDF in a new tab through a temporary private link (valid 10 minutes).
export async function openResume(path: string) {
  const { data, error } = await supabase.storage.from("resumes").createSignedUrl(path, 600);
  if (error || !data?.signedUrl) {
    alert(error?.message ?? translate(currentLang(), "Could not open the file."));
    return;
  }
  window.open(data.signedUrl, "_blank");
}
