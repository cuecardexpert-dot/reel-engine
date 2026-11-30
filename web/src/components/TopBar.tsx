'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect, useRef, useState} from 'react';
import type {Video} from '@/lib/ui';
import {useNiches} from './AccountsProvider';
import {IconBulb, IconGrid, IconPlus, IconSettings} from './Icons';
import {ThemeToggle} from './ThemeToggle';
import {isInProduction, useVideos} from './VideosProvider';

export function Mark({className = 'size-7'}: {className?: string}) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-[9px] bg-fg text-canvas ${className}`}>
      <svg viewBox="0 0 24 24" className="size-[55%]" aria-hidden>
        <rect x="6.5" y="3" width="11" height="18" rx="2.6" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M10.5 9.3v5.4l4.3-2.7z" fill="currentColor" />
      </svg>
    </span>
  );
}

// Live data only after mount so server HTML and the first client render match.
export const useLiveVideos = () => {
  const {videos} = useVideos();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? videos : null;
};

export type Nav = {engine: {on: boolean; down: string[]; since?: string}; ideas: {fresh: number; toApprove: number; toReview: number}};

// Engine health and the ideas that need you (GET /api/nav), refreshed every 20 s.
export const useNav = () => {
  const [nav, setNav] = useState<Nav | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch('/api/nav')
        .then((r) => (r.ok ? r.json() : null))
        .then((n) => alive && n && setNav(n))
        .catch(() => {});
    load();
    const t = setInterval(load, 20000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);
  return nav;
};

// Top bar: brand + pages on the left; live activity, theme, settings and New reel on the right.
// Phones get a bottom tab bar instead (Ideas · Reels · New · Settings).
export function TopBar() {
  const videos = useLiveVideos();
  const nav = useNav();
  const path = usePathname();
  const accent = useNiches()[0].accent;
  const making = (videos ?? []).filter(isInProduction);
  const ideasBadge = nav ? nav.ideas.fresh + nav.ideas.toApprove + nav.ideas.toReview : 0;

  const pages = [
    {href: '/', label: 'Ideas', icon: IconBulb, on: path === '/' || path.startsWith('/ideas'), badge: ideasBadge, live: false},
    {href: '/reels', label: 'Reels', icon: IconGrid, on: path.startsWith('/reels') || path.startsWith('/videos/'), badge: making.length, live: making.length > 0},
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur-xl backdrop-saturate-150">
        <div className="flex h-14 items-center gap-2 px-4 sm:px-5">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg pr-2" aria-label="Reel Engine home">
            <Mark />
            <span className="text-[15px] font-semibold tracking-tight">Reel Engine</span>
          </Link>

          <span className="mx-2 hidden h-5 w-px bg-line md:block" />

          <nav className="hidden items-center gap-0.5 md:flex" aria-label="Pages">
            {pages.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                aria-current={p.on ? 'page' : undefined}
                className={`relative flex h-9 items-center gap-2 rounded-full px-3.5 text-[13.5px] transition ${p.on ? 'bg-fill-strong font-medium text-fg' : 'text-fg-3 hover:bg-fill hover:text-fg'}`}
              >
                <p.icon className="size-[17px]" />
                {p.label}
                {/* Reels in the works already show in the activity button on wide screens */}
                {p.badge > 0 && !p.live && <Badge n={p.badge} live={false} dot={accent.dot} />}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <Activity making={making} nav={nav} dot={accent.dot} />
            <ThemeToggle />
            <Link
              href="/settings"
              aria-label="Settings"
              title="Settings"
              aria-current={path.startsWith('/settings') ? 'page' : undefined}
              className={`hidden size-9 place-items-center rounded-full transition hover:bg-fill hover:text-fg md:grid ${path.startsWith('/settings') ? 'bg-fill-strong text-fg' : 'text-fg-3'}`}
            >
              <IconSettings className="size-[18px]" />
            </Link>
            <Link
              href="/new"
              aria-current={path === '/new' ? 'page' : undefined}
              className={`ml-1.5 hidden h-9 items-center gap-1.5 rounded-full pl-3 pr-4 text-[13px] font-semibold transition active:scale-[0.97] md:flex ${accent.solid} ${accent.solidHover} ${path === '/new' ? 'opacity-50' : ''}`}
            >
              <IconPlus className="size-4" />
              New reel
            </Link>
          </div>
        </div>
      </header>

      {/* Phone tab bar (hidden on New reel, which has its own bottom bar) */}
      <nav aria-label="Pages" hidden={path === '/new'} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 md:hidden">
        <div className="mx-auto grid h-16 max-w-md grid-cols-4 items-center px-2">
          {pages.map((p) => (
            <Tab key={p.href} href={p.href} label={p.label} on={p.on}>
              <span className="relative">
                <p.icon className="size-[22px]" />
                {p.badge > 0 && (
                  <span className={`absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9.5px] font-bold tabular-nums ring-2 ring-canvas ${p.live ? `${accent.dot} text-black` : 'bg-fg text-canvas'}`}>{p.badge}</span>
                )}
              </span>
            </Tab>
          ))}
          <Link href="/new" aria-label="New reel" aria-current={path === '/new' ? 'page' : undefined} className="flex flex-col items-center gap-1">
            <span className={`grid size-10 place-items-center rounded-2xl shadow-lg shadow-black/15 transition active:scale-95 ${accent.solid}`}>
              <IconPlus className="size-5" />
            </span>
          </Link>
          <Tab href="/settings" label="Settings" on={path.startsWith('/settings')}>
            <IconSettings className="size-[22px]" />
          </Tab>
        </div>
      </nav>
    </>
  );
}

const Tab = ({href, label, on, children}: {href: string; label: string; on: boolean; children: React.ReactNode}) => (
  <Link href={href} aria-current={on ? 'page' : undefined} className={`flex flex-col items-center gap-1 text-[10.5px] transition ${on ? 'font-semibold text-fg' : 'text-fg-4'}`}>
    {children}
    {label}
  </Link>
);

const Badge = ({n, live, dot}: {n: number; live: boolean; dot: string}) => (
  <span className={`flex h-[18px] min-w-[18px] items-center justify-center gap-1 rounded-full px-1.5 text-[10.5px] font-semibold tabular-nums ${live ? 'bg-fill-strong text-fg' : 'bg-fg text-canvas'}`}>
    {live && <span className={`pulse-dot size-1.5 rounded-full ${dot}`} />}
    {n}
  </span>
);

// One button that says how things are: making N / all quiet / engine off. Opens a small panel
// with what's being made, what needs you, and the engine's health.
function Activity({making, nav, dot}: {making: Video[]; nav: Nav | null; dot: string}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', click);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', click);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  const off = nav ? !nav.engine.on : false;
  const trouble = nav ? nav.engine.down.length > 0 : false;
  const needs = nav ? [
    nav.ideas.toApprove > 0 && {n: nav.ideas.toApprove, label: nav.ideas.toApprove === 1 ? 'script to approve' : 'scripts to approve'},
    nav.ideas.toReview > 0 && {n: nav.ideas.toReview, label: nav.ideas.toReview === 1 ? 'reel to review' : 'reels to review'},
    nav.ideas.fresh > 0 && {n: nav.ideas.fresh, label: nav.ideas.fresh === 1 ? 'new idea from the sheet' : 'new ideas from the sheet'},
  ].filter(Boolean) as {n: number; label: string}[] : [];

  const label = off ? 'Engine off' : trouble ? 'Needs attention' : making.length ? `Making ${making.length}` : 'All quiet';
  const tone = off || trouble ? 'bg-rose-500' : making.length ? dot : 'bg-emerald-500';

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`flex h-9 items-center gap-2 rounded-full px-3 text-[13px] transition ${open ? 'bg-fill-strong text-fg' : 'text-fg-3 hover:bg-fill hover:text-fg'}`}
      >
        <span className="relative flex size-2">
          {(making.length > 0 || off || trouble) && <span className={`absolute inset-0 animate-ping rounded-full opacity-60 ${tone}`} />}
          <span className={`relative size-2 rounded-full ${tone}`} />
        </span>
        <span className="hidden sm:inline">{label}</span>
      </button>

      {open && (
        <div role="dialog" aria-label="Activity" className="rise fixed inset-x-3 top-[60px] z-50 overflow-hidden rounded-[22px] border border-line bg-surface shadow-2xl shadow-black/20 sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-[360px]">
          {/* Making now */}
          <section className="p-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-5">Making now</h3>
            {making.length ? (
              <ul className="mt-2 space-y-1">
                {making.map((v) => {
                  const pct = v.status === 'rendering' && v.progress != null ? Math.round(v.progress * 100) : null;
                  return (
                    <li key={v.id}>
                      <Link href={`/videos/${v.id}`} className="-mx-2 block rounded-xl px-2 py-2 transition hover:bg-fill">
                        <p className="truncate text-[13.5px] font-medium text-fg">{v.title}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-fg-4">
                          <span className={`pulse-dot size-1.5 shrink-0 rounded-full ${dot}`} />
                          <span className="truncate">{v.stage.replace(/\s*[·:-]?\s*\d+\s*%\s*$/, '') || 'Queued'}</span>
                          {pct != null && <span className="ml-auto tabular-nums text-fg-3">{pct}%</span>}
                        </p>
                        {pct != null && (
                          <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-fill-strong">
                            <span className={`block h-full rounded-full ${dot}`} style={{width: `${pct}%`}} />
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] text-fg-4">Nothing in the works. New reels and change requests show up here.</p>
            )}
          </section>

          {/* Needs you */}
          {needs.length > 0 && (
            <section className="border-t border-line p-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-5">Needs you</h3>
              <ul className="mt-2 space-y-0.5">
                {needs.map((n) => (
                  <li key={n.label}>
                    <Link href="/" className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2 text-[13.5px] text-fg-2 transition hover:bg-fill hover:text-fg">
                      <span className="grid h-6 min-w-6 place-items-center rounded-lg bg-fill-strong px-1.5 text-[12px] font-semibold tabular-nums text-fg">{n.n}</span>
                      {n.label}
                      <span className="ml-auto text-fg-5" aria-hidden>→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Engine */}
          <section className="flex items-center gap-3 border-t border-line bg-fill px-4 py-3">
            <span className={`size-2 shrink-0 rounded-full ${off || trouble ? 'bg-rose-500' : 'bg-emerald-500'}`} />
            <p className="min-w-0 flex-1 text-[12.5px] text-fg-3">
              {!nav
                ? 'Checking the engine…'
                : off
                  ? 'The engine on this PC is off. Start it with npm run engine:start.'
                  : trouble
                    ? `Restarting: ${nav.engine.down.join(', ')}`
                    : `Engine running on this PC${nav.engine.since ? ` · up ${upFor(nav.engine.since)}` : ''}`}
            </p>
            <Link href="/settings#autobuild" className="shrink-0 text-[12px] font-medium text-fg-3 hover:text-fg">
              Settings
            </Link>
          </section>
        </div>
      )}
    </div>
  );
}

const upFor = (iso: string) => {
  const m = Math.floor((Date.now() - Date.parse(iso)) / 60000);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return h < 48 ? `${h} h` : `${Math.floor(h / 24)} days`;
};
