'use client';

import Link from 'next/link';
import {useCallback, useEffect, useState} from 'react';
import {ageLabel, formatOf, type IdeaView, isStale, isUrl, OFF_PATH, PIPELINE, PRIORITY_TONE, type Stage, stageLabel, titleCase} from '@/lib/idea-ui';
import type {Claim, Research} from '@/lib/ideas';
import type {NicheUi} from '@/lib/niches';
import {useNiche} from './AccountsProvider';
import {FORMAT_ICON, inputCls} from './controls';
import {IconAlert, IconBack, IconCheck, IconClock, IconPlay, IconRefresh, IconSearch, IconSpark, IconX} from './Icons';
import {patchIdea, Star} from './IdeasBoard';
import {CancelReel} from './VideoDetail';

type Act = (action: string, body?: Record<string, unknown>) => Promise<boolean>;
type Update = (b: Record<string, unknown>) => Promise<boolean>;
type Props = {idea: IdeaView; ui: NicheUi; niche: string; act: Act; update: Update};

// The journey, in the same 5 groups as the board.
const PHASES: {label: string; stages: Stage[]}[] = [
  {label: 'Pick', stages: ['idea', 'shortlisted']},
  {label: 'Research', stages: ['researching', 'researched']},
  {label: 'Write', stages: ['scripting', 'script-ready']},
  {label: 'Make', stages: ['making', 'review']},
  {label: 'Publish', stages: ['ready-to-post', 'posted']},
];

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return u;
  }
};
const words = (s?: string) => (s?.trim() ? s.trim().split(/\s+/).length : 0);
const time = (iso?: string) => (iso ? new Date(iso).toLocaleString([], {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'}) : '');
const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString([], {day: 'numeric', month: 'short', year: 'numeric'}) : '');

// Ticks while something is running, for "running for 2 min".
const useNow = (on: boolean) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(t);
  }, [on]);
  return now;
};

// What still stands between the idea and recording (mirrors the server's check).
// Same rules as lib/ideas.ts: "Removed: …" notes aren't claims; open lines that are only background framing can be approved anyway.
const isCutNote = (c: {claim: string}) => /^(removed|cut|dropped|left out)\b/i.test(c.claim.trim());
const openLines = (idea: IdeaView) => (idea.draft?.factChecks ?? []).filter((c) => c.status !== 'verified' && !isCutNote(c));
const contextOnly = (idea: IdeaView) => {
  const open = openLines(idea);
  return open.length > 0 && open.every((c) => c.status === 'unclear' && !/\d/.test(c.claim));
};

const gateOf = (idea: IdeaView) => {
  const r = idea.research;
  const d = idea.draft;
  const checks = (d?.factChecks ?? []).filter((c) => !isCutNote(c));
  const open = checks.filter((c) => c.status !== 'verified').length;
  return [
    {label: 'Research verdict is "go"', ok: r?.status === 'done' && r.verdict === 'go', detail: r?.status === 'done' ? `Verdict: ${r.verdict}` : 'Not researched yet'},
    {label: 'Every script claim verified', ok: d?.status === 'done' && checks.length > 0 && open === 0, detail: d?.status === 'done' ? (checks.length ? `${checks.length - open} of ${checks.length} verified` : 'No fact-checks') : 'No script yet'},
    {label: 'Script written from the latest research', ok: !d?.researchVersion || !r?.version || d.researchVersion === r.version, detail: d?.researchVersion && r?.version && d.researchVersion !== r.version ? `Script v${d.researchVersion}, research v${r.version}` : ''},
    {label: 'Sheet unchanged since research', ok: !idea.recheck, detail: idea.recheck ? `Changed: ${idea.recheck.fields.join(', ')}` : ''},
    {label: 'Script approved by you', ok: idea.approved, detail: idea.approval && !idea.approved ? 'Edited after approval' : idea.approval ? time(idea.approval.at) : ''},
  ];
};

const btnPrimary = (ui: NicheUi) => `flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold transition active:scale-[0.99] disabled:opacity-50 ${ui.accent.solid} ${ui.accent.solidHover}`;
const btnSecondary = 'flex h-10 w-full items-center justify-center gap-2 rounded-full border border-line px-4 text-[13px] font-medium text-fg-2 transition hover:border-line-strong hover:bg-fill hover:text-fg disabled:opacity-50';

export function IdeaDetail({niche, id}: {niche: string; id: string}) {
  const ui = useNiche(niche);
  const [idea, setIdea] = useState<IdeaView | null>(null);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    fetch(`/api/ideas/${id}`)
      .then(async (r) => {
        if (r.status === 404) return setMissing(true);
        setIdea(await r.json());
      })
      .catch(() => {});
  }, [id]);
  useEffect(() => load(), [load]);
  // Follow Claude while it researches / writes, and the reel while it is made.
  const live = Boolean(idea && (['researching', 'scripting', 'making'].includes(idea.stage) || ['queued', 'running'].includes(idea.research?.status ?? '') || ['queued', 'writing'].includes(idea.draft?.status ?? '')));
  useEffect(() => {
    if (!live) return;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [live, load]);

  const update: Update = async (body) => {
    setError('');
    try {
      setIdea(await patchIdea(id, body));
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
      return false;
    }
  };
  const act: Act = async (action, body = {}) => {
    setError('');
    const res = await fetch(`/api/ideas/${id}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({action, ...body})}).catch(() => null);
    const d = await res?.json().catch(() => ({}));
    if (!res?.ok) {
      setError(d?.error ?? 'Something went wrong');
      load();
      return false;
    }
    setIdea(d);
    return true;
  };

  if (missing)
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="display text-xl">Idea not found</h1>
        <Link href="/" className="mt-4 inline-block text-[14px] text-fg-3 underline">
          Back to Ideas
        </Link>
      </div>
    );
  if (!idea)
    return (
      <div className="mx-auto max-w-[1240px] space-y-5 px-4 pt-8 sm:px-6">
        <div className="shimmer h-4 w-40 rounded bg-surface" />
        <div className="shimmer h-28 max-w-3xl rounded-3xl bg-surface" />
        <div className="shimmer h-14 rounded-2xl bg-surface" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="shimmer h-96 rounded-3xl bg-surface" />
          <div className="shimmer h-64 rounded-3xl bg-surface" />
        </div>
      </div>
    );
  if (idea.niche !== niche)
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="display text-xl">This idea is not available</h1>
        <Link href={`/ideas/${idea.id}`} className="mt-4 inline-block text-[14px] text-fg-3 underline">
          Open it there
        </Link>
      </div>
    );

  const props: Props = {idea, ui, niche, act, update};
  return (
    <div className="relative">
      {/* Soft accent light behind the header */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] opacity-60 dark:opacity-100" style={{background: `radial-gradient(60% 100% at 20% 0%, ${ui.accent.hex}1f, transparent 70%)`}} />
      <div className="mx-auto max-w-[1240px] px-4 pb-32 pt-5 sm:px-6 lg:pb-24 lg:pt-7">
        <Hero idea={idea} niche={niche} />
        <Journey idea={idea} ui={ui} />

        {error && (
          <div role="alert" className="rise mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-400/[0.06] px-4 py-3 text-[13px] text-rose-700 dark:text-rose-200">
            <IconAlert className="mt-0.5 size-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button type="button" onClick={() => setError('')} aria-label="Dismiss" className="-m-1 p-1">
              <IconX className="size-4" />
            </button>
          </div>
        )}

        <Banners {...props} />

        <div className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-6 lg:mt-9 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_372px]">
          {/* Phone: the next step comes first */}
          <div className="lg:hidden">
            <NextStep {...props} />
          </div>
          <main className="min-w-0">
            <SectionNav idea={idea} ui={ui} />
            <div className="mt-4 space-y-6">
              <BriefSection idea={idea} />
              <ResearchSection {...props} />
              <ScriptSection {...props} />
              <ReelSection {...props} />
            </div>
          </main>
          <aside className="min-w-0 space-y-5 lg:sticky lg:top-20 lg:self-start">
            <div className="hidden lg:block">
              <NextStep {...props} />
            </div>
            <DetailsCard idea={idea} />
            <Activity idea={idea} />
            <MoreActions idea={idea} update={update} />
          </aside>
        </div>
      </div>
    </div>
  );
}

// ---- Header --------------------------------------------------------------------------------------

function Hero({idea, niche}: {idea: IdeaView; niche: string}) {
  const f = idea.fields;
  const fmt = formatOf(idea);
  const FmtIcon = FORMAT_ICON[fmt] as (typeof FORMAT_ICON)[string] | undefined;
  const stale = isStale(idea);
  const chip = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] ring-1 ring-inset';
  return (
    <header className="rise">
      <div className="flex items-center gap-2">
        <Link href={`/#${idea.stage}`} className="-ml-2 flex items-center gap-1.5 rounded-full px-2 py-1 text-[13px] font-medium text-fg-3 transition hover:bg-fill hover:text-fg">
          <IconBack className="size-3.5" />
          Ideas
        </Link>
        {idea.sheet?.id && <span className="rounded-md bg-fill px-1.5 py-0.5 font-mono text-[11.5px] text-fg-3">{idea.sheet.id}</span>}
        {idea.sheetLink && (
          <a href={idea.sheetLink} target="_blank" rel="noreferrer" className="ml-auto flex items-center gap-1.5 rounded-full border border-line bg-surface/60 px-3 py-1.5 text-[12.5px] text-fg-3 backdrop-blur transition hover:border-line-strong hover:text-fg">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
              <rect x="4" y="3" width="16" height="18" rx="2.5" />
              <path d="M4 9h16M4 15h16M10 9v12" />
            </svg>
            <span className="hidden sm:inline">Row {idea.sheet?.row} in sheet</span>
            <span className="sm:hidden">Sheet</span>
            <span aria-hidden>↗</span>
          </a>
        )}
      </div>

      <div className="mt-6 flex items-start gap-6 sm:mt-8 sm:gap-10">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {f.priority && <span className={`${chip} ${PRIORITY_TONE[f.priority] ?? PRIORITY_TONE.BACKLOG}`}>{titleCase(f.priority)}</span>}
            {f.followUpOf && <span className={`${chip} font-medium normal-case tracking-normal text-fg-3 ring-line`}>Follow-up of {f.followUpOf}</span>}
          </div>
          <h1 className="display balance mt-4 max-w-[24ch] text-[28px] leading-[1.08] text-fg sm:max-w-[34ch] sm:text-[38px] lg:text-[44px]">{f.story.replace(/^follow-?up:\s*/i, '')}</h1>
          <IdeaScoreBlock s={idea.ideaScore} />
          <dl className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-fg-3">
            {f.category && (
              <div>
                <dt className="sr-only">Category</dt>
                <dd>{f.category}</dd>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Reel type</dt>
              {FmtIcon && <FmtIcon className="size-3.5 text-fg-4" />}
              <dd>{fmt === 'auto' ? 'Type: auto' : titleCase(fmt)}</dd>
            </div>
            {f.contentType && (
              <div>
                <dt className="sr-only">Content</dt>
                <dd>{titleCase(f.contentType)}</dd>
              </div>
            )}
            <div className={`flex items-center gap-1.5 ${stale ? 'text-amber-700 dark:text-amber-300' : ''}`} title="The day it was logged in the sheet — not necessarily when the news happened">
              <dt className="sr-only">Logged</dt>
              <IconClock className="size-3.5 opacity-70" />
              <dd>
                Logged {day(f.date)} · {ageLabel(f.date)}
                {stale && ' · stale'}
              </dd>
            </div>
          </dl>
        </div>
        <BigScore score={idea.ideaScore.score} label={idea.ideaScore.label} />
      </div>
    </header>
  );
}

function BigScore({score, label}: {score: number; label: string}) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const tone = score >= 75 ? 'text-emerald-500 dark:text-emerald-400' : score >= 55 ? 'text-sky-500 dark:text-sky-400' : 'text-fg-4';
  return (
    <div className="hidden shrink-0 flex-col items-center sm:flex" title="Claude score (web/src/lib/idea-score.mjs): Make it 75+ · Maybe 55–74 · Skip below">
      <span className="relative grid size-[88px] place-items-center">
        <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="40" cy="40" r={r} fill="none" strokeWidth="5" className="stroke-fill-strong" />
          <circle cx="40" cy="40" r={r} fill="none" strokeWidth="5" strokeLinecap="round" stroke="currentColor" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(score, 100) / 100)} className={tone} />
        </svg>
        <span className="display text-[28px] tabular-nums text-fg">{score}</span>
      </span>
      <span className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-fg-4">Claude score · {label}</span>
    </div>
  );
}

