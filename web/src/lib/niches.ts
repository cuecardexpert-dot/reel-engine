// The two accounts the app makes reels for. Ids match scripts/reel-options.json and niches/<id>/.
// UI-only details (accent colours, copy) live here; Tailwind needs the class names written out in full.

export type NicheId = 'consumer-tech' | 'indian-business';

export type Accent = {
  hex: string;
  text: string;
  textHover: string;
  solid: string; // primary button / selected
  solidHover: string;
  border: string;
  softBorder: string;
  soft: string; // tinted background
  focus: string; // input focus border
  ring: string;
  dot: string;
  gradient: string; // bg-gradient-to-* stops
  glow: string; // coloured shadow
  cardHover: string;
};

// Accent presets an account can pick in Settings → Profile.
export const ACCENTS: Record<string, Accent> = {
  amber: {
    hex: '#fbbf24',
    text: 'text-amber-600 dark:text-amber-300',
    textHover: 'hover:text-amber-700 dark:hover:text-amber-200',
    solid: 'bg-amber-400 text-black',
    solidHover: 'hover:bg-amber-300',
    border: 'border-amber-500 dark:border-amber-400',
    softBorder: 'border-amber-400/30',
    soft: 'bg-amber-400/15 dark:bg-amber-400/10',
    focus: 'focus-within:border-amber-400/40',
    ring: 'ring-amber-400/60',
    dot: 'bg-amber-400',
    gradient: 'from-amber-300 via-amber-400 to-orange-500',
    glow: 'shadow-[0_10px_40px_-10px_rgba(251,191,36,0.55)]',
    cardHover: 'hover:ring-amber-400/40',
  },
  emerald: {
    hex: '#34d399',
    text: 'text-emerald-600 dark:text-emerald-300',
    textHover: 'hover:text-emerald-700 dark:hover:text-emerald-200',
    solid: 'bg-emerald-400 text-black',
    solidHover: 'hover:bg-emerald-300',
    border: 'border-emerald-500 dark:border-emerald-400',
    softBorder: 'border-emerald-400/30',
    soft: 'bg-emerald-400/15 dark:bg-emerald-400/10',
    focus: 'focus-within:border-emerald-400/40',
    ring: 'ring-emerald-400/60',
    dot: 'bg-emerald-400',
    gradient: 'from-emerald-300 via-emerald-400 to-teal-500',
    glow: 'shadow-[0_10px_40px_-10px_rgba(52,211,153,0.55)]',
    cardHover: 'hover:ring-emerald-400/40',
  },
  sky: {
    hex: '#38bdf8',
    text: 'text-sky-600 dark:text-sky-300',
    textHover: 'hover:text-sky-700 dark:hover:text-sky-200',
    solid: 'bg-sky-400 text-black',
    solidHover: 'hover:bg-sky-300',
    border: 'border-sky-500 dark:border-sky-400',
    softBorder: 'border-sky-400/30',
    soft: 'bg-sky-400/15 dark:bg-sky-400/10',
    focus: 'focus-within:border-sky-400/40',
    ring: 'ring-sky-400/60',
    dot: 'bg-sky-400',
    gradient: 'from-sky-300 via-sky-400 to-blue-500',
    glow: 'shadow-[0_10px_40px_-10px_rgba(56,189,248,0.55)]',
    cardHover: 'hover:ring-sky-400/40',
  },
  violet: {
    hex: '#a78bfa',
    text: 'text-violet-600 dark:text-violet-300',
    textHover: 'hover:text-violet-700 dark:hover:text-violet-200',
    solid: 'bg-violet-400 text-black',
    solidHover: 'hover:bg-violet-300',
    border: 'border-violet-500 dark:border-violet-400',
    softBorder: 'border-violet-400/30',
    soft: 'bg-violet-400/15 dark:bg-violet-400/10',
    focus: 'focus-within:border-violet-400/40',
    ring: 'ring-violet-400/60',
    dot: 'bg-violet-400',
    gradient: 'from-violet-300 via-violet-400 to-fuchsia-500',
    glow: 'shadow-[0_10px_40px_-10px_rgba(167,139,250,0.55)]',
    cardHover: 'hover:ring-violet-400/40',
  },
  rose: {
    hex: '#fb7185',
    text: 'text-rose-600 dark:text-rose-300',
    textHover: 'hover:text-rose-700 dark:hover:text-rose-200',
    solid: 'bg-rose-400 text-black',
    solidHover: 'hover:bg-rose-300',
    border: 'border-rose-500 dark:border-rose-400',
    softBorder: 'border-rose-400/30',
    soft: 'bg-rose-400/15 dark:bg-rose-400/10',
    focus: 'focus-within:border-rose-400/40',
    ring: 'ring-rose-400/60',
    dot: 'bg-rose-400',
    gradient: 'from-rose-300 via-rose-400 to-pink-500',
    glow: 'shadow-[0_10px_40px_-10px_rgba(251,113,133,0.55)]',
    cardHover: 'hover:ring-rose-400/40',
  },
  orange: {
    hex: '#fb923c',
    text: 'text-orange-600 dark:text-orange-300',
    textHover: 'hover:text-orange-700 dark:hover:text-orange-200',
    solid: 'bg-orange-400 text-black',
    solidHover: 'hover:bg-orange-300',
    border: 'border-orange-500 dark:border-orange-400',
    softBorder: 'border-orange-400/30',
    soft: 'bg-orange-400/15 dark:bg-orange-400/10',
    focus: 'focus-within:border-orange-400/40',
    ring: 'ring-orange-400/60',
    dot: 'bg-orange-400',
    gradient: 'from-orange-300 via-orange-400 to-red-500',
    glow: 'shadow-[0_10px_40px_-10px_rgba(251,146,60,0.55)]',
    cardHover: 'hover:ring-orange-400/40',
  },
  lime: {
    hex: '#a3e635',
    text: 'text-lime-600 dark:text-lime-300',
    textHover: 'hover:text-lime-700 dark:hover:text-lime-200',
    solid: 'bg-lime-400 text-black',
    solidHover: 'hover:bg-lime-300',
    border: 'border-lime-500 dark:border-lime-400',
    softBorder: 'border-lime-400/30',
    soft: 'bg-lime-400/15 dark:bg-lime-400/10',
    focus: 'focus-within:border-lime-400/40',
    ring: 'ring-lime-400/60',
    dot: 'bg-lime-400',
    gradient: 'from-lime-300 via-lime-400 to-green-500',
    glow: 'shadow-[0_10px_40px_-10px_rgba(163,230,53,0.55)]',
    cardHover: 'hover:ring-lime-400/40',
  },
  cyan: {
    hex: '#22d3ee',
    text: 'text-cyan-600 dark:text-cyan-300',
    textHover: 'hover:text-cyan-700 dark:hover:text-cyan-200',
    solid: 'bg-cyan-400 text-black',
    solidHover: 'hover:bg-cyan-300',
    border: 'border-cyan-500 dark:border-cyan-400',
    softBorder: 'border-cyan-400/30',
    soft: 'bg-cyan-400/15 dark:bg-cyan-400/10',
    focus: 'focus-within:border-cyan-400/40',
    ring: 'ring-cyan-400/60',
    dot: 'bg-cyan-400',
    gradient: 'from-cyan-300 via-cyan-400 to-sky-500',
    glow: 'shadow-[0_10px_40px_-10px_rgba(34,211,238,0.55)]',
    cardHover: 'hover:ring-cyan-400/40',
  },
};
export const ACCENT_IDS = Object.keys(ACCENTS);

