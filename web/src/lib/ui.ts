import type {Status, Video, VideoFile} from './store';

export type {Video, VideoFile, Status};

export const THEMES = ['auto', 'midnight', 'paper', 'cloud', 'terminal', 'neon', 'newsprint', 'luxe', 'pop', 'bharat', 'markets', 'mint', 'bazaar'] as const;

export const fileUrl = (f: VideoFile, download = false) => `/api/file?path=${encodeURIComponent(f.file)}&t=${Math.round(f.mtime)}${download ? '&download=1' : ''}`;

export const STATUS: Record<Status, {label: string; tone: string}> = {
  inbox: {label: 'In queue', tone: 'bg-zinc-700/60 text-zinc-200'},
  building: {label: 'Building', tone: 'bg-sky-500/15 text-sky-300'},
  built: {label: 'Rendering soon', tone: 'bg-amber-500/15 text-amber-300'},
  rendering: {label: 'Rendering', tone: 'bg-amber-500/15 text-amber-300'},
  ready: {label: 'Ready', tone: 'bg-emerald-500/15 text-emerald-300'},
  failed: {label: 'Failed', tone: 'bg-rose-500/15 text-rose-300'},
  cancelled: {label: 'Cancelled', tone: 'bg-zinc-700/60 text-zinc-300'},
};

export const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString([], {day: 'numeric', month: 'short'});
};

// The home page composer hands its text to New reel through this sessionStorage key.
export const DRAFT_KEY = 'reel-engine:draft';

export const mb =(b: number) => `${(b / 1e6).toFixed(1)} MB`;
