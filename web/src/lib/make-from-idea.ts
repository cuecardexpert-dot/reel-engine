import 'server-only';
// Makes a reel from an approved idea with the account's saved defaults — the same title, brief and reel type the
// New reel form would fill in. Used by the Telegram "Make this" button (via POST /api/ideas/<id> {action: 'make'}).
import {briefOf, formatOf} from './idea-ui';
import {assertReelAllowed, getIdea, linkReel} from './ideas';
import {normalizeOptions, normalizeTheme} from './options';
import {readAccounts} from './settings';
import {createJob, type Language} from './store';

export const makeReelFromIdea = (id: string) => {
  const idea = getIdea(id);
  if (!idea) throw new Error('Idea not found');
  assertReelAllowed(idea);
  const d = readAccounts()[idea.niche];
  if (!d) throw new Error('Unknown account');
  const fmt = formatOf(idea);
  const title = (idea.draft?.status === 'done' && idea.draft.title) || idea.fields.story.replace(/^follow-?up:\s*/i, '').slice(0, 120);
  const language: Language = d.language === 'english' ? 'english' : 'hinglish';
  const job = createJob({
    title, script: briefOf(idea), niche: idea.niche, language, theme: normalizeTheme(d.theme),
    options: normalizeOptions({format: fmt !== 'auto' ? fmt : d.format, length: d.length, voice: d.voice, music: d.music, face: d.face, variants: d.variants, notes: d.notes}, idea.niche),
    ideaId: idea.id,
  });
  linkReel(idea.id, job.id);
  return job;
};