export type NicheUi = {
  id: NicheId;
  label: string;
  short: string;
  handle: string;
  accentId: string;
  tagline: string;
  titlePlaceholder: string;
  scriptPlaceholder: string;
  notesPlaceholder: string;
  scriptHint: string;
  accent: Accent;
  archived?: boolean;
};

// Every account ever set up. Consumer Tech is archived (2026-11-20): kept for old data, hidden in the app.
export const ALL_NICHES: NicheUi[] = [
  {
    id: 'consumer-tech',
    archived: true,
    label: 'Consumer Tech',
    short: 'Tech',
    handle: 'consumertech',
    accentId: 'amber',
    tagline: 'Gadgets, apps and EVs through a business lens, for India.',
    titlePlaceholder: 'Untitled reel',
    scriptPlaceholder: 'Paste a script or research brief…\n\ne.g. Why do console prices keep rising instead of falling with age? Sony raised the PS5 price again — what it means for Indian buyers.',
    notesPlaceholder: 'e.g. Show the ₹ price on Flipkart in the first 3 seconds.',
    scriptHint: 'Script or research brief',
    accent: ACCENTS.amber,
  },
  {
    id: 'indian-business',
    label: 'Indian Business',
    short: 'Business',
    handle: 'indianbusiness',
    accentId: 'emerald',
    tagline: 'Business stories, startups, markets and the economy — told as stories.',
    titlePlaceholder: 'Untitled reel',
    scriptPlaceholder: 'Paste a brief or script…\n\ne.g. Losses widened, yet the valuation doubled. Why are investors still paying up?',
    notesPlaceholder: "e.g. Lead with the loss-vs-valuation contradiction. Show the company's response.",
    scriptHint: 'Brief or script',
    accent: ACCENTS.emerald,
  },
];

// The accounts the app shows and makes reels for.
export const NICHES: NicheUi[] = ALL_NICHES.filter((n) => !n.archived);

export const DEFAULT_NICHE: NicheId = 'indian-business';

export const nicheUi = (id: string | undefined | null): NicheUi => NICHES.find((n) => n.id === id) ?? NICHES[0];

export const isNiche = (id: string): id is NicheId => NICHES.some((n) => n.id === id);
