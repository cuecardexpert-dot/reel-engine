'use client';

import Link from 'next/link';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ageLabel, formatOf, type IdeaView, isStale, OFF_PATH, PIPELINE, PRIORITY_TONE, priorityRank, type Stage, titleCase} from '@/lib/idea-ui';
import type {NicheUi} from '@/lib/niches';
import {useNiche} from './AccountsProvider';
import {FORMAT_ICON} from './controls';
import {IconAlert, IconCheck, IconClipboard, IconGrid, IconList, IconPlay, IconRefresh, IconSearch, IconSpark, IconX} from './Icons';

type Data = {ideas: IdeaView[]; sheet: boolean; sync: {at: string; ok: boolean; message: string} | null};
type Sort = 'best' | 'newest';
type CardAct = 'research' | 'write' | 'cancel-research' | 'cancel-script';
const SYNC_EVERY = 5 * 60000;
// The Claude score's labels (idea-score.mjs): the board filters on these, not the sheet's priority.
const SCORE_LABELS = ['Make it', 'Maybe', 'Skip'];

// The 10 stages grouped into the 5 jobs they stand for.
const PHASES: {label: string; stages: Stage[]}[] = [
  {label: 'Pick', stages: ['idea', 'shortlisted']},
  {label: 'Research', stages: ['researching', 'researched']},
  {label: 'Write', stages: ['scripting', 'script-ready']},
  {label: 'Make', stages: ['making', 'review']},
  {label: 'Publish', stages: ['ready-to-post', 'posted']},
];
// Stages where the next move is yours (a small dot in the stage list).
const YOUR_MOVE: Stage[] = ['researched', 'script-ready', 'review', 'ready-to-post', 'rework'];
const VIEW_KEY = 'reel-engine:ideas-view';
// Intake checks (set on import): ready for research / needs enrichment / possible duplicate.
type CheckFilter = 'all' | 'ready' | 'enrich' | 'duplicate' | 'recheck';
const CHECK_LABEL: Record<Exclude<CheckFilter, 'all'>, string> = {ready: 'Ready for research', enrich: 'Needs sources', duplicate: 'Possible duplicates', recheck: 'Sheet changed'};
const checkOf = (i: IdeaView): Exclude<CheckFilter, 'all' | 'recheck'> | null => i.check?.state ?? null;
const ALL_STAGES = [...PIPELINE, ...OFF_PATH];
const labelOf = (s: Stage) => ALL_STAGES.find((x) => x.id === s)?.label ?? s;

const EMPTY: Record<string, string> = {
  idea: 'New rows from your Google Sheet land here.',
  shortlisted: 'Star an idea to shortlist it for this week.',
  researching: 'Press Research on an idea. Claude finds the real event, checks every claim and number, and writes a dossier.',
  researched: 'Finished research waits here. Read the dossier, then write the script.',
  scripting: 'Claude writes 3 hooks and a script from the verified research.',
  'script-ready': 'Finished scripts wait here for you to edit and approve.',
  making: 'Reels being built from an approved script show up here.',
  review: 'Finished reels wait here for you to watch and approve.',
  'ready-to-post': 'Approved reels waiting to go live.',
  posted: 'Reels that are live on Instagram.',
  rework: 'Reels you sent back for another pass.',
  skipped: 'Ideas you passed on. You can restore them any time.',
};

export const patchIdea = async (id: string, body: unknown) => {
  const res = await fetch(`/api/ideas/${id}`, {method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)}).catch(() => null);
  const data = await res?.json().catch(() => ({}));
  if (!res?.ok) throw new Error(data?.error ?? 'Could not save');
  return data as IdeaView;
};

const isStage = (s: string): s is Stage => ALL_STAGES.some((x) => x.id === s);

