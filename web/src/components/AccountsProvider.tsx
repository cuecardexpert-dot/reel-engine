'use client';

import {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {ACCENTS, NICHES, type NicheUi} from '@/lib/niches';

// Each account's profile from Settings (name, @handle, tagline, accent) applied over the built-in
// defaults in lib/niches.ts. Until the first fetch, pages render with the built-ins.
type Profile = {name: string; handle: string; tagline: string; accent: string};
type Ctx = {profiles: Record<string, Profile> | null; refresh: () => void; active: string; setActive: (id: string) => void};
const AccountsContext = createContext<Ctx>({profiles: null, refresh: () => {}, active: NICHES[0].id, setActive: () => {}});

// The account the app opens on, picked in Settings. A cookie so "/" can redirect on the server (next.config).
const COOKIE = 'reel-account';
const readCookie = () => document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))?.[1];

export function AccountsProvider({children}: {children: React.ReactNode}) {
  const [profiles, setProfiles] = useState<Record<string, Profile> | null>(null);
  // Default until mounted, so server HTML and the first client render match.
  const [active, setActiveState] = useState<string>(NICHES[0].id);
  useEffect(() => {
    const c = readCookie();
    if (c && NICHES.some((n) => n.id === c)) setActiveState(c);
  }, []);
  const setActive = useCallback((id: string) => {
    if (!NICHES.some((n) => n.id === id)) return;
    document.cookie = `${COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`;
    setActiveState(id);
  }, []);
  const refresh = useCallback(() => {
    fetch('/api/options')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.accounts && setProfiles(Object.fromEntries(Object.entries(d.accounts as Record<string, {profile: Profile}>).map(([id, a]) => [id, a.profile]))))
      .catch(() => {});
  }, []);
  useEffect(() => refresh(), [refresh]);
  const value = useMemo(() => ({profiles, refresh, active, setActive}), [profiles, refresh, active, setActive]);
  return <AccountsContext.Provider value={value}>{children}</AccountsContext.Provider>;
}

const merge = (base: NicheUi, p?: Profile): NicheUi => {
  if (!p) return base;
  const renamed = p.name && p.name !== base.label;
  return {
    ...base,
    label: p.name || base.label,
    short: renamed ? p.name.split(/\s+/)[0] : base.short,
    handle: p.handle || base.handle,
    tagline: p.tagline || base.tagline,
    accentId: ACCENTS[p.accent] ? p.accent : base.accentId,
    accent: ACCENTS[p.accent] ?? base.accent,
  };
};

export const useNiches = (): NicheUi[] => {
  const {profiles} = useContext(AccountsContext);
  return useMemo(() => NICHES.map((n) => merge(n, profiles?.[n.id])), [profiles]);
};

export const useNiche = (id: string | undefined | null): NicheUi => {
  const all = useNiches();
  return all.find((n) => n.id === id) ?? all[0];
};

export const useRefreshAccounts = () => useContext(AccountsContext).refresh;

export const useActiveAccount = () => {
  const {active, setActive} = useContext(AccountsContext);
  return {active, setActive};
};
