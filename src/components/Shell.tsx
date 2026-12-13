"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/vacancies", label: "Vacancies" },
  { href: "/candidates", label: "Find candidates" },
  { href: "/verification", label: "Verification" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const { session, profile, loading } = useEmployer();
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/login";

  useEffect(() => {
    if (!loading && !session && !isLogin) router.replace("/login");
  }, [loading, session, isLogin, router]);

  if (isLogin) return <>{children}</>;

  if (loading || !session || !profile) {
    return <div className="p-10 text-sm text-stone-500">Loading…</div>;
  }

  if (profile.role !== "employer") {
    return (
      <div className="mx-auto max-w-md p-10">
        <div className="card">
          <h1 className="text-lg font-bold">This site is for employers</h1>
          <p className="mt-2 text-sm text-stone-600">
            You are signed in with a student account. Students use the Stazhka mobile app. To post vacancies,
            register a separate employer account with a different email.
          </p>
          <button className="btn mt-4" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-stone-200 bg-white md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <div>
            <div className="text-lg font-bold text-brand">Stazhka</div>
            <div className="text-xs text-stone-500">for Employers</div>
          </div>
        </div>
        <nav className="flex gap-1 px-3 pb-3 md:flex-col md:pb-0">
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  active ? "bg-brand-light text-brand-dark" : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden border-t border-stone-200 p-4 text-sm md:mt-8 md:block">
          <div className="font-medium">{profile.company_name || profile.full_name}</div>
          <div className="truncate text-xs text-stone-500">{profile.email}</div>
          <button className="mt-3 text-xs text-stone-500 underline" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-10">
        <div className="mx-auto max-w-5xl">
          {profile.verification_status !== "verified" && pathname !== "/verification" && (
            <Link
              href="/verification"
              className="mb-5 block rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200"
            >
              {profile.verification_status === "pending"
                ? "Your company is waiting for review."
                : profile.verification_status === "rejected"
                ? "Your company was not approved. Open this page to see why and send the details again."
                : "Your company is not verified. Students trust verified employers more. Verify now →"}
            </Link>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