export function IdeasBoard({niche}: {niche: string}) {
  const ui = useNiche(niche);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const [stage, setStageState] = useState<Stage | null>(null);
  const [q, setQ] = useState('');
  const [label, setLabel] = useState('all');
  const [freshOnly, setFreshOnly] = useState(false);
  const [checkFilter, setCheckFilter] = useState<CheckFilter>('all');
  const [sort, setSort] = useState<Sort>('best');
  const [syncing, setSyncing] = useState(false);
  const [importing, setImporting] = useState(false);
  // A calm list by default (fast to scan); cards on request. Remembered per browser.
  const [view, setViewState] = useState<'cards' | 'list'>('list');
  useEffect(() => {
    try {
      if (localStorage.getItem(VIEW_KEY) === 'cards') setViewState('cards');
    } catch {
      /* storage blocked */
    }
  }, []);
  const setView = (v: 'cards' | 'list') => {
    setViewState(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* storage blocked */
    }
  };
  const synced = useRef(false);
  const search = useRef<HTMLInputElement>(null);

  const setStage = (s: Stage) => {
    setStageState(s);
    history.replaceState(null, '', `#${s}`);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const load = useCallback(() => {
    fetch(`/api/ideas?niche=${niche}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d: Data) => setData(d))
      .catch((e) => setError(e.message));
  }, [niche]);

  const sync = useCallback(async () => {
    setSyncing(true);
    const res = await fetch('/api/ideas', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({action: 'sync', niche})}).catch(() => null);
    if (!res?.ok) setError((await res?.json().catch(() => null))?.error ?? 'Sync failed');
    setSyncing(false);
    load();
  }, [niche, load]);

  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [load]);

  // "/" jumps to search.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !/input|textarea|select/i.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  const ideas = useMemo(() => data?.ideas ?? [], [data]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const i of ideas) c[i.stage] = (c[i.stage] ?? 0) + 1;
    return c;
  }, [ideas]);

  // First load: open the stage in the URL, else Ideas, else the first stage that has something.
  useEffect(() => {
    if (!data || stage) return;
    const fromHash = location.hash.slice(1);
    if (isStage(fromHash)) return setStageState(fromHash);
    setStageState(counts.idea ? 'idea' : (ALL_STAGES.find((s) => counts[s.id])?.id ?? 'idea'));
  }, [data, stage, counts]);

  // Pull the sheet when the page opens, at most every 5 minutes.
  useEffect(() => {
    if (!data || synced.current) return;
    synced.current = true;
    if (data.sheet && (!data.sync || Date.now() - Date.parse(data.sync.at) > SYNC_EVERY)) sync();
  }, [data, sync]);

  // "New": arrived from the sheet in the last 3 days, after the account's first bulk import.
  const newIds = useMemo(() => {
    const times = ideas.map((i) => Date.parse(i.importedAt ?? '')).filter((t) => !Number.isNaN(t));
    if (!times.length) return new Set<string>();
    const first = Math.min(...times);
    const now = Date.now();
    return new Set(
      ideas.filter((i) => {
        const t = Date.parse(i.importedAt ?? '');
        return i.source === 'sheet' && t > first + 3600000 && now - t < 3 * 86400000;
      }).map((i) => i.id),
    );
  }, [ideas]);

  const inStage = useMemo(() => ideas.filter((i) => i.stage === stage), [ideas, stage]);
  const labelCounts = useMemo(() => Object.fromEntries(SCORE_LABELS.map((l) => [l, inStage.filter((i) => i.ideaScore.label === l).length])), [inStage]);
  const staleCount = useMemo(() => inStage.filter(isStale).length, [inStage]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return inStage
      .filter((i) => label === 'all' || i.ideaScore.label === label)
      .filter((i) => !freshOnly || !isStale(i))
      .filter((i) => checkFilter === 'all' || (checkFilter === 'recheck' ? Boolean(i.recheck) : checkOf(i) === checkFilter))
      .filter((i) => !needle || `${i.sheet?.id ?? ''} ${i.fields.story} ${i.fields.hook} ${i.fields.category} ${i.fields.companies}`.toLowerCase().includes(needle))
      .sort((a, b) => {
        if (sort === 'newest') return b.fields.date.localeCompare(a.fields.date);
        // Best first: new from the sheet, then the Claude score (idea-score.mjs, in bands of 5, so priority still breaks near-ties), then
        // priority, then newest. The sheet's own score and verdict are ignored.
        return (
          Number(newIds.has(b.id)) - Number(newIds.has(a.id)) ||
          Math.round(b.ideaScore.score / 5) - Math.round(a.ideaScore.score / 5) ||
          priorityRank(a.fields.priority) - priorityRank(b.fields.priority) ||
          b.ideaScore.score - a.ideaScore.score ||
          b.fields.date.localeCompare(a.fields.date)
        );
      });
  }, [inStage, label, freshOnly, checkFilter, q, sort, newIds]);
  const checkCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const i of inStage) {
      const k = checkOf(i);
      if (k) c[k] = (c[k] ?? 0) + 1;
      if (i.recheck) c.recheck = (c.recheck ?? 0) + 1;
    }
    return c;
  }, [inStage]);

  // 30 at a time; the count resets whenever the view changes.
  const viewKey = `${stage}|${q}|${label}|${freshOnly}|${checkFilter}|${sort}`;
  const [more, setMore] = useState({key: '', n: 0});
  const limit = 30 + (more.key === viewKey ? more.n : 0);

  const filtered = Boolean(q || label !== 'all' || freshOnly || checkFilter !== 'all');
  const clearFilters = () => {
    setQ('');
    setLabel('all');
    setFreshOnly(false);
    setCheckFilter('all');
  };

  const update = async (id: string, body: Record<string, unknown>) => {
    try {
      const next = await patchIdea(id, body);
      setData((d) => (d ? {...d, ideas: d.ideas.map((i) => (i.id === id ? next : i))} : d));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
    }
  };

  // Research / Write script / Cancel straight from the row.
  const act = async (id: string, a: CardAct) => {
    const body = a === 'cancel-research' ? {action: 'cancel', kind: 'research'} : a === 'cancel-script' ? {action: 'cancel', kind: 'script'} : {action: a};
    const res = await fetch(`/api/ideas/${id}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)}).catch(() => null);
    if (!res?.ok) setError((await res?.json().catch(() => null))?.error ?? 'Could not start');
    load();
  };

  const current = stage ? ALL_STAGES.find((s) => s.id === stage) : null;
  const hint = stage ? (PIPELINE.find((s) => s.id === stage)?.hint ?? EMPTY[stage]) : '';
  const withClaude = (counts.researching ?? 0) + (counts.scripting ?? 0);
  const chips = Object.keys(checkCounts).length > 0 || staleCount > 0;

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-28 pt-4 sm:px-6 lg:pt-10">
      {error && (
        <div role="alert" className="rise mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-400/[0.06] px-4 py-3 text-[13px] text-rose-700 dark:text-rose-200">
          <IconAlert className="mt-0.5 size-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError('')} aria-label="Dismiss" className="-m-1 p-1">
            <IconX className="size-4" />
          </button>
        </div>
      )}

      {data && !ideas.length ? (
        <EmptyAll ui={ui} sheet={data.sheet} onPaste={() => setImporting(true)} />
      ) : (
        <div className="lg:grid lg:grid-cols-[212px_minmax(0,1fr)] lg:gap-10">
          <StageNav stage={stage} counts={counts} ui={ui} loading={!data} onPick={setStage} />

          <main className="min-w-0">
            {/* Title: the stage you're looking at */}
            <header className="rise flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="min-w-0">
                <h1 className="display flex items-baseline gap-3 text-[30px] leading-none text-fg sm:text-[36px]">
                  {current?.label ?? 'Ideas'}
                  {stage && data && <span className="text-[16px] font-medium tabular-nums text-fg-5 sm:text-[18px]">{counts[stage] ?? 0}</span>}
                </h1>
                <p className="mt-2.5 flex flex-wrap items-center gap-x-2 text-[13.5px] text-fg-4">
                  {hint && <span>{hint}</span>}
                  {withClaude > 0 && (
                    <>
                      {hint && <span className="text-fg-5">·</span>}
                      <span className="flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
                        <span className="pulse-dot size-1.5 rounded-full bg-sky-400" />
                        {withClaude} with Claude
                      </span>
                    </>
                  )}
                </p>
              </div>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                {data && <SyncButton data={data} niche={niche} syncing={syncing} onSync={sync} />}
                <button
                  type="button"
                  onClick={() => setImporting(true)}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-[13.5px] text-fg-2 transition hover:border-line-strong hover:text-fg sm:flex-none"
                >
                  <IconClipboard className="size-4" />
                  Paste rows
                </button>
              </div>
            </header>

            {/* Toolbar */}
            {inStage.length > 0 && (
              <div className="mt-6 flex items-center gap-2">
                <label className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-fg-4 transition focus-within:border-line-strong focus-within:text-fg-3">
                  <IconSearch className="size-4 shrink-0" />
                  <input
                    ref={search}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search story, company, hook"
                    className="w-full min-w-0 bg-transparent text-[13.5px] text-fg outline-none placeholder:text-fg-5 focus-visible:outline-none"
                  />
                  {q ? (
                    <button type="button" onClick={() => setQ('')} aria-label="Clear search" className="-mr-1 grid size-6 place-items-center rounded-full hover:bg-fill">
                      <IconX className="size-3.5" />
                    </button>
                  ) : (
                    <kbd className="hidden rounded-md border border-line px-1.5 text-[11px] text-fg-5 md:block">/</kbd>
                  )}
                </label>
                <Select label="Claude score" value={label} onChange={setLabel} className="hidden sm:flex">
                  <option value="all">All scores</option>
                  {SCORE_LABELS.map((l) => (
                    <option key={l} value={l}>
                      {l} ({labelCounts[l] ?? 0})
                    </option>
                  ))}
                </Select>
                <Select label="Sort" value={sort} onChange={(v) => setSort(v as Sort)}>
                  <option value="best">Best first</option>
                  <option value="newest">Newest</option>
                </Select>
                <div className="hidden rounded-full border border-line bg-surface p-0.5 sm:flex" role="group" aria-label="View">
                  {(['list', 'cards'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setView(v)}
                      aria-pressed={view === v}
                      title={v === 'cards' ? 'Cards' : 'List'}
                      className={`grid h-8 w-9 place-items-center rounded-full transition ${view === v ? 'bg-fill-strong text-fg' : 'text-fg-4 hover:text-fg'}`}
                    >
                      {v === 'cards' ? <IconGrid className="size-4" /> : <IconList className="size-4" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quiet filters: only the ones that apply to this stage */}
            {inStage.length > 0 && (chips || filtered) && (
              <div className="no-scrollbar -mx-4 mt-3 flex items-center gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                {(['ready', 'enrich', 'duplicate', 'recheck'] as const)
                  .filter((k) => checkCounts[k])
                  .map((k) => (
                    <Chip key={k} on={checkFilter === k} onClick={() => setCheckFilter(checkFilter === k ? 'all' : k)}>
                      <span className={`size-1.5 rounded-full ${CHECK_DOT[k]}`} />
                      {CHECK_LABEL[k]}
                      <span className="tabular-nums opacity-60">{checkCounts[k]}</span>
                    </Chip>
                  ))}
                {staleCount > 0 && (
                  <Chip on={freshOnly} onClick={() => setFreshOnly((v) => !v)}>
                    {freshOnly && <IconCheck className="size-3.5" />}
                    Hide stale
                    <span className="tabular-nums opacity-60">{staleCount}</span>
                  </Chip>
                )}
                {filtered && (
                  <button type="button" onClick={clearFilters} className="ml-1 shrink-0 text-[12.5px] text-fg-4 underline-offset-4 hover:text-fg hover:underline">
                    Clear
                  </button>
                )}
              </div>
            )}

            {/* Ideas */}
            {!data || !stage ? (
              <div className="mt-5 overflow-hidden rounded-[22px] border border-line bg-surface">
                {Array.from({length: 6}).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0">
                    <span className="shimmer size-10 rounded-full bg-fill" />
                    <span className="flex-1 space-y-2">
                      <span className="shimmer block h-3.5 w-4/5 rounded bg-fill" />
                      <span className="shimmer block h-3 w-2/5 rounded bg-fill" />
                    </span>
                  </div>
                ))}
              </div>
            ) : !shown.length ? (
              <EmptyStage stage={stage} filtered={filtered && inStage.length > 0} onClear={clearFilters} ui={ui} />
            ) : (
              <>
                {view === 'list' ? (
                  <div className="rise mt-5 overflow-hidden rounded-[22px] border border-line bg-surface">
                    {shown.slice(0, limit).map((i) => (
                      <IdeaRow key={i.id} idea={i} isNew={newIds.has(i.id)} ui={ui} onUpdate={(body) => update(i.id, body)} onAct={(a) => act(i.id, a)} />
                    ))}
                  </div>
                ) : (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {shown.slice(0, limit).map((i, n) => (
                      <IdeaCard key={i.id} idea={i} isNew={newIds.has(i.id)} ui={ui} delay={Math.min(n % 30, 8) * 30} onUpdate={(body) => update(i.id, body)} onAct={(a) => act(i.id, a)} />
                    ))}
                  </div>
                )}
                <div className="mt-6 flex items-center justify-center gap-4">
                  <p className="text-[12.5px] tabular-nums text-fg-5">
                    {Math.min(limit, shown.length)} of {shown.length}
                  </p>
                  {shown.length > limit && (
                    <button
                      type="button"
                      onClick={() => setMore({key: viewKey, n: limit})}
                      className="rounded-full border border-line bg-surface px-4 py-2 text-[13px] font-medium text-fg-2 transition hover:border-line-strong hover:text-fg"
                    >
                      Show {Math.min(30, shown.length - limit)} more
                    </button>
                  )}
                </div>
              </>
            )}
          </main>
        </div>
      )}

      {importing && <ImportSheet niche={niche} ui={ui} sheet={Boolean(data?.sheet)} onClose={() => setImporting(false)} onDone={load} />}
    </div>
  );
}

