import React, {createContext, useContext, type CSSProperties} from 'react';
import {loadFont as loadFraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadJetBrains} from '@remotion/google-fonts/JetBrainsMono';
import {loadFont as loadJakarta} from '@remotion/google-fonts/PlusJakartaSans';
import {loadFont as loadSora} from '@remotion/google-fonts/Sora';
import {loadFont as loadSpaceGrotesk} from '@remotion/google-fonts/SpaceGrotesk';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadDMSans} from '@remotion/google-fonts/DMSans';
import {loadFont as loadBricolage} from '@remotion/google-fonts/BricolageGrotesque';
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {loadFont as loadSyne} from '@remotion/google-fonts/Syne';

const latin = {subsets: ['latin' as const]};
const INTER = loadInter('normal', {weights: ['400', '500', '600', '700', '800', '900'], ...latin}).fontFamily;
const SORA = loadSora('normal', {weights: ['600', '700', '800'], ...latin}).fontFamily;
const FRAUNCES = loadFraunces('normal', {weights: ['600', '700', '800', '900'], ...latin}).fontFamily;
const JAKARTA = loadJakarta('normal', {weights: ['500', '600', '700', '800'], ...latin}).fontFamily;
const GROTESK = loadSpaceGrotesk('normal', {weights: ['500', '600', '700'], ...latin}).fontFamily;
const MONO = loadJetBrains('normal', {weights: ['500', '700', '800'], ...latin}).fontFamily;
const ANTON = loadAnton('normal', {weights: ['400'], ...latin}).fontFamily;
const OSWALD = loadOswald('normal', {weights: ['500', '600', '700'], ...latin}).fontFamily;
const PLAYFAIR = loadPlayfair('normal', {weights: ['600', '700', '800', '900'], ...latin}).fontFamily;
const DMSANS = loadDMSans('normal', {weights: ['400', '500', '600', '700', '800'], ...latin}).fontFamily;
const BRICOLAGE = loadBricolage('normal', {weights: ['500', '600', '700', '800'], ...latin}).fontFamily;
const POPPINS = loadPoppins('normal', {weights: ['500', '600', '700', '800', '900'], ...latin}).fontFamily;
const SYNE = loadSyne('normal', {weights: ['600', '700', '800'], ...latin}).fontFamily;

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const sec = (s: number) => Math.round(s * FPS);

// Instagram UI safe area in px. Keep text and key graphics inside it.
export const SAFE = {top: 220, bottom: 380, side: 72};
// Captions occupy this band; graphics should stay above CAPTION_TOP.
export const CAPTION_TOP = HEIGHT - SAFE.bottom - 210;

export type Tone = 'accent' | 'good' | 'bad' | 'blue' | 'muted' | 'text';

export type Theme = {
  name: ThemeName;
  dark: boolean;
  bg: string;
  bg2: string;
  panel: string;
  panel2: string;
  line: string;
  grid: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  // Marker colour behind highlighted words.
  highlight: string;
  onHighlight: string;
  good: string;
  bad: string;
  blue: string;
  display: string;
  displayWeight: number;
  displaySpacing: number;
  body: string;
  kicker: string;
  mono: string;
  radius: number;
  card: CSSProperties;
  // Approx. width of one display-font character in em (for auto-fitting big words).
  displayWidth: number;
  // Hard offset shadows + thick outlines (paper, newsprint, pop).
  hard: boolean;
  caption: 'shadow' | 'box' | 'marker' | 'bar';
  backdrop: 'glow' | 'paper' | 'mesh' | 'terminal' | 'neon' | 'newsprint' | 'luxe' | 'pop' | 'bharat' | 'markets' | 'mint' | 'bazaar';
  glow: boolean;
  grain: number;
};

const midnight: Theme = {
  name: 'midnight', dark: true,
  bg: '#07090D', bg2: '#0E1219', panel: '#10141B', panel2: '#181D27', line: '#262D3A', grid: '#131821',
  text: '#F4F6FA', muted: '#A3ACBD', accent: '#FFB547', onAccent: '#0A0B0E', highlight: '#FFB547', onHighlight: '#0A0B0E',
  good: '#3DDC97', bad: '#FF5A5F', blue: '#6B9BFF',
  display: SORA, displayWeight: 800, displaySpacing: -1.5, body: INTER, kicker: INTER, mono: MONO,
  radius: 32,
  card: {background: 'linear-gradient(180deg, #141922 0%, #0E1218 100%)', border: '2px solid #262D3A', boxShadow: '0 40px 100px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06)'},
  displayWidth: 0.64, hard: false, caption: 'shadow', backdrop: 'glow', glow: true, grain: 0.06,
};

