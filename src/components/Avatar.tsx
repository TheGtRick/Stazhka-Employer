"use client";
import { useState } from "react";
import { initials } from "@/lib/constants";

// Candidate photo, or initials when there is no photo (or it fails to load).
export default function Avatar({ name, url, className }: { name?: string | null; url?: string | null; className: string }) {
  const [broken, setBroken] = useState(false);
  if (url && !broken) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" onError={() => setBroken(true)} className={`${className} shrink-0 rounded-full bg-brand-light object-cover`} />;
  }
  return (
    <div className={`${className} flex shrink-0 items-center justify-center rounded-full bg-brand-light font-bold text-brand-dark`}>
      {initials(name)}
    </div>
  );
}
