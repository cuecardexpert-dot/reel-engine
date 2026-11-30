import {connection} from 'next/server';
import {makeReelFromIdea} from '@/lib/make-from-idea';
import {approveScript, cancelTask, dismissDuplicate, getIdea, mergeIdea, requestResearch, requestScript, updateIdea} from '@/lib/ideas';

export async function GET(_: Request, ctx: RouteContext<'/api/ideas/[id]'>) {
  await connection();
  const idea = getIdea((await ctx.params).id);
  return idea ? Response.json(idea) : Response.json({error: 'Idea not found'}, {status: 404});
}

// PATCH {stage?, skipReason?, postedUrl?, draft?: {title, script, hook, hooks}, recheck?: null}
export async function PATCH(request: Request, ctx: RouteContext<'/api/ideas/[id]'>) {
  const body = await request.json().catch(() => ({}));
  try {
    return Response.json(updateIdea((await ctx.params).id, body));
  } catch (e) {
    return Response.json({error: e instanceof Error ? e.message : 'Failed'}, {status: 400});
  }
}

// POST {action: 'research', note?}        → Claude researches the idea (dossier)
// POST {action: 'write', note?}           → Claude writes hooks + script from the research
// POST {action: 'cancel', kind}         → stop a queued/running research or script run
// POST {action: 'approve'}                → approve the script (only when research + fact-checks pass)
// POST {action: 'approve', override: 'weak'} → approve anyway when research is "weak" but everything else passes
// POST {action: 'merge', into}            → this idea is a duplicate of `into`
// POST {action: 'not-duplicate', other}   → never flag this pair again
// POST {action: 'make'}                   → make the reel from the approved script with the account defaults
export async function POST(request: Request, ctx: RouteContext<'/api/ideas/[id]'>) {
  const body = await request.json().catch(() => ({}));
  const id = (await ctx.params).id;
  try {
    switch (body.action) {
      case 'research':
        return Response.json(requestResearch(id, body.note));
      case 'write':
        return Response.json(requestScript(id, body.note));
      case 'cancel':
        return Response.json(cancelTask(id, body.kind === 'script' ? 'script' : 'research'));
      case 'approve':
        return Response.json(approveScript(id, ['weak', 'context', 'anyway'].includes(body.override) ? body.override : undefined));
      case 'merge':
        return Response.json(mergeIdea(id, String(body.into ?? '')));
      case 'not-duplicate':
        return Response.json(dismissDuplicate(id, String(body.other ?? '')));
      case 'make':
        return Response.json(makeReelFromIdea(id), {status: 201});
      default:
        return Response.json({error: 'Unknown action'}, {status: 400});
    }
  } catch (e) {
    return Response.json({error: e instanceof Error ? e.message : 'Failed'}, {status: 400});
  }
}