function Select({label, value, onChange, className = 'flex', children}: {label: string; value: string; onChange: (v: string) => void; className?: string; children: React.ReactNode}) {
  return (
    <label className={`relative shrink-0 items-center ${className}`}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 appearance-none rounded-full border border-line bg-surface pl-3.5 pr-8 text-[13px] text-fg-2 outline-none transition hover:border-line-strong"
      >
        {children}
      </select>
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 size-3.5 text-fg-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </label>
  );
}

// Stages: a quiet sidebar on wide screens (grouped by the job each step stands for), a scrolling strip on phones.
// A small accent dot marks a stage where the next move is yours; a pulsing blue dot, one Claude is working on.
function StageNav({stage, counts, ui, loading, onPick}: {stage: Stage | null; counts: Record<string, number>; ui: NicheUi; loading: boolean; onPick: (s: Stage) => void}) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    strip.current?.querySelector('[aria-current="page"]')?.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'smooth'});
  }, [stage]);
  const short = (id: Stage) => PIPELINE.find((x) => x.id === id)?.label ?? labelOf(id);
  const dotOf = (id: Stage, n: number) =>
    n > 0 && (id === 'scripting' || id === 'researching') ? 'pulse-dot bg-sky-400' : n > 0 && YOUR_MOVE.includes(id) ? ui.accent.dot : '';
  return (
    <>
      {/* Phones and tablets */}
      <nav aria-label="Stages" className="sticky top-14 z-30 -mx-4 mb-5 bg-canvas/85 px-4 py-2 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:hidden">
        <div ref={strip} className="no-scrollbar flex gap-1 overflow-x-auto">
          {ALL_STAGES.map((s) => {
            const on = stage === s.id;
            const n = counts[s.id] ?? 0;
            const dot = dotOf(s.id, n);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onPick(s.id)}
                aria-current={on ? 'page' : undefined}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] transition ${on ? 'bg-fg font-medium text-canvas' : n ? 'text-fg-2 hover:bg-fill' : 'text-fg-5 hover:bg-fill'}`}
              >
                {dot && !on && <span className={`size-1.5 rounded-full ${dot}`} />}
                {short(s.id)}
                <span className={`tabular-nums ${on ? 'text-canvas/60' : 'text-fg-5'}`}>{loading ? '–' : n}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop */}
      <nav aria-label="Stages" className="hidden lg:block">
        <div className="sticky top-24 space-y-5">
          <p className="px-3 text-[12.5px] text-fg-4">
            <b className="font-semibold tabular-nums text-fg-2">{loading ? '–' : Object.values(counts).reduce((a, b) => a + b, 0)}</b> ideas in the pipeline
          </p>
          {[...PHASES, {label: 'Other', stages: OFF_PATH.map((s) => s.id)}].map((p) => (
            <div key={p.label}>
              <p className="mb-1 px-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-fg-5">{p.label}</p>
              <ul>
                {p.stages.map((id) => {
                  const on = stage === id;
                  const n = counts[id] ?? 0;
                  const dot = dotOf(id, n);
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => onPick(id)}
                        aria-current={on ? 'page' : undefined}
                        className={`group flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13.5px] transition ${on ? 'bg-surface font-medium text-fg shadow-sm ring-1 ring-line' : n ? 'text-fg-2 hover:bg-fill hover:text-fg' : 'text-fg-5 hover:bg-fill hover:text-fg-3'}`}
                      >
                        <span className="min-w-0 flex-1 truncate">{short(id)}</span>
                        {dot && <span className={`size-1.5 shrink-0 rounded-full ${dot}`} />}
                        <span className={`min-w-5 text-right text-[12.5px] tabular-nums ${on ? 'text-fg-3' : n ? 'text-fg-4' : 'text-fg-5'}`}>{loading ? '–' : n || ''}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </>
  );
}


const CHECK_DOT = {ready: 'bg-emerald-400', enrich: 'bg-amber-400', duplicate: 'bg-rose-400', recheck: 'bg-sky-400'};

const priorityDot = (p: string) =>
  ({'RECORD TODAY': 'bg-rose-500', 'RECORD NEXT': 'bg-orange-400', 'THIS WEEK': 'bg-sky-400', EVERGREEN: 'bg-emerald-400'})[p] ?? 'bg-fg-5';

function Chip({on, onClick, children}: {on: boolean; onClick: () => void; children: React.ReactNode}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] transition ${on ? 'border-fg bg-fg font-medium text-canvas' : 'border-line bg-surface text-fg-3 hover:border-line-strong hover:text-fg'}`}
    >
      {children}
    </button>
  );
}

