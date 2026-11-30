// Client-side helpers for the Ideas pages (labels, tones, freshness).
import type {IdeaView, Stage} from './ideas';

export type {IdeaView, Stage};

// The path an idea takes, left to right. Skipped / Needs rework sit outside it.
export const PIPELINE: {id: Stage; label: string; short: string; hint: string}[] = [
  {id: 'idea', label: 'Ideas', short: 'Ideas', hint: 'New from the sheet'},
  {id: 'shortlisted', label: 'Shortlisted', short: 'Shortlist', hint: 'Starred to make'},
  {id: 'researching', label: 'Researching', short: 'Research', hint: 'Claude is verifying the story'},
  {id: 'researched', label: 'Researched', short: 'Checked', hint: 'Read the dossier, then write the script'},
  {id: 'scripting', label: 'Writing', short: 'Writing', hint: 'Claude is writing hooks + script'},
  {id: 'script-ready', label: 'Script ready', short: 'Script', hint: 'Edit, then approve the script'},
  {id: 'making', label: 'Making', short: 'Making', hint: 'Reel is being built'},
  {id: 'review', label: 'Review', short: 'Review', hint: 'Watch the reel, ask for changes'},
  {id: 'ready-to-post', label: 'Ready to post', short: 'To post', hint: 'Approved'},
  {id: 'posted', label: 'Posted', short: 'Posted', hint: 'Live on Instagram'},
];
export const OFF_PATH: {id: Stage; label: string}[] = [
  {id: 'rework', label: 'Needs rework'},
  {id: 'skipped', label: 'Skipped'},
];
export const stageLabel = (s: Stage) => PIPELINE.find((p) => p.id === s)?.label ?? OFF_PATH.find((p) => p.id === s)?.label ?? s;

const PRIORITY_ORDER = ['RECORD TODAY', 'RECORD NEXT', 'THIS WEEK', 'BACKLOG', 'EVERGREEN', 'WATCH'];
export const priorityRank = (p: string) => {
  const i = PRIORITY_ORDER.indexOf(p);
  return i < 0 ? PRIORITY_ORDER.length : i;
};
export const PRIORITY_TONE: Record<string, string> = {
  'RECORD TODAY': 'bg-rose-500/12 text-rose-700 ring-rose-500/25 dark:text-rose-300',
  'RECORD NEXT': 'bg-orange-500/12 text-orange-700 ring-orange-500/25 dark:text-orange-300',
  'THIS WEEK': 'bg-sky-500/12 text-sky-700 ring-sky-500/25 dark:text-sky-300',
  BACKLOG: 'bg-fill text-fg-3 ring-line',
  EVERGREEN: 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300',
  WATCH: 'bg-fill text-fg-4 ring-line',
};
export const titleCase = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

export const ageDays = (date: string) => {
  const t = Date.parse(date);
  return Number.isNaN(t) ? null : Math.max(0, Math.floor((Date.now() - t) / 86400000));
};
export const ageLabel = (date: string) => {
  const d = ageDays(date);
  if (d === null) return '';
  if (d === 0) return 'today';
  if (d < 7) return `${d}d`;
  if (d < 60) return `${Math.floor(d / 7)}w`;
  return `${Math.floor(d / 30)}mo`;
};
// News goes stale: breaking / record-today ideas after 3 days, other fresh news after 14. History never does.
export const isStale = (i: IdeaView) => {
  const d = ageDays(i.fields.date);
  if (d === null || i.fields.contentType === 'HISTORICAL' || i.fields.priority === 'EVERGREEN') return false;
  const urgent = i.fields.contentType === 'BREAKING' || i.fields.priority === 'RECORD TODAY';
  return d > (urgent ? 3 : 14);
};

