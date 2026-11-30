import type React from 'react';
import {Reel001, REEL001_FRAMES, REEL001_SCENES} from '../projects/reel-001/Reel';
import {Reel002, REEL002_FRAMES, REEL002_SCENES} from '../projects/reel-002/Reel';
import {Reel003, REEL003_FRAMES, REEL003_SCENES} from '../projects/reel-003/Reel';
import {Reel004, REEL004_FRAMES, REEL004_SCENES, Reel004En, REEL004EN_FRAMES, REEL004EN_SCENES} from '../projects/reel-004/Reel';
import {Reel005, REEL005_FRAMES, REEL005_SCENES} from '../projects/reel-005/Reel';
import {Reel006, REEL006_FRAMES, REEL006_SCENES} from '../projects/reel-006/Reel';
import {Reel007, REEL007_FRAMES, REEL007_SCENES} from '../projects/reel-007/Reel';
import {Reel008, REEL008_FRAMES, REEL008_SCENES} from '../projects/reel-008/Reel';
import {Reel009, REEL009_FRAMES, REEL009_SCENES} from '../projects/reel-009/Reel';
import {Reel010, REEL010_FRAMES, REEL010_SCENES} from '../projects/reel-010/Reel';
import {Reel011, REEL011_FRAMES, REEL011_SCENES} from '../projects/reel-011/Reel';
import {Reel012, REEL012_FRAMES, REEL012_SCENES} from '../projects/reel-012/Reel';
import {Reel014, REEL014_FRAMES, REEL014_SCENES} from '../projects/reel-014/Reel';
import {Reel015, REEL015_FRAMES, REEL015_SCENES} from '../projects/reel-015/Reel';
import {Reel013, REEL013_FRAMES, REEL013_SCENES} from '../projects/reel-013/Reel';
import {Reel016, REEL016_FRAMES, REEL016_SCENES} from '../projects/reel-016/Reel';
import {Reel017, REEL017_FRAMES, REEL017_SCENES} from '../projects/reel-017/Reel';
import {Reel018, REEL018_FRAMES, REEL018_SCENES} from '../projects/reel-018/Reel';
import {Reel019, REEL019_FRAMES, REEL019_SCENES} from '../projects/reel-019/Reel';
import {Reel020, REEL020_FRAMES, REEL020_SCENES} from '../projects/reel-020/Reel';
import {Reel021, REEL021_FRAMES, REEL021_SCENES} from '../projects/reel-021/Reel';
import {Reel022, REEL022_FRAMES, REEL022_SCENES} from '../projects/reel-022/Reel';
import {Reel023, REEL023_FRAMES, REEL023_SCENES} from '../projects/reel-023/Reel';
import {Reel024, REEL024_FRAMES, REEL024_SCENES} from '../projects/reel-024/Reel';
import {Reel025, REEL025_FRAMES, REEL025_SCENES} from '../projects/reel-025/Reel';
import {Reel026, REEL026_FRAMES, REEL026_SCENES} from '../projects/reel-026/Reel';
import {Reel027, REEL027_FRAMES, REEL027_SCENES} from '../projects/reel-027/Reel';
import {Reel028, REEL028_FRAMES, REEL028_SCENES} from '../projects/reel-028/Reel';
import type {ReelProps, SceneInfo} from '../templates/ReelBuilder';
import type {ThemeName} from '../templates/theme';

// One registry for every reel: Remotion (Root.tsx) registers compositions from it,
// and Reel Studio (studio/) uses it for previews, storyboards and renders.
// Add a new reel here once its projects/<reel>/Reel.tsx exists.

export type ReelEntry = {
  compId: string;
  project: string;
  title: string;
  // Which account (niches/<id>/): 'consumer-tech' when missing.
  niche?: 'consumer-tech' | 'indian-business';
  variant?: string;
  defaultTheme: ThemeName;
  component: React.FC<ReelProps>;
  frames: number;
  scenes: SceneInfo[];
};