const paper: Theme = {
  name: 'paper', dark: false,
  bg: '#F3EEE4', bg2: '#E9E2D4', panel: '#FFFCF5', panel2: '#EEE7DA', line: '#141414', grid: '#E2D9C8',
  text: '#141414', muted: '#564F42', accent: '#E8412C', onAccent: '#FFFCF5', highlight: '#FFD84D', onHighlight: '#141414',
  good: '#1D8A4B', bad: '#D7261E', blue: '#2753C2',
  display: FRAUNCES, displayWeight: 800, displaySpacing: -1.5, body: INTER, kicker: MONO, mono: MONO,
  radius: 6,
  card: {background: '#FFFCF5', border: '4px solid #141414', boxShadow: '12px 12px 0 #141414'},
  displayWidth: 0.72, hard: true, caption: 'marker', backdrop: 'paper', glow: false, grain: 0.09,
};

const cloud: Theme = {
  name: 'cloud', dark: false,
  bg: '#F3F5FB', bg2: '#E7EBF5', panel: '#FFFFFF', panel2: '#EEF1F8', line: '#DCE2EE', grid: '#E4E8F2',
  text: '#0F172A', muted: '#4E5B70', accent: '#4F46E5', onAccent: '#FFFFFF', highlight: '#C7D2FE', onHighlight: '#1E1B4B',
  good: '#059669', bad: '#E11D48', blue: '#0284C7',
  display: JAKARTA, displayWeight: 800, displaySpacing: -1.5, body: JAKARTA, kicker: JAKARTA, mono: MONO,
  radius: 40,
  card: {background: '#FFFFFF', border: '1.5px solid #D5DCE8', boxShadow: '0 30px 80px rgba(15,23,42,0.12), 0 4px 12px rgba(15,23,42,0.05)'},
  displayWidth: 0.64, hard: false, caption: 'box', backdrop: 'mesh', glow: false, grain: 0,
};

const terminal: Theme = {
  name: 'terminal', dark: true,
  bg: '#040705', bg2: '#08100B', panel: '#0A120D', panel2: '#102018', line: '#1D3A29', grid: '#0C1811',
  text: '#E4FFEE', muted: '#8CBBA0', accent: '#39FF88', onAccent: '#03130A', highlight: '#39FF88', onHighlight: '#03130A',
  good: '#39FF88', bad: '#FF4D6D', blue: '#4DD8FF',
  display: GROTESK, displayWeight: 700, displaySpacing: -1, body: INTER, kicker: MONO, mono: MONO,
  radius: 10,
  card: {background: '#08110C', border: '2px solid #1D3A29', boxShadow: '0 0 0 1px #0F2018, 0 30px 80px rgba(0,0,0,0.6)'},
  displayWidth: 0.64, hard: false, caption: 'shadow', backdrop: 'terminal', glow: true, grain: 0.05,
};

// AI, future tech, hype cycles.
const neon: Theme = {
  name: 'neon', dark: true,
  bg: '#0B0420', bg2: '#150A33', panel: '#170B38', panel2: '#24104F', line: '#3D2378', grid: '#2A1557',
  text: '#F6F0FF', muted: '#BEACE8', accent: '#00E5FF', onAccent: '#0B0420', highlight: '#FF2E97', onHighlight: '#FFFFFF',
  good: '#4DFFB8', bad: '#FF3D7F', blue: '#9B8BFF',
  display: SYNE, displayWeight: 800, displaySpacing: -1, body: INTER, kicker: MONO, mono: MONO,
  radius: 22,
  card: {background: 'linear-gradient(160deg, rgba(44,18,98,0.9), rgba(16,6,42,0.92))', border: '2px solid #5B2DB3', boxShadow: '0 0 0 1px rgba(255,46,151,0.25), 0 30px 90px rgba(120,40,255,0.35)'},
  displayWidth: 0.8, hard: false, caption: 'shadow', backdrop: 'neon', glow: true, grain: 0.05,
};