function SyncButton({data, niche, syncing, onSync}: {data: Data; niche: string; syncing: boolean; onSync: () => void}) {
  if (!data.sheet)
    return (
      <Link
        href={'/settings#ideas'}
        className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-[13.5px] text-fg-2 transition hover:border-line-strong hover:text-fg sm:flex-none"
      >
        <SheetIcon />
        Link Google Sheet
      </Link>
    );
  const s = data.sync;
  const when = s ? (ageLabel(s.at) === 'today' ? new Date(s.at).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'}) : `${ageLabel(s.at)} ago`) : '';
  return (
    <button
      type="button"
      onClick={onSync}
      disabled={syncing}
      title={s && !s.ok ? s.message : 'Pull new rows from the sheet'}
      className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-[13.5px] text-fg-2 transition hover:border-line-strong hover:text-fg disabled:opacity-70 sm:flex-none"
    >
      {syncing ? <IconRefresh className="size-4 animate-spin" /> : <span className={`size-2 rounded-full ${!s ? 'bg-fg-5' : s.ok ? 'bg-emerald-400' : 'bg-rose-500'}`} />}
      {syncing ? 'Syncing…' : !s ? 'Sync sheet' : s.ok ? `Synced ${when}` : 'Sync failed · retry'}
    </button>
  );
}

const SheetIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <rect x="4" y="3" width="16" height="18" rx="2.5" />
    <path d="M4 9h16M4 15h16M10 9v12" />
  </svg>
);

const storyOf = (i: IdeaView) => i.fields.story.replace(/^follow-?up:\s*/i, '');

const scoreTone = (s: number) => (s >= 75 ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' : s >= 55 ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300' : 'bg-fill text-fg-3');

function Score({score, why = [], stage}: {score: number; why?: string[]; stage?: string}) {
  return (
    <span title={[`Claude score ${score}/100${stage === 'after' ? ' (after research)' : ' (before research)'}`, ...why].join(' · ')} className={`grid h-7 min-w-9 place-items-center rounded-lg px-1.5 text-[13px] font-semibold tabular-nums ${scoreTone(score)}`}>
      {score}
    </span>
  );
}