function Journey({idea, ui}: {idea: IdeaView; ui: NicheUi}) {
  const stage = idea.stage;
  const at = PHASES.findIndex((p) => p.stages.includes(stage));
  const off = OFF_PATH.find((s) => s.id === stage);
  const working = stage === 'researching' || stage === 'scripting' || stage === 'making';
  return (
    <nav aria-label="Progress" className="mt-8 border-y border-line py-4 sm:py-5">
      <ol className="flex items-start">
        {PHASES.map((p, i) => {
          const done = at > i || stage === 'posted';
          const now = at === i && stage !== 'posted';
          return (
            <li key={p.label} aria-current={now ? 'step' : undefined} className="relative flex min-w-0 flex-1 flex-col items-center text-center sm:flex-row sm:items-center sm:gap-3 sm:text-left">
              {i > 0 && <span aria-hidden className={`absolute right-1/2 top-[13px] h-px w-full sm:hidden ${done || now ? 'bg-fg-4' : 'bg-line-strong'}`} />}
              <span
                className={`relative z-10 grid size-[27px] shrink-0 place-items-center rounded-full text-[11.5px] font-semibold tabular-nums transition ${
                  done ? 'bg-fg text-canvas' : now ? ui.accent.solid : 'border border-line-strong bg-canvas text-fg-4'
                }`}
                style={now ? {boxShadow: `0 0 0 4px ${ui.accent.hex}2e`} : undefined}
              >
                {done ? <IconCheck className="size-3.5" /> : now && working ? <span className="pulse-dot size-2 rounded-full bg-black/70" /> : i + 1}
              </span>
              <span className="mt-2 min-w-0 sm:mt-0">
                <span className={`block truncate text-[12px] sm:text-[13.5px] ${now ? 'font-semibold text-fg' : done ? 'font-medium text-fg-2' : 'text-fg-4'}`}>{p.label}</span>
                {now && <span className="hidden truncate text-[12px] text-fg-4 sm:block">{stageLabel(stage)}</span>}
              </span>
              {i < PHASES.length - 1 && <span aria-hidden className={`mx-1 hidden h-px min-w-4 flex-1 sm:block ${done ? 'bg-fg-4' : 'bg-line-strong'}`} />}
            </li>
          );
        })}
      </ol>
      {off && (
        <p className="mt-4 flex items-center gap-2 text-[12.5px] text-fg-3">
          <span className="size-1.5 rounded-full bg-amber-400" />
          {off.label}
          {idea.skipReason && stage === 'skipped' && <span className="text-fg-4">· {idea.skipReason}</span>}
        </p>
      )}
    </nav>
  );
}

// ---- Banners (duplicate / recheck / merged / gone from sheet) ------------------------------------

function Banners({idea, niche, act, update}: Props) {
  const dup = idea.check?.state === 'duplicate' && !idea.mergedInto ? idea.check : null;
  const [busy, setBusy] = useState('');
  const run = async (k: string, fn: () => Promise<boolean>) => {
    setBusy(k);
    await fn();
    setBusy('');
  };
  if (!dup && !idea.recheck && !idea.mergedInto && !idea.sheet?.missing) return null;
  const box = 'rise mt-5 flex flex-col gap-3 rounded-2xl border px-4 py-4 sm:flex-row sm:items-center sm:px-5';
  const btn = 'rounded-full px-4 py-2 text-[12.5px] font-semibold transition disabled:opacity-50';
  return (
    <div>
      {idea.mergedInto && (
        <div className={`${box} border-line bg-fill`}>
          <p className="flex-1 text-[13.5px] text-fg-2">This idea was merged as a duplicate. Its progress lives on the kept idea.</p>
          <Link href={`/ideas/${idea.mergedInto}`} className={`${btn} bg-fg text-center text-canvas`}>
            Open the kept idea
          </Link>
        </div>
      )}
      {dup?.duplicateOf && (
        <div className={`${box} border-rose-400/30 bg-rose-400/[0.06]`}>
          <div className="flex-1">
            <p className="text-[14px] font-semibold text-rose-800 dark:text-rose-200">Possible duplicate</p>
            <p className="mt-0.5 text-[13px] text-rose-800/80 dark:text-rose-200/80">
              {dup.reasons[0]}.{' '}
              <Link href={`/ideas/${dup.duplicateOf}`} className="underline underline-offset-2">
                Compare
              </Link>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={Boolean(busy)} onClick={() => run('merge', () => act('merge', {into: dup.duplicateOf}))} className={`${btn} bg-rose-600 text-white hover:bg-rose-500`}>
              {busy === 'merge' ? 'Merging…' : 'Merge into it'}
            </button>
            <button type="button" disabled={Boolean(busy)} onClick={() => run('not', () => act('not-duplicate', {other: dup.duplicateOf}))} className={`${btn} border border-rose-400/40 text-rose-700 hover:bg-rose-400/10 dark:text-rose-200`}>
              Not a duplicate
            </button>
          </div>
        </div>
      )}
      {idea.recheck && (
        <div className={`${box} border-sky-400/30 bg-sky-400/[0.06]`}>
          <div className="flex-1">
            <p className="text-[14px] font-semibold text-sky-800 dark:text-sky-200">The sheet changed after research</p>
            <p className="mt-0.5 text-[13px] text-sky-800/80 dark:text-sky-200/80">
              Changed {idea.recheck.fields.join(', ')} on {time(idea.recheck.at)}. Research and script were kept as they were.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={Boolean(busy)} onClick={() => run('research', () => act('research', {note: `The sheet changed (${idea.recheck!.fields.join(', ')}). Check whether the research still holds.`}))} className={`${btn} bg-sky-600 text-white hover:bg-sky-500`}>
              Research again
            </button>
            <button type="button" disabled={Boolean(busy)} onClick={() => run('keep', () => update({recheck: null}))} className={`${btn} border border-sky-400/40 text-sky-700 hover:bg-sky-400/10 dark:text-sky-200`}>
              Still fine, dismiss
            </button>
          </div>
        </div>
      )}
      {idea.sheet?.missing && (
        <div className={`${box} border-line bg-fill`}>
          <p className="flex-1 text-[13px] text-fg-3">This row is no longer in the sheet. The idea and its work are kept here.</p>
        </div>
      )}
    </div>
  );
}

// ---- Next step -----------------------------------------------------------------------------------

