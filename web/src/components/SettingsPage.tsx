'use client';

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ACCENTS, ACCENT_IDS, DEFAULT_NICHE, type NicheUi} from '@/lib/niches';
import Link from 'next/link';
import {useActiveAccount, useNiche, useNiches, useRefreshAccounts} from './AccountsProvider';
import {type AccountDefaults, Chips, type Choices, Field, FormatGrid, inputCls, LookRow, poolOf, Segmented, Switch, VariantPicker} from './controls';
import {IconAlert, IconCheck, IconRefresh} from './Icons';
import {ThemeIcon, type ThemeMode, useThemeMode} from './ThemeToggle';

// Settings has two groups:
//   · one account (picked in the dropdown): profile, reel defaults, voice / avatar, automation → api/accounts.json
//   · both accounts (the engine on this PC): appearance, auto-builder limits, service keys, intake API → api/config.json
// Secrets arrive only as a hint ("••••abcd") or null and are never sent back.

type Profile = {name: string; handle: string; tagline: string; accent: string};
type Account = AccountDefaults & {applyToIncoming: boolean; profile: Profile; voiceId: string; avatarId: string; autobuild: {enabled: boolean; model: string | null}; ideasSheet: string};
type Engine = {
  rating: {enabled: boolean; bar: number; maxRounds: number; prompt: string};
  autobuild: {enabled: boolean; model: string | null; maxMinutes: number; maxTurns: number; maxAttempts: number};
  elevenlabs: {enabled: boolean; model: string; apiKey: string | null; sharedVoiceId: string};
  heygen: {enabled: boolean; apiKey: string | null; sharedAvatarId: string};
  api: {port: number; publicUrl: string; corsOrigins: string[]; token: string | null; webhookSecret: string | null};
};
type Data = {accounts: Record<string, Account>; engine: Engine; choices: Choices};

const ACCOUNT_NAV = [
  {id: 'profile', label: 'Profile'},
  {id: 'defaults', label: 'Reel defaults'},
  {id: 'ideas', label: 'Ideas sheet'},
  {id: 'voice', label: 'Voice & AI twin'},
  {id: 'automation', label: 'Automation'},
] as const;
const SHARED_NAV = [
  {id: 'appearance', label: 'Appearance'},
  {id: 'autobuild', label: 'Auto-builder'},
  {id: 'rating', label: 'Rating'},
  {id: 'services', label: 'Voice services'},
  {id: 'api', label: 'Intake API'},
] as const;
const ALL_NAV = [...ACCOUNT_NAV, ...SHARED_NAV];

const put = async (body: unknown) => {
  const res = await fetch('/api/settings', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)}).catch(() => null);
  const data = await res?.json().catch(() => ({}));
  if (!res?.ok) throw new Error(data?.error ?? 'Could not save');
  return data;
};