function Tags({idea, isNew, ui}: {idea: IdeaView; isNew: boolean; ui: NicheUi}) {
  const f = idea.fields;
  const followUp = Boolean(f.followUpOf || /^follow-?up/i.test(f.story));
  return (
    <>
      {isNew && (
        <span className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${ui.accent.soft} ${ui.accent.text}`} title={`Arrived from the sheet ${new Date(idea.importedAt).toLocaleString()}`}>
          New
        </span>
      )}
      {f.priority && <span className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ring-1 ring-inset ${PRIORITY_TONE[f.priority] ?? PRIORITY_TONE.BACKLOG}`}>{titleCase(f.priority)}</span>}
      {followUp && <span className="rounded-md px-1.5 py-0.5 text-[10.5px] text-fg-4 ring-1 ring-inset ring-line">Follow-up</span>}
    </>
  );
}

function Flags({idea}: {idea: IdeaView}) {
  const picking = idea.stage === 'idea' || idea.stage === 'shortlisted';
  const check = picking ? idea.check : undefined;
  const needsResearch = idea.research?.status === 'done' && idea.research.depth && !idea.research.depth.ready;
  if (!check && !idea.recheck && !idea.sheet?.missing && !needsResearch) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {check?.state === 'ready' && <Flag tone="emerald">Ready for research</Flag>}
      {check?.state === 'enrich' && (
        <Flag tone="amber" title={check.reasons.join(' · ')}>
          {check.reasons[0] ?? 'Needs enrichment'}
        </Flag>
      )}
      {check?.state === 'duplicate' && <Flag tone="rose">{check.reasons[0]}</Flag>}
      {idea.recheck && (
        <Flag tone="sky" title={`Changed: ${idea.recheck.fields.join(', ')}`}>
          Sheet changed · recheck
        </Flag>
      )}
      {idea.sheet?.missing && <Flag tone="neutral">Not in sheet anymore</Flag>}
      {needsResearch && <Flag tone="amber">Needs research</Flag>}
    </div>
  );
}

function PickButtons({idea, ui, onUpdate}: {idea: IdeaView; ui: NicheUi; onUpdate: (body: Record<string, unknown>) => void}) {
  if (idea.stage !== 'idea' && idea.stage !== 'shortlisted') return null;
  const on = idea.stage === 'shortlisted';
  return (
    <span className="flex shrink-0 items-center gap-0.5">
      <button
        type="button"
        onClick={() => onUpdate({stage: on ? 'idea' : 'shortlisted'})}
        aria-pressed={on}
        aria-label={on ? 'Remove from shortlist' : 'Shortlist'}
        title={on ? 'Remove from shortlist' : 'Shortlist'}
        className={`relative z-10 grid size-9 place-items-center rounded-full transition ${on ? `${ui.accent.soft} ${ui.accent.text}` : 'text-fg-4 hover:bg-fill hover:text-fg'}`}
      >
        <Star filled={on} />
      </button>
      <button type="button" onClick={() => onUpdate({stage: 'skipped'})} aria-label="Skip" title="Skip" className="relative z-10 grid size-9 place-items-center rounded-full text-fg-4 transition hover:bg-fill hover:text-fg">
        <IconX className="size-4" />
      </button>
    </span>
  );
}

function Meta({idea}: {idea: IdeaView}) {
  const f = idea.fields;
  const stale = isStale(idea);
  const fmt = formatOf(idea);
  const Icon = FORMAT_ICON[fmt] as (typeof FORMAT_ICON)[string] | undefined;
  const r = idea.research?.status === 'done' ? idea.research : null;
  const companies = (r?.companies?.length ? r.companies : f.companies.split(/[,;]/)).map((c) => c.trim()).filter(Boolean);
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-fg-4">
      {(Icon || f.category) && (
        <span className="flex min-w-0 items-center gap-1.5">
          {Icon && <Icon className="size-3.5 shrink-0" />}
          <span className="truncate">{f.category ? f.category.split('/')[0].trim() : titleCase(fmt)}</span>
        </span>
      )}
      {companies.length > 0 && (
        <span className="min-w-0 truncate">
          {companies.slice(0, 2).join(', ')}
          {companies.length > 2 && ` +${companies.length - 2}`}
        </span>
      )}
      <span className={stale ? 'text-amber-700 dark:text-amber-300/80' : ''} title={`Logged ${f.date}${idea.sheet?.id ? ` · ${idea.sheet.id}` : ''}`}>
        {ageLabel(f.date)}
        {stale && ' · stale'}
      </span>
    </div>
  );
}