function NextStep({idea, ui, niche, act, update}: Props) {
  const [busy, setBusy] = useState(false);
  const [posting, setPosting] = useState(false);
  const [link, setLink] = useState(idea.postedUrl ?? '');
  const s = idea.stage;
  const r = idea.research;
  const primary = btnPrimary(ui);
  const go = (action: string, body?: Record<string, unknown>) => async () => {
    setBusy(true);
    await act(action, body);
    setBusy(false);
  };
  const dup = idea.check?.state === 'duplicate' && !idea.mergedInto;

  let title = '';
  let text = '';
  let body: React.ReactNode = null;
  let tone: 'accent' | 'live' | 'plain' = 'accent';

  if (idea.mergedInto) {
    title = 'Merged';
    text = 'Nothing to do here.';
    tone = 'plain';
  } else if (s === 'skipped') {
    title = 'Skipped';
    text = idea.skipReason ? `Reason: ${idea.skipReason}` : 'You passed on this idea.';
    tone = 'plain';
    body = (
      <button type="button" onClick={() => update({stage: 'idea'})} className={btnSecondary}>
        <IconRefresh className="size-4" />
        Restore
      </button>
    );
  } else if ((s === 'idea' || s === 'shortlisted') && dup) {
    title = 'Check the duplicate';
    text = 'Merge it, or mark it as a different story. Research waits until then.';
    tone = 'plain';
  } else if (s === 'idea' || s === 'shortlisted' || s === 'rework') {
    const failed = r?.status === 'failed';
    title = failed ? 'Research failed' : 'Research this idea';
    text = failed
      ? (r?.error ?? 'Try again.')
      : idea.check?.state === 'enrich'
        ? 'The sheet has no source link. Claude has to find the real event and evidence first; without it, the idea cannot be recorded.'
        : 'Claude finds the real event, opens primary sources, checks every claim and number, and writes a dossier. Usually 3–10 minutes.';
    body = (
      <>
        <button type="button" disabled={busy} onClick={go('research')} className={primary}>
          {failed ? <IconRefresh className="size-4" /> : <IconSearch className="size-4" />}
          {busy ? 'Starting…' : failed ? 'Try research again' : 'Start research'}
        </button>
        {s !== 'rework' && (
          <button type="button" onClick={() => update({stage: s === 'shortlisted' ? 'idea' : 'shortlisted'})} aria-pressed={s === 'shortlisted'} className={btnSecondary}>
            <Star filled={s === 'shortlisted'} />
            {s === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}
          </button>
        )}
      </>
    );
  } else if (s === 'researching') {
    tone = 'live';
    title = r?.status === 'queued' ? 'Waiting for Claude' : 'Claude is researching';
    text = 'You can leave this page. The dossier appears here when it is done.';
    body = <Running since={r?.requestedAt} queued={r?.status === 'queued'} what="research" onCancel={() => act('cancel', {kind: 'research'})} />;
  } else if (s === 'researched') {
    const v = r?.verdict;
    title = v === 'go' ? 'Write the script' : v === 'weak' ? 'Evidence is weak' : 'Premise does not hold';
    text =
      v === 'go'
        ? 'The research holds up. Claude writes 3 hooks and a script using only verified claims.'
        : v === 'weak'
          ? 'You can write a script. If every claim in it checks out, you can approve it anyway; or research again with a pointer, or skip.'
          : 'Research found the premise wrong or unsupported. Research again with a new angle, or skip the idea.';
    if (v !== 'go') tone = 'plain';
    body = (
      <>
        {v !== 'reject' && (
          <button type="button" disabled={busy} onClick={go('write')} className={v === 'go' ? primary : btnSecondary}>
            <IconSpark className="size-4" />
            {busy ? 'Starting…' : idea.draft?.status === 'failed' ? 'Try the script again' : 'Write script'}
          </button>
        )}
        <a href="#research" className={btnSecondary}>
          Read the dossier
        </a>
      </>
    );
  } else if (s === 'scripting') {
    tone = 'live';
    title = idea.draft?.status === 'queued' ? 'Waiting for Claude' : 'Claude is writing';
    text = `3 hooks and a script from research v${r?.version ?? 1}.`;
    body = <Running since={idea.draft?.requestedAt} queued={idea.draft?.status === 'queued'} what="script" onCancel={() => act('cancel', {kind: 'script'})} />;
  } else if (s === 'script-ready') {
    const gate = gateOf(idea);
    const ready = gate.slice(0, 4).every((g) => g.ok);
    // Research "weak" is the only thing open: you may approve anyway (never for "reject").
    const weakOnly = !ready && r?.status === 'done' && r.verdict === 'weak' && gate.slice(1, 4).every((g) => g.ok);
    // The only open lines are background framing with no numbers: you may approve anyway.
    const contextOpen = !ready && !weakOnly && gate[0].ok && !gate[1].ok && gate.slice(2, 4).every((g) => g.ok) && contextOnly(idea);
    const approveContext = async () => {
      const lines = openLines(idea).map((c) => '• ' + c.claim).join('\n');
      if (!confirm('Every number and fact in the script is verified. Only these background lines aren\'t:\n\n' + lines + '\n\nApprove anyway? This is noted on the idea.')) return;
      setBusy(true);
      await act('approve', {override: 'context'});
      setBusy(false);
    };
    const approveWeak = async () => {
      if (!confirm('Research marked this "weak", but every claim in the script is verified.\n\nApprove anyway? Read the "Still uncertain" list first: none of it may be stated as fact. This is noted on the idea.')) return;
      setBusy(true);
      await act('approve', {override: 'weak'});
      setBusy(false);
    };
    // Your call, always: any open check can be approved anyway (asks once, listing what's open). Only a missing script or a
    // "reject" research verdict can't — there's nothing true to make a reel from.
    const canForce = !ready && idea.draft?.status === 'done' && r?.status === 'done' && r.verdict !== 'reject';
    const approveAnyway = async () => {
      const open = gate.slice(0, 4).filter((g) => !g.ok).map((g) => `• ${g.label}${g.detail ? ` (${g.detail})` : ''}`);
      const lines = openLines(idea).map((c) => `   – ${c.claim}`);
      if (!confirm(`Not everything is checked yet:\n\n${open.join('\n')}${lines.length ? `\n\nOpen script lines:\n${lines.join('\n')}` : ''}\n\nApprove anyway? It's your call; this is noted on the idea, and nothing unverified should be stated as fact in the reel.`)) return;
      setBusy(true);
      await act('approve', {override: 'anyway'});
      setBusy(false);
    };
    title = idea.approved ? 'Create the reel' : 'Approve the script';
    text = idea.approved
      ? idea.approval?.override === 'anyway'
        ? 'Approved by you with some checks still open (noted on the idea). Make the reel from it.'
        : idea.approval?.override === 'weak'
        ? 'Approved by you despite weak research. Every script claim is verified. Make the reel from it.'
        : 'Approved and fully verified. Make the reel from it.'
      : ready
        ? 'Everything checks out. Read it once more, then approve.'
        : weakOnly
          ? 'Research is "weak", but every claim in the script is verified. Read the dossier\'s open points, then you can approve anyway.'
          : contextOpen
            ? 'Every number and fact is verified. The only open lines are background framing with no numbers, so you can approve anyway.'
            : canForce
              ? 'Some checks are still open. Fix them, or approve anyway: it’s your call.'
              : 'Some checks are still open.';
    body = (
      <>
        <Gate items={gate} />
        {idea.approved ? (
          <Link href={`/new?idea=${idea.id}`} className={primary}>
            <IconPlay className="size-3.5" />
            Create reel
          </Link>
        ) : contextOpen ? (
          <button type="button" disabled={busy} onClick={approveContext} className={primary}>
            <IconCheck className="size-4" />
            {busy ? 'Approving…' : 'Approve anyway'}
          </button>
        ) : weakOnly ? (
          <>
            <button type="button" disabled={busy} onClick={approveWeak} className={primary}>
              <IconCheck className="size-4" />
              {busy ? 'Approving…' : 'Approve anyway'}
            </button>
            <a href="#research" className={btnSecondary}>
              Read open points
            </a>
          </>
        ) : ready ? (
          <button type="button" disabled={busy} onClick={go('approve')} className={primary}>
            <IconCheck className="size-4" />
            {busy ? 'Approving…' : 'Approve script'}
          </button>
        ) : canForce ? (
          <>
            <button type="button" disabled={busy} onClick={approveAnyway} className={primary}>
              <IconCheck className="size-4" />
              {busy ? 'Approving…' : 'Approve anyway'}
            </button>
            <a href="#script" className={btnSecondary}>
              Fix the script first
            </a>
          </>
        ) : (
          <button type="button" disabled className={primary}>
            <IconCheck className="size-4" />
            Approve script
          </button>
        )}
      </>
    );
  } else if (s === 'making') {
    tone = idea.reel?.status === 'failed' ? 'plain' : 'live';
    title = idea.reel?.status === 'failed' ? 'The build failed' : 'The reel is being made';
    text = idea.reel?.status === 'failed' ? (idea.reel.error ?? 'Open the reel to see why.') : (idea.reel?.stage ?? 'Building scenes and voice…');
    body = idea.jobId && (
      <>
        <Link href={`/videos/${idea.jobId}`} className={btnSecondary}>
          <IconPlay className="size-3.5" />
          See progress
        </Link>
        {idea.reel?.status !== 'failed' && <CancelReel video={{id: idea.jobId, latest: null}} onDone={() => location.reload()} />}
      </>
    );
  } else if (s === 'review') {
    title = 'Watch and approve';
    text = 'Watch the reel. Ask for changes there, or approve it for posting.';
    body = (
      <>
        {idea.jobId && (
          <Link href={`/videos/${idea.jobId}`} className={primary}>
            <IconPlay className="size-3.5" />
            Watch reel
          </Link>
        )}
        <button type="button" onClick={() => update({stage: 'ready-to-post'})} className={btnSecondary}>
          <IconCheck className="size-4" />
          Approve: ready to post
        </button>
      </>
    );
  } else if (s === 'ready-to-post') {
    title = 'Post it';
    text = 'Download the reel, post it, then mark it posted.';
    body = posting ? (
      <div className="space-y-2">
        <input autoFocus value={link} onChange={(e) => setLink(e.target.value)} placeholder="Instagram link (optional)" className={`${inputCls} py-2.5`} />
        <div className="flex gap-2">
          <button type="button" onClick={async () => (await update({stage: 'posted', postedUrl: link})) && setPosting(false)} className={primary}>
            Mark posted
          </button>
          <button type="button" onClick={() => setPosting(false)} className="px-3 text-[13px] text-fg-4 hover:text-fg">
            Cancel
          </button>
        </div>
      </div>
    ) : (
      <>
        <button type="button" onClick={() => setPosting(true)} className={primary}>
          <IconCheck className="size-4" />
          Mark posted
        </button>
        {idea.jobId && (
          <Link href={`/videos/${idea.jobId}`} className={btnSecondary}>
            Download reel
          </Link>
        )}
      </>
    );
  } else if (s === 'posted') {
    tone = 'plain';
    title = 'Live';
    text = 'Posted on Instagram.';
    body = idea.postedUrl && (
      <a href={idea.postedUrl} target="_blank" rel="noreferrer" className={btnSecondary}>
        Open on Instagram ↗
      </a>
    );
  }

  return (
    <section className={`panel relative overflow-hidden rounded-[24px] p-5 sm:p-6 ${tone === 'accent' ? ui.accent.softBorder : ''}`}>
      {tone === 'accent' && <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28" style={{background: `radial-gradient(80% 100% at 50% 0%, ${ui.accent.hex}26, transparent 75%)`}} />}
      <div className="relative">
        <p className={`flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${tone === 'live' ? 'text-sky-600 dark:text-sky-300' : tone === 'accent' ? ui.accent.text : 'text-fg-4'}`}>
          {tone === 'live' && <span className="pulse-dot size-1.5 rounded-full bg-sky-400" />}
          {tone === 'live' ? 'In progress' : 'Next step'}
        </p>
        <h2 className="display mt-2 text-[21px] leading-tight text-fg">{title}</h2>
        {text && <p className="read mt-2 text-[13.5px] text-fg-3">{text}</p>}
        {body && <div className="mt-5 space-y-2">{body}</div>}
      </div>
    </section>
  );
}

// A Claude run in progress: elapsed time, and Cancel (asks once).
function Running({since, queued, what, onCancel}: {since?: string; queued?: boolean; what: 'research' | 'script'; onCancel?: () => Promise<boolean>}) {
  const now = useNow(true);
  const [confirm, setConfirm] = useState(false);
  const [stopping, setStopping] = useState(false);
  const mins = since ? Math.max(0, Math.floor((now - Date.parse(since)) / 60000)) : 0;
  const cap = what === 'research' ? 15 : 10;
  return (
    <div className="rounded-2xl border border-sky-400/20 bg-sky-400/[0.05] p-4">
      <div className="flex items-center gap-2 text-[13px] font-medium text-sky-700 dark:text-sky-300">
        <span className="pulse-dot size-2 rounded-full bg-sky-400" />
        {queued ? 'In line, starts shortly' : what === 'research' ? 'Researching' : 'Writing'}
        <span className="ml-auto flex items-center gap-1 text-[12px] font-normal tabular-nums text-fg-4">
          <IconClock className="size-3.5" />
          {mins < 1 ? 'just started' : `${mins} min`}
        </span>
      </div>
      <span className="mt-3 block h-1 overflow-hidden rounded-full bg-fill-strong">
        <span className="shimmer block h-full rounded-full bg-sky-400/70 transition-all duration-1000" style={{width: `${queued ? 4 : Math.min(92, 8 + (mins / cap) * 84)}%`}} />
      </span>
      <p className="mt-2 text-[11.5px] text-fg-4">Stops on its own after {cap} min.</p>
      {onCancel &&
        (confirm ? (
          <div className="mt-3 flex items-center gap-2 border-t border-sky-400/15 pt-3">
            <span className="flex-1 text-[12.5px] text-fg-2">Stop the {what}?{what === 'research' ? ' The earlier dossier, if any, is kept.' : ' The earlier script, if any, is kept.'}</span>
            <button
              type="button"
              disabled={stopping}
              onClick={async () => {
                setStopping(true);
                await onCancel();
                setStopping(false);
                setConfirm(false);
              }}
              className="rounded-full bg-rose-600 px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50"
            >
              {stopping ? 'Stopping…' : 'Stop'}
            </button>
            <button type="button" onClick={() => setConfirm(false)} className="px-2 text-[12.5px] text-fg-4 hover:text-fg">
              Keep going
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirm(true)} className="mt-3 flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] font-medium text-fg-3 transition hover:border-rose-400/40 hover:text-rose-600 dark:hover:text-rose-300">
            <IconX className="size-3.5" />
            Cancel {what}
          </button>
        ))}
    </div>
  );
}

