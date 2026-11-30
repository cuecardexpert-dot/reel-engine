import {connection} from 'next/server';
import {isArchivedNiche, normalizeNiche, normalizeOptions, normalizeTheme} from '@/lib/options';
import {assertReelAllowed, getIdea, linkReel} from '@/lib/ideas';
import {createJob, listVideos, type Language} from '@/lib/store';

export async function GET() {
  await connection();
  return Response.json(listVideos());
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const script = String(body.script ?? '').trim();
  const title = String(body.title ?? '').trim() || script.split('\n')[0].slice(0, 80) || 'Untitled reel';
  const language: Language = body.language === 'english' ? 'english' : 'hinglish';
  if (script.length < 40) return Response.json({error: 'Paste a script or brief (at least a few lines).'}, {status: 400});
  if (script.length > 20000) return Response.json({error: 'Script is too long (max 20,000 characters).'}, {status: 400});
  if (isArchivedNiche(body.niche)) return Response.json({error: 'That account is archived. This engine makes Indian Business reels only.'}, {status: 400});
  const niche = normalizeNiche(body.niche);
  // Made from an idea on the Ideas page: link them so the idea follows the reel (Making → Review).
  const idea = typeof body.ideaId === 'string' ? getIdea(body.ideaId) : null;
  if (typeof body.ideaId === 'string' && !idea) return Response.json({error: 'That idea no longer exists.'}, {status: 400});
  if (idea && idea.niche !== niche) return Response.json({error: 'That idea belongs to the other account.'}, {status: 400});
  // Only an approved, research-backed script becomes a reel.
  if (idea)
    try {
      assertReelAllowed(idea);
    } catch (e) {
      return Response.json({error: (e as Error).message}, {status: 400});
    }
  const job = createJob({title, script, niche, language, theme: normalizeTheme(body.theme), options: normalizeOptions(body.options ?? {}, niche), ...(idea ? {ideaId: idea.id} : {})});
  if (idea) linkReel(idea.id, job.id);
  return Response.json(job, {status: 201});
}
