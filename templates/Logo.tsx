import React from 'react';
import {Img, staticFile} from 'remotion';
import registry from '../assets/logos/registry.json';
import {useTheme} from './theme';

// Theme-aware company logo from the local library (assets/logos, filled by scripts/logo-fetch.mjs).
// Logos are never recoloured or redrawn: on dark themes they sit on a white badge so any
// brand colour stays legible. Unknown companies fall back to a clean text label.

type Entry = {name: string; label?: string; file: string | null; color?: string | null};
const REG = registry as Record<string, Entry>;

export const logoId = (nameOrId: string) =>
  nameOrId.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const find = (nameOrId: string): {id: string; entry?: Entry} => {
  const id = logoId(nameOrId);
  if (REG[id]) return {id, entry: REG[id]};
  // Loose match: "Reliance" → "reliance-industries".
  const hit = Object.keys(REG).find((k) => k.startsWith(id + '-') || id.startsWith(k + '-'));
  return {id: hit ?? id, entry: hit ? REG[hit] : undefined};
};

type Props = {
  name: string;
  height?: number;
  // 'auto' = badge on dark themes only.
  badge?: 'auto' | 'always' | 'never';
  maxWidth?: number;
};

export const Logo: React.FC<Props> = ({name, height = 72, badge = 'auto', maxWidth = 320}) => {
  const t = useTheme();
  const {id, entry} = find(name);
  const withBadge = badge === 'always' || (badge === 'auto' && t.dark);
  const pad = Math.round(height * 0.28);
  const frame: React.CSSProperties = withBadge
    ? {
        background: '#FFFFFF', padding: `${pad}px ${pad * 1.4}px`, borderRadius: Math.min(t.radius, height * 0.4),
        boxShadow: t.hard ? `5px 5px 0 ${t.text}` : '0 10px 30px rgba(0,0,0,0.35)', border: t.hard ? `3px solid ${t.text}` : undefined,
      }
    : {};
  if (!entry?.file) {
    return (
      <div
        style={{
          ...frame, display: 'inline-flex', alignItems: 'center', height: withBadge ? undefined : height,
          fontFamily: t.display, fontWeight: t.displayWeight, fontSize: height * 0.5, letterSpacing: 0.5,
          color: withBadge ? '#0F172A' : t.text, whiteSpace: 'nowrap',
        }}
      >
        {entry?.label ?? entry?.name ?? name}
      </div>
    );
  }
  return (
    <div style={{...frame, display: 'inline-flex', alignItems: 'center'}}>
      <Img src={staticFile(`logos/${id}/${entry.file}`)} style={{height, maxWidth, objectFit: 'contain'}} />
    </div>
  );
};
