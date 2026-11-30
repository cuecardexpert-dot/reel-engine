// Writes templates/CATALOG.md: every template component with its props on one or two lines,
// so building a reel needs this one file instead of opening template sources.
// Run after adding/changing a template: node scripts/make-catalog.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = path.join(ROOT, 'templates');
const SKIP = new Set(['ReelBuilder.tsx', 'reelKit.tsx', 'theme.ts', 'anim.ts', 'format.ts']);

// Body of a `{ ... }` starting at index i (balanced braces).
const block = (s, i) => {
  let d = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') d++;
    else if (s[j] === '}' && --d === 0) return s.slice(i, j + 1);
  }
  return '';
};
const squash = (b) => b
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('\n').map((l) => l.replace(/\s*\/\/.*$/, '').trim()).filter(Boolean).join(' ')
  .replace(/\s+/g, ' ').replace(/;\s*}/g, ' }').replace(/{\s+/g, '{').replace(/\s+}/g, '}');

const typeBody = (src, name) => {
  const m = new RegExp(`(?:export )?type ${name}\\s*=\\s*`).exec(src);
  if (!m) return null;
  const i = m.index + m[0].length;
  return src[i] === '{' ? squash(block(src, i)) : squash(src.slice(i, src.indexOf(';', i)));
};

const out = ['# Template catalog (generated — node scripts/make-catalog.mjs)', '',
  'Import from `../../templates/<File>`. Props marked `?` are optional. Types like Tone/Sfx live in theme.ts / ReelBuilder.tsx.',
  'Templates are read-only while building a reel (see CLAUDE.md); if one truly lacks a needed prop, say so in notes.md.', ''];
{
  const rb = fs.readFileSync(path.join(T, 'ReelBuilder.tsx'), 'utf8');
  const th = fs.readFileSync(path.join(T, 'theme.ts'), 'utf8');
  out.push('## Reel basics (ReelBuilder / reelKit / theme)',
    `- Scene = ${typeBody(rb, 'Scene')}`,
    `- Kind = ${typeBody(rb, 'Kind')} (A = on camera, V = full graphic, S = split) · Transition = ${typeBody(rb, 'Transition')}`,
    `- Sfx = ${typeBody(rb, 'Sfx')}`,
    `- ReelOptions = ${typeBody(rb, 'ReelOptions')}`,
    ...(typeBody(th, 'Tone') ? [`- Tone = ${typeBody(th, 'Tone')}`] : []),
    '- reelKit: `const {L, F, at, s, pad} = voiceKit(lines, manifest)` · L(id) caption · F(id) scene frames · at(id, word, offset) frame where word is spoken · s(frames) seconds · `<Fine text top? />` small print',
    '');
}
for (const f of fs.readdirSync(T).filter((f) => /\.tsx?$/.test(f) && !SKIP.has(f)).sort()) {
  const src = fs.readFileSync(path.join(T, f), 'utf8');
  const head = src.split('\n').filter((l) => l.startsWith('//')).slice(0, 2).map((l) => l.replace(/^\/\/\s?/, '')).join(' ').slice(0, 220);
  const comps = [...src.matchAll(/^export const (\w+)(?::\s*React\.FC<([^>]+(?:<[^>]*>)?[^>]*)>|\s*=\s*\(\s*{[^}]*}\s*:\s*(\w+))/gm)];
  const fns = [...src.matchAll(/^export (?:const|function) ([a-z]\w*)/gm)].map((m) => m[1]);
  const lines = [];
  for (const m of comps) {
    const ptype = (m[2] ?? m[3] ?? '').trim();
    let props = ptype.startsWith('{') ? squash(ptype) : ptype ? typeBody(src, ptype) ?? ptype : '';
    // Spell out local helper types the props use (Bar[], Side, ArchNode…), one level deep.
    const extra = [...new Set([...props.matchAll(/\b([A-Z]\w+)\b/g)].map((x) => x[1]))]
      .filter((n) => n !== ptype && !['React', 'Tone', 'CSSProperties', 'Record', 'Partial', 'ThemeName', 'Sfx'].includes(n))
      .map((n) => [n, typeBody(src, n)]).filter(([, b]) => b).map(([n, b]) => `${n} = ${b}`);
    if (extra.length) props += ` · ${extra.join(' · ')}`;
    if (props.length > 1100) props = props.slice(0, 1100) + ' …';
    lines.push(`- \`<${m[1]} />\` ${props}`);
  }
  if (!lines.length && !fns.length) continue;
  out.push(`## ${f.replace(/\.tsx?$/, '')}`);
  if (head) out.push(head);
  out.push(...lines);
  if (fns.length) out.push(`- helpers: ${fns.map((x) => `\`${x}\``).join(', ')}`);
  out.push('');
}
fs.writeFileSync(path.join(T, 'CATALOG.md'), out.join('\n'));
console.log(`templates/CATALOG.md · ${out.length} lines · ${(out.join('\n').length / 1024).toFixed(1)} KB`);
