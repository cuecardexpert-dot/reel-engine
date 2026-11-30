import type {NextRequest} from 'next/server';
import {connection} from 'next/server';
import {unlinkReel} from '@/lib/ideas';
import {addRevision, cancelJob, getVideo, rateNow} from '@/lib/store';

export async function GET(_req: NextRequest, ctx: RouteContext<'/api/videos/[id]'>) {
  await connection();
  const {id} = await ctx.params;
  const video = getVideo(id);
  return video ? Response.json(video) : Response.json({error: 'Not found'}, {status: 404});
}

// Request changes on a reel made in the app.
export async function POST(request: NextRequest, ctx: RouteContext<'/api/videos/[id]'>) {
  const {id} = await ctx.params;
  const body = await request.json().catch(() => ({}));
  // {action: 'cancel'}: stop whatever is being made (new reel, or the pending changes on an existing one).
  // {action: 'rate', version}: an honest critic rating of that version, now (no auto-fix, nothing sent to Telegram).
  if (body.action === 'rate') {
    try {
      return Response.json(rateNow(id, Number(body.version)));
    } catch (e) {
      return Response.json({error: e instanceof Error ? e.message : 'Could not start the rating'}, {status: 400});
    }
  }
  if (body.action === 'cancel') {
    try {
      const job = cancelJob(id);
      if (job.status === 'cancelled' && job.ideaId) unlinkReel(job.ideaId, job.id);
      return Response.json(job);
    } catch (e) {
      return Response.json({error: e instanceof Error ? e.message : 'Could not cancel'}, {status: 400});
    }
  }
  const note = String(body.note ?? '').trim();
  if (note.length < 3) return Response.json({error: 'Describe the change you want.'}, {status: 400});
  let job;
  try {
    job = addRevision(id, note.slice(0, 2000));
  } catch (e) {
    return Response.json({error: e instanceof Error ? e.message : 'Could not send'}, {status: 400});
  }
  return job ? Response.json(job) : Response.json({error: 'Only reels created in the app can be revised here.'}, {status: 404});
}
