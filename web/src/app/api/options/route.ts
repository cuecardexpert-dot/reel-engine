import {connection} from 'next/server';
import {getChoices} from '@/lib/options';
import {readAccounts} from '@/lib/settings';

// Choices for the New reel form, with availability for this PC (e.g. "My voice" once ElevenLabs is set up),
// plus each account's settings (profile and defaults; nothing secret). ?niche= marks availability for that account.
export async function GET(request: Request) {
  await connection();
  const niche = new URL(request.url).searchParams.get('niche') ?? undefined;
  return Response.json({...getChoices(niche), accounts: readAccounts()});
}
