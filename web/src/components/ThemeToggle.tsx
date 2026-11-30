'use client';

import {useEffect, useState} from 'react';

// Light / dark / follow the system. The choice is a per-browser convenience (localStorage);
// THEME_SCRIPT in layout.tsx applies it before first paint so there is no flash.
export type ThemeMode = 'system' | 'light' | 'dark';
const KEY = 'reel-engine:theme';
const EVENT = 'reel-engine:theme';
const ORDER: ThemeMode[] = ['system', 'light', 'dark'];

export const THEME_SCRIPT = `(function(){try{var m=localStorage.getItem('${KEY}')||'system';var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){document.documentElement.classList.add('dark');}})();`;

const apply = (m: ThemeMode) => {
  const dark = m === 'dark' || (m === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
};
const stored = (): ThemeMode => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
};

// Shared by the top-bar button and Settings → Appearance; both stay in sync.
export function useThemeMode() {
  const [mode, setModeState] = useState<ThemeMode | null>(null);

  useEffect(() => {
    setModeState(stored());
    const on = () => setModeState(stored());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);

  useEffect(() => {
    if (!mode) return;
    apply(mode);
    if (mode !== 'system') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const on = () => apply('system');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [mode]);

  const setMode = (m: ThemeMode) => {
    try {
      if (m === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, m);
    } catch {
      /* storage blocked */
    }
    setModeState(m);
    window.dispatchEvent(new Event(EVENT));
  };
  return [mode, setMode] as const;
}

export function ThemeIcon({mode, className = 'size-[18px]'}: {mode: ThemeMode | null; className?: string}) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {mode === 'light' ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </>
      ) : mode === 'dark' ? (
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}

export function ThemeToggle() {
  const [mode, setMode] = useThemeMode();
  const label = mode === 'light' ? 'Light' : mode === 'dark' ? 'Dark' : 'System';
  return (
    <button
      type="button"
      onClick={() => setMode(ORDER[(ORDER.indexOf(mode ?? 'system') + 1) % ORDER.length])}
      title={`Theme: ${label} (click to change)`}
      aria-label={`Theme: ${label}. Click to change.`}
      className="grid size-9 place-items-center rounded-full text-fg-3 transition hover:bg-fill hover:text-fg"
    >
      <ThemeIcon mode={mode} />
    </button>
  );
}
