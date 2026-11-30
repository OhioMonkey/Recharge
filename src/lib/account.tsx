"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { setAccount, type AccountState } from "@/lib/account-store";
import { memberSchoolId } from "@/lib/school";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

const EMPTY: AccountState = {
  ready: false,
  configured: false,
  email: null,
  schoolId: null,
  schoolName: null,
};

const AccountContext = createContext<AccountState>(EMPTY);

export function useAccount(): AccountState {
  return useContext(AccountContext);
}

async function loadSchool(email: string | null): Promise<Pick<AccountState, "schoolId" | "schoolName">> {
  const supabase = getSupabase();
  if (!supabase || !email) return { schoolId: null, schoolName: null };
  try {
    const schoolId = await memberSchoolId(supabase);
    const { data } = await supabase.from("schools").select("name").eq("id", schoolId).maybeSingle();
    return { schoolId, schoolName: typeof data?.name === "string" ? data.name : "Your school" };
  } catch {
    return { schoolId: null, schoolName: null };
  }
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [account, setStateAccount] = useState<AccountState>({
    ...EMPTY,
    ready: !configured,
    configured,
  });

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    let cancelled = false;
    async function apply(email: string | null) {
      const school = await loadSchool(email);
      if (cancelled) return;
      const next = { ready: true, configured: true, email, ...school };
      setAccount(next);
      setStateAccount(next);
    }
    void supabase.auth.getSession().then(({ data }) => apply(data.session?.user.email ?? null));
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      void apply(session?.user.email ?? null);
    });
    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(() => account, [account]);
  if (!account.ready) {
    return (
      <p className="px-5 py-8 text-sm text-muted" role="status">
        Checking your school account…
      </p>
    );
  }
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}
