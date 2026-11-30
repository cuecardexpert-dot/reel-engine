import fs from 'node:fs';
import path from 'node:path';
import {connection} from 'next/server';
import {listIdeas} from '@/lib/ideas';
import {DEFAULT_NICHE} from '@/lib/niches';
import {ROOT} from '@/lib/store';

// What the top bar shows besides the reels list: is the engine running, and which ideas need you.
export async function GET() {
  await connection();
  let engine: {on: boolean; down: string[]; since?: string} = {on: false, down: []};
  try {
    const st = JSON.parse(fs.readFileSync(path.join(ROOT, 'logs', 'app', 'status.json'), 'utf8'));
    // The engine writes this every 30 s; older than 2 min means it stopped without saying so.
    const fresh = st.running && Date.now() - Date.parse(st.at) < 120000;
    const parts = Object.entries((st.parts ?? {}) as Record<string, {up: boolean}>);
    engine = {on: Boolean(fresh), down: fresh ? parts.filter(([, p]) => !p.up).map(([k]) => k) : [], since: st.since};
  } catch {
    /* no status yet */
  }

  const ideas = listIdeas(DEFAULT_NICHE);
  const times = ideas.map((i) => Date.parse(i.importedAt ?? '')).filter((t) => !Number.isNaN(t));
  const first = times.length ? Math.min(...times) : 0;
  // Same rule as the Ideas board's NEW badge: from the sheet in the last 3 days, after the first bulk import.
  const fresh = ideas.filter((i) => {
    const t = Date.parse(i.importedAt ?? '');
    return i.source === 'sheet' && i.stage === 'idea' && t > first + 3600000 && Date.now() - t < 3 * 86400000;
  }).length;
  return Response.json({
    engine,
    ideas: {fresh, toApprove: ideas.filter((i) => i.stage === 'script-ready').length, toReview: ideas.filter((i) => i.stage === 'review').length},
  });
}
