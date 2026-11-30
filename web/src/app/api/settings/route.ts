import {connection} from 'next/server';
import {getChoices} from '@/lib/options';
import {guard, readAccounts, readEngine, saveAccount, saveEngine} from '@/lib/settings';

// GET: everything the Settings page shows (no secret values).
export async function GET(request: Request) {
  await connection();
  const blocked = guard(request, false);
  if (blocked) return blocked;
  return Response.json({accounts: readAccounts(), engine: readEngine(), choices: getChoices()});
}

// PUT {kind: 'account', niche, section, value} | {kind: 'engine', section, value}
export async function PUT(request: Request) {
  const blocked = guard(request, true);
  if (blocked) return blocked;
  const body = await request.json().catch(() => ({}));
  try {
    if (body.kind === 'account') return Response.json({accounts: saveAccount(String(body.niche), String(body.section), body.value ?? {})});
    if (body.kind === 'engine') return Response.json({engine: saveEngine(String(body.section), body.value ?? {})});
    return Response.json({error: 'Unknown request'}, {status: 400});
  } catch (e) {
    return Response.json({error: e instanceof Error ? e.message : 'Could not save'}, {status: 400});
  }
}
