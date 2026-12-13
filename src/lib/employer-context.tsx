"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { Profile } from "./types";

interface Ctx {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  reload: () => Promise<void>;
}

const EmployerContext = createContext<Ctx>({ session: null, profile: null, loading: true, reload: async () => {} });

export function EmployerProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const uid = session?.user.id;
  useEffect(() => {
    if (!uid) return;
    let active = true;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", uid)
      .single()
      .then(({ data }) => {
        if (!active) return;
        setProfile(data as Profile | null);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [uid]);

  async function reload() {
    if (!uid) return;
    const { data } = await supabase.from("profiles").select("*").eq("id", uid).single();
    setProfile(data as Profile | null);
  }

  return <EmployerContext.Provider value={{ session, profile, loading, reload }}>{children}</EmployerContext.Provider>;
}

export const useEmployer = () => useContext(EmployerContext);
