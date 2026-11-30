// Colour previews of the engine's themes (templates/theme.ts) for the look picker and reel cards.
export type Look = {bg: string; panel: string; accent: string; text: string; serif?: boolean};

export const LOOKS: Record<string, Look> = {
  midnight: {bg: '#07090D', panel: '#181D27', accent: '#FFB547', text: '#F4F6FA'},
  paper: {bg: '#F3EEE4', panel: '#FFFCF5', accent: '#E8412C', text: '#141414', serif: true},
  cloud: {bg: '#F3F5FB', panel: '#FFFFFF', accent: '#4F46E5', text: '#0F172A'},
  terminal: {bg: '#040705', panel: '#102018', accent: '#39FF88', text: '#E4FFEE'},
  neon: {bg: '#0B0420', panel: '#24104F', accent: '#00E5FF', text: '#F6F0FF'},
  newsprint: {bg: '#FAFAF6', panel: '#FFFFFF', accent: '#E10600', text: '#0D0D0D'},
  luxe: {bg: '#0A0A0B', panel: '#1C1C1F', accent: '#D9B46C', text: '#F3EEE3', serif: true},
  pop: {bg: '#FFE14D', panel: '#FFFFFF', accent: '#FF3D9A', text: '#111111'},
  bharat: {bg: '#FBF6EC', panel: '#FFFFFF', accent: '#F2731C', text: '#1B2A4A'},
  markets: {bg: '#0A0F1A', panel: '#172338', accent: '#FACC15', text: '#EEF3FB'},
  mint: {bg: '#F1FAF5', panel: '#FFFFFF', accent: '#0E9F6E', text: '#0B2A22'},
  bazaar: {bg: '#4A0E1A', panel: '#641A2A', accent: '#FFB703', text: '#FFF4E0'},
};

export const lookOf = (id?: string): Look | null => (id && LOOKS[id]) || null;

// Theme name from a render file name: "v3-midnight.mp4" → "midnight".
export const lookFromFile = (file: string) => file.split('/').pop()?.replace(/\.mp4$/, '').split('-').slice(1).join('-') || undefined;
export const versionFromFile = (file: string) => file.split('/').pop()?.match(/^v(\d+)/)?.[1];