// Sheet category → reel type (table from niches/indian-business/profile.md).
const CATEGORY_FORMAT: [RegExp, string][] = [
  [/business\s+war|versus|\bvs\b/i, 'versus'],
  [/business\s+mystery/i, 'story'],
  [/business\s+model/i, 'explainer'],
  [/strategic\s+bet/i, 'story'],
  [/failure/i, 'story'],
  [/industry\s+shift/i, 'explainer'],
  [/regulation/i, 'breaking'],
];
const FORMATS = ['explainer', 'breaking', 'story', 'versus', 'list', 'myth'];
export const formatOf = (i: IdeaView) => {
  if (i.draft?.format && FORMATS.includes(i.draft.format)) return i.draft.format;
  if (FORMATS.includes(i.fields.type)) return i.fields.type;
  return CATEGORY_FORMAT.find(([re]) => re.test(i.fields.category))?.[1] ?? 'auto';
};

// What the New reel form gets when a reel is made from an idea: the script (or the brief) plus sources and caveats.
export const briefOf = (i: IdeaView) => {
  const f = i.fields;
  const d = i.draft?.status === 'done' ? i.draft : null;
  const hook = d?.hooks?.[d.hook ?? 0];
  const lines: string[] = [];
  if (d?.script) {
    // The script starts with hook #1; swap in the chosen hook when another one was picked.
    const first = d.hooks?.[0];
    const script = hook && first && hook !== first && d.script.startsWith(first) ? `${hook}${d.script.slice(first.length)}` : d.script;
    lines.push(hook && !script.startsWith(hook) ? `HOOK: ${hook}\n\n${script}` : script);
  } else {
    lines.push(f.story);
    if (f.hook) lines.push(`Hook: ${f.hook}`);
    if (f.mystery) lines.push(`Central mystery: ${f.mystery}`);
    if (f.why) lines.push(`Why it matters: ${f.why}`);
    if (f.angle) lines.push(`Hidden angle: ${f.angle}`);
    if (f.numbers) lines.push(`Key numbers: ${f.numbers}`);
    if (f.visual) lines.push(`Visual idea: ${f.visual}`);
  }
  // Research (when done) is the authority for companies, sources and the event date; the sheet is the fallback.
  const r = i.research?.status === 'done' ? i.research : null;
  const companies = r?.companies?.length ? r.companies.join(', ') : f.companies;
  const sources = r?.sources?.length ? r.sources.map((s) => s.url) : [f.source1, f.source2].filter(Boolean);
  const extra = [
    i.sheet?.id && `Idea: ${i.sheet.id}`,
    r?.event && `Event${r.eventDate ? ` (${r.eventDate})` : ''}: ${r.event}`,
    companies && `Companies: ${companies}`,
    sources.length && `Sources: ${sources.join(' · ')}`,
    f.caveats && `Caveats (do not claim): ${f.caveats}`,
    r?.uncertainties?.length && `Still uncertain (do not state as fact): ${r.uncertainties.join('; ')}`,
    f.notes && `Notes: ${f.notes}`,
    r?.story?.proof?.length && `Proof for the screen (exact wording): ${r.story.proof.map((p) => `${p.outlet}${p.date ? `, ${p.date}` : ''}: "${p.text}"${p.url ? ` (${p.url})` : ''}`).join(' · ')}`,
    r?.story?.names?.length && `Names to show: ${r.story.names.map((n) => n.name).join(', ')}`,
    r?.story?.watch?.length && `What to watch: ${r.story.watch.map((w) => `${w.what}${w.when ? ` (${w.when})` : ''}`).join('; ')}`,
    r?.story?.photos?.length && `Photo ideas (check assets/photos/INDEX.md, else photo-fetch): ${r.story.photos.join('; ')}`,
    d?.review?.scores && `Script review: hook ${d.review.scores.hook}, story ${d.review.scores.story}, clarity ${d.review.scores.clarity} (${d.review.verdict})`,
    d?.factChecks?.some((c) => c.status !== 'verified') &&
      `Unverified in fact-check: ${d.factChecks
        .filter((c) => c.status !== 'verified')
        .map((c) => c.claim)
        .join('; ')}`,
  ].filter(Boolean);
  if (extra.length) lines.push(`---\n${extra.join('\n')}`);
  return lines.join('\n\n');
};

export const isUrl = (s: string) => /^https?:\/\//.test(s.trim());