// Breaking news, scandals, "this just happened".
const newsprint: Theme = {
  name: 'newsprint', dark: false,
  bg: '#FAFAF6', bg2: '#EFEFE9', panel: '#FFFFFF', panel2: '#F0F0EB', line: '#0D0D0D', grid: '#E4E4DD',
  text: '#0D0D0D', muted: '#3F3F3F', accent: '#E10600', onAccent: '#FFFFFF', highlight: '#E10600', onHighlight: '#FFFFFF',
  good: '#0A7D3B', bad: '#E10600', blue: '#0B4FD6',
  display: ANTON, displayWeight: 400, displaySpacing: 0.5, body: INTER, kicker: OSWALD, mono: MONO,
  radius: 0,
  card: {background: '#FFFFFF', border: '3px solid #0D0D0D', boxShadow: '10px 10px 0 #E10600'},
  displayWidth: 0.5, hard: true, caption: 'bar', backdrop: 'newsprint', glow: false, grain: 0.06,
};

// Billionaires, luxury brands, wealth, IPOs.
const luxe: Theme = {
  name: 'luxe', dark: true,
  bg: '#0A0A0B', bg2: '#121214', panel: '#131315', panel2: '#1C1C1F', line: '#4A4130', grid: '#17161A',
  text: '#F3EEE3', muted: '#C2B89F', accent: '#D9B46C', onAccent: '#0A0A0B', highlight: '#D9B46C', onHighlight: '#0A0A0B',
  good: '#9CC5A1', bad: '#D9675A', blue: '#93AAD9',
  display: PLAYFAIR, displayWeight: 700, displaySpacing: -0.5, body: DMSANS, kicker: DMSANS, mono: MONO,
  radius: 2,
  card: {background: 'linear-gradient(180deg, #161618, #0E0E10)', border: '1px solid #5A4E36', boxShadow: 'inset 0 0 0 8px #0E0E10, inset 0 0 0 9px #3A3326, 0 40px 100px rgba(0,0,0,0.6)'},
  displayWidth: 0.7, hard: false, caption: 'shadow', backdrop: 'luxe', glow: false, grain: 0.07,
};

// Consumer brands, D2C, food and quick-commerce apps.
const pop: Theme = {
  name: 'pop', dark: false,
  bg: '#FFE14D', bg2: '#FFD21F', panel: '#FFFFFF', panel2: '#FFF3B0', line: '#111111', grid: '#F2C922',
  text: '#111111', muted: '#333333', accent: '#FF3D9A', onAccent: '#FFFFFF', highlight: '#7CF5D6', onHighlight: '#111111',
  good: '#00A862', bad: '#FF3B30', blue: '#3D6BFF',
  display: BRICOLAGE, displayWeight: 800, displaySpacing: -1.5, body: BRICOLAGE, kicker: BRICOLAGE, mono: MONO,
  radius: 28,
  card: {background: '#FFFFFF', border: '5px solid #111111', boxShadow: '10px 10px 0 #111111'},
  displayWidth: 0.66, hard: true, caption: 'marker', backdrop: 'pop', glow: false, grain: 0,
};

// Indian economy, policy, Make in India.
const bharat: Theme = {
  name: 'bharat', dark: false,
  bg: '#FBF6EC', bg2: '#F4EBDA', panel: '#FFFFFF', panel2: '#F7EEDC', line: '#D6C29C', grid: '#EFE3CC',
  text: '#1B2A4A', muted: '#505565', accent: '#F2731C', onAccent: '#FFFFFF', highlight: '#FFD9B3', onHighlight: '#1B2A4A',
  good: '#138808', bad: '#C62828', blue: '#1F3A93',
  display: POPPINS, displayWeight: 800, displaySpacing: -1, body: POPPINS, kicker: POPPINS, mono: MONO,
  radius: 24,
  card: {background: '#FFFFFF', border: '2px solid #E0CDA8', boxShadow: '0 24px 60px rgba(120,80,20,0.14)'},
  displayWidth: 0.68, hard: false, caption: 'box', backdrop: 'bharat', glow: false, grain: 0.03,
};

