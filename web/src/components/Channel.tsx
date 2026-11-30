'use client';

import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useMemo, useRef, useState} from 'react';
import {lookFromFile, lookOf, versionFromFile} from '@/lib/looks';
import type {NicheUi} from '@/lib/niches';
import {statusUi} from '@/lib/status';
import {ago, DRAFT_KEY, fileUrl, mb, type Video} from '@/lib/ui';
import {useNiche} from './AccountsProvider';
import {IconAlert, IconBulb, IconDownload, IconSearch, IconSpark} from './Icons';
import {Mark, useLiveVideos, useNav} from './TopBar';
import {isInProduction} from './VideosProvider';

type Filter = 'all' | 'ready' | 'making' | 'failed';
type Sort = 'new' | 'old';
const DAY = 86400e3;

// Home: start a reel, see the latest one, follow what's being made, browse the library.
export function Channel({niche}: {niche: string}) {
  const ui = useNiche(niche);
  const all = useLiveVideos();
  const nav = useNav();
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('new');
  const [q, setQ] = useState('');

  const mine = useMemo(() => (all ?? []).filter((v) => v.niche === ui.id), [all, ui.id]);
  const making = mine.filter(isInProduction);
  const ready = mine.filter((v) => v.status === 'ready');
  const failed = mine.filter((v) => v.status === 'failed');
  const week = mine.filter((v) => Date.now() - Date.parse(v.createdAt) < 7 * DAY).length;
  const latest = ready[0];
  const ideasWaiting = nav ? nav.ideas.fresh + nav.ideas.toApprove + nav.ideas.toReview : null;

  const shown = mine
    .filter((v) => (filter === 'all' ? true : filter === 'ready' ? v.status === 'ready' : filter === 'making' ? isInProduction(v) : v.status === 'failed'))
    .filter((v) => !q.trim() || v.title.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (sort === 'new' ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)));
  const groups = groupByDay(shown);

  const tabs: {id: Filter; label: string; count: number}[] = [
    {id: 'all', label: 'All', count: mine.length},
    {id: 'ready', label: 'Ready', count: ready.length},
    {id: 'making', label: 'Making', count: making.length},
    ...(failed.length ? [{id: 'failed' as Filter, label: 'Failed', count: failed.length}] : []),
  ];

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6">
      {/* Channel */}
      <header className="rise flex items-center gap-4 pt-7 sm:pt-10">
        <Avatar ui={ui} live={making.length > 0} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5">
            <h1 className="display text-[22px] leading-tight sm:text-[26px]">{ui.label}</h1>
            <span className="text-[13px] text-fg-4">@{ui.handle}</span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-[13.5px] text-fg-3">{ui.tagline}</p>
        </div>
      </header>

      {/* Start a reel + numbers */}
      <section className="mt-7 grid gap-3 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Composer ui={ui} />
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Reels made" value={all ? mine.length : null} sub={all ? `${week} this week` : undefined} />
          <StatCard label="Ready to post" value={all ? ready.length : null} sub={latest ? `latest ${ago(latest.createdAt)}` : undefined} />
          <StatCard label="Making now" value={all ? making.length : null} sub={making.length ? 'see progress below' : 'engine is free'} live={making.length > 0} dot={ui.accent.dot} />
          <StatCard label="Ideas need you" value={ideasWaiting} sub="open Ideas →" href="/" icon />
        </div>
      </section>

      {/* Making now */}
      {making.length > 0 && (
        <section className="mt-10">
          <SectionHead title="Making now" count={making.length} live dot={ui.accent.dot} />
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
            {making.map((v) => (
              <MakingCard key={v.id} v={v} ui={ui} />
            ))}
          </div>
        </section>
      )}

      {/* Latest reel */}
      {latest && filter === 'all' && !q && <Latest v={latest} ui={ui} />}

      {/* Library */}
      <section className="mt-12">
        <SectionHead title="Library" count={mine.length} />
        <div className="sticky top-14 z-30 -mx-4 mb-5 flex flex-wrap items-center gap-2 bg-canvas/85 px-4 py-2.5 backdrop-blur-xl sm:-mx-6 sm:px-6">
          <div role="tablist" className="flex rounded-full bg-fill p-1">
            {tabs.map((t) => {
              const on = filter === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={on}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] transition sm:px-3.5 ${on ? 'bg-surface font-medium text-fg shadow-sm ring-1 ring-line' : 'text-fg-4 hover:text-fg-2'}`}
                >
                  {t.label}
                  <span className={`tabular-nums text-[12px] ${on ? 'text-fg-4' : 'text-fg-5'}`}>{t.count}</span>
                </button>
              );
            })}
          </div>
          <label className="order-last flex h-10 w-full items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-fg-4 transition focus-within:border-line-strong elev sm:order-none sm:ml-auto sm:h-9 sm:w-60">
            <IconSearch className="size-4 shrink-0" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reels" className="min-w-0 flex-1 bg-transparent text-[13.5px] text-fg outline-none placeholder:text-fg-5 focus-visible:outline-none" />
            {q && (
              <button type="button" onClick={() => setQ('')} className="text-[12px] text-fg-4 hover:text-fg">
                Clear
              </button>
            )}
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort"
            className="ml-auto h-9 rounded-full border border-line bg-surface px-3 text-[13px] text-fg-2 outline-none elev sm:ml-0"
          >
            <option value="new">Newest</option>
            <option value="old">Oldest</option>
          </select>
        </div>

        {!all ? (
          <Grid>
            {Array.from({length: 10}).map((_, i) => (
              <div key={i} className="shimmer aspect-[9/16] rounded-2xl bg-surface" />
            ))}
          </Grid>
        ) : mine.length === 0 ? (
          <Empty ui={ui} />
        ) : shown.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-[15px] font-medium text-fg-2">Nothing here{q ? ` for “${q}”` : ''}</p>
            <button type="button" onClick={() => (setQ(''), setFilter('all'))} className="mt-2 text-[13px] text-fg-4 underline-offset-4 hover:text-fg hover:underline">
              Show all reels
            </button>
          </div>
        ) : (
          <div className="space-y-9">
            {groups.map(([label, list]) => (
              <div key={label}>
                <h3 className="mb-3 text-[12px] font-medium text-fg-4">{label}</h3>
                <Grid>
                  {list.map((v) => (
                    <PosterTile key={v.id} v={v} ui={ui} />
                  ))}
                </Grid>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ───────────── Composer ───────────── */

function Composer({ui}: {ui: NicheUi}) {
  const router = useRouter();
  const [text, setText] = useState('');
  const go = () => {
    try {
      if (text.trim()) sessionStorage.setItem(DRAFT_KEY, text.trim());
    } catch {
      /* storage blocked: New reel opens empty */
    }
    router.push('/new');
  };
  return (
    <div className={`relative flex flex-col overflow-hidden rounded-[24px] border border-line bg-surface p-5 transition elev sm:p-6 ${ui.accent.focus}`}>
      <div className={`pointer-events-none absolute -right-24 -top-24 size-64 rounded-full opacity-[0.12] blur-3xl ${ui.accent.dot}`} aria-hidden />
      <p className="display relative text-[19px] text-fg sm:text-[21px]">What&apos;s the story today?</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) go();
        }}
        rows={3}
        placeholder="Paste a news story, a few notes or a full script…"
        className="relative mt-3 w-full flex-1 resize-none bg-transparent text-[15px] leading-relaxed text-fg outline-none placeholder:text-fg-5 focus-visible:outline-none"
      />
      <div className="relative mt-3 flex flex-wrap items-center gap-2">
        <p className="mr-auto text-[12px] text-fg-4">The engine researches, writes, designs, voices and renders it.</p>
        <Link href="/" className="flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-[13px] text-fg-2 transition hover:border-line-strong hover:text-fg">
          <IconBulb className="size-4" />
          From an idea
        </Link>
        <button type="button" onClick={go} className={`flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition active:scale-[0.97] ${ui.accent.solid} ${ui.accent.solidHover}`}>
          <IconSpark className="size-4" />
          {text.trim() ? 'Make this reel' : 'New reel'}
        </button>
      </div>
    </div>
  );
}

function StatCard({label, value, sub, live, dot, href, icon}: {label: string; value: number | null; sub?: string; live?: boolean; dot?: string; href?: string; icon?: boolean}) {
  const body = (
    <>
      <p className="flex items-center gap-1.5 text-[12px] text-fg-4">
        {live && <span className={`pulse-dot size-1.5 rounded-full ${dot}`} />}
        {icon && <IconBulb className="size-3.5" />}
        {label}
      </p>
      <p className="display mt-2 text-[30px] tabular-nums leading-none text-fg">{value ?? '–'}</p>
      {sub && <p className="mt-1.5 truncate text-[11.5px] text-fg-5">{sub}</p>}
    </>
  );
  const cls = 'block rounded-[20px] border border-line bg-surface p-4 elev';
  return href ? (
    <Link href={href} className={`${cls} transition hover:border-line-strong`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/* ───────────── Latest ───────────── */

function Latest({v, ui}: {v: Video; ui: NicheUi}) {
  const ref = useRef<HTMLVideoElement>(null);
  const f = v.latest!;
  const version = versionFromFile(f.file);
  const look = lookFromFile(f.file);
  return (
    <section className="mt-10">
      <SectionHead title="Latest reel" />
      <div className="group relative overflow-hidden rounded-[28px] border border-line bg-surface elev">
        {/* Soft colour wash from the reel itself */}
        <video src={`${fileUrl(f)}#t=3`} preload="metadata" muted playsInline aria-hidden className="pointer-events-none absolute inset-0 h-full w-full scale-150 object-cover opacity-25 blur-3xl saturate-150" />
        <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/80 to-surface/30" />
        <div className="relative flex flex-col gap-6 p-4 sm:flex-row sm:items-center sm:gap-10 sm:p-6">
          <Link
            href={`/videos/${v.id}`}
            onMouseEnter={() => ref.current?.play().catch(() => {})}
            onMouseLeave={() => ref.current?.pause()}
            className="relative mx-auto block aspect-[9/16] w-[200px] shrink-0 overflow-hidden rounded-[20px] bg-black shadow-2xl shadow-black/30 ring-1 ring-white/10 sm:mx-0 sm:w-[220px]"
          >
            <video ref={ref} src={`${fileUrl(f)}#t=2`} preload="metadata" muted loop playsInline className="h-full w-full object-cover" />
            <span className="absolute inset-0 grid place-items-center transition group-hover:opacity-0">
              <PlayDot />
            </span>
          </Link>
          <div className="min-w-0 flex-1 sm:py-4">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-fg-4">
              <span className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-300">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Ready
              </span>
              <Dot />v{version}
              {look && (
                <>
                  <Dot />
                  <span className="capitalize">{look}</span>
                </>
              )}
              <Dot />
              {ago(v.createdAt)}
            </p>
            <h2 className="display mt-3 max-w-2xl text-[24px] leading-[1.15] text-fg balance sm:text-[32px]">{v.title}</h2>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={`/videos/${v.id}`} className={`flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition active:scale-[0.97] ${ui.accent.solid} ${ui.accent.solidHover}`}>
                <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
                  <path d="M7 4.5v15l12.5-7.5z" />
                </svg>
                Watch
              </Link>
              <a href={fileUrl(f, true)} className="flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-[14px] font-medium text-fg transition hover:border-line-strong">
                <IconDownload className="size-4" />
                Download <span className="text-fg-4">{mb(f.size)}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Making ───────────── */

function MakingCard({v, ui}: {v: Video; ui: NicheUi}) {
  const s = statusUi(v.status);
  const look = lookOf(v.theme);
  const pct = v.status === 'rendering' && v.progress != null ? Math.round(v.progress * 100) : null;
  const steps = ['inbox', 'building', 'built', 'rendering'];
  const at = steps.indexOf(v.status);
  const stage = (v.stage || s.label).replace(/\s*[·:-]?\s*\d+\s*%\s*$/, '');
  return (
    <Link href={`/videos/${v.id}`} className="group flex w-[300px] shrink-0 snap-start gap-3.5 rounded-[20px] border border-line bg-surface p-3 transition hover:border-line-strong elev">
      <div className="shimmer relative aspect-[9/16] w-[58px] shrink-0 overflow-hidden rounded-xl" style={{background: look?.bg ?? '#18181b'}}>
        {v.latest ? (
          <video src={`${fileUrl(v.latest)}#t=2`} preload="metadata" muted playsInline className="h-full w-full object-cover opacity-80" />
        ) : (
          look && (
            <>
              <span className="absolute inset-x-[16%] top-[24%] h-[26%] rounded-[3px]" style={{background: look.panel}} />
              <span className="absolute inset-x-[16%] top-[58%] h-[5%] rounded-full" style={{background: look.accent}} />
            </>
          )
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <p className="line-clamp-2 text-[13.5px] font-medium leading-snug text-fg">{v.title}</p>
        <p className="mt-auto flex items-center gap-1.5 pt-2 text-[12px] text-fg-3">
          <span className={`pulse-dot size-1.5 shrink-0 rounded-full ${ui.accent.dot}`} />
          <span className="truncate">{stage}</span>
          {pct != null && <span className="ml-auto font-semibold tabular-nums text-fg">{pct}%</span>}
        </p>
        <div className="mt-2 flex gap-1">
          {steps.map((st, i) => (
            <span key={st} className="relative h-1 flex-1 overflow-hidden rounded-full bg-fill-strong">
              {i < at && <span className={`absolute inset-0 ${ui.accent.dot}`} />}
              {i === at && <span className={`absolute inset-y-0 left-0 transition-all ${ui.accent.dot} ${pct == null ? 'animate-pulse' : ''}`} style={{width: pct != null ? `${pct}%` : '50%'}} />}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

/* ───────────── Library ───────────── */

const Grid = ({children}: {children: React.ReactNode}) => <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-4">{children}</div>;

// 9:16 poster. Ready reels show a frame and play muted on hover.
function PosterTile({v, ui}: {v: Video; ui: NicheUi}) {
  const ref = useRef<HTMLVideoElement>(null);
  const s = statusUi(v.status);
  const look = lookOf(v.latest ? lookFromFile(v.latest.file) : v.theme);
  const version = v.latest ? versionFromFile(v.latest.file) : undefined;
  const busy = isInProduction(v);
  const lang = v.language === 'english' ? 'English' : v.language === 'hinglish' ? 'Hinglish' : undefined;

  return (
    <Link
      href={`/videos/${v.id}`}
      onMouseEnter={() => ref.current?.play().catch(() => {})}
      onMouseLeave={() => {
        const el = ref.current;
        if (el) {
          el.pause();
          el.currentTime = 2;
        }
      }}
      className="group block"
    >
      <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-surface ring-1 ring-line transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/15 group-hover:ring-line-strong">
        {v.latest ? (
          <video ref={ref} src={`${fileUrl(v.latest)}#t=2`} preload="metadata" muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className={`absolute inset-0 ${busy ? 'shimmer' : ''}`} style={{background: look?.bg ?? '#111114'}}>
            {look && (
              <div className="absolute inset-x-[14%] top-[26%] space-y-[6%] opacity-70">
                <div className="aspect-[4/3] rounded-md" style={{background: look.panel}} />
                <div className="h-1.5 w-2/3 rounded-full" style={{background: look.accent}} />
              </div>
            )}
          </div>
        )}

        <div className="absolute left-2 right-2 top-2 flex items-start justify-between gap-1">
          {v.status !== 'ready' ? (
            <span className="flex items-center gap-1.5 rounded-full bg-black/65 px-2 py-1 text-[10.5px] font-medium text-white backdrop-blur">
              {v.status === 'failed' ? <IconAlert className="size-3 text-rose-300" /> : v.status === 'cancelled' ? <span className="size-1.5 rounded-full bg-zinc-400" /> : <span className={`pulse-dot size-1.5 rounded-full ${ui.accent.dot}`} />}
              {v.status === 'rendering' && v.progress != null ? `${Math.round(v.progress * 100)}%` : s.label}
            </span>
          ) : (
            <span />
          )}
          {version && Number(version) > 1 && <span className="rounded-full bg-black/55 px-2 py-1 text-[10.5px] font-semibold tabular-nums text-white backdrop-blur">v{version}</span>}
        </div>

        {v.latest && (
          <span className="absolute inset-0 grid place-items-center opacity-0 transition duration-300 group-hover:opacity-0 sm:group-hover:opacity-100">
            <span className="grid size-11 place-items-center rounded-full bg-black/40 text-white ring-1 ring-white/25 backdrop-blur-md">
              <svg viewBox="0 0 24 24" className="ml-0.5 size-4" fill="currentColor" aria-hidden>
                <path d="M7 4.5v15l12.5-7.5z" />
              </svg>
            </span>
          </span>
        )}
      </div>
      <p className="mt-2.5 line-clamp-2 text-[13px] font-medium leading-snug text-fg group-hover:text-fg">{v.title}</p>
      <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-fg-4">
        {look && <span className="size-2 rounded-full ring-1 ring-line-strong" style={{background: look.accent}} />}
        {lang && <span>{lang}</span>}
        {lang && <Dot />}
        <span>{ago(v.createdAt)}</span>
      </p>
    </Link>
  );
}

function groupByDay(list: Video[]): [string, Video[]][] {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const t0 = start.getTime();
  const label = (v: Video) => {
    const t = Date.parse(v.createdAt);
    if (t >= t0) return 'Today';
    if (t >= t0 - DAY) return 'Yesterday';
    if (t >= t0 - 6 * DAY) return 'This week';
    if (t >= t0 - 30 * DAY) return 'This month';
    return 'Earlier';
  };
  const out: [string, Video[]][] = [];
  for (const v of list) {
    const l = label(v);
    const last = out.at(-1);
    if (last && last[0] === l) last[1].push(v);
    else out.push([l, [v]]);
  }
  return out;
}

/* ───────────── Bits ───────────── */

function SectionHead({title, count, live, dot}: {title: string; count?: number; live?: boolean; dot?: string}) {
  return (
    <div className="mb-4 flex items-center gap-2">
      {live && <span className={`pulse-dot size-2 rounded-full ${dot}`} />}
      <h2 className="display text-[18px] text-fg">{title}</h2>
      {count != null && <span className="text-[14px] tabular-nums text-fg-5">{count}</span>}
    </div>
  );
}

const Dot = () => <span className="size-[3px] rounded-full bg-fg-5" />;

const PlayDot = () => (
  <span className="grid size-14 place-items-center rounded-full bg-black/40 text-white ring-1 ring-white/25 backdrop-blur-md">
    <svg viewBox="0 0 24 24" className="ml-0.5 size-5" fill="currentColor" aria-hidden>
      <path d="M7 4.5v15l12.5-7.5z" />
    </svg>
  </span>
);

function Avatar({ui, live}: {ui: NicheUi; live: boolean}) {
  return (
    <div className="relative shrink-0">
      <div className={`rounded-full bg-gradient-to-tr p-[2px] ${ui.accent.gradient}`}>
        <div className="grid size-14 place-items-center rounded-full bg-canvas p-[2.5px] sm:size-16">
          <div className="grid size-full place-items-center rounded-full bg-surface">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={`size-6 sm:size-7 ${ui.accent.text}`} aria-hidden>
              <path d="M3.5 20.5h17" />
              <path d="m4 15.5 5-5 3.5 3.5L20 6.5" />
              <path d="M15 6.5h5v5" />
            </svg>
          </div>
        </div>
      </div>
      {live && <span className={`absolute bottom-0.5 right-0.5 size-3.5 rounded-full ring-[3px] ring-canvas ${ui.accent.dot}`} />}
    </div>
  );
}

function Empty({ui}: {ui: NicheUi}) {
  return (
    <div className="flex flex-col items-center rounded-[28px] border border-dashed border-line px-6 py-16 text-center">
      <Mark className="size-12" />
      <h2 className="display mt-5 text-xl">No reels yet</h2>
      <p className="mt-2 max-w-sm text-sm text-fg-4">Paste a story above. The engine writes, designs, voices and renders the reel for you.</p>
      <Link href="/new" className={`mt-6 flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ${ui.accent.solid} ${ui.accent.solidHover}`}>
        <IconSpark className="size-4" />
        Make the first reel
      </Link>
    </div>
  );
}
