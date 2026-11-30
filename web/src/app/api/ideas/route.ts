import {connection} from 'next/server';
import {listIdeas, syncSheet, syncState, upsertIdeas} from '@/lib/ideas';
import {isNiche} from '@/lib/niches';
import {readAccounts} from '@/lib/settings';

// GET ?niche=…  → this account's ideas + sheet sync status.
export async function GET(request: Request) {
  await connection();
  const niche = new URL(request.url).searchParams.get('niche') ?? '';
  if (!isNiche(niche)) return Response.json({error: 'Unknown account'}, {status: 400});
  const sheet = Boolean(readAccounts()[niche]?.ideasSheet);
  return Response.json({ideas: listIdeas(niche), sheet, sync: sheet ? (syncState()[niche] ?? null) : null});
}

// POST {action: 'import', niche, text}  → add pasted rows (CSV/TSV with a header row)
// POST {action: 'sync', niche}          → pull the account's Google Sheet tab
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const niche = String(body.niche ?? '');
  if (!isNiche(niche)) return Response.json({error: 'Unknown account'}, {status: 400});
  try {
    if (body.action === 'import') {
      const text = String(body.text ?? '');
      if (text.length > 2_000_000) throw new Error('That paste is too large (max 2 MB).');
      return Response.json(upsertIdeas(niche, text, 'paste'));
    }
    if (body.action === 'sync') return Response.json(await syncSheet(niche));
    return Response.json({error: 'Unknown action'}, {status: 400});
  } catch (e) {
    return Response.json({error: e instanceof Error ? e.message : 'Failed'}, {status: 400});
  }
}
