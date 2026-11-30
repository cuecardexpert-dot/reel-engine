// Intake checks for imported ideas. Generic: no account-specific rules live here.
//   ready     → enough to start research (a source link + a central question), not a duplicate
//   enrich    → research can still run, but it must find the evidence first (blocking reasons listed)
//   duplicate → same story as another idea (flagged, never deleted; the user merges or dismisses)
// Minor gaps (no key numbers, long hook…) are notes: research fills them, they don't block.

export type CheckState = 'ready' | 'enrich' | 'duplicate';
export type Check = {state: CheckState; reasons: string[]; notes: string[]; duplicateOf?: string};

export type Checkable = {
  id: string;
  fields: {story: string; mystery: string; hook: string; source1: string; source2: string; numbers: string; companies: string; date: string};
  sheet?: {id: string};
  importedAt: string;
  notDuplicateOf?: string[];
  mergedInto?: string;
  progress: number; // how far along (research / script / reel); the further one stays primary
};

const isUrl = (s: string) => /^https?:\/\/\S+$/i.test(s.trim());
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

const STOP = new Set(
  'about after again also among because been before being between both could does doing during each from have having here into just more most much only other over same should since some such than that their them then there these they this those through under until very were what when where which while will with within without would your yeh hai hain kya kyun aur nahi bhi'.split(' '),
);
const tokens = (s: string) =>
  new Set(
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9₹%.]+/g, ' ')
      .split(/\s+/)
      .map((w) => w.replace(/^\.+|\.+$/g, ''))
      .filter((w) => (w.length > 3 || /\d/.test(w)) && !STOP.has(w)),
  );
const jaccard = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0;
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n / (a.size + b.size - n);
};

// Same story if the headlines overlap strongly, or overlap partly while asking the same central question.
// A rewritten headline with the same thesis still matches through the mystery.
export const similarity = (a: Checkable, b: Checkable) => {
  const s = jaccard(tokens(a.fields.story), tokens(b.fields.story));
  const m = jaccard(tokens(a.fields.mystery), tokens(b.fields.mystery));
  return Math.max(s, s >= 0.35 ? (s + m) / 2 + 0.1 : 0, m >= 0.7 && s >= 0.25 ? m : 0);
};
const SAME = 0.6;

const blocking = (i: Checkable) => {
  const r: string[] = [];
  if (!isUrl(i.fields.source1) && !isUrl(i.fields.source2)) r.push('No source link');
  if (!i.fields.mystery.trim()) r.push('No central mystery');
  return r;
};
const minor = (i: Checkable) => {
  const n: string[] = [];
  if (!i.fields.numbers.trim()) n.push('No key numbers');
  if (!i.fields.companies.trim()) n.push('No companies');
  const h = words(i.fields.hook);
  if (!h) n.push('No hook');
  else if (h > 20) n.push(`Hook is ${h} words`);
  const s = words(i.fields.story);
  if (s > 20) n.push(`Story is ${s} words`);
  if (!i.fields.date) n.push('No date');
  return n;
};

// Who stays primary in a duplicate pair: the one further along, else the one imported first, else the lower ID.
const rank = (i: Checkable) => [-i.progress, i.importedAt, i.sheet?.id ?? i.id] as const;
const before = (a: Checkable, b: Checkable) => {
  const x = rank(a);
  const y = rank(b);
  for (let k = 0; k < x.length; k++) if (x[k] !== y[k]) return x[k] < y[k];
  return false;
};

export const checkAll = (ideas: Checkable[]): Map<string, Check> => {
  const out = new Map<string, Check>();
  const live = ideas.filter((i) => !i.mergedInto);
  const dupOf = new Map<string, string>();
  for (let a = 0; a < live.length; a++)
    for (let b = a + 1; b < live.length; b++) {
      const A = live[a];
      const B = live[b];
      if (A.notDuplicateOf?.includes(B.id) || B.notDuplicateOf?.includes(A.id)) continue;
      if (similarity(A, B) < SAME) continue;
      const [keep, drop] = before(A, B) ? [A, B] : [B, A];
      if (!dupOf.has(drop.id)) dupOf.set(drop.id, keep.id);
    }
  // Point every duplicate at the root of its chain.
  const root = (id: string) => {
    let cur = id;
    for (let n = 0; n < 20 && dupOf.has(cur); n++) cur = dupOf.get(cur)!;
    return cur;
  };
  const label = new Map(ideas.map((i) => [i.id, i.sheet?.id ?? i.id]));
  for (const i of ideas) {
    const notes = minor(i);
    const reasons = blocking(i);
    const into = i.mergedInto ?? (dupOf.has(i.id) ? root(i.id) : undefined);
    if (into && into !== i.id) out.set(i.id, {state: 'duplicate', reasons: [`Same story as ${label.get(into) ?? into}`], notes, duplicateOf: into});
    else out.set(i.id, {state: reasons.length ? 'enrich' : 'ready', reasons, notes});
  }
  return out;
};