// Stock market, quarterly results, IPO listings, Sensex days: trading-desk navy, ticker yellow, green/red moves.
const markets: Theme = {
  name: 'markets', dark: true,
  bg: '#0A0F1A', bg2: '#0F1626', panel: '#111A2B', panel2: '#172338', line: '#2A3A58', grid: '#131D30',
  text: '#EEF3FB', muted: '#A4B1C8', accent: '#FACC15', onAccent: '#0A0F1A', highlight: '#FACC15', onHighlight: '#0A0F1A',
  good: '#22C55E', bad: '#F43F5E', blue: '#38BDF8',
  display: GROTESK, displayWeight: 700, displaySpacing: -1.5, body: INTER, kicker: MONO, mono: MONO,
  radius: 14,
  card: {background: 'linear-gradient(180deg, #13203A 0%, #0D1526 100%)', border: '2px solid #2A3A58', boxShadow: '0 30px 90px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06)'},
  displayWidth: 0.64, hard: false, caption: 'shadow', backdrop: 'markets', glow: true, grain: 0.04,
};

// Fintech, UPI, banks, payments, credit: clean mint-on-white, calm and trustworthy.
const mint: Theme = {
  name: 'mint', dark: false,
  bg: '#F1FAF5', bg2: '#E2F4EA', panel: '#FFFFFF', panel2: '#EAF7F0', line: '#BFE3CF', grid: '#D9EFE3',
  text: '#0B2A22', muted: '#3B5C52', accent: '#0E9F6E', onAccent: '#FFFFFF', highlight: '#B4EFD1', onHighlight: '#0B2A22',
  good: '#0E9F6E', bad: '#E5484D', blue: '#2563EB',
  display: SORA, displayWeight: 800, displaySpacing: -1.5, body: INTER, kicker: INTER, mono: MONO,
  radius: 30,
  card: {background: '#FFFFFF', border: '1.5px solid #BFE3CF', boxShadow: '0 30px 80px rgba(11,42,34,0.12), 0 4px 12px rgba(11,42,34,0.05)'},
  displayWidth: 0.64, hard: false, caption: 'box', backdrop: 'mint', glow: false, grain: 0,
};

// Consumer brands, FMCG, retail, festive sales, food: maroon-and-marigold Indian bazaar poster.
const bazaar: Theme = {
  name: 'bazaar', dark: true,
  bg: '#4A0E1A', bg2: '#5E1424', panel: '#641A2A', panel2: '#7A2234', line: '#FFB703', grid: '#5A1322',
  text: '#FFF4E0', muted: '#F4D2B4', accent: '#FFB703', onAccent: '#3A0A13', highlight: '#FFB703', onHighlight: '#3A0A13',
  good: '#86E39A', bad: '#FF7A7A', blue: '#9CCBFF',
  display: ANTON, displayWeight: 400, displaySpacing: 0.5, body: POPPINS, kicker: OSWALD, mono: MONO,
  radius: 18,
  card: {background: '#641A2A', border: '4px solid #FFB703', boxShadow: '10px 10px 0 #2B060E'},
  displayWidth: 0.5, hard: true, caption: 'marker', backdrop: 'bazaar', glow: false, grain: 0.05,
};

export const THEMES = {midnight, paper, cloud, terminal, neon, newsprint, luxe, pop, bharat, markets, mint, bazaar};
export type ThemeName = keyof typeof THEMES;

const ThemeContext = createContext<Theme>(midnight);
export const ThemeProvider: React.FC<{name: ThemeName; children: React.ReactNode}> = ({name, children}) =>
  React.createElement(ThemeContext.Provider, {value: THEMES[name] ?? midnight}, children);
export const useTheme = () => useContext(ThemeContext);

// Accepts a semantic tone or a raw CSS colour.
export const tone = (t: Theme, c: Tone | string = 'accent') => (c in t ? (t[c as Tone] as string) : c);

// Kicker / small-caps label style shared by every template.
export const kickerStyle = (t: Theme): CSSProperties => ({
  fontFamily: t.kicker,
  fontSize: t.kicker === t.mono ? 30 : 34,
  fontWeight: 700,
  letterSpacing: t.kicker === t.mono ? 2 : 5,
  color: t.muted,
  textTransform: 'uppercase',
});

// Headings scale with the display font's width so wide faces (Syne) don't wrap
// into tall blocks and condensed ones (Anton) get more presence.
export const headingStyle = (t: Theme, size: number): CSSProperties => ({
  fontFamily: t.display,
  fontWeight: t.displayWeight,
  fontSize: Math.round(size * Math.min(1.15, Math.max(0.78, 0.64 / t.displayWidth))),
  letterSpacing: t.displaySpacing,
  color: t.text,
  lineHeight: 1.1,
});