function Gate({items}: {items: ReturnType<typeof gateOf>}) {
  return (
    <ul className="mb-4 space-y-2.5 rounded-2xl bg-fill p-4">
      {items.map((g) => (
        <li key={g.label} className="flex items-start gap-2.5 text-[13px]">
          <span className={`mt-px grid size-[18px] shrink-0 place-items-center rounded-full ${g.ok ? 'bg-emerald-500 text-white' : 'border border-line-strong'}`}>{g.ok && <IconCheck className="size-3" />}</span>
          <span className="min-w-0">
            <span className={g.ok ? 'text-fg-3' : 'font-medium text-fg'}>{g.label}</span>
            {g.detail && <span className="block text-[12px] text-fg-4">{g.detail}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

// ---- Main sections -------------------------------------------------------------------------------

// Sticky jump links with a status dot per part.
function SectionNav({idea, ui}: {idea: IdeaView; ui: NicheUi}) {
  const r = idea.research;
  const d = idea.draft;
  const state = (k: string): 'done' | 'live' | 'todo' => {
    if (k === 'brief') return 'done';
    if (k === 'research') return r && ['queued', 'running'].includes(r.status) ? 'live' : r?.status === 'done' || idea.researchHistory?.length ? 'done' : 'todo';
    if (k === 'script') return d && ['queued', 'writing'].includes(d.status) ? 'live' : idea.approved ? 'done' : d?.script ? 'done' : 'todo';
    return idea.reel?.status === 'ready' ? 'done' : idea.jobId ? 'live' : 'todo';
  };
  const items = [
    ['brief', 'Brief'],
    ['research', 'Research'],
    ['script', 'Script'],
    ['reel', 'Reel'],
  ];
  return (
    <div className="sticky top-14 z-20 -mx-4 bg-canvas/80 px-4 py-2 backdrop-blur-xl sm:mx-0 sm:rounded-full sm:px-0">
      <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-line bg-surface/80 p-1 sm:w-fit">
        {items.map(([k, label]) => {
          const st = state(k);
          return (
            <a key={k} href={`#${k}`} className="flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-fg-3 transition hover:bg-fill hover:text-fg">
              <span className={`size-1.5 rounded-full ${st === 'done' ? ui.accent.dot : st === 'live' ? 'pulse-dot bg-sky-400' : 'bg-fg-5/50'}`} />
              {label}
            </a>
          );
        })}
      </div>
    </div>
  );
}

function Section({id, step, title, aside, children, muted}: {id: string; step: string; title: string; aside?: React.ReactNode; children: React.ReactNode; muted?: boolean}) {
  return (
    <section id={id} className={`panel scroll-mt-32 rounded-[28px] p-5 sm:p-8 ${muted ? 'opacity-75' : ''}`}>
      <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-4">{step}</p>
          <h2 className="display mt-1 text-[22px] leading-tight text-fg sm:text-[24px]">{title}</h2>
        </div>
        {aside && <div className="ml-auto flex min-w-0 items-center gap-2">{aside}</div>}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

// The script critic's verdict on this draft: scores against the bar, one line, and what's left to fix.
function ScriptReviewCard({review, angle}: {review: NonNullable<NonNullable<IdeaView['draft']>['review']>; angle?: string}) {
  const [open, setOpen] = useState(false);
  if (review.error || !review.scores) return <p className="mb-7 text-[13px] text-fg-4">Script critic unavailable for this draft ({review.error ?? 'no scores'}).</p>;
  const sc = review.scores;
  const bar = {hook: 8, story: 8, clarity: 7} as const;
  const pass = review.verdict === 'pass';
  const drafts = review.rounds?.find((x) => x.kind === 'drafts');
  const rewrites = (review.rounds ?? []).filter((x) => x.kind.startsWith('rewrite'));
  return (
    <div className={`mb-8 rounded-2xl border p-5 ${pass ? 'border-emerald-500/30 bg-emerald-500/[0.05]' : 'border-amber-400/30 bg-amber-400/[0.05]'}`}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${pass ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'}`}>
          {pass ? 'Critic: passes' : 'Critic: below the bar'}
        </span>
        {(['hook', 'story', 'clarity'] as const).map((k) => (
          <span key={k} className="flex items-baseline gap-1.5 text-[13px] text-fg-3">
            <span className="capitalize">{k}</span>
            <span className={`text-[17px] font-semibold tabular-nums ${sc[k] >= bar[k] ? 'text-fg' : 'text-amber-700 dark:text-amber-300'}`}>{sc[k]}</span>
            <span className="text-fg-5">/ {bar[k]}+</span>
          </span>
        ))}
        {review.words != null && <span className="text-[12px] text-fg-5">{review.words} words</span>}
      </div>
      {review.oneLine && <p className="read mt-3 max-w-[70ch] text-[14px] text-fg-2">{review.oneLine}</p>}
      {review.needsResearch && (
        <p className="read mt-2 max-w-[70ch] text-[13.5px] font-medium text-amber-800 dark:text-amber-300">
          The story is limited by the research: it found no strong twist, so rewriting can&apos;t lift it. Re-run research (it now digs for twists), or treat this as a weaker idea.
        </p>
      )}
      {(review.structure || review.developments?.length || review.obvious) && (
        <p className="read mt-2 max-w-[70ch] text-[13px] text-fg-3">
          {review.structure && <>Structure: <span className="font-semibold text-fg-2">{review.structure}</span>. </>}
          {review.developments?.length ? <>{review.developments.length} real developments. </> : null}
          {review.obvious && (
            <>
              Obvious guess: &ldquo;{review.obvious}&rdquo;{' '}
              {review.payoffBeatsObvious === false ? <span className="font-semibold text-amber-800 dark:text-amber-300">the reveal doesn&apos;t go beyond it.</span> : review.payoffBeatsObvious ? 'the reveal goes beyond it.' : ''}
            </>
          )}
        </p>
      )}
      {review.audit?.problems && review.audit.problems.length > 0 && (
        <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/[0.05] p-3">
          <p className="text-[13px] font-semibold text-rose-700 dark:text-rose-300">Fact auditor: {review.audit.problems.length} {review.audit.problems.length === 1 ? 'line' : 'lines'} the research doesn&apos;t support</p>
          <ul className="mt-2 space-y-2">
            {review.audit.problems.map((p, i) => (
              <li key={i} className="read text-[13px] text-fg-2">
                <span className="font-semibold text-fg">&ldquo;{p.line}&rdquo;</span> <span className="text-fg-4">({p.issue})</span> {p.evidence} <span className="text-fg-4">→</span> {p.fix}
              </li>
            ))}
          </ul>
        </div>
      )}
      {review.audit?.pass && <p className="mt-2 text-[12.5px] text-emerald-700 dark:text-emerald-300">Fact auditor: every claim is backed by the research.</p>}
      <p className="mt-2 text-[12px] text-fg-4">
        {drafts && drafts.scores.length > 1 ? `Two drafts; the critic picked #${drafts.picked}${angle ? ` (${angle})` : ''}${review.alternative?.scores ? `, the other scored story ${review.alternative.scores.story}` : ''}. ` : ''}
        {rewrites.length ? `${rewrites.length} rewrite${rewrites.length > 1 ? 's' : ''} with its fixes${rewrites.some((x) => x.kept === false) ? ' (a worse rewrite was dropped)' : ''}.` : ''}
      </p>
      {!pass && (review.fixes ?? []).length > 0 && (
        <div className="mt-3">
          <button type="button" onClick={() => setOpen(!open)} className="text-[12.5px] font-semibold text-fg-3 hover:text-fg">
            {open ? 'Hide' : 'Show'} what it still wants fixed ({review.fixes!.length})
          </button>
          {open && (
            <ul className="mt-2 space-y-2">
              {review.fixes!.map((f, i) => (
                <li key={i} className="read text-[13.5px] text-fg-2">
                  <span className="font-semibold text-fg">{f.where}:</span> {f.problem} <span className="text-fg-4">→</span> {f.fix}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

// Research's story material: what the script can be built from (a weak twist shows up here before any writing).
function StoryMaterialBlock({story}: {story: NonNullable<NonNullable<IdeaView['research']>['story']>}) {
  const strong = (story.strength ?? 0) >= 7;
  const rows: [string, React.ReactNode][] = [];
  if (story.twists?.length)
    rows.push(['Twists', <ul key="t" className="space-y-1.5">{story.twists.map((t, i) => <li key={i}>{t.fact}{t.surprise ? <span className="ml-1.5 text-[12px] text-fg-4">surprise {t.surprise}/10</span> : null}{t.why ? <span className="block text-[13px] text-fg-4">{t.why}</span> : null}</li>)}</ul>]);
  if (story.names?.length) rows.push(['Names', story.names.map((n) => n.name).join(' · ')]);
  if (story.viewerStake) rows.push(['For the viewer', story.viewerStake]);
  if (story.human?.who) rows.push(['Human relevance', `${story.human.who}${story.human.detail ? ` — ${story.human.detail}` : ''}`]);
  if (story.why?.text) rows.push(['Why it happened', story.why.text]);
  if (story.obvious) rows.push(['Obvious guess', story.obvious]);
  if (story.causes?.length) rows.push(['Causes', story.causes.map((c) => `${c.cause} (${c.status})`).join(' · ')]);
  if (story.unknowns?.length) rows.push(['Still unknown', story.unknowns.join(' · ')]);
  if (story.structure) rows.push(['Structure', story.structure]);
  if (story.timeline?.length) rows.push(['Timeline', story.timeline.map((t) => `${t.date}: ${t.what}`).join(' → ')]);
  if (story.companySays) rows.push(['Official explanation', story.companySays]);
  if (story.disagreements?.length) rows.push(['Sources disagree', story.disagreements.join(' · ')]);
  if (story.winners?.length || story.losers?.length)
    rows.push(['Who wins / pays', [...(story.winners ?? []).map((w) => `+ ${w.who}${w.gain ? ` (${w.gain})` : ''}`), ...(story.losers ?? []).map((w) => `− ${w.who}${w.loss ? ` (${w.loss})` : ''}`)].join(' · ')]);
  if (story.watch?.length) rows.push(['What to watch', story.watch.map((w) => `${w.what}${w.when ? ` (${w.when})` : ''}`).join(' · ')]);
  if (story.proof?.length) rows.push(['Proof for the screen', <ul key="p" className="space-y-1.5">{story.proof.map((p, i) => <li key={i}>“{p.text}” <span className="text-[12.5px] text-fg-4">{p.outlet}{p.date ? `, ${p.date}` : ''}</span></li>)}</ul>]);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Label>Story material</Label>
        {story.strength != null && (
          <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${strong ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : story.strength >= 6 ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300' : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'}`}>
            Story strength {story.strength}/10
          </span>
        )}
      </div>
      {story.strengthNote && <p className="read mt-2 max-w-[70ch] text-[13.5px] text-fg-3">{story.strengthNote}</p>}
      <dl className="mt-3 divide-y divide-line border-y border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-2 py-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-8">
            <dt className="text-[13px] font-medium text-fg-3">{k}</dt>
            <dd className="read max-w-[68ch] text-[14px] text-fg-2">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const Label = ({children, className = ''}: {children: React.ReactNode; className?: string}) => <p className={`text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-4 ${className}`}>{children}</p>;

// Long research paragraphs: clamp with "Read more".
function Clamp({text, className = '', lines = 5}: {text: string; className?: string; lines?: number}) {
  const [open, setOpen] = useState(false);
  const long = text.length > 420;
  return (
    <div>
      <p className={`read whitespace-pre-line ${className}`} style={long && !open ? {display: '-webkit-box', WebkitLineClamp: lines, WebkitBoxOrient: 'vertical', overflow: 'hidden'} : undefined}>
        {text}
      </p>
      {long && (
        <button type="button" onClick={() => setOpen((o) => !o)} className="mt-1.5 text-[12.5px] font-medium text-fg-3 underline decoration-line-strong underline-offset-4 hover:text-fg">
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}

function BriefSection({idea}: {idea: IdeaView}) {
  const f = idea.fields;
  const researched = idea.research?.status === 'done';
  const [open, setOpen] = useState(!researched);
  const hw = words(f.hook);
  const grid: [string, string][] = (
    [
      ['Why it matters', f.why],
      ['Hidden angle', f.angle],
      ['Visual idea', f.visual],
      ['Why it can go viral', f.viral],
    ] as [string, string][]
  ).filter(([, v]) => v);
  return (
    <Section
      id="brief"
      step="From the sheet"
      title="The brief"
      aside={
        researched && (
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-fg-3 transition hover:border-line-strong hover:text-fg">
            {open ? 'Collapse' : 'Show all'}
          </button>
        )
      }
    >
      {f.mystery && (
        <blockquote className="relative">
          <Label>The question this reel answers</Label>
          <p className="display balance mt-2.5 text-[19px] leading-snug text-fg sm:text-[22px]">{f.mystery}</p>
        </blockquote>
      )}
      {open && (
        <div className="rise mt-7 space-y-7">
          {f.hook && (
            <div className="rounded-2xl bg-fill p-5">
              <div className="flex items-center gap-2">
                <Label>Hook from the sheet</Label>
                <span className={`rounded-full px-2 py-px text-[11px] tabular-nums ${hw > 20 ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300' : 'bg-fill-strong text-fg-4'}`}>{hw} words</span>
              </div>
              <p className="read mt-2.5 text-[15.5px] italic text-fg-2">“{f.hook}”</p>
            </div>
          )}
          {grid.length > 0 && (
            <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {grid.map(([k, v]) => (
                <div key={k}>
                  <dt>
                    <Label>{k}</Label>
                  </dt>
                  <dd className="read mt-2 text-[14.5px] text-fg-2">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <dl className="grid gap-x-10 gap-y-6 border-t border-line pt-6 sm:grid-cols-2">
            {(
              [
                ['Key numbers', f.numbers],
                ['Companies', f.companies],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k}>
                <dt>
                  <Label>{k}</Label>
                </dt>
                <dd className={`read mt-2 text-[14.5px] ${v ? 'text-fg-2' : 'text-fg-5'}`}>{v || 'Empty in the sheet. Research fills this in.'}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {!open && !f.mystery && <p className="line-clamp-2 text-[14px] text-fg-3">{f.hook}</p>}
    </Section>
  );
}

const KIND: Record<Claim['kind'], {label: string; tone: string; dot: string}> = {
  verified: {label: 'Verified', tone: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500'},
  'company-claim': {label: 'Company says', tone: 'text-sky-700 dark:text-sky-300', dot: 'bg-sky-400'},
  forecast: {label: 'Forecast', tone: 'text-violet-700 dark:text-violet-300', dot: 'bg-violet-400'},
  allegation: {label: 'Allegation', tone: 'text-orange-700 dark:text-orange-300', dot: 'bg-orange-400'},
  unverified: {label: 'Unverified', tone: 'text-amber-800 dark:text-amber-300', dot: 'bg-amber-400'},
  wrong: {label: 'Wrong', tone: 'text-rose-700 dark:text-rose-300', dot: 'bg-rose-500'},
};
const VERDICT = {
  go: {label: 'Good to go', text: 'Premise holds and the core claims are verified.', ring: 'border-emerald-400/25', bg: 'bg-emerald-400/[0.06]', icon: 'bg-emerald-500 text-white', ink: 'text-emerald-800 dark:text-emerald-200'},
  weak: {label: 'Weak evidence', text: 'Partly holds, or key evidence is missing.', ring: 'border-amber-400/25', bg: 'bg-amber-400/[0.06]', icon: 'bg-amber-400 text-black', ink: 'text-amber-900 dark:text-amber-200'},
  reject: {label: 'Premise does not hold', text: 'Wrong, misleading, or no credible evidence.', ring: 'border-rose-400/25', bg: 'bg-rose-400/[0.06]', icon: 'bg-rose-500 text-white', ink: 'text-rose-800 dark:text-rose-200'},
};

function ResearchSection({idea, ui, act}: Props) {
  const versions = [...(idea.researchHistory ?? []), ...(idea.research ? [idea.research] : [])].filter((r) => r.status === 'done');
  const [pick, setPick] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState('');
  const current = idea.research;
  const shown: Research | undefined = pick != null ? versions.find((v) => v.version === pick) : current?.status === 'done' ? current : (idea.researchHistory ?? []).at(-1);
  const running = Boolean(current && ['queued', 'running'].includes(current.status));
  const canRun = !running && !idea.mergedInto && !['scripting', 'making'].includes(idea.stage);

  const header = versions.length > 1 && (
    <select value={shown?.version ?? ''} onChange={(e) => setPick(Number(e.target.value))} aria-label="Research version" className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] text-fg-3 outline-none transition hover:border-line-strong">
      {versions.map((v) => (
        <option key={v.version} value={v.version}>
          v{v.version} · {day(v.doneAt)}
          {v === current ? ' (latest)' : ''}
        </option>
      ))}
    </select>
  );

  return (
    <Section id="research" step="Step 1 · Claude" title="Research dossier" aside={header}>
      {running && (
        <div className="mb-7">
          <p className="read mb-3 text-[14px] text-fg-3">{current?.note ? `Looking into: “${current.note}”` : 'Finding the real event, opening sources, checking claims and numbers.'}</p>
          <Running since={current?.requestedAt} queued={current?.status === 'queued'} what="research" onCancel={() => act('cancel', {kind: 'research'})} />
        </div>
      )}
      {current?.status === 'failed' && (
        <p className="mb-6 flex items-start gap-2 rounded-2xl bg-rose-400/[0.07] px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">
          <IconAlert className="mt-0.5 size-4 shrink-0" />
          Research failed: {current.error}
        </p>
      )}

      {!shown && !running ? (
        <div className="flex flex-col items-start rounded-2xl border border-dashed border-line-strong p-6 sm:p-8">
          <span className={`grid size-12 place-items-center rounded-2xl ${ui.accent.soft} ${ui.accent.text}`}>
            <IconSearch className="size-5" />
          </span>
          <p className="read mt-4 max-w-xl text-[14.5px] text-fg-3">
            The sheet is an intake note, not proof. Research finds the actual event and its date, opens primary sources, sorts every claim into <b className="font-medium text-fg-2">verified, company claim, forecast, allegation or unverified</b>, and checks the premise still holds.
          </p>
          {canRun && (
            <button type="button" onClick={() => act('research')} className={`mt-6 flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold transition ${ui.accent.solid} ${ui.accent.solidHover}`}>
              <IconSearch className="size-4" />
              Start research
            </button>
          )}
        </div>
      ) : shown ? (
        <Dossier r={shown} stale={shown !== current && pick == null} />
      ) : null}

      {shown && canRun && (
        <div className="mt-8 border-t border-line pt-5">
          {asking ? (
            <div className="rounded-2xl border border-line bg-canvas p-3.5">
              <textarea
                autoFocus
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder="What should Claude look into? e.g. Find the Q2 filing; check if the deal closed"
                className="w-full resize-none bg-transparent text-[14px] text-fg outline-none placeholder:text-fg-5 focus-visible:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAsking(false)} className="px-2 text-[13px] text-fg-4 hover:text-fg">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (await act('research', {note: note.trim() || undefined})) {
                      setAsking(false);
                      setNote('');
                      setPick(null);
                    }
                  }}
                  className="rounded-full bg-fg px-4 py-1.5 text-[13px] font-semibold text-canvas"
                >
                  Research again
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setAsking(true)} className="flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[13px] font-medium text-fg-3 transition hover:border-line-strong hover:text-fg">
                <IconRefresh className="size-3.5" />
                Research again
              </button>
              <span className="text-[12px] text-fg-5">Earlier versions are kept.</span>
            </div>
          )}
        </div>
      )}
    </Section>
  );
}

function Dossier({r, stale}: {r: Research; stale: boolean}) {
  const [kind, setKind] = useState<Claim['kind'] | 'all'>('all');
  const [allClaims, setAllClaims] = useState(false);
  const v = VERDICT[r.verdict ?? 'weak'];
  const claims = r.claims ?? [];
  const counts = claims.reduce<Record<string, number>>((c, x) => ((c[x.kind] = (c[x.kind] ?? 0) + 1), c), {});
  const shown = kind === 'all' ? claims : claims.filter((c) => c.kind === kind);
  const sources = r.sources ?? [];
  const premise = r.premise ? {yes: {t: 'Holds', c: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'}, partly: {t: 'Partly holds', c: 'bg-amber-500/15 text-amber-800 dark:text-amber-300'}, no: {t: 'Does not hold', c: 'bg-rose-500/12 text-rose-700 dark:text-rose-300'}}[r.premise.holds] : null;
  return (
    <div className="space-y-10">
      {stale && <p className="text-[12.5px] text-fg-4">Showing the last finished research (v{r.version}).</p>}

      {/* Verdict */}
      <div className={`rounded-[22px] border p-5 sm:p-6 ${v.ring} ${v.bg}`}>
        <div className="flex items-start gap-4">
          <span className={`grid size-10 shrink-0 place-items-center rounded-full ${v.icon}`}>{r.verdict === 'go' ? <IconCheck className="size-5" /> : r.verdict === 'reject' ? <IconX className="size-5" /> : <IconAlert className="size-5" />}</span>
          <div className="min-w-0 flex-1">
            <p className={`display text-[19px] leading-tight ${v.ink}`}>{v.label}</p>
            <p className="mt-1 text-[12.5px] text-fg-4">
              {claims.filter((c) => c.kind === 'verified').length} verified claims · {sources.length} sources{r.eventDate ? ` · event ${r.eventDate}` : ''}
            </p>
          </div>
        </div>
        <Clamp text={r.verdictNote || v.text} lines={4} className={`mt-4 text-[14.5px] ${v.ink} opacity-90`} />
        {r.depth && !r.depth.ready && (
          <div className="mt-4 rounded-xl border border-amber-400/40 bg-amber-400/[0.06] p-3">
            <p className="text-[13px] font-semibold text-amber-800 dark:text-amber-300">Evidence gaps: the script will treat these as unconfirmed</p>
            <ul className="mt-1 list-disc pl-5 text-[13px] text-fg-2">{r.depth.missing.map((m, i) => <li key={i}>{m}</li>)}</ul>
          </div>
        )}
      </div>

      {/* What happened: the lead */}
      {r.event && (
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Label>What actually happened</Label>
            {r.eventDate && <span className="rounded-full bg-fill px-2 py-0.5 text-[11px] font-medium tabular-nums text-fg-3">{r.eventDate}</span>}
          </div>
          <Clamp text={r.event} lines={6} className="mt-3 max-w-[70ch] text-[16px] text-fg sm:text-[17px]" />
        </div>
      )}

      {/* Key numbers */}
      {(r.numbers ?? []).length > 0 && (
        <div>
          <Label>Key numbers</Label>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {r.numbers!.map((n, i) => (
              <div key={i} className="flex flex-col rounded-2xl bg-fill p-4">
                <p className="display text-[24px] leading-tight tabular-nums text-fg">{n.value}</p>
                <p className="mt-1.5 flex-1 text-[13px] leading-snug text-fg-3">{n.what}</p>
                {(n.period || n.source) && (
                  <p className="mt-3 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-fg-4">
                    {n.period && <span className="rounded-full bg-fill-strong px-2 py-0.5 text-fg-3">{n.period}</span>}
                    {n.source && (
                      <a href={n.source} target="_blank" rel="noreferrer" className="min-w-0 truncate underline decoration-line-strong underline-offset-2 hover:text-fg-2">
                        {host(n.source)}
                      </a>
                    )}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Premise + mechanism: label column, readable text column */}
      {(r.premise || r.mechanism) && (
        <dl className="divide-y divide-line border-y border-line">
          {r.premise && premise && (
            <div className="grid gap-3 py-6 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-8">
              <dt>
                <Label>Does the premise hold?</Label>
                <span className={`mt-2.5 inline-block rounded-full px-2.5 py-1 text-[12px] font-semibold ${premise.c}`}>{premise.t}</span>
              </dt>
              <dd>
                <Clamp text={r.premise.note} className="max-w-[68ch] text-[14.5px] text-fg-2" />
              </dd>
            </div>
          )}
          {r.mechanism && (
            <div className="grid gap-3 py-6 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-8">
              <dt>
                <Label>Business mechanism</Label>
                <span className="mt-1.5 block text-[12px] text-fg-5">How the money / rules work</span>
              </dt>
              <dd>
                <Clamp text={r.mechanism} className="max-w-[68ch] text-[14.5px] text-fg-2" />
              </dd>
            </div>
          )}
        </dl>
      )}

      {r.story && <StoryMaterialBlock story={r.story} />}

      {/* Claims */}
      {claims.length > 0 && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Label>Claims, checked</Label>
            <div className="no-scrollbar -mx-1 flex max-w-full gap-1 overflow-x-auto rounded-full bg-fill p-1">
              {(['all', ...Object.keys(KIND)] as const)
                .filter((k) => k === 'all' || counts[k])
                .map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k as typeof kind)}
                    aria-pressed={kind === k}
                    className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium transition ${kind === k ? 'bg-surface text-fg shadow-sm ring-1 ring-line' : 'text-fg-4 hover:text-fg'}`}
                  >
                    {k === 'all' ? 'All' : KIND[k as Claim['kind']].label} <span className="tabular-nums opacity-60">{k === 'all' ? claims.length : counts[k]}</span>
                  </button>
                ))}
            </div>
          </div>
          <ul className="mt-4 space-y-2">
            {(allClaims ? shown : shown.slice(0, 6)).map((c, i) => (
              <li key={i} className="rounded-2xl border border-line p-4 transition hover:border-line-strong">
                <span className={`flex items-center gap-1.5 text-[11.5px] font-semibold ${KIND[c.kind].tone}`}>
                  <span className={`size-1.5 rounded-full ${KIND[c.kind].dot}`} />
                  {KIND[c.kind].label}
                </span>
                <p className="read mt-1.5 text-[14px] text-fg">{c.claim}</p>
                {c.excerpt && <p className="read mt-1.5 border-l-2 border-line-strong pl-2.5 text-[13px] italic text-fg-3">&ldquo;{c.excerpt}&rdquo;</p>}
                {(c.primary != null || c.date || c.disputed) && (
                  <p className="mt-1 text-[12px] text-fg-4">
                    {c.primary ? 'Primary source' : c.primary === false ? 'Secondary source' : ''}
                    {c.date ? `${c.primary != null ? ' · ' : ''}${c.date}` : ''}
                    {c.disputed && <span className="font-semibold text-amber-800 dark:text-amber-300"> · Disputed: {c.disputed}</span>}
                  </p>
                )}
                {c.note && <p className="read mt-1 text-[13px] text-fg-4">{c.note}</p>}
                {c.source && (
                  <a href={isUrl(c.source) ? c.source : undefined} target="_blank" rel="noreferrer" className="mt-2 inline-flex max-w-full items-center gap-1 truncate text-[12px] text-fg-4 underline decoration-line-strong underline-offset-2 hover:text-fg-2">
                    {isUrl(c.source) ? host(c.source) : c.source} {isUrl(c.source) && '↗'}
                  </a>
                )}
              </li>
            ))}
          </ul>
          {shown.length > 6 && (
            <button type="button" onClick={() => setAllClaims((x) => !x)} className="mt-3 w-full rounded-full border border-line py-2 text-[13px] font-medium text-fg-3 transition hover:border-line-strong hover:text-fg">
              {allClaims ? 'Show fewer' : `Show all ${shown.length} claims`}
            </button>
          )}
        </div>
      )}

      {/* Uncertain */}
      {(r.uncertainties ?? []).length > 0 && (
        <div className="rounded-2xl border border-amber-400/25 bg-amber-400/[0.05] p-5">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-amber-800 dark:text-amber-200">
            <IconAlert className="size-4" />
            Still uncertain — never state these as fact
          </p>
          <ul className="mt-3 space-y-2">
            {r.uncertainties!.map((u, i) => (
              <li key={i} className="read flex gap-2.5 text-[13.5px] text-fg-2">
                <span className="mt-[10px] size-1 shrink-0 rounded-full bg-amber-500" />
                {u}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sources */}
      {sources.length > 0 && (
        <div>
          <Label>Sources · {sources.length}</Label>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line">
            {sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="group flex min-w-0 items-center gap-3 px-4 py-3 transition hover:bg-fill">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-fill-strong text-[12px] font-semibold uppercase text-fg-3">{host(s.url).charAt(0)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-fg-2 group-hover:text-fg">{s.title || host(s.url)}</span>
                    <span className="block truncate text-[12px] text-fg-4">{host(s.url)}</span>
                  </span>
                  {s.primary && <span className="shrink-0 rounded-full bg-fg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-canvas">Primary</span>}
                  <span aria-hidden className="shrink-0 text-fg-5 transition group-hover:translate-x-0.5 group-hover:text-fg-3">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-[12px] text-fg-5">
        Research v{r.version} · {time(r.doneAt)}
        {r.model ? ` · ${r.model}` : ''}
      </p>
    </div>
  );
}

const ARC = ['Hook', 'Mystery', 'Escalation', 'Contradiction', 'Reveal', 'Mechanism', 'Payoff'];

function ScriptSection({idea, ui, act, update}: Props) {
  const d = idea.draft;
  const r = idea.research;
  const [title, setTitle] = useState(d?.title ?? '');
  const [script, setScript] = useState(d?.script ?? '');
  const [note, setNote] = useState('');
  const [rewriting, setRewriting] = useState(false);
  const [saved, setSaved] = useState(false);
  // A new draft from Claude (or a cancelled rewrite) resets the editors.
  const stamp = `${d?.writtenAt}|${d?.status}`;
  useEffect(() => {
    setTitle(d?.title ?? '');
    setScript(d?.script ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stamp]);

  const researched = r?.status === 'done' && r.verdict !== 'reject';
  const running = d && (d.status === 'queued' || d.status === 'writing');
  if (!d || (d.status === 'failed' && !d.script) || (running && !d.script))
    return (
      <Section id="script" step="Step 2 · Claude" title="Hooks & script" muted={!researched && !running}>
        {running ? (
          <>
            <p className="read mb-3 text-[14px] text-fg-3">{d?.progress ?? (d?.note ? `Rewriting with your change: “${d.note}”` : `Writing two drafts from research v${r?.version ?? 1}; a critic picks the better one and it's rewritten until it passes.`)}</p>
            <Running since={d?.requestedAt} queued={d?.status === 'queued'} what="script" onCancel={() => act('cancel', {kind: 'script'})} />
          </>
        ) : (
          <>
            <p className="read max-w-xl text-[14.5px] text-fg-3">
              {researched ? 'Claude writes two drafts from the dossier (verified claims only), a separate critic picks the better one, and it is rewritten until it scores hook 8 · story 8 · clarity 7. Along this arc:' : 'Unlocks once research is done. Scripts are written only from verified research, along this arc:'}
            </p>
            <ArcChips />
            {d?.status === 'failed' && (
              <p className="mt-5 flex items-start gap-2 rounded-2xl bg-rose-400/[0.07] px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">
                <IconAlert className="mt-0.5 size-4 shrink-0" />
                Last try failed: {d.error}
              </p>
            )}
            {researched && idea.stage !== 'scripting' && (
              <button type="button" onClick={() => act('write')} className={`mt-6 flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold transition ${ui.accent.solid} ${ui.accent.solidHover}`}>
                <IconSpark className="size-4" />
                {d?.status === 'failed' ? 'Try again' : 'Write script'}
              </button>
            )}
          </>
        )}
      </Section>
    );

  const n = words(script);
  const dirty = title !== (d.title ?? '') || script !== (d.script ?? '');
  const save = async () => {
    if (await update({draft: {title, script}})) {
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    }
  };
  const checks = d.factChecks ?? [];
  const verified = checks.filter((c) => c.status === 'verified').length;
  const tone = {verified: 'text-emerald-600 dark:text-emerald-300', unclear: 'text-amber-600 dark:text-amber-300', wrong: 'text-rose-600 dark:text-rose-300'};
  const locked = Boolean(running);

  return (
    <Section
      id="script"
      step="Step 2 · Claude + you"
      title="Hooks & script"
      aside={
        idea.approved ? (
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1.5 text-[12px] font-semibold text-emerald-700 dark:text-emerald-300">
            <IconCheck className="size-3.5" />
            Approved
          </span>
        ) : idea.approval ? (
          <span className="rounded-full bg-amber-500/15 px-3 py-1.5 text-[12px] font-semibold text-amber-800 dark:text-amber-300">Edited after approval</span>
        ) : null
      }
    >
      {running && (
        <div className="mb-7">
          <p className="read mb-3 text-[14px] text-fg-3">{d.progress ?? (d.note ? `Rewriting with your change: “${d.note}”` : `Rewriting from research v${r?.version ?? 1}.`)} The current script stays until the new one is ready.</p>
          <Running since={d.requestedAt} queued={d.status === 'queued'} what="script" onCancel={() => act('cancel', {kind: 'script'})} />
        </div>
      )}
      {d.status === 'failed' && <p className="mb-5 rounded-2xl bg-rose-400/[0.07] px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">Rewrite failed: {d.error}</p>}

      {d.review && <ScriptReviewCard review={d.review} angle={d.angle} />}

      <div className={locked ? 'pointer-events-none opacity-60' : ''}>
        <Label>Pick a hook</Label>
        <div className="mt-3 space-y-2">
          {(d.hooks ?? []).map((h, i) => {
            const on = (d.hook ?? 0) === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => update({draft: {hook: i}})}
                aria-pressed={on}
                className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition ${on ? `${ui.accent.border} ${ui.accent.soft}` : 'border-line hover:border-line-strong hover:bg-fill'}`}
              >
                <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${on ? `${ui.accent.solid}` : 'border border-line-strong text-fg-4'}`}>{on ? <IconCheck className="size-3.5" /> : i + 1}</span>
                <span className="read min-w-0 flex-1 text-[15px] text-fg">{h}</span>
                <span className={`mt-1 shrink-0 text-[11px] tabular-nums ${words(h) > 20 ? 'text-amber-700 dark:text-amber-300' : 'text-fg-5'}`}>{words(h)}w</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
          <Label>Script</Label>
          <span className="text-[12px] tabular-nums text-fg-4">
            {n} words · ~{Math.round(n / 2.6)} s{d.edited ? ' · edited' : ''}
          </span>
        </div>
        <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-canvas transition focus-within:border-line-strong">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Reel title" maxLength={120} className="w-full border-b border-line bg-transparent px-4 py-3.5 text-[16px] font-semibold text-fg outline-none placeholder:text-fg-5 focus-visible:outline-none" />
          <textarea value={script} onChange={(e) => setScript(e.target.value)} rows={15} className="block w-full resize-y bg-transparent px-4 py-4 text-[15px] leading-[1.8] text-fg-2 outline-none focus-visible:outline-none" />
        </div>
        <ArcChips />

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {dirty && (
            <>
              <button type="button" onClick={save} className="rounded-full bg-fg px-4 py-2 text-[13px] font-semibold text-canvas">
                Save edits
              </button>
              <button type="button" onClick={() => (setTitle(d.title ?? ''), setScript(d.script ?? ''))} className="px-2 text-[13px] text-fg-4 hover:text-fg">
                Discard
              </button>
              {idea.approved && <span className="text-[12px] text-amber-700 dark:text-amber-300">Saving removes the approval</span>}
            </>
          )}
          {saved && (
            <span className="flex items-center gap-1 text-[12.5px] text-emerald-700 dark:text-emerald-300">
              <IconCheck className="size-3.5" />
              Saved
            </span>
          )}
          <button type="button" onClick={() => setRewriting((x) => !x)} className="ml-auto flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[13px] font-medium text-fg-3 transition hover:border-line-strong hover:text-fg">
            <IconSpark className="size-3.5" />
            Ask Claude for changes
          </button>
        </div>
        {rewriting && (
          <div className="rise mt-3 rounded-2xl border border-line bg-canvas p-3.5">
            <textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="e.g. Punchier hook, build the mystery longer, cut the second number" className="w-full resize-none bg-transparent text-[14px] text-fg outline-none placeholder:text-fg-5 focus-visible:outline-none" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRewriting(false)} className="px-2 text-[13px] text-fg-4 hover:text-fg">
                Cancel
              </button>
              <button
                type="button"
                disabled={note.trim().length < 3}
                onClick={async () => {
                  if (await act('write', {note: note.trim()})) {
                    setRewriting(false);
                    setNote('');
                  }
                }}
                className="rounded-full bg-fg px-4 py-1.5 text-[13px] font-semibold text-canvas disabled:opacity-40"
              >
                Rewrite
              </button>
            </div>
          </div>
        )}
      </div>

      {checks.length > 0 && (
        <div className="mt-9 border-t border-line pt-6">
          <div className="flex items-center justify-between gap-3">
            <Label>Script fact-check</Label>
            <span className={`text-[12.5px] font-medium tabular-nums ${verified === checks.length ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}>
              {verified} of {checks.length} verified
            </span>
          </div>
          <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-fill-strong">
            <span className="block h-full rounded-full bg-emerald-500 transition-all" style={{width: `${(verified / checks.length) * 100}%`}} />
          </span>
          <ul className="mt-4 divide-y divide-line">
            {checks.map((c, i) => (
              <li key={i} className="flex gap-3 py-3">
                <span className={`mt-0.5 shrink-0 ${tone[c.status]}`}>{c.status === 'verified' ? <IconCheck className="size-4" /> : c.status === 'wrong' ? <IconX className="size-4" /> : <IconAlert className="size-4" />}</span>
                <span className="read min-w-0 text-[13.5px]">
                  <span className="text-fg-2">{c.claim}</span>
                  {c.note && <span className="block text-fg-4">{c.note}</span>}
                  {c.source && isUrl(c.source) && (
                    <a href={c.source} target="_blank" rel="noreferrer" className="block truncate text-[12px] text-fg-4 underline decoration-line-strong underline-offset-2 hover:text-fg-2">
                      {host(c.source)} ↗
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {verified < checks.length && <p className="mt-2 text-[12.5px] text-fg-4">Unverified lines block approval. Ask Claude to cut or attribute them, or research again.</p>}
        </div>
      )}
    </Section>
  );
}

const ArcChips = () => (
  <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[11.5px] text-fg-4">
    {ARC.map((a, i) => (
      <span key={a} className="flex items-center gap-1.5">
        <span className="rounded-full border border-line px-2.5 py-0.5">{a}</span>
        {i < ARC.length - 1 && <span className="text-fg-5">→</span>}
      </span>
    ))}
  </div>
);

function ReelSection({idea, ui, niche}: Props) {
  return (
    <Section id="reel" step="Step 3 · Engine" title="The reel" muted={!idea.jobId && !idea.approved}>
      {idea.jobId ? (
        <div className="flex flex-col gap-4 rounded-2xl bg-fill p-4 sm:flex-row sm:items-center sm:p-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-fg text-canvas">
            <IconPlay className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-fg">{idea.reel?.title ?? 'Reel'}</p>
            <p className={`mt-1 flex items-center gap-2 text-[13px] ${idea.reel?.status === 'failed' ? 'text-rose-600 dark:text-rose-300' : 'text-fg-3'}`}>
              {idea.reel?.status !== 'ready' && idea.reel?.status !== 'failed' && <span className="pulse-dot size-1.5 rounded-full bg-sky-400" />}
              {idea.reel?.status === 'ready' ? 'Rendered and ready to watch' : idea.reel?.status === 'failed' ? (idea.reel.error ?? 'Build failed') : (idea.reel?.stage ?? 'In production')}
            </p>
          </div>
          <Link href={`/videos/${idea.jobId}`} className="flex items-center justify-center gap-1.5 rounded-full bg-fg px-5 py-2.5 text-[13px] font-semibold text-canvas transition hover:opacity-90">
            Open reel
          </Link>
        </div>
      ) : idea.approved ? (
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <p className="read flex-1 text-[14.5px] text-fg-3">The script is approved. Make the reel: theme, voice and music are picked on the next page.</p>
          <Link href={`/new?idea=${idea.id}`} className={`flex items-center gap-1.5 rounded-full px-5 py-2.5 text-[14px] font-semibold ${ui.accent.solid} ${ui.accent.solidHover}`}>
            <IconPlay className="size-3.5" />
            Create reel
          </Link>
        </div>
      ) : (
        <p className="read text-[14.5px] text-fg-4">Unlocks after you approve a fully verified script. Nothing is rendered automatically.</p>
      )}
    </Section>
  );
}

// ---- Sidebar -------------------------------------------------------------------------------------

function DetailsCard({idea}: {idea: IdeaView}) {
  const f = idea.fields;
  const c = idea.check;
  const sources = [f.source1, f.source2].filter(Boolean);
  const head = !c ? null : c.state === 'ready' ? {dot: 'bg-emerald-500', text: 'Ready for research'} : c.state === 'enrich' ? {dot: 'bg-amber-400', text: 'Needs enrichment'} : {dot: 'bg-rose-500', text: 'Possible duplicate'};
  const row = 'flex items-center justify-between gap-3 py-2 text-[13px]';
  return (
    <section className="panel divide-y divide-line rounded-[24px]">
      {head && c && (
        <div className="p-5">
          <Label>Intake check</Label>
          <p className="mt-2.5 flex items-center gap-2 text-[14px] font-semibold text-fg">
            <span className={`size-2 rounded-full ${head.dot}`} />
            {head.text}
          </p>
          {[...c.reasons, ...c.notes].length > 0 && (
            <ul className="mt-2.5 space-y-1.5">
              {c.reasons.map((r) => (
                <li key={r} className="flex gap-2 text-[12.5px] text-fg-2">
                  <span className="mt-[7px] size-1 shrink-0 rounded-full bg-fg-3" />
                  {r}
                </li>
              ))}
              {c.notes.map((r) => (
                <li key={r} className="flex gap-2 text-[12.5px] text-fg-4">
                  <span className="mt-[7px] size-1 shrink-0 rounded-full bg-fg-5" />
                  {r}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[11.5px] leading-relaxed text-fg-5">Set at import. Research fills the gaps; nothing is recorded without verified evidence.</p>
        </div>
      )}
      <div className="p-5">
        <Label>From the sheet</Label>
        <dl className="mt-2 divide-y divide-line">
          {idea.sheet?.id && (
            <div className={row}>
              <dt className="text-fg-4">ID</dt>
              <dd className="font-mono text-[12px] text-fg-2">{idea.sheet.id}</dd>
            </div>
          )}
          <div className={row}>
            <dt className="text-fg-4">Logged</dt>
            <dd className="text-fg-2">{day(f.date)}</dd>
          </div>
          <div className={row}>
            <dt className="text-fg-4">Imported</dt>
            <dd className="text-fg-2">{day(idea.importedAt)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-[12px] font-medium text-fg-4">Sources in the sheet</p>
        {sources.length ? (
          <ul className="mt-1.5 space-y-1">
            {sources.map((s) => (
              <li key={s} className="truncate text-[13px]">
                {isUrl(s) ? (
                  <a href={s} target="_blank" rel="noreferrer" className="text-fg-2 underline decoration-line-strong underline-offset-2 hover:text-fg">
                    {host(s)} ↗
                  </a>
                ) : (
                  <span className="text-fg-3">{s}</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-[13px] text-fg-5">None. Research must find them.</p>
        )}
      </div>
      {(f.caveats || f.notes) && (
        <div className="p-5">
          <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-amber-800 dark:text-amber-200">
            <IconAlert className="size-3.5" />
            Careful
          </p>
          {f.caveats && <p className="read mt-1.5 text-[13px] text-fg-2">{f.caveats}</p>}
          {f.notes && f.notes !== f.caveats && <p className="read mt-1.5 text-[12.5px] text-fg-4">{f.notes}</p>}
        </div>
      )}
    </section>
  );
}

function Activity({idea}: {idea: IdeaView}) {
  const items = [
    ...(idea.history ?? []).map((h) => ({at: h.at, text: stageLabel(h.stage)})),
    ...(idea.sheetChanges ?? []).filter((c) => c.fields.length).map((c) => ({at: c.at, text: `Sheet updated: ${c.fields.join(', ')}`})),
    ...(idea.approval ? [{at: idea.approval.at, text: 'Script approved'}] : []),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);
  if (!items.length) return null;
  return (
    <section className="panel rounded-[24px] p-5">
      <Label>Activity</Label>
      <ol className="relative mt-4 space-y-3.5 border-l border-line pl-4">
        {items.map((it, i) => (
          <li key={i} className="relative text-[13px]">
            <span className={`absolute -left-[20.5px] top-1.5 size-2 rounded-full ring-4 ring-surface ${i === 0 ? 'bg-fg-2' : 'bg-line-strong'}`} />
            <span className={i === 0 ? 'font-medium text-fg' : 'text-fg-3'}>{it.text}</span>
            <span className="block text-[11.5px] text-fg-5">{time(it.at)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function MoreActions({idea, update}: {idea: IdeaView; update: Update}) {
  const [skipping, setSkipping] = useState(false);
  const [reason, setReason] = useState('');
  const s = idea.stage;
  if (idea.mergedInto) return null;
  return (
    <div className="space-y-2 px-1">
      {!['researching', 'scripting'].includes(s) && (
        <select
          value=""
          onChange={(e) => e.target.value && update({stage: e.target.value})}
          aria-label="Move to stage"
          className="h-10 w-full rounded-full border border-line bg-surface px-4 text-[13px] text-fg-3 outline-none transition hover:border-line-strong"
        >
          <option value="">Move to stage…</option>
          {[...PIPELINE, ...OFF_PATH]
            .filter((x) => x.id !== s && x.id !== 'scripting' && x.id !== 'researching' && x.id !== 'skipped')
            .map((x) => (
              <option key={x.id} value={x.id}>
                {stageLabel(x.id)}
              </option>
            ))}
        </select>
      )}
      {s !== 'skipped' &&
        s !== 'posted' &&
        (skipping ? (
          <div className="panel space-y-2 rounded-2xl p-3">
            <input autoFocus value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why skip? (optional)" className={`${inputCls} py-2`} />
            <div className="flex gap-2">
              <button type="button" onClick={async () => (await update({stage: 'skipped', skipReason: reason})) && setSkipping(false)} className="flex-1 rounded-full bg-fg px-4 py-2 text-[13px] font-semibold text-canvas">
                Skip idea
              </button>
              <button type="button" onClick={() => setSkipping(false)} className="px-3 text-[13px] text-fg-4 hover:text-fg">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setSkipping(true)} className="h-10 w-full rounded-full text-[13px] text-fg-4 transition hover:bg-fill hover:text-fg">
            Skip this idea
          </button>
        ))}
    </div>
  );
}

// The Claude score (web/src/lib/idea-score.mjs): Make it 75+ · Maybe 55–74 · Skip below, with every reason.
function IdeaScoreBlock({s}: {s: IdeaView['ideaScore']}) {
  const tone = s.score >= 75 ? 'border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-700 dark:text-emerald-300' : s.score >= 55 ? 'border-sky-500/30 bg-sky-500/[0.06] text-sky-700 dark:text-sky-300' : 'border-line bg-fill text-fg-3';
  return (
    <div className={`mt-5 inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border px-4 py-2.5 ${tone}`}>
      <span className="text-[14px] font-semibold"><span className="tabular-nums sm:hidden">{s.score} · </span>{s.label}</span>
      <span className="text-[12px] text-fg-4">{s.stage === 'after' ? 'scored from the research' : 'before research: research will update it'}</span>
      {s.reasons.length > 0 && <span className="basis-full text-[12.5px] text-fg-3">{s.reasons.map((r) => r.replace(/^[+−·]\s*/, '')).join(' · ')}</span>}
    </div>
  );
}