export const REELS: ReelEntry[] = [
  {compId: 'Reel001', niche: 'indian-business', project: 'reel-001', title: "Omron's Chennai factory", defaultTheme: 'midnight', component: Reel001, frames: REEL001_FRAMES, scenes: REEL001_SCENES},
  {compId: 'Reel002', niche: 'indian-business', project: 'reel-002', title: "Sun Pharma's Assam plant", defaultTheme: 'paper', component: Reel002, frames: REEL002_FRAMES, scenes: REEL002_SCENES},
  {compId: 'Reel003', project: 'reel-003', title: 'Galaxy Ring sleep apnea', defaultTheme: 'cloud', component: Reel003, frames: REEL003_FRAMES, scenes: REEL003_SCENES},
  {compId: 'Reel004', niche: 'indian-business', project: 'reel-004', title: 'Reliance coal-to-gas', variant: 'Hinglish', defaultTheme: 'midnight', component: Reel004, frames: REEL004_FRAMES, scenes: REEL004_SCENES},
  {compId: 'Reel004En', niche: 'indian-business', project: 'reel-004', title: 'Reliance coal-to-gas', variant: 'English', defaultTheme: 'midnight', component: Reel004En, frames: REEL004EN_FRAMES, scenes: REEL004EN_SCENES},
  {compId: 'Reel005', niche: 'indian-business', project: 'reel-005', title: 'Growth 7% vs inflation 6.09%', defaultTheme: 'bharat', component: Reel005, frames: REEL005_FRAMES, scenes: REEL005_SCENES},
  {compId: 'Reel006', project: 'reel-006', title: 'Wahoo x Oura: direct link keeps HRV', defaultTheme: 'cloud', component: Reel006, frames: REEL006_FRAMES, scenes: REEL006_SCENES},
  {compId: 'Reel007', project: 'reel-007', title: 'Touchscreen MacBook Pro teardown', defaultTheme: 'newsprint', component: Reel007, frames: REEL007_FRAMES, scenes: REEL007_SCENES},
  {compId: 'Reel008', project: 'reel-008', title: 'Car subscriptions on top of record payments', defaultTheme: 'cloud', component: Reel008, frames: REEL008_FRAMES, scenes: REEL008_SCENES},
  {compId: 'Reel009', project: 'reel-009', title: 'Console prices up, sales at 13-year low', defaultTheme: 'neon', component: Reel009, frames: REEL009_FRAMES, scenes: REEL009_SCENES},
  {compId: 'Reel010', project: 'reel-010', title: 'Console prices rise instead of falling with age', defaultTheme: 'midnight', component: Reel010, frames: REEL010_FRAMES, scenes: REEL010_SCENES},
  {compId: 'Reel011', project: 'reel-011', title: 'Galaxy Buds cleared as OTC hearing aid', defaultTheme: 'midnight', component: Reel011, frames: REEL011_FRAMES, scenes: REEL011_SCENES},
  {compId: 'Reel012', project: 'reel-012', title: 'Right to Repair bills in all 50 US states', defaultTheme: 'paper', component: Reel012, frames: REEL012_FRAMES, scenes: REEL012_SCENES},
  {compId: 'Reel013', project: 'reel-013', title: 'Google smart glasses privacy rules', defaultTheme: 'cloud', component: Reel013, frames: REEL013_FRAMES, scenes: REEL013_SCENES},
  {compId: 'Reel014', project: 'reel-014', title: 'Optimizely hack: trusted sites, poisoned script', defaultTheme: 'terminal', component: Reel014, frames: REEL014_FRAMES, scenes: REEL014_SCENES},
  {compId: 'Reel015', niche: 'indian-business', project: 'reel-015', title: 'BSNL 4G live, loss widens to ₹1,532 crore', defaultTheme: 'bharat', component: Reel015, frames: REEL015_FRAMES, scenes: REEL015_SCENES},
  {compId: 'Reel016', niche: 'indian-business', project: 'reel-016', title: 'Solar power wasted, yet more coal?', defaultTheme: 'paper', component: Reel016, frames: REEL016_FRAMES, scenes: REEL016_SCENES},
  {compId: 'Reel017', niche: 'indian-business', project: 'reel-017', title: "Tata Sons IPO: RBI says list, Tata Trusts say no", defaultTheme: 'newsprint', component: Reel017, frames: REEL017_FRAMES, scenes: REEL017_SCENES},
  {compId: 'Reel018', niche: 'indian-business', project: 'reel-018', title: "Reliance vs Britannia: ₹5 ke biscuit pe price war kyun mushkil?", defaultTheme: 'newsprint', component: Reel018, frames: REEL018_FRAMES, scenes: REEL018_SCENES},
  {compId: 'Reel019', project: 'reel-019', title: "₹ nahi, ¥220 ka security app: Android 14 pe remote wipe fail kyun?", defaultTheme: 'cloud', component: Reel019, frames: REEL019_FRAMES, scenes: REEL019_SCENES},
  {compId: 'Reel020', niche: 'indian-business', project: 'reel-020', title: "Bullet train cost nearly doubles to ₹2.03 lakh crore. Why no end date?", defaultTheme: 'bharat', component: Reel020, frames: REEL020_FRAMES, scenes: REEL020_SCENES},
  {compId: 'Reel021', niche: 'indian-business', project: 'reel-021', title: "Jio vs Airtel: The Free-Offer Trap Behind Your Recharge Plan", defaultTheme: 'newsprint', component: Reel021, frames: REEL021_FRAMES, scenes: REEL021_SCENES},
  {compId: 'Reel022', niche: 'indian-business', project: 'reel-022', title: "Your Diesel Price Is Frozen. Who's Paying for It?", defaultTheme: 'luxe', component: Reel022, frames: REEL022_FRAMES, scenes: REEL022_SCENES},
  {compId: 'Reel023', niche: 'indian-business', project: 'reel-023', title: "Voltas and Atomberg's ₹200 crore bet on the part inside your AC", defaultTheme: 'newsprint', component: Reel023, frames: REEL023_FRAMES, scenes: REEL023_SCENES},
  {compId: 'Reel024', niche: 'indian-business', project: 'reel-024', title: "One Varanasi medicine shop led to an illegal Himachal drug factory", defaultTheme: 'newsprint', component: Reel024, frames: REEL024_FRAMES, scenes: REEL024_SCENES},
  {compId: 'Reel025', niche: 'indian-business', project: 'reel-025', title: "IndiGo earns 34% more per km from you. Why is it still losing?", defaultTheme: 'newsprint', component: Reel025, frames: REEL025_FRAMES, scenes: REEL025_SCENES},
  {compId: 'Reel026', niche: 'indian-business', project: 'reel-026', title: "7-Eleven lost ₹90 Cr on ₹92 Cr sales, then shut in India", defaultTheme: 'paper', component: Reel026, frames: REEL026_FRAMES, scenes: REEL026_SCENES},
  {compId: 'Reel027', niche: 'indian-business', project: 'reel-027', title: "Imported bottle 75%, Indian-blended Scotch 162.5%: why?", defaultTheme: 'newsprint', component: Reel027, frames: REEL027_FRAMES, scenes: REEL027_SCENES},
  {compId: 'Reel028', niche: 'indian-business', project: 'reel-028', title: "NAD+ anti-ageing drips: sold like medicine, untested for ageing", defaultTheme: 'markets', component: Reel028, frames: REEL028_FRAMES, scenes: REEL028_SCENES},
];