function IdeaCard({idea, isNew, ui, delay, onUpdate, onAct}: {idea: IdeaView; isNew: boolean; ui: NicheUi; delay: number; onUpdate: (body: Record<string, unknown>) => void; onAct: (a: CardAct) => Promise<void>}) {
  const f = idea.fields;
  const stale = isStale(idea);
  const hook = idea.draft?.status === 'done' ? idea.draft.hooks?.[idea.draft.hook ?? 0] : f.hook;
  return (
    <article
      style={{animationDelay: `${delay}ms`}}
      className="panel rise group relative flex flex-col rounded-[22px] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_24px_48px_-28px_rgba(0,0,0,0.45)]"
    >
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 pt-0.5">
          <Tags idea={idea} isNew={isNew} ui={ui} />
        </div>
        <Score score={idea.ideaScore.score} why={idea.ideaScore.reasons} stage={idea.ideaScore.stage} />
      </div>

      <Link href={`/ideas/${idea.id}`} className="mt-3 block rounded-md focus-visible:outline-none">
        <h3 className={`balance line-clamp-3 text-[16.5px] font-semibold leading-[1.35] tracking-[-0.012em] after:absolute after:inset-0 after:rounded-[22px] ${stale ? 'text-fg-2' : 'text-fg'}`}>{storyOf(idea)}</h3>
      </Link>
      {hook && <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-fg-4">“{hook}”</p>}
      <ScoreLine s={idea.ideaScore} />

      <div className="mt-3 space-y-2.5">
        <Flags idea={idea} />
        <Meta idea={idea} />
      </div>

      <div className="mt-auto pt-4" />
      <div className="flex min-h-9 items-center gap-2 border-t border-line pt-3.5">
        <PrimaryAction idea={idea} ui={ui} onAct={onAct} onUpdate={onUpdate} />
        <span className="ml-auto"><PickButtons idea={idea} ui={ui} onUpdate={onUpdate} /></span>
      </div>
    </article>
  );
}

// One idea per row: score ring, the story, one quiet line of details, the next step. Star / skip show on hover.
function IdeaRow({idea, isNew, ui, onUpdate, onAct}: {idea: IdeaView; isNew: boolean; ui: NicheUi; onUpdate: (body: Record<string, unknown>) => void; onAct: (a: CardAct) => Promise<void>}) {
  const f = idea.fields;
  const stale = isStale(idea);
  const fmt = formatOf(idea);
  const r = idea.research?.status === 'done' ? idea.research : null;
  const companies = (r?.companies?.length ? r.companies : f.companies.split(/[,;]/)).map((c) => c.trim()).filter(Boolean);
  const followUp = Boolean(f.followUpOf || /^follow-?up/i.test(f.story));
  const picking = idea.stage === 'idea' || idea.stage === 'shortlisted';
  const check = picking ? idea.check : undefined;
  const bits = [
    f.category ? f.category.split('/')[0].trim() : titleCase(fmt),
    companies.length ? companies.slice(0, 2).join(', ') + (companies.length > 2 ? ` +${companies.length - 2}` : '') : '',
  ].filter(Boolean);
  return (
    <article className="group relative flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-4 py-4 transition last:border-b-0 hover:bg-fill/60 sm:flex-nowrap sm:px-5">
      <ScoreRing score={idea.ideaScore.score} why={idea.ideaScore.reasons} stage={idea.ideaScore.stage} />
      <div className="min-w-0 flex-1">
        <Link href={`/ideas/${idea.id}`} className="block focus-visible:outline-none">
          <h3 className={`line-clamp-2 text-[14.5px] font-medium leading-snug tracking-[-0.005em] after:absolute after:inset-0 ${stale ? 'text-fg-3' : 'text-fg'}`}>{storyOf(idea)}</h3>
        </Link>
        <p className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-fg-4">
          {isNew && <span className={`rounded px-1.5 py-px text-[10px] font-bold uppercase tracking-wider ${ui.accent.soft} ${ui.accent.text}`}>New</span>}
          {f.priority && (
            <span className="flex items-center gap-1.5 font-medium text-fg-3">
              <span className={`size-1.5 rounded-full ${priorityDot(f.priority)}`} />
              {titleCase(f.priority)}
            </span>
          )}
          <span className={`font-semibold ${LABEL_INK[idea.ideaScore.label] ?? ''}`} title={idea.ideaScore.reasons.join(' · ')}>{idea.ideaScore.label}</span>
          {followUp && <span>Follow-up</span>}
          {bits.map((b) => (
            <span key={b} className="flex min-w-0 items-center gap-2 truncate">
              <span className="text-fg-5">·</span>
              {b}
            </span>
          ))}
          <span className={`flex items-center gap-2 ${stale ? 'text-amber-700/80 dark:text-amber-300/70' : ''}`} title={`Logged ${f.date}`}>
            <span className="text-fg-5">·</span>
            {ageLabel(f.date)}
            {stale && ' · stale'}
          </span>
          {check?.state === 'duplicate' && <Flag tone="rose">Possible duplicate</Flag>}
          {idea.recheck && <Flag tone="sky">Sheet changed</Flag>}
        </p>
      </div>
      <div className="relative z-10 flex w-full shrink-0 items-center gap-1.5 pl-14 sm:w-auto sm:pl-0">
        <PrimaryAction idea={idea} ui={ui} onAct={onAct} onUpdate={onUpdate} />
        <span className={`hidden transition sm:flex ${idea.stage === 'shortlisted' ? '' : 'sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100'}`}>
          <PickButtons idea={idea} ui={ui} onUpdate={onUpdate} />
        </span>
      </div>
    </article>
  );
}

// Claude score: "Make it" 75+, "Maybe" 55–74, "Skip" below (idea-score.mjs), with the top reasons.
const LABEL_INK: Record<string, string> = {'Make it': 'text-emerald-700 dark:text-emerald-300', Maybe: 'text-sky-700 dark:text-sky-300', Skip: 'text-fg-4'};
function ScoreLine({s}: {s: IdeaView['ideaScore']}) {
  return (
    <p className="mt-2.5 text-[12.5px] leading-snug text-fg-4" title={s.stage === 'after' ? 'Scored from the research' : 'Scored from the idea text (research will update it)'}>
      <span className={`font-semibold ${LABEL_INK[s.label] ?? ''}`}>{s.label}</span>
      {s.stage === 'before' && <span className="text-fg-5"> · before research</span>}
      {s.reasons.slice(0, 3).map((r) => (
        <span key={r}>
          <span className="text-fg-5"> · </span>
          {r.replace(/^[+−·]\s*/, '')}
        </span>
      ))}
    </p>
  );
}

// Claude score out of 100 as a thin ring: green 75+ (Make it), blue 55+ (Maybe), grey below (Skip). Hover lists why.
function ScoreRing({score, why = [], stage}: {score?: number | null; why?: string[]; stage?: string}) {
  if (score == null) return <span className="size-10 shrink-0" />;
  const c = 2 * Math.PI * 17;
  const tone = score >= 75 ? 'text-emerald-500' : score >= 55 ? 'text-sky-500' : 'text-fg-5';
  return (
    <span className="relative grid size-10 shrink-0 place-items-center" title={[`Claude score ${score}/100${stage === 'after' ? ' (after research)' : ' (before research)'}`, ...why].join(' · ')}>
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-fill-strong" />
        <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={`${(c * score) / 100} ${c}`} className={tone} />
      </svg>
      <span className="text-[12.5px] font-semibold tabular-nums text-fg">{score}</span>
    </span>
  );
}

const FLAG_TONE = {
  emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  amber: 'bg-amber-500/12 text-amber-800 dark:text-amber-300',
  rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
  sky: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  neutral: 'bg-fill text-fg-4',
};
function Flag({tone, title, children}: {tone: keyof typeof FLAG_TONE; title?: string; children: React.ReactNode}) {
  return (
    <span title={title} className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${FLAG_TONE[tone]}`}>
      {children}
    </span>
  );
}

// The one next step for this idea, right on the card.
function PrimaryAction({idea, ui, onAct, onUpdate}: {idea: IdeaView; ui: NicheUi; onAct: (a: CardAct) => Promise<void>; onUpdate: (body: Record<string, unknown>) => void}) {
  const [busy, setBusy] = useState(false);
  const btn = 'relative z-10 flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold transition disabled:opacity-60';
  const solid = `${btn} ${ui.accent.solid} ${ui.accent.solidHover}`;
  const ghost = `${btn} border border-line text-fg-2 hover:border-line-strong hover:text-fg`;
  const href = `/ideas/${idea.id}`;
  const status = (dot: string, text: string, tone = 'text-fg-3') => (
    <span className={`flex min-w-0 items-center gap-2 text-[12.5px] ${tone}`}>
      <span className={`size-1.5 shrink-0 rounded-full ${dot}`} />
      <span className="truncate">{text}</span>
    </span>
  );
  const run = (a: CardAct) => async () => {
    setBusy(true);
    await onAct(a);
    setBusy(false);
  };

  switch (idea.stage) {
    case 'idea':
    case 'shortlisted': {
      if (idea.check?.state === 'duplicate')
        return (
          <Link href={href} className={ghost}>
            Review duplicate
          </Link>
        );
      const failed = idea.research?.status === 'failed';
      return (
        <button
          type="button"
          disabled={busy}
          title={failed ? idea.research?.error : 'Claude finds the real event and verifies every claim and number'}
          onClick={run('research')}
          className={idea.stage === 'shortlisted' ? solid : ghost}
        >
          {failed ? <IconRefresh className="size-3.5" /> : <IconSearch className="size-3.5" />}
          {busy ? 'Starting…' : failed ? 'Retry research' : 'Research'}
        </button>
      );
    }
    case 'researching':
      return (
        <>
          {status('pulse-dot bg-sky-400', idea.research?.status === 'queued' ? 'Queued for research' : 'Claude is researching…', 'text-sky-700 dark:text-sky-300')}
          <CancelRun busy={busy} onClick={run('cancel-research')} />
        </>
      );
    case 'researched': {
      const v = idea.research?.verdict;
      if (v === 'reject') return status('bg-rose-500', 'Premise does not hold', 'text-rose-600 dark:text-rose-300');
      return (
        <button type="button" disabled={busy} onClick={run('write')} className={v === 'go' ? solid : ghost} title={idea.research?.verdictNote}>
          <IconSpark className="size-3.5" />
          {busy ? 'Starting…' : idea.draft?.status === 'failed' ? 'Retry script' : 'Write script'}
          {v === 'weak' && <span className="font-normal opacity-70">· weak</span>}
        </button>
      );
    }
    case 'scripting':
      return (
        <>
          {status('pulse-dot bg-sky-400', idea.draft?.status === 'queued' ? 'Queued for Claude' : 'Claude is writing…', 'text-sky-700 dark:text-sky-300')}
          <CancelRun busy={busy} onClick={run('cancel-script')} />
        </>
      );
    case 'script-ready':
      return idea.approved ? (
        <Link href={`/new?idea=${idea.id}`} className={solid}>
          <IconPlay className="size-3.5" />
          Create reel
        </Link>
      ) : (
        <Link href={href} className={ghost}>
          <IconCheck className="size-3.5" />
          Review &amp; approve
        </Link>
      );
    case 'making':
      return idea.reel?.status === 'failed'
        ? status('bg-rose-500', 'Build failed — open to fix', 'text-rose-600 dark:text-rose-300')
        : status('pulse-dot bg-sky-400', idea.reel?.stage || 'Building the reel…');
    case 'review':
      return idea.jobId ? (
        <Link href={`/videos/${idea.jobId}`} className={solid}>
          <IconPlay className="size-3.5" />
          Watch reel
        </Link>
      ) : (
        status(ui.accent.dot, 'Ready to watch')
      );
    case 'ready-to-post':
      return status('bg-emerald-400', 'Approved — open to mark posted', 'text-emerald-700 dark:text-emerald-300');
    case 'posted':
      return idea.postedUrl ? (
        <a href={idea.postedUrl} target="_blank" rel="noreferrer" className={ghost}>
          <IconCheck className="size-3.5" />
          View on Instagram
        </a>
      ) : (
        status('bg-emerald-400', 'Live', 'text-emerald-700 dark:text-emerald-300')
      );
    case 'rework':
      return status('bg-amber-400', 'Needs another pass', 'text-amber-700 dark:text-amber-300');
    case 'skipped':
      return (
        <>
          {!idea.mergedInto && (
            <button type="button" onClick={() => onUpdate({stage: 'idea'})} className={ghost}>
              Restore
            </button>
          )}
          {idea.skipReason && <span className="min-w-0 truncate text-[12px] text-fg-5">{idea.skipReason}</span>}
        </>
      );
    default:
      return null;
  }
}

// Stop a research / script run from the card (asks once).
function CancelRun({busy, onClick}: {busy: boolean; onClick: () => void}) {
  const [sure, setSure] = useState(false);
  useEffect(() => {
    if (!sure) return;
    const t = setTimeout(() => setSure(false), 4000);
    return () => clearTimeout(t);
  }, [sure]);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => (sure ? onClick() : setSure(true))}
      className={`relative z-10 ml-auto flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-[12px] font-medium transition disabled:opacity-50 ${sure ? 'bg-rose-600 text-white hover:bg-rose-500' : 'border border-line text-fg-3 hover:border-rose-400/40 hover:text-rose-600 dark:hover:text-rose-300'}`}
    >
      {!sure && <IconX className="size-3.5" />}
      {busy ? 'Stopping…' : sure ? 'Tap to stop' : 'Cancel'}
    </button>
  );
}

export const Star = ({filled, className = 'size-4'}: {filled?: boolean; className?: string}) => (
  <svg viewBox="0 0 24 24" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
    <path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8z" />
  </svg>
);

function EmptyStage({stage, filtered, onClear, ui}: {stage: Stage; filtered: boolean; onClear: () => void; ui: NicheUi}) {
  return (
    <div className="mt-5 flex flex-col items-center rounded-[22px] border border-dashed border-line px-6 py-14 text-center sm:py-20">
      <span className={`grid size-12 place-items-center rounded-2xl ${filtered ? 'bg-fill text-fg-4' : `${ui.accent.soft} ${ui.accent.text}`}`}>
        {filtered ? <IconSearch className="size-5" /> : <IconSpark className="size-5" />}
      </span>
      <h3 className="mt-4 text-[16px] font-semibold tracking-tight text-fg">{filtered ? 'No ideas match' : `Nothing in ${labelOf(stage)}`}</h3>
      <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-fg-4">{filtered ? 'Try another search or clear the filters.' : EMPTY[stage]}</p>
      {filtered && (
        <button type="button" onClick={onClear} className="mt-5 rounded-full border border-line px-4 py-2 text-[13px] text-fg-2 transition hover:border-line-strong hover:text-fg">
          Clear filters
        </button>
      )}
    </div>
  );
}

function EmptyAll({ui, sheet, onPaste}: {ui: NicheUi; sheet: boolean; onPaste: () => void}) {
  const steps = sheet
    ? ['Ask ChatGPT for a batch using your ideas prompt', 'Paste its rows into your sheet', 'Press Sync sheet — ideas appear here']
    : ['Share your sheet: Anyone with the link · Viewer', 'Paste the tab link in Settings → Ideas sheet', 'Ideas sync here automatically'];
  return (
    <div className="rise mx-auto mt-12 max-w-xl rounded-[28px] border border-line bg-surface p-6 text-center elev sm:mt-16 sm:p-10">
      <span className={`mx-auto grid size-14 place-items-center rounded-2xl ${ui.accent.soft} ${ui.accent.text}`}>
        <IconSpark className="size-6" />
      </span>
      <h2 className="display mt-5 text-[24px]">Your idea pipeline starts here</h2>
      <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-fg-3">Every idea moves from the sheet to a script, a reel and a post — all tracked on this page.</p>
      <ol className="mx-auto mt-7 max-w-sm space-y-3 text-left">
        {steps.map((s, i) => (
          <li key={s} className="flex items-start gap-3 text-[13.5px] text-fg-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-fill text-[12px] font-semibold tabular-nums text-fg-3">{i + 1}</span>
            <span className="pt-0.5">{s}</span>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
        {!sheet && (
          <Link href={'/settings#ideas'} className={`rounded-full px-5 py-2.5 text-[13.5px] font-semibold transition ${ui.accent.solid} ${ui.accent.solidHover}`}>
            Link Google Sheet
          </Link>
        )}
        <button type="button" onClick={onPaste} className="rounded-full border border-line px-5 py-2.5 text-[13.5px] text-fg-2 transition hover:border-line-strong hover:text-fg">
          Paste rows instead
        </button>
      </div>
    </div>
  );
}

function ImportSheet({niche, ui, sheet, onClose, onDone}: {niche: string; ui: NicheUi; sheet: boolean; onClose: () => void; onDone: () => void}) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ok: boolean; message: string} | null>(null);
  const rows = text.trim() ? text.trim().split(/\r?\n/).length - 1 : 0;
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', esc);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  const run = async () => {
    setBusy(true);
    setResult(null);
    const res = await fetch('/api/ideas', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({action: 'import', niche, text})}).catch(() => null);
    const d = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) return setResult({ok: false, message: d?.error ?? 'Import failed'});
    const parts = [`${d.added} new`, `${d.updated} updated`, d.skipped && `${d.skipped} duplicate or empty skipped`].filter(Boolean);
    setResult({ok: true, message: parts.join(' · ')});
    if (d.added || d.updated) setText('');
    onDone();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal
        aria-labelledby="paste-title"
        onClick={(e) => e.stopPropagation()}
        className="rise flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-[28px] border border-line bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[28px] sm:p-7"
      >
        <span className="mx-auto -mt-1 mb-4 h-1 w-10 rounded-full bg-line-strong sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="paste-title" className="text-[18px] font-semibold tracking-tight text-fg">
              Paste ideas
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-fg-4">
              Copy rows from your sheet or ChatGPT <b className="font-medium text-fg-2">with the header row</b> and paste them here. Rows already here get updated, never duplicated.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full text-fg-4 transition hover:bg-fill hover:text-fg">
            <IconX className="size-4" />
          </button>
        </div>
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          spellCheck={false}
          placeholder={'ID\tDate\tStory\tVerdict\tPriority\tScore\t…\nIB-20261119-01\t2026-11-19\tBSNL completes 100,000-site 4G rollout…'}
          className="mt-5 min-h-40 w-full flex-1 resize-none rounded-2xl border border-line bg-canvas px-4 py-3 font-mono text-[12px] leading-relaxed text-fg outline-none transition placeholder:text-fg-5 focus:border-line-strong focus-visible:outline-none"
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {result ? (
            <p className={`flex min-w-0 flex-1 items-center gap-1.5 text-[13px] ${result.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'}`}>
              {result.ok ? <IconCheck className="size-4 shrink-0" /> : <IconAlert className="size-4 shrink-0" />}
              {result.message}
            </p>
          ) : (
            <p className="min-w-0 flex-1 text-[12.5px] text-fg-5">{rows > 0 ? `${rows} ${rows === 1 ? 'row' : 'rows'} + header` : sheet ? 'Tip: Sync sheet pulls new rows for you.' : 'Tip: link your sheet in Settings to skip pasting.'}</p>
          )}
          <button
            type="button"
            onClick={run}
            disabled={busy || text.trim().length < 10}
            className={`h-10 w-full rounded-full px-6 text-[13.5px] font-semibold transition disabled:opacity-50 sm:w-auto ${ui.accent.solid} ${ui.accent.solidHover}`}
          >
            {busy ? 'Importing…' : 'Import ideas'}
          </button>
        </div>
      </div>
    </div>
  );
}
