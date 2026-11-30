'use client';

import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useEffect, useMemo, useRef, useState} from 'react';
import {briefOf, formatOf, type IdeaView} from '@/lib/idea-ui';
import type {NicheUi} from '@/lib/niches';
import {useNiche} from './AccountsProvider';
import {
  type Choice,
  type Choices,
  Chips,
  DEFAULT_OPTS,
  Field,
  FormatGrid,
  LookRow,
  MiniFrame,
  MUSIC_LABEL,
  type Opts,
  poolOf,
  Segmented,
  VariantPicker,
} from './controls';
import {IconAlert, IconBack, IconCheck, IconClipboard, IconSpark, IconX} from './Icons';
import {useVideos} from './VideosProvider';
import {DRAFT_KEY} from '@/lib/ui';

export function CreateFlow({niche}: {niche: string}) {
  const ui = useNiche(niche);
  const router = useRouter();
  const {refresh} = useVideos();
  const area = useRef<HTMLTextAreaElement>(null);
  const [choices, setChoices] = useState<Choices | null>(null);
  const [title, setTitle] = useState('');
  const [script, setScript] = useState('');
  const [language, setLanguage] = useState('hinglish');
  const [theme, setTheme] = useState('auto');
  const [opts, setOpts] = useState<Opts>(DEFAULT_OPTS);
  const [formatTouched, setFormatTouched] = useState(false);
  const [extras, setExtras] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  // Opened from an idea (/<niche>/new?idea=<id>): start from its script or brief, and link the reel to it.
  const [idea, setIdea] = useState<IdeaView | null>(null);

  const {pool, themes: themeItems, music: musicItems} = poolOf(choices, ui.id);
  const words = script.trim() ? script.trim().split(/\s+/).length : 0;
  // Suggested title: the first sentence of the script.
  const firstLine = useMemo(() => {
    const clean = script
      .replace(/\b(score|verdict|category)\s*[:\-–]?\s*[^|·\n.]*[|·.]?/gi, '')
      .replace(/^[\s|·\-–:.]+/, '')
      .trim();
    return (clean.split('\n')[0].split(/(?<=[.?!])\s/)[0] ?? '').slice(0, 80).trim();
  }, [script]);
  const ok = script.trim().length >= 40;

  // Start from this account's defaults (Settings → Account defaults).
  useEffect(() => {
    fetch(`/api/options?niche=${ui.id}`)
      .then((r) => r.json())
      .then((c: Choices) => {
        setChoices(c);
        const d = c.accounts?.[ui.id];
        if (!d) return;
        setLanguage(d.language);
        setTheme(d.theme);
        setOpts({format: d.format, length: d.length, voice: d.voice, music: d.music, face: d.face, variants: d.variants, notes: d.notes});
      })
      .catch(() => setChoices(null));
  }, [ui.id]);

  // Text typed into the home page's composer arrives here once.
  useEffect(() => {
    try {
      const d = sessionStorage.getItem(DRAFT_KEY);
      if (d) {
        sessionStorage.removeItem(DRAFT_KEY);
        setScript(d);
      }
    } catch {
      /* storage blocked */
    }
  }, []);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('idea');
    if (!id) return;
    fetch(`/api/ideas/${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((i: IdeaView | null) => {
        if (!i || i.niche !== ui.id) return;
        setIdea(i);
        setTitle((i.draft?.status === 'done' && i.draft.title) || i.fields.story.replace(/^follow-?up:\s*/i, '').slice(0, 120));
        setScript(briefOf(i));
      })
      .catch(() => {});
  }, [ui.id]);
  // The idea's reel type wins over the account default (applied once the defaults have loaded).
  useEffect(() => {
    if (!idea || !choices) return;
    const fmt = formatOf(idea);
    if (fmt === 'auto') return;
    setFormatTouched(true);
    setOpts((o) => ({...o, format: fmt}));
  }, [idea, choices]);

  // Keep choices inside this account's theme and music pools.
  useEffect(() => {
    if (!pool) return;
    if (theme !== 'auto' && !pool.themes.includes(theme)) setTheme('auto');
    setOpts((o) => {
      const variants = o.variants.filter((v) => pool.themes.includes(v) && v !== theme);
      const music = o.music === 'auto' || o.music === 'none' || pool.music.includes(o.music) ? o.music : 'auto';
      return variants.length === o.variants.length && music === o.music ? o : {...o, variants, music};
    });
  }, [pool, theme]);


  const set = (k: keyof Opts) => (v: string) => setOpts((o) => ({...o, [k]: v}));
  const pickFormat = (v: string) => {
    setFormatTouched(true);
    set('format')(v);
  };
  const toggleVariant = (id: string) =>
    setOpts((o) => ({...o, variants: o.variants.includes(id) ? o.variants.filter((x) => x !== id) : [...o.variants, id].slice(0, choices?.maxVariants ?? 3)}));

  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (t) setScript((s) => (s.trim() ? `${s}\n\n${t}` : t));
    } catch {
      area.current?.focus();
    }
  };

  const saveDefaults = async () => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({kind: 'account', niche: ui.id, section: 'defaults', value: {language, theme, ...opts}}),
    }).catch(() => null);
    if (!res?.ok) return setError((await res?.json().catch(() => null))?.error ?? 'Could not save defaults');
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const submit = async () => {
    if (busy) return;
    if (!ok) {
      setError('Paste a script or brief — at least a few lines.');
      area.current?.focus();
      return;
    }
    setBusy(true);
    setError('');
    const res = await fetch('/api/videos', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({title: title.trim() || firstLine, script, niche: ui.id, language, theme, options: opts, ...(idea ? {ideaId: idea.id} : {})})});
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setBusy(false);
      return setError(data.error ?? 'Something went wrong');
    }
    refresh();
    router.push(`/videos/${data.id}`);
  };

  const label = (list: Choice[] | undefined, id: string) => list?.find((c) => c.id === id)?.label ?? (id === 'auto' ? 'Auto' : id);
  const summary = [
    {k: 'Look', v: `${theme === 'auto' ? 'Auto' : label(choices?.themes, theme)}${opts.variants.length ? ` +${opts.variants.length}` : ''}`, to: 'step-look'},
    {k: 'Type', v: label(choices?.formats, opts.format), to: 'step-type'},
    {k: 'Length', v: label(choices?.lengths, opts.length), to: 'step-length'},
    {k: 'Language', v: label(choices?.languages, language), to: 'step-length'},
    {k: 'Voice', v: label(choices?.voices, opts.voice), to: 'step-sound'},
    {k: 'Music', v: MUSIC_LABEL[opts.music] ?? opts.music, to: 'step-sound'},
  ];
  const jump = (id: string) => {
    if (id === 'step-sound') setExtras(true);
    document.getElementById(id)?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  return (
    <div
      className="mx-auto max-w-[1240px] px-4 pb-40 pt-6 sm:px-6 lg:pb-16 lg:pt-10"
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit();
      }}
    >
      <div className="rise flex items-center justify-between gap-4">
        <div>
          <Link href={idea ? `/ideas/${idea.id}` : '/reels'} className="inline-flex items-center gap-1 text-[13px] text-fg-4 transition hover:text-fg">
            <IconBack className="size-3.5" />
            {idea ? 'Back to idea' : 'Reels'}
          </Link>
          <h1 className="display mt-2 text-[28px] leading-none sm:text-[34px]">New reel</h1>
          <p className="mt-2.5 text-[14px] text-fg-3">Paste the story. The engine fact-checks it, writes the script, designs, voices and renders the reel.</p>
        </div>
      </div>
      {idea && (
        <div className={`rise mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3 ${ui.accent.softBorder} ${ui.accent.soft}`}>
          <IconSpark className={`mt-0.5 size-4 shrink-0 ${ui.accent.text}`} />
          <p className="min-w-0 text-[13px] leading-relaxed text-fg-2">
            From your idea <b className="font-semibold text-fg">{idea.fields.story}</b>.{' '}
            {idea.draft?.status === 'done' ? 'The script, chosen hook, sources and caveats are filled in below.' : 'The brief, sources and caveats are filled in below.'} The idea moves to Making once you create the reel.
          </p>
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="min-w-0 space-y-12">
          {/* Story */}
          <section id="step-story" className="scroll-mt-24">
            <StepHead n={1} title="Story" hint={idea ? 'Filled in from your idea' : 'A link, notes, a brief or a full script'} done={ok} />
            <div className="overflow-hidden rounded-3xl border border-line bg-surface elev transition focus-within:border-line-strong">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={firstLine || 'Title (optional)'}
                maxLength={120}
                className="display w-full bg-transparent px-5 focus-visible:outline-none pb-1 pt-5 text-[20px] text-fg outline-none placeholder:text-fg-5 sm:px-7 sm:pt-7 sm:text-[24px]"
              />
              <textarea
                ref={area}
                value={script}
                onChange={(e) => {
                  setScript(e.target.value);
                  if (error) setError('');
                }}
                placeholder={ui.scriptPlaceholder}
                rows={12}
                className="block min-h-[300px] w-full resize-y bg-transparent focus-visible:outline-none px-5 py-3 text-[15px] leading-[1.7] text-fg outline-none placeholder:text-fg-5 sm:min-h-[360px] sm:px-7"
              />
              <div className="flex items-center gap-2 border-t border-line px-3 py-2.5 sm:px-5">
                <button type="button" onClick={paste} className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-fg-2 transition hover:border-line-strong hover:text-fg">
                  <IconClipboard className="size-3.5" />
                  Paste
                </button>
                {script && (
                  <button type="button" onClick={() => setScript('')} className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12.5px] text-fg-4 transition hover:text-fg">
                    <IconX className="size-3.5" />
                    Clear
                  </button>
                )}
                <span className="ml-auto text-[12px] tabular-nums text-fg-4">
                  {words ? `${words.toLocaleString()} words` : ui.scriptHint}
                </span>
              </div>
            </div>

          </section>

          {/* Look */}
          <Section n={2} id="step-look" title="Look" hint="Colours and type of the whole reel" done={theme !== 'auto'}>
            <LookRow themes={themeItems} value={theme} onChange={setTheme} ui={ui} title={title || firstLine} loading={!choices} />
          </Section>

          {/* Reel type */}
          <Section n={3} id="step-type" title="Reel type" hint={idea && formatTouched ? 'Suggested from the idea' : 'How the story is told'} done={opts.format !== 'auto'}>
            <FormatGrid items={choices?.formats ?? []} value={opts.format} onChange={pickFormat} ui={ui} />
          </Section>

          {/* Length + language */}
          <div id="step-length" className="grid scroll-mt-24 gap-12 sm:grid-cols-2 sm:gap-6">
            <Section n={4} title="Length">
              <Segmented items={choices?.lengths ?? []} value={opts.length} onChange={set('length')} />
            </Section>
            <Section title="Language" hint="Voice and captions">
              <Segmented items={choices?.languages ?? []} value={language} onChange={setLanguage} />
            </Section>
          </div>

          {/* Sound & extras */}
          <section id="step-sound" className="scroll-mt-24">
          <StepHead n={5} title="Sound & extras" hint="Optional" />
          <div className="rounded-3xl border border-line bg-surface elev">
            <button type="button" onClick={() => setExtras((x) => !x)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left sm:px-6" aria-expanded={extras}>
              <span>
                <span className="block text-[14px] font-medium text-fg">Sound & extras</span>
                <span className="mt-0.5 block text-[12.5px] text-fg-4">
                  {label(choices?.voices, opts.voice)} voice · {MUSIC_LABEL[opts.music] ?? opts.music} music
                  {opts.variants.length ? ` · ${opts.variants.length} extra look${opts.variants.length > 1 ? 's' : ''}` : ''}
                  {opts.notes ? ' · notes' : ''}
                </span>
              </span>
              <span className={`grid size-7 place-items-center rounded-full border border-line text-fg-3 transition ${extras ? 'rotate-45' : ''}`}>
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </button>

            {extras && (
              <div className="space-y-7 border-t border-line px-5 pb-6 pt-5 sm:px-6">
                <Field label="Voice">
                  <Chips items={choices?.voices ?? []} value={opts.voice} onChange={set('voice')} ui={ui} />
                </Field>
                <Field label="Music">
                  <Chips items={musicItems} value={opts.music} onChange={set('music')} ui={ui} />
                </Field>
                <Field label="Face">
                  <Chips items={choices?.faces ?? []} value={opts.face} onChange={set('face')} ui={ui} />
                </Field>
                <Field label="Extra looks" hint={`Same reel, rendered in up to ${choices?.maxVariants ?? 3} more looks`}>
                  <VariantPicker themes={themeItems} main={theme} value={opts.variants} onToggle={toggleVariant} />
                </Field>
                <Field label="Notes for the editor">
                  <textarea
                    value={opts.notes}
                    onChange={(e) => set('notes')(e.target.value)}
                    placeholder={ui.notesPlaceholder}
                    maxLength={choices?.maxNotes ?? 1000}
                    rows={3}
                    className="w-full resize-y rounded-2xl border border-line bg-canvas px-4 py-3 text-[14px] leading-relaxed text-fg outline-none transition placeholder:text-fg-5 focus:border-line-strong"
                  />
                </Field>
                <button type="button" onClick={saveDefaults} className="flex items-center gap-1.5 text-[12.5px] text-fg-3 transition hover:text-fg">
                  {saved ? <IconCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" /> : null}
                  {saved ? 'Saved as defaults' : 'Save these as defaults'}
                </button>
              </div>
            )}
          </div>
          </section>
        </div>

        {/* Summary (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl border border-line bg-surface elev p-5">
            <PhonePreview theme={theme} title={title || firstLine} ui={ui} />
            <p className={`mt-5 flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] ${ok ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-fill text-fg-3'}`}>
              {ok ? <IconCheck className="size-3.5 shrink-0" /> : <span className="size-1.5 shrink-0 rounded-full bg-fg-5" />}
              {ok ? `Ready · ${words.toLocaleString()} words` : 'Add the story to start'}
            </p>
            <div className="mt-2 text-[13px]">
              {summary.map((r) => (
                <button key={r.k} type="button" onClick={() => jump(r.to)} className="-mx-2 flex w-[calc(100%+1rem)] items-center justify-between rounded-lg px-2 py-2 text-left transition hover:bg-fill">
                  <span className="text-fg-4">{r.k}</span>
                  <span className="flex items-center gap-1.5 text-fg">
                    {r.v}
                    <svg viewBox="0 0 24 24" className="size-3 text-fg-5" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
                      <path d="m9 6 6 6-6 6" />
                    </svg>
                  </span>
                </button>
              ))}
            </div>
            {error && <p className="mt-3 flex items-start gap-1.5 text-[12.5px] text-rose-600 dark:text-rose-300"><IconAlert className="mt-px size-3.5 shrink-0" />{error}</p>}
            <GenerateButton ui={ui} busy={busy} ok={ok} onClick={submit} className="mt-4 w-full" />
            <p className="mt-2.5 text-center text-[11.5px] text-fg-5">Ctrl + Enter · fact-check, script, design, voice and render</p>
          </div>
        </aside>
      </div>

      {/* Bottom bar (mobile / tablet) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/90 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 backdrop-blur-xl lg:hidden">
        {error && <p className="mb-2 text-[12.5px] text-rose-600 dark:text-rose-300">{error}</p>}
        <div className="mx-auto flex max-w-[1240px] items-center gap-3">
          <p className="min-w-0 flex-1 truncate text-[12px] text-fg-4">
            {summary
              .slice(0, 4)
              .map((r) => r.v)
              .join(' · ')}
          </p>
          <GenerateButton ui={ui} busy={busy} ok={ok} onClick={submit} />
        </div>
      </div>
    </div>
  );
}

function GenerateButton({ui, busy, ok, onClick, className = ''}: {ui: NicheUi; busy: boolean; ok: boolean; onClick: () => void; className?: string}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={`flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[14px] font-semibold transition active:scale-[0.98] disabled:opacity-60 ${ok ? `${ui.accent.solid} ${ui.accent.solidHover}` : 'bg-fill-strong text-fg-3'} ${className}`}
    >
      {busy ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <IconSpark className="size-4" />}
      {busy ? 'Starting…' : 'Make reel'}
    </button>
  );
}

function Section({n, id, title, hint, done, children}: {n?: number; id?: string; title: string; hint?: string; done?: boolean; children: React.ReactNode}) {
  return (
    <section id={id} className="scroll-mt-24">
      <StepHead n={n} title={title} hint={hint} done={done} />
      {children}
    </section>
  );
}

// Numbered step title; the number turns into a tick once the step is set.
function StepHead({n, title, hint, done}: {n?: number; title: string; hint?: string; done?: boolean}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      {n != null && (
        <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[11.5px] font-semibold tabular-nums transition ${done ? 'bg-fg text-canvas' : 'bg-fill-strong text-fg-3'}`}>
          {done ? <IconCheck className="size-3.5" /> : n}
        </span>
      )}
      <h2 className="text-[16px] font-semibold tracking-tight text-fg">{title}</h2>
      {hint && <span className="ml-auto truncate text-[12.5px] text-fg-4">{hint}</span>}
    </div>
  );
}

function PhonePreview({theme, title}: {theme: string; title: string; ui?: NicheUi}) {
  return (
    <div className="mx-auto w-[176px] rounded-[30px] bg-black p-[6px] ring-1 ring-white/10">
      <div className="relative">
        <MiniFrame id={theme} title={title} big />
        <span className="absolute left-1/2 top-[6px] h-[5px] w-12 -translate-x-1/2 rounded-full bg-black/60" />
      </div>
    </div>
  );
}