export function SettingsPage() {
  const niches = useNiches();
  const refreshAccounts = useRefreshAccounts();
  const [data, setData] = useState<Data | null>(null);
  const [loadError, setLoadError] = useState('');
  const [active, setActive] = useState<string>(ALL_NAV[0].id);
  const niche = DEFAULT_NICHE;
  // Cards with unsaved changes (dot in the menu).
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const report = useCallback((id: string, d: boolean) => setDirty((cur) => (cur[id] === d ? cur : {...cur, [id]: d})), []);
  const ui = useNiche(niche);

  useEffect(() => {
    fetch('/api/settings')
      .then(async (r) => (r.ok ? r.json() : Promise.reject(new Error((await r.json().catch(() => ({}))).error ?? `HTTP ${r.status}`))))
      .then(setData)
      .catch((e) => setLoadError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The section from #hash (links like /settings#ideas open that section); follows back/forward too.
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (ALL_NAV.some((n) => n.id === h)) setActive(h);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);
  const open = (id: string) => {
    setActive(id);
    history.replaceState(null, '', `#${id}`);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const setEngine = (engine: Engine) => setData((d) => (d ? {...d, engine} : d));
  const setAccounts = (accounts: Record<string, Account>) => {
    setData((d) => (d ? {...d, accounts} : d));
    refreshAccounts();
  };
  const account = data?.accounts[niche];
  const current = ALL_NAV.find((n) => n.id === active) ?? ALL_NAV[0];

  const navItem = (n: (typeof ALL_NAV)[number]) => {
    const on = active === n.id;
    const Icon = NAV_ICON[n.id];
    return (
      <button
        key={n.id}
        type="button"
        onClick={() => open(n.id)}
        aria-current={on ? 'page' : undefined}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] transition ${on ? 'bg-surface font-medium text-fg shadow-sm ring-1 ring-line' : 'text-fg-3 hover:bg-fill hover:text-fg'}`}
      >
        <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${on ? `${ui.accent.soft} ${ui.accent.text}` : 'bg-fill text-fg-4'}`}>
          <Icon />
        </span>
        <span className="min-w-0 flex-1 truncate">{n.label}</span>
        {dirty[n.id] && <span className="size-1.5 shrink-0 rounded-full bg-amber-500" title="Unsaved changes" />}
      </button>
    );
  };

  // Every card stays mounted (hidden when not open) so unsaved edits survive switching sections.
  const pane = (id: string, node: React.ReactNode) => (
    <div key={id} hidden={active !== id} className="rise">
      {node}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1120px] px-4 pb-24 pt-7 sm:px-6 lg:pt-10">
      <header className="rise">
        <h1 className="display text-[30px] leading-none sm:text-[38px]">Settings</h1>
        <p className="mt-3 text-[14px] text-fg-3">How your reels are made, and the engine on this PC.</p>
      </header>

      {/* Phones: sections as a sliding row */}
      <nav className="no-scrollbar sticky top-14 z-30 -mx-4 mt-6 flex items-center gap-1.5 overflow-x-auto bg-canvas/85 px-4 py-2.5 backdrop-blur-xl lg:hidden" aria-label="Settings sections">
        {ALL_NAV.map((n, i) => (
          <span key={n.id} className="flex shrink-0 items-center gap-1.5">
            {i === ACCOUNT_NAV.length && <span className="mx-1 h-4 w-px bg-line-strong" />}
            <button
              type="button"
              onClick={() => open(n.id)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] transition ${active === n.id ? 'bg-fg font-medium text-canvas' : 'border border-line bg-surface text-fg-3'}`}
            >
              {n.label}
              {dirty[n.id] && <span className="size-1.5 rounded-full bg-amber-500" />}
            </button>
          </span>
        ))}
      </nav>

      <div className="mt-6 lg:mt-10 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6 rounded-[24px] bg-fill p-2">
            <div>
              <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-5">Reels</p>
              <div className="space-y-0.5">{ACCOUNT_NAV.map(navItem)}</div>
            </div>
            <div>
              <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-5">Engine on this PC</p>
              <div className="space-y-0.5">{SHARED_NAV.map(navItem)}</div>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <p className="mb-4 hidden text-[12.5px] text-fg-5 lg:block">
            {ACCOUNT_NAV.some((n) => n.id === current.id) ? 'Reels' : 'Engine on this PC'} <span className="mx-1">›</span> <span className="text-fg-3">{current.label}</span>
          </p>
          {loadError ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-400/[0.06] p-4 text-[13.5px] text-rose-700 dark:text-rose-200">
              <IconAlert className="mt-0.5 size-4 shrink-0" />
              <span>Couldn&apos;t load settings: {loadError}</span>
            </div>
          ) : !data || !account ? (
            <div className="shimmer h-72 rounded-3xl border border-line bg-surface" />
          ) : (
            <>
              {pane('profile', <ProfileCard niche={niche} ui={ui} account={account} onSaved={setAccounts} report={report} />)}
              {pane('defaults', <DefaultsCard niche={niche} ui={ui} account={account} choices={data.choices} onSaved={setAccounts} report={report} />)}
              {pane('ideas', <IdeasSheetCard niche={niche} ui={ui} account={account} onSaved={setAccounts} report={report} />)}
              {pane('voice', <AccountVoiceCard niche={niche} ui={ui} account={account} engine={data.engine} onSaved={setAccounts} report={report} />)}
              {pane('automation', <AutomationCard niche={niche} ui={ui} account={account} engine={data.engine} onSaved={setAccounts} report={report} />)}
              {pane('appearance', <Appearance />)}
              {pane('autobuild', <Autobuild engine={data.engine} accounts={data.accounts} niches={niches} onSaved={setEngine} />)}
              {pane('rating', <RatingSettings engine={data.engine} onSaved={setEngine} />)}
              {pane('services', <Services engine={data.engine} accounts={data.accounts} niches={niches} onSaved={setEngine} />)}
              {pane('api', <IntakeApi engine={data.engine} onSaved={setEngine} />)}
              <p className="mt-6 px-1 text-[12px] leading-relaxed text-fg-5">
                Saved on this PC in <code className="font-mono">api/accounts.json</code> and <code className="font-mono">api/config.json</code>. Keys and tokens are never shown again after saving.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const svg = (d: React.ReactNode) =>
  function NavIcon() {
    return (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {d}
      </svg>
    );
  };
const NAV_ICON: Record<string, () => React.ReactElement> = {
  profile: svg(<><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>),
  defaults: svg(<><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>),
  ideas: svg(<><path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9V15.5h7v-1.1A6 6 0 0 0 12 3.5z" /></>),
  voice: svg(<><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" /></>),
  automation: svg(<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" />),
  appearance: svg(<><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" /></>),
  autobuild: svg(<><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" /></>),
  rating: svg(<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />),
  services: svg(<><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2" /></>),
  api: svg(<><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" /></>),
};

// ---- Building blocks -----------------------------------------------------------------------------

function AccountPicker({niches, value, onChange}: {niches: NicheUi[]; value: string; onChange: (id: string) => void}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cur = niches.find((n) => n.id === value) ?? niches[0];
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-3.5 text-[14px] font-medium text-fg elev transition hover:border-line-strong"
      >
        <span className={`grid size-7 place-items-center rounded-full bg-gradient-to-tr p-[2px] ${cur.accent.gradient}`}>
          <span className={`grid size-full place-items-center rounded-full bg-surface text-[10px] font-bold ${cur.accent.text}`}>{cur.label[0]}</span>
        </span>
        {cur.label}
        <svg viewBox="0 0 24 24" className={`size-4 text-fg-4 transition ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul role="listbox" aria-label="Account" className="rise absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-xl shadow-black/10 dark:shadow-black/50">
          {niches.map((n) => {
            const on = n.id === value;
            return (
              <li key={n.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => {
                    setOpen(false);
                    onChange(n.id);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${on ? 'bg-fill-strong' : 'hover:bg-fill'}`}
                >
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-tr p-[2px] ${n.accent.gradient}`}>
                    <span className={`grid size-full place-items-center rounded-full bg-surface text-[11px] font-bold ${n.accent.text}`}>{n.label[0]}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-fg">{n.label}</span>
                    <span className="block truncate text-[12px] text-fg-4">@{n.handle}</span>
                  </span>
                  {on && <IconCheck className="size-4 text-fg" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function GroupHeader({title, subtitle, lead, className = ''}: {title: string; subtitle: string; lead?: React.ReactNode; className?: string}) {
  return (
    <div className={`mb-5 flex items-center gap-3 ${className}`}>
      {lead}
      <div>
        <h2 className="display text-[19px] leading-tight text-fg">{title}</h2>
        <p className="mt-0.5 text-[12.5px] text-fg-4">{subtitle}</p>
      </div>
    </div>
  );
}

function Card({id, title, description, badge, children, footer}: {id?: string; title: string; description?: React.ReactNode; badge?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode}) {
  return (
    <section id={id} className="scroll-mt-32 rounded-3xl border border-line bg-surface elev lg:scroll-mt-24">
      <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <h3 className="text-[16px] font-semibold tracking-tight text-fg">{title}</h3>
          {description && <p className="mt-1 text-[13px] leading-relaxed text-fg-4">{description}</p>}
        </div>
        {badge}
      </div>
      <div className="space-y-6 px-5 pb-6 pt-5 sm:px-6">{children}</div>
      {footer}
    </section>
  );
}

// Unsaved-changes bar at the bottom of a card.
function SaveBar({dirty, saving, saved, error, onSave, onDiscard, note}: {dirty: boolean; saving: boolean; saved: boolean; error: string; onSave: () => void; onDiscard: () => void; note?: string}) {
  if (!dirty && !saved && !error) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-b-3xl border-t border-line bg-fill px-5 py-3 sm:px-6">
      <p className={`min-w-0 flex-1 text-[12.5px] ${error ? 'text-rose-600 dark:text-rose-300' : 'text-fg-3'}`}>
        {error ? (
          error
        ) : saved && !dirty ? (
          <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
            <IconCheck className="size-3.5" />
            Saved{note ? ` · ${note}` : ''}
          </span>
        ) : (
          'Unsaved changes'
        )}
      </p>
      {dirty && (
        <div className="flex items-center gap-2">
          <button type="button" onClick={onDiscard} disabled={saving} className="rounded-full px-3.5 py-1.5 text-[13px] text-fg-3 transition hover:text-fg disabled:opacity-50">
            Discard
          </button>
          <button type="button" onClick={onSave} disabled={saving} className="flex items-center gap-1.5 rounded-full bg-fg px-4 py-1.5 text-[13px] font-semibold text-canvas transition hover:opacity-90 disabled:opacity-60">
            {saving && <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />}
            Save
          </button>
        </div>
      )}
    </div>
  );
}

// Draft state for one card: compare with what's saved, save, discard; optionally tell the page it's dirty.
function useDraft<T>(initial: T, save: (v: T) => Promise<void>, report?: {id: string; fn: (id: string, dirty: boolean) => void}) {
  const [draft, setDraft] = useState<T>(initial);
  const [base, setBase] = useState<T>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dirty = JSON.stringify(draft) !== JSON.stringify(base);
  const reportId = report?.id;
  const reportFn = report?.fn;
  useEffect(() => {
    if (reportId && reportFn) reportFn(reportId, dirty);
  }, [dirty, reportId, reportFn]);
  const set = useCallback((patch: Partial<T>) => {
    setDraft((d) => ({...d, ...patch}));
    setError('');
    setSaved(false);
  }, []);
  const commit = async () => {
    setSaving(true);
    setError('');
    try {
      await save(draft);
      setBase(draft);
      setSaved(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  };
  const reset = (next: T) => {
    setDraft(next);
    setBase(next);
  };
  const bar = (note?: string) => <SaveBar dirty={dirty} saving={saving} saved={saved} error={error} note={note} onSave={commit} onDiscard={() => (setDraft(base), setError(''))} />;
  return {draft, set, dirty, bar, reset};
}

function Row({title, description, children}: {title: string; description?: React.ReactNode; children: React.ReactNode}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[14px] font-medium text-fg">{title}</p>
        {description && <p className="mt-0.5 text-[12.5px] leading-relaxed text-fg-4">{description}</p>}
      </div>
      {children}
    </div>
  );
}

function NumberField({label, hint, value, onChange, min, max, step = 1, unit}: {label: string; hint?: string; value: number; onChange: (n: number) => void; min: number; max: number; step?: number; unit?: string}) {
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n)));
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center rounded-xl border border-line bg-canvas transition focus-within:border-line-strong">
        <button type="button" aria-label={`Less ${label}`} onClick={() => onChange(clamp(value - step))} className="grid size-10 shrink-0 place-items-center text-fg-3 transition hover:text-fg">
          −
        </button>
        <input
          inputMode="numeric"
          value={Number.isFinite(value) ? value : ''}
          onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '')) || 0)}
          onBlur={() => onChange(clamp(value))}
          className="w-full min-w-0 bg-transparent text-center text-[14px] tabular-nums text-fg outline-none focus-visible:outline-none"
        />
        {unit && <span className="pr-1 text-[12px] text-fg-5">{unit}</span>}
        <button type="button" aria-label={`More ${label}`} onClick={() => onChange(clamp(value + step))} className="grid size-10 shrink-0 place-items-center text-fg-3 transition hover:text-fg">
          +
        </button>
      </div>
    </Field>
  );
}

// Write-only secret: shows whether one is set, lets you replace or remove it. Value: undefined = keep, string = new, null = remove.
function SecretField({label, hint, current, value, onChange, placeholder}: {label: string; hint?: string; current: string | null; value: string | null | undefined; onChange: (v: string | null | undefined) => void; placeholder?: string}) {
  const [show, setShow] = useState(false);
  const editing = typeof value === 'string' || !current;
  return (
    <Field label={label} hint={hint}>
      {value === null ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-rose-400/40 px-3.5 py-2.5 text-[13px] text-rose-700 dark:text-rose-300">
          Will be removed when you save
          <button type="button" onClick={() => onChange(undefined)} className="text-fg-3 hover:text-fg">
            Undo
          </button>
        </div>
      ) : editing ? (
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type={show ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              value={value ?? ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder ?? 'Paste here'}
              className={`${inputCls} pr-16 font-mono text-[13px]`}
            />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[11.5px] text-fg-4 hover:text-fg">
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          {current && (
            <button type="button" onClick={() => onChange(undefined)} className="shrink-0 rounded-full px-3 py-2 text-[12.5px] text-fg-3 hover:text-fg">
              Cancel
            </button>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-line bg-canvas px-3.5 py-2">
          <span className="flex items-center gap-1.5 text-[12px] text-emerald-700 dark:text-emerald-300">
            <IconCheck className="size-3.5" />
            Set
          </span>
          <span className="font-mono text-[13px] text-fg-3">{current}</span>
          <span className="ml-auto flex gap-1">
            <button type="button" onClick={() => onChange('')} className="rounded-full px-2.5 py-1 text-[12.5px] text-fg-2 transition hover:bg-fill hover:text-fg">
              Replace
            </button>
            <button type="button" onClick={() => onChange(null)} className="rounded-full px-2.5 py-1 text-[12.5px] text-fg-4 transition hover:bg-fill hover:text-rose-600 dark:hover:text-rose-300">
              Remove
            </button>
          </span>
        </div>
      )}
    </Field>
  );
}

const secretValue = (v: string | null | undefined) => (v === null ? null : v?.trim() ? v.trim() : undefined);

const Status = ({on, label}: {on: boolean; label?: string}) => (
  <span className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] ${on ? 'border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'border-line text-fg-4'}`}>
    <span className={`size-1.5 rounded-full ${on ? 'bg-emerald-500' : 'bg-fg-5'}`} />
    {label ?? (on ? 'On' : 'Off')}
  </span>
);

const MODEL_ITEMS = (extra?: string | null, defaultLabel = 'Default') => [
  {id: 'default', label: defaultLabel},
  {id: 'opus', label: 'Opus'},
  {id: 'sonnet', label: 'Sonnet'},
  ...(extra && !['default', 'opus', 'sonnet'].includes(extra) ? [{id: extra, label: extra}] : []),
];

type AccountCardProps = {niche: string; ui: NicheUi; account: Account; onSaved: (a: Record<string, Account>) => void; report: (id: string, dirty: boolean) => void};
const saveSection = async (niche: string, section: string, value: unknown) => (await put({kind: 'account', niche, section, value})).accounts as Record<string, Account>;

// ---- One account ---------------------------------------------------------------------------------

function ProfileCard({niche, account, onSaved, report}: AccountCardProps) {
  const f = useDraft(account.profile, async (v) => onSaved(await saveSection(niche, 'profile', v)), {id: 'profile', fn: report});
  const accent = ACCENTS[f.draft.accent] ?? ACCENTS.amber;
  return (
    <Card id="profile" title="Profile" description="How your channel shows in the app. Match it to your Instagram profile." footer={f.bar()}>
      {/* Live preview */}
      <div className="flex items-center gap-4 rounded-2xl border border-line bg-canvas p-4">
        <span className={`grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-tr p-[2.5px] ${accent.gradient}`}>
          <span className={`grid size-full place-items-center rounded-full bg-surface text-[18px] font-bold ${accent.text}`}>{(f.draft.name || '?')[0]}</span>
        </span>
        <div className="min-w-0">
          <p className="display truncate text-[17px] text-fg">{f.draft.name || 'Channel name'}</p>
          <p className="truncate text-[12.5px] text-fg-4">@{f.draft.handle || 'handle'}</p>
          <p className="mt-1 line-clamp-2 text-[12.5px] text-fg-3">{f.draft.tagline}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <input value={f.draft.name} onChange={(e) => f.set({name: e.target.value})} maxLength={40} className={inputCls} />
        </Field>
        <Field label="Instagram handle">
          <div className="flex items-center rounded-xl border border-line bg-canvas transition focus-within:border-line-strong">
            <span className="pl-3.5 text-[14px] text-fg-5">@</span>
            <input value={f.draft.handle} onChange={(e) => f.set({handle: e.target.value.replace(/^@/, '')})} maxLength={30} spellCheck={false} className="w-full bg-transparent px-1 py-2.5 text-[14px] text-fg outline-none focus-visible:outline-none" />
          </div>
        </Field>
      </div>
      <Field label="Tagline">
        <input value={f.draft.tagline} onChange={(e) => f.set({tagline: e.target.value})} maxLength={160} className={inputCls} />
      </Field>
      <Field label="Accent colour" hint="Buttons and highlights">
        <div className="flex flex-wrap gap-2.5">
          {ACCENT_IDS.map((id) => {
            const on = f.draft.accent === id;
            return (
              <button
                key={id}
                type="button"
                aria-label={id}
                aria-pressed={on}
                title={id}
                onClick={() => f.set({accent: id})}
                className={`grid size-9 place-items-center rounded-full transition ${ACCENTS[id].dot} ${on ? 'ring-2 ring-fg ring-offset-2 ring-offset-surface' : 'hover:scale-110'}`}
              >
                {on && <IconCheck className="size-4 text-black" />}
              </button>
            );
          })}
        </div>
      </Field>
    </Card>
  );
}

const BLANK: AccountDefaults = {language: 'hinglish', theme: 'auto', format: 'auto', length: 'auto', voice: 'auto', music: 'auto', face: 'none', variants: [], notes: ''};
const pickDefaults = (a: Account): AccountDefaults => ({language: a.language, theme: a.theme, format: a.format, length: a.length, voice: a.voice, music: a.music, face: a.face, variants: a.variants, notes: a.notes});

function DefaultsCard({niche, ui, account, choices, onSaved, report}: AccountCardProps & {choices: Choices}) {
  const f = useDraft(pickDefaults(account), async (v) => onSaved(await saveSection(niche, 'defaults', v)), {id: 'defaults', fn: report});
  const d = f.draft;
  const {themes, music} = poolOf(choices, niche);
  const isBlank = JSON.stringify(d) === JSON.stringify(BLANK);
  return (
    <Card
      id="defaults"
      title="Reel defaults"
      description="Where every New reel starts. You can still change anything per reel."
      badge={
        !isBlank ? (
          <button type="button" onClick={() => f.set(BLANK)} className="flex shrink-0 items-center gap-1.5 text-[12.5px] text-fg-4 transition hover:text-fg">
            <IconRefresh className="size-3.5" />
            Reset to Auto
          </button>
        ) : undefined
      }
      footer={f.bar()}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Language">
          <Segmented items={choices.languages} value={d.language} onChange={(v) => f.set({language: v})} />
        </Field>
        <Field label="Length">
          <Segmented items={choices.lengths} value={d.length} onChange={(v) => f.set({length: v})} />
        </Field>
      </div>
      <Field label="Look" hint="Theme">
        <LookRow themes={themes} value={d.theme} onChange={(v) => f.set({theme: v, variants: d.variants.filter((x) => x !== v)})} ui={ui} title={niche === 'indian-business' ? 'Losses widened. Valuation doubled.' : 'Why the PS5 got pricier, not cheaper'} />
      </Field>
      <Field label="Reel type" hint="An idea can still suggest one">
        <FormatGrid items={choices.formats} value={d.format} onChange={(v) => f.set({format: v})} ui={ui} />
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Voice">
          <Chips items={choices.voices} value={d.voice} onChange={(v) => f.set({voice: v})} ui={ui} />
        </Field>
        <Field label="Face">
          <Chips items={choices.faces} value={d.face} onChange={(v) => f.set({face: v})} ui={ui} />
        </Field>
      </div>
      <Field label="Music">
        <Chips items={music} value={d.music} onChange={(v) => f.set({music: v})} ui={ui} />
      </Field>
      <Field label="Extra looks" hint={`Rendered for every reel · up to ${choices.maxVariants}`}>
        <VariantPicker
          themes={themes}
          main={d.theme}
          value={d.variants}
          onToggle={(id) => f.set({variants: d.variants.includes(id) ? d.variants.filter((x) => x !== id) : [...d.variants, id].slice(0, choices.maxVariants)})}
        />
      </Field>
      <Field label="Standing notes" hint="Filled into every New reel">
        <textarea value={d.notes} onChange={(e) => f.set({notes: e.target.value})} rows={3} maxLength={choices.maxNotes} placeholder={ui.notesPlaceholder} className={`${inputCls} resize-y leading-relaxed`} />
      </Field>
    </Card>
  );
}

function IdeasSheetCard({niche, ui, account, onSaved, report}: AccountCardProps) {
  const f = useDraft({ideasSheet: account.ideasSheet}, async (v) => onSaved(await saveSection(niche, 'ideas', v)), {id: 'ideas', fn: report});
  return (
    <Card
      id="ideas"
      title="Ideas sheet"
      description="The Google Sheet tab with your ideas. The Ideas page pulls new rows from it."
      badge={<Status on={Boolean(account.ideasSheet)} label={account.ideasSheet ? 'Linked' : 'Not linked'} />}
      footer={f.bar('the Ideas page syncs on open')}
    >
      <Field label="Sheet link" hint="Open the ideas tab, copy the address bar">
        <input value={f.draft.ideasSheet} onChange={(e) => f.set({ideasSheet: e.target.value})} placeholder="https://docs.google.com/spreadsheets/d/…/edit#gid=…" className={`${inputCls} font-mono text-[13px]`} spellCheck={false} />
      </Field>
      <ol className="list-decimal space-y-1.5 pl-5 text-[12.5px] leading-relaxed text-fg-4">
        <li>
          Keep your ideas on one tab, with the header row first (Story, Hook, Verdict, Priority, …).
        </li>
        <li>
          In Google Sheets: <b className="font-medium text-fg-2">Share → General access → Anyone with the link: Viewer</b>. Or <b className="font-medium text-fg-2">File → Share → Publish to web → this tab → CSV</b> and paste that link instead.
        </li>
        <li>Paste the link with the right tab open, so it ends in <code className="font-mono">#gid=…</code>.</li>
      </ol>
      <p className="text-[12.5px] leading-relaxed text-fg-4">
        The app only reads the sheet. Stages, scripts and links to reels are kept in the app.{' '}
        <a href="/" className="text-fg-3 underline decoration-line-strong underline-offset-2 hover:text-fg">
          Open Ideas
        </a>
      </p>
    </Card>
  );
}

function AccountVoiceCard({niche, ui, account, engine, onSaved, report}: AccountCardProps & {engine: Engine}) {
  const f = useDraft({voiceId: account.voiceId, avatarId: account.avatarId}, async (v) => onSaved(await saveSection(niche, 'voice', v)), {id: 'voice', fn: report});
  const elKey = Boolean(engine.elevenlabs.enabled && engine.elevenlabs.apiKey);
  const hgKey = Boolean(engine.heygen.enabled && engine.heygen.apiKey);
  const keyNote = (ok: boolean, service: string) =>
    ok ? (
      <span className="text-emerald-700 dark:text-emerald-300">{service} key is set</span>
    ) : (
      <a href="#services" className="text-fg-3 underline decoration-line-strong underline-offset-2 hover:text-fg">
        Add the {service} key under Voice services
      </a>
    );
  return (
    <Card id="voice" title="Voice & AI twin" description="Which cloned voice and avatar your reels use. Leave blank to use the defaults below." footer={f.bar()}>
      <Field label="ElevenLabs voice ID" hint={keyNote(elKey, 'ElevenLabs')}>
        <input value={f.draft.voiceId} onChange={(e) => f.set({voiceId: e.target.value})} placeholder={engine.elevenlabs.sharedVoiceId ? `Shared: ${engine.elevenlabs.sharedVoiceId}` : 'e.g. 21m00Tcm4TlvDq8ikWAM'} className={`${inputCls} font-mono text-[13px]`} spellCheck={false} />
      </Field>
      <Field label="HeyGen avatar ID" hint={keyNote(hgKey, 'HeyGen')}>
        <input value={f.draft.avatarId} onChange={(e) => f.set({avatarId: e.target.value})} placeholder={engine.heygen.sharedAvatarId ? `Shared: ${engine.heygen.sharedAvatarId}` : 'Your avatar ID'} className={`${inputCls} font-mono text-[13px]`} spellCheck={false} />
      </Field>
      <p className="text-[12.5px] leading-relaxed text-fg-4">
        These unlock <b className="font-medium text-fg-2">My voice</b> and the <b className="font-medium text-fg-2">AI twin</b> options once the key is on. The built-in AI voice is set in Reel defaults.
      </p>
    </Card>
  );
}

function AutomationCard({niche, ui, account, engine, onSaved, report}: AccountCardProps & {engine: Engine}) {
  const f = useDraft(
    {enabled: account.autobuild.enabled, model: account.autobuild.model ?? 'default', applyToIncoming: account.applyToIncoming},
    async (v) => onSaved(await saveSection(niche, 'automation', v)),
    {id: 'automation', fn: report},
  );
  const sharedModel = engine.autobuild.model ? engine.autobuild.model[0].toUpperCase() + engine.autobuild.model.slice(1) : 'Default';
  return (
    <Card
      id="automation"
      title="Automation"
      description="How reels get built."
      badge={<Status on={engine.autobuild.enabled && f.draft.enabled} label={!engine.autobuild.enabled ? 'Auto-builder off' : f.draft.enabled ? 'Auto' : 'Manual'} />}
      footer={f.bar('applies from the next reel')}
    >
      <Row
        title="Build reels automatically"
        description={
          engine.autobuild.enabled ? (
            'Off: these reels wait in the queue until you ask Claude to “make the pending reels” (handy for reviewing fact-heavy stories).'
          ) : (
            <>
              The Auto-builder is off.{' '}
              <a href="#autobuild" className="underline decoration-line-strong underline-offset-2 hover:text-fg">
                Turn it on
              </a>
              .
            </>
          )
        }
      >
        <Switch on={f.draft.enabled} onChange={(v) => f.set({enabled: v})} label="Build reels automatically" />
      </Row>
      <Field label="Model" hint={`Shared default: ${sharedModel}`}>
        <Segmented items={MODEL_ITEMS(f.draft.model, 'Shared')} value={f.draft.model} onChange={(v) => f.set({model: v})} />
      </Field>
      <div className="rounded-2xl border border-line bg-canvas p-4">
        <Row title="Use Reel defaults for API jobs" description="Fills in only what those jobs leave on Auto. Standing notes are added to their notes.">
          <Switch on={f.draft.applyToIncoming} onChange={(v) => f.set({applyToIncoming: v})} label="Use Reel defaults for API jobs" />
        </Row>
      </div>
    </Card>
  );
}

// ---- Both accounts -------------------------------------------------------------------------------

function Appearance() {
  const [mode, setMode] = useThemeMode();
  const options: {id: ThemeMode; label: string; hint: string}[] = [
    {id: 'system', label: 'System', hint: 'Match this device'},
    {id: 'light', label: 'Light', hint: 'Bright, for daytime'},
    {id: 'dark', label: 'Dark', hint: 'Easy on the eyes'},
  ];
  return (
    <Card id="appearance" title="Appearance" description="Only changes this browser. The reels themselves keep their own look.">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {options.map((o) => {
          const on = mode === o.id;
          return (
            <button key={o.id} type="button" aria-pressed={on} onClick={() => setMode(o.id)} className={`group overflow-hidden rounded-2xl border text-left transition ${on ? 'border-fg ring-1 ring-fg' : 'border-line hover:border-line-strong'}`}>
              <ThemePreview mode={o.id} />
              <span className="flex items-center gap-2 px-3 py-2.5">
                <ThemeIcon mode={o.id} className="size-4 text-fg-3" />
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-fg">{o.label}</span>
                  <span className="hidden text-[11.5px] text-fg-4 sm:block">{o.hint}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

function ThemePreview({mode}: {mode: ThemeMode}) {
  const pane = (dark: boolean) => (
    <span className={`flex h-full flex-1 flex-col gap-1.5 p-2.5 ${dark ? 'bg-[#050506]' : 'bg-[#f7f7f5]'}`}>
      <span className={`h-1.5 w-8 rounded-full ${dark ? 'bg-white/70' : 'bg-black/70'}`} />
      <span className="grid flex-1 grid-cols-3 gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`rounded-[3px] ${dark ? 'bg-white/10' : 'bg-black/[0.08]'}`} />
        ))}
      </span>
    </span>
  );
  return (
    <span className="flex h-[72px] border-b border-line sm:h-[88px]">
      {mode === 'system' ? (
        <>
          {pane(false)}
          {pane(true)}
        </>
      ) : (
        pane(mode === 'dark')
      )}
    </span>
  );
}

function Autobuild({engine, accounts, niches, onSaved}: {engine: Engine; accounts: Record<string, Account>; niches: NicheUi[]; onSaved: (e: Engine) => void}) {
  const initial = useMemo(() => ({...engine.autobuild, model: engine.autobuild.model ?? 'default'}), [engine.autobuild]);
  const f = useDraft(initial, async (v) => onSaved((await put({kind: 'engine', section: 'autobuild', value: v})).engine));
  return (
    <Card
      id="autobuild"
      title="Auto-builder"
      description="Runs Claude Code on this PC for each queued reel, one at a time: fact-check, script, scenes, voice, then hands it to the renderer."
      badge={<Status on={f.draft.enabled} />}
      footer={f.bar('applies from the next reel')}
    >
      <Row title="Auto-builder" description="The main switch for building queued reels on this PC.">
        <Switch on={f.draft.enabled} onChange={(v) => f.set({enabled: v})} label="Auto-builder" />
      </Row>
      <div className="flex flex-wrap gap-2">
        {niches.map((n) => {
          const on = f.draft.enabled && accounts[n.id]?.autobuild.enabled !== false;
          const model = accounts[n.id]?.autobuild.model;
          return (
            <span key={n.id} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-fg-3">
              <span className={`size-1.5 rounded-full ${on ? 'bg-emerald-500' : 'bg-fg-5'}`} />
              <span className={on ? 'text-emerald-700 dark:text-emerald-300' : 'text-fg-4'}>{on ? 'New reels build automatically' : 'New reels wait for you'}</span>
              {model && <span className="text-fg-5">· {model}</span>}
            </span>
          );
        })}
      </div>
      <Field label="Default model" hint="Used for every build">
        <Segmented items={MODEL_ITEMS(f.draft.model)} value={f.draft.model ?? 'default'} onChange={(v) => f.set({model: v})} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField label="Time cap" unit="min" value={f.draft.maxMinutes} onChange={(n) => f.set({maxMinutes: n})} min={5} max={240} step={5} hint="per reel" />
        <NumberField label="Max turns" value={f.draft.maxTurns} onChange={(n) => f.set({maxTurns: n})} min={20} max={2000} step={10} />
        <NumberField label="Attempts" value={f.draft.maxAttempts} onChange={(n) => f.set({maxAttempts: n})} min={1} max={5} hint="before Failed" />
      </div>
    </Card>
  );
}

const BAR_ITEMS = ['6.5', '7', '7.5', '8', '8.5'].map((b) => ({id: b, label: b}));

function RatingSettings({engine, onSaved}: {engine: Engine; onSaved: (e: Engine) => void}) {
  const initial = useMemo(() => ({...engine.rating, bar: String(engine.rating.bar)}), [engine.rating]);
  const f = useDraft(initial, async (v) => onSaved((await put({kind: 'engine', section: 'rating', value: {...v, bar: Number(v.bar)}})).engine));
  return (
    <Card
      id="rating"
      title="Rating"
      description="After every render a separate Claude critic watches the reel and scores it honestly (brand/rating-rubric.md). Below the bar, its fixes go back to the builder automatically."
      badge={<Status on={f.draft.enabled} />}
      footer={f.bar('applies from the next rating')}
    >
      <Row title="Rate every reel" description="Off: renders go straight to Telegram, unrated. The Rate it button on a reel still works.">
        <Switch on={f.draft.enabled} onChange={(v) => f.set({enabled: v})} label="Rate every reel" />
      </Row>
      <Field label="Quality bar" hint="out of 10; below it the critic's fixes are applied automatically">
        <Segmented items={BAR_ITEMS} value={f.draft.bar} onChange={(v) => f.set({bar: v})} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField label="Auto-fix rounds" value={f.draft.maxRounds} onChange={(n) => f.set({maxRounds: n})} min={0} max={5} hint="in a row, 0 = never" />
      </div>
      <Field label="Extra instructions for the critic" hint="optional · added to every rating">
        <textarea
          value={f.draft.prompt}
          onChange={(e) => f.set({prompt: e.target.value})}
          rows={4}
          maxLength={1500}
          placeholder="e.g. Judge the hook harder than anything else. Penalise any number on screen without a source. Treat face placeholders as me on camera."
          className={`${inputCls} resize-y leading-relaxed`}
        />
      </Field>
    </Card>
  );
}

function Services({engine, accounts, niches, onSaved}: {engine: Engine; accounts: Record<string, Account>; niches: NicheUi[]; onSaved: (e: Engine) => void}) {
  const el = engine.elevenlabs;
  const hg = engine.heygen;
  const e = useDraft(useMemo(() => ({enabled: el.enabled, model: el.model, apiKey: undefined as string | null | undefined}), [el]), async (v) => {
    const next = (await put({kind: 'engine', section: 'elevenlabs', value: {...v, apiKey: secretValue(v.apiKey)}})).engine as Engine;
    onSaved(next);
    e.reset({enabled: next.elevenlabs.enabled, model: next.elevenlabs.model, apiKey: undefined});
  });
  const h = useDraft(useMemo(() => ({enabled: hg.enabled, apiKey: undefined as string | null | undefined}), [hg]), async (v) => {
    const next = (await put({kind: 'engine', section: 'heygen', value: {...v, apiKey: secretValue(v.apiKey)}})).engine as Engine;
    onSaved(next);
    h.reset({enabled: next.heygen.enabled, apiKey: undefined});
  });
  const who = (field: 'voiceId' | 'avatarId', shared: string) => (
    <div className="flex flex-wrap gap-2">
      {niches.map((n) => {
        const own = accounts[n.id]?.[field];
        const has = Boolean(own || shared);
        return (
          <a key={n.id} href="#voice" className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-fg-3 transition hover:border-line-strong hover:text-fg">
            <span className={`size-1.5 rounded-full ${has ? 'bg-emerald-500' : 'bg-fg-5'}`} />
            <span className={has ? 'text-emerald-700 dark:text-emerald-300' : 'text-fg-4'}>{has ? 'ID set' : 'No ID yet'}</span>
          </a>
        );
      })}
    </div>
  );
  return (
    <div id="services" className="scroll-mt-32 space-y-6 lg:scroll-mt-24">
      <Card
        title="ElevenLabs (your cloned voice)"
        description="Your ElevenLabs key. Pick the voice under Voice & AI twin."
        badge={<Status on={el.enabled && Boolean(el.apiKey)} label={el.enabled && el.apiKey ? 'On' : 'Not set up'} />}
        footer={e.bar()}
      >
        <Row title="Use ElevenLabs" description="Turn on after adding the key.">
          <Switch on={e.draft.enabled} onChange={(v) => e.set({enabled: v})} label="Use ElevenLabs" />
        </Row>
        <div className="grid gap-4 sm:grid-cols-2">
          <SecretField label="API key" current={el.apiKey} value={e.draft.apiKey} onChange={(v) => e.set({apiKey: v})} />
          <Field label="Model">
            <input value={e.draft.model} onChange={(x) => e.set({model: x.target.value})} className={`${inputCls} font-mono text-[13px]`} spellCheck={false} />
          </Field>
        </div>
        {who('voiceId', el.sharedVoiceId)}
      </Card>
      <Card
        title="HeyGen (your AI twin)"
        description="Your HeyGen key. Pick the avatar under Voice & AI twin."
        badge={<Status on={hg.enabled && Boolean(hg.apiKey)} label={hg.enabled && hg.apiKey ? 'On' : 'Not set up'} />}
        footer={h.bar()}
      >
        <Row title="Use HeyGen" description="Turn on after adding the key.">
          <Switch on={h.draft.enabled} onChange={(v) => h.set({enabled: v})} label="Use HeyGen" />
        </Row>
        <SecretField label="API key" current={hg.apiKey} value={h.draft.apiKey} onChange={(v) => h.set({apiKey: v})} />
        {who('avatarId', hg.sharedAvatarId)}
      </Card>
    </div>
  );
}

function IntakeApi({engine, onSaved}: {engine: Engine; onSaved: (e: Engine) => void}) {
  const a = engine.api;
  const initial = useMemo(() => ({port: a.port, publicUrl: a.publicUrl ?? '', cors: a.corsOrigins.join('\n')}), [a]);
  const f = useDraft(initial, async (v) => onSaved((await put({kind: 'engine', section: 'api', value: {port: v.port, publicUrl: v.publicUrl, corsOrigins: v.cors.split(/\s*\n\s*/).filter(Boolean)}})).engine));
  return (
    <Card id="api" title="Intake API" description="Lets other apps send reel jobs to this PC and download finished reels. Guide: api/README.md." footer={f.bar('restart the app to apply')}>
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] px-4 py-3 text-[12.5px] leading-relaxed text-amber-800 dark:text-amber-200">
        <IconAlert className="mt-0.5 size-3.5 shrink-0" />
        The API reads these when it starts. After saving, stop and start <code className="font-mono">npm run reels</code>.
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField label="Port" value={f.draft.port} onChange={(n) => f.set({port: n})} min={1024} max={65535} />
        <Field label="Public address" hint="Optional, for links in webhooks">
          <input value={f.draft.publicUrl} onChange={(e) => f.set({publicUrl: e.target.value})} placeholder="https://reels.example.com" className={inputCls} spellCheck={false} />
        </Field>
      </div>
      <Field label="Allowed sites (CORS)" hint="One per line">
        <textarea value={f.draft.cors} onChange={(e) => f.set({cors: e.target.value})} rows={2} placeholder="https://your-other-app.example.com" className={`${inputCls} resize-y font-mono text-[13px]`} spellCheck={false} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="API token" hint="Bearer token for /v1">
          <p className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-mono text-[13px] text-fg-3">{a.token ?? 'Created on first start'}</p>
        </Field>
        <Field label="Webhook secret" hint="Signs callbacks">
          <p className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-mono text-[13px] text-fg-3">{a.webhookSecret ?? 'Created on first start'}</p>
        </Field>
      </div>
    </Card>
  );
}
