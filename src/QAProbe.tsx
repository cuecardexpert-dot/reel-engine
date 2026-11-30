// Not a video: renders a reel unchanged and measures every visible text box on the frame, so reel:build can flag
// text off screen, text cut off by its box, and text inside Instagram's UI zones before a render.
// Results go to the browser console as `QA:{...}` (read by scripts/reel-build.mjs through onBrowserLog).
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {CAPTION_TOP, HEIGHT, SAFE, WIDTH} from '../templates/theme';
import {REELS} from './reels';

type Issue = {type: string; text: string; box: [number, number, number, number]};

const visible = (el: Element) => {
  let op = 1;
  for (let e: Element | null = el; e; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden') return false;
    op *= Number(s.opacity);
  }
  return op > 0.15;
};

const measure = (root: HTMLElement): Issue[] => {
  const R = root.getBoundingClientRect();
  const k = R.width / WIDTH;
  const out: Issue[] = [];
  const seen = new Set<string>();
  for (const el of Array.from(root.querySelectorAll('*'))) {
    const nodes = Array.from(el.childNodes).filter((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
    if (!nodes.length || !visible(el)) continue;
    // The ink of the text itself (not its box, which may be full-width with centred text).
    const range = document.createRange();
    range.setStartBefore(nodes[0]);
    range.setEndAfter(nodes[nodes.length - 1]);
    const r = range.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const box: Issue['box'] = [(r.left - R.left) / k, (r.top - R.top) / k, (r.right - R.left) / k, (r.bottom - R.top) / k].map(Math.round) as Issue['box'];
    const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 50);
    const add = (type: string) => {
      const key = `${type}|${text}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push({type, text, box});
      }
    };
    const [x1, y1, x2, y2] = box;
    if (x1 < -2 || y1 < -2 || x2 > WIDTH + 2 || y2 > HEIGHT + 2) {
      add('off-screen');
      continue;
    }
    // Cut off by a clipping ancestor (overflow hidden/clip).
    for (let a = el.parentElement; a && a !== root; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflow === 'visible' && s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const ar = a.getBoundingClientRect();
      if (r.left < ar.left - 3 || r.right > ar.right + 3 || r.top < ar.top - 3 || r.bottom > ar.bottom + 3) add('cut-off');
      break;
    }
    const s = getComputedStyle(el);
    if (s.textOverflow === 'ellipsis' && (el as HTMLElement).scrollWidth > (el as HTMLElement).clientWidth + 2) add('truncated');
    if (y2 > HEIGHT - SAFE.bottom + 6) add('bottom-ui-zone');
    else if (x2 > WIDTH - SAFE.side + 6 && y1 > HEIGHT * 0.45) add('right-ui-zone');
    // Readable on a phone (critics: "source lines unreadable", "credit crammed"): the smallest line of real text, in
    // frame px. A glyph box under 25 px is ~21 px type (error); under 30 px (~26 px type) is a warning. Ghost/outline
    // text, the stand-in host and captions are left out.
    if (!el.closest('[data-qa="presenter"]') && alphaOf(s.color) >= 0.3 && y1 < CAPTION_TOP - 8) {
      const rects = Array.from(range.getClientRects()).filter((q) => q.width > 2 && q.height > 2);
      const h = rects.length ? Math.min(...rects.map((q) => q.height)) / k : 99;
      if (h < 25) add('tiny-text');
      else if (h < 30) add('small-text');
      // Touching the frame edge (a stamp that "hugs the right edge"): real text keeps 40 px from both sides.
      if (x1 < 40 || x2 > WIDTH - 40) add('edge');
    }
  }
  return out;
};

// Overlaps (critics flagged them in 8 of 11 reels; written rules never stopped them): what is painted on top of each
// piece of text, found by hit-testing points inside its ink with elementsFromPoint, plus text that runs across the
// edge of a card or photo it doesn't belong to. Captions, faint ghost text and full-frame layers are left out.
// 'covered' = something else (photo, stamp, bubble, other text) is drawn over the text;
// 'straddles' = the text sits half on a card/photo that isn't its own (source line on a card edge, a stamp on a bar);
// 'stamp-on-photo' = a label box covers part of a photo.
const alphaOf = (c: string) => {
  if (!c || c === 'transparent') return 0;
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return 1;
  const p = m[1].split(/[\s,/]+/).filter(Boolean);
  return p.length >= 4 ? parseFloat(p[3]) : 1;
};
const ownText = (el: Element) => Array.from(el.childNodes).filter((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
const lineRects = (el: Element): DOMRect[] => {
  if (el instanceof SVGElement) return [el.getBoundingClientRect()];
  const nodes = ownText(el);
  if (!nodes.length) return [];
  const range = document.createRange();
  range.setStartBefore(nodes[0]);
  range.setEndAfter(nodes[nodes.length - 1]);
  return Array.from(range.getClientRects()).filter((r) => r.width > 2 && r.height > 2);
};
const SVG_GROUPS = new Set(['svg', 'g', 'defs', 'clippath', 'mask', 'lineargradient', 'radialgradient', 'stop', 'filter', 'pattern', 'symbol', 'use', 'foreignobject']);

const overlaps = (root: HTMLElement): Issue[] => {
  const R = root.getBoundingClientRect();
  const k = R.width / WIDTH;
  const toFrame = (r: DOMRect): Issue['box'] => [(r.left - R.left) / k, (r.top - R.top) / k, (r.right - R.left) / k, (r.bottom - R.top) / k].map(Math.round) as Issue['box'];
  const fullFrame = (r: DOMRect) => r.width / k >= 1000 && r.height / k >= 1500;
  const inCaptions = (r: DOMRect) => (r.top - R.top) / k >= CAPTION_TOP - 8;
  const faint = (el: Element) => {
    const s = getComputedStyle(el);
    return /blur\(/.test(s.filter) || (alphaOf(s.color) < 0.3 && !(parseFloat(s.getPropertyValue('-webkit-text-stroke-width')) > 0 && alphaOf(s.getPropertyValue('-webkit-text-stroke-color')) >= 0.3)) || alphaOf(s.color) < 0.12;
  };
  // Thin rules (strike-throughs, underlines, dividers) cross text on purpose: only real boxes count.
  const isBox = (el: Element, s: CSSStyleDeclaration, r: DOMRect) =>
    !fullFrame(r) && Math.min((el as HTMLElement).offsetWidth ?? 99, (el as HTMLElement).offsetHeight ?? 99) >= 16 && !/blur\(/.test(s.filter) && (alphaOf(s.backgroundColor) >= 0.35 || (s.backgroundImage !== 'none' && !/gradient\([^)]*transparent/.test(s.backgroundImage)));
  const label = (el: Element) => {
    const tag = el.tagName.toLowerCase();
    if (tag === 'img' || tag === 'video' || tag === 'canvas') return 'a photo/image';
    if (el instanceof SVGElement) return 'a drawing';
    const t = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30);
    return t ? `"${t}"` : 'a box';
  };
  // Does el paint at point (x, y)? (it is already known to be under the point by elementsFromPoint)
  const paints = (el: Element, x: number, y: number) => {
    if (!visible(el)) return false;
    const tag = el.tagName.toLowerCase();
    if (el instanceof SVGElement) return !SVG_GROUPS.has(tag); // shapes are hit-tested by geometry
    const r = el.getBoundingClientRect();
    if (fullFrame(r)) return false;
    if (tag === 'img' || tag === 'video' || tag === 'canvas') return r.width / k >= 16 && r.height / k >= 16;
    const s = getComputedStyle(el);
    if (isBox(el, s, r)) return true;
    if (ownText(el).length && !faint(el)) return lineRects(el).some((l) => x >= l.left && x <= l.right && y >= l.top && y <= l.bottom);
    return false;
  };
  const out: Issue[] = [];
  const seen = new Set<string>();
  const add = (type: string, text: string, r: DOMRect) => {
    const key = `${type}|${text}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({type, text, box: toFrame(r)});
  };
  const style = document.createElement('style');
  style.textContent = '*{pointer-events:auto!important}';
  document.head.appendChild(style);
  try {
    const all = Array.from(root.querySelectorAll('*'));
    // data-qa="overlay-ok" marks overlaps a template intends (the VS badge across the seam of two cards).
    const ok = (el: Element) => !!el.closest('[data-qa="overlay-ok"]');
    const texts = all.filter((el) => !ok(el) && (el.textContent ?? '').replace(/[^\p{L}\p{N}₹$%]/gu, '').length >= 2 && (el instanceof SVGElement ? el.tagName.toLowerCase() === 'text' && (el.textContent ?? '').trim() : ownText(el).length) && visible(el) && !faint(el));
    const boxes = all.filter((el) => {
      if (!visible(el) || el instanceof SVGElement || ok(el)) return false;
      const tag = el.tagName.toLowerCase();
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || inCaptions(r)) return false;
      return tag === 'img' || tag === 'video' || tag === 'canvas' || isBox(el, getComputedStyle(el), r);
    });
    for (const T of texts) {
      const name = (T.textContent ?? '').trim().replace(/\s+/g, ' ');
      for (const l of lineRects(T)) {
        if (inCaptions(l) || l.width / k < 12 || l.height / k < 12) continue;
        // 1. covered: sample a 5×3 grid inside the ink; flag when 3+ points have a foreign element painted on top.
        const pts: [number, number][] = [];
        for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const fy of [0.25, 0.5, 0.8]) pts.push([l.left + l.width * fx, l.top + l.height * fy]);
        const by = new Map<Element, number>();
        for (const [x, y] of pts) {
          for (const e of document.elementsFromPoint(x, y)) {
            if (!root.contains(e)) continue;
            if (e === T || T.contains(e)) break; // reached the text itself: nothing on top
            if (e.contains(T)) continue; // an ancestor (the text's own card)
            if (!paints(e, x, y) || ok(e)) continue;
            if ((e.textContent ?? '').trim().replace(/\s+/g, ' ') === name) continue; // shadow/outline copy of the same text
            by.set(e, (by.get(e) ?? 0) + 1);
            break;
          }
        }
        for (const [e, n] of by) if (n >= 3) add('covered', `"${name.slice(0, 40)}" under ${label(e)}`, l);
        // 2. straddles: the line is partly (15–85%) on a foreign card/photo bigger than itself.
        const area = l.width * l.height;
        for (const B of boxes) {
          if (B === T || B.contains(T) || T.contains(B)) continue;
          const b = B.getBoundingClientRect();
          if (b.width * b.height < area * 1.5) continue;
          const ix = Math.max(0, Math.min(l.right, b.right) - Math.max(l.left, b.left));
          const iy = Math.max(0, Math.min(l.bottom, b.bottom) - Math.max(l.top, b.top));
          const f = (ix * iy) / area;
          if (f > 0.15 && f < 0.85) add('straddles', `"${name.slice(0, 40)}" half on ${label(B)}`, l);
        }
      }
    }
    // 3. a label box (a stamp/chip with text) on top of part of a photo it doesn't belong to.
    // Background photos (60%+ of the frame) are meant to carry cards; small credit chips (<6% of the photo) are fine.
    const photos = boxes.filter((b) => {
      const r = b.getBoundingClientRect();
      return ['img', 'video'].includes(b.tagName.toLowerCase()) && (r.width * r.height) / (k * k) < WIDTH * HEIGHT * 0.6;
    });
    for (const S of boxes) {
      if (photos.includes(S) || !(S.textContent ?? '').trim()) continue;
      const s = S.getBoundingClientRect();
      if ((s.width * s.height) / (k * k) > WIDTH * HEIGHT * 0.12) continue; // cards that frame a photo are fine
      for (const P of photos) {
        if (S.contains(P) || P.contains(S)) continue;
        const p = P.getBoundingClientRect();
        const ix = Math.max(0, Math.min(s.right, p.right) - Math.max(s.left, p.left));
        const iy = Math.max(0, Math.min(s.bottom, p.bottom) - Math.max(s.top, p.top));
        if (ix * iy > s.width * s.height * 0.25 && ix * iy > p.width * p.height * 0.06 && ix * iy < p.width * p.height * 0.6) {
          // only when the stamp is actually drawn above the photo
          const [cx, cy] = [Math.max(s.left, p.left) + ix / 2, Math.max(s.top, p.top) + iy / 2];
          const stack = document.elementsFromPoint(cx, cy);
          if (stack.indexOf(S) >= 0 && stack.indexOf(P) > stack.indexOf(S)) add('stamp-on-photo', `"${(S.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}" on a photo`, s);
        }
      }
    }
  } finally {
    style.remove();
  }
  return out;
};

// How much of the content band (SAFE.top → CAPTION_TOP) holds visible content: union of the y-ranges of text ink,
// images, outermost SVGs, canvases, videos and boxes with a background or border. Full-frame layers (backgrounds),
// blurred glows and the caption band are left out. 0–1.
const coverage = (root: HTMLElement): number => {
  const R = root.getBoundingClientRect();
  const k = R.width / WIDTH;
  const top = SAFE.top;
  const bottom = CAPTION_TOP;
  const spans: [number, number][] = [];
  const add = (r: DOMRect) => {
    const w = r.width / k;
    const h = r.height / k;
    // Skip specks, thin rules/lines, frame-height decorations and full-frame backgrounds.
    if (w < 40 || h < 4 || h >= 1500) return;
    const y1 = Math.max(top, (r.top - R.top) / k);
    const y2 = Math.min(bottom, (r.bottom - R.top) / k);
    const x1 = (r.left - R.left) / k;
    const x2 = (r.right - R.left) / k;
    if (y2 > y1 && x2 > 0 && x1 < WIDTH) spans.push([y1, y2]);
  };
  for (const el of Array.from(root.querySelectorAll('*'))) {
    if (!visible(el)) continue;
    const s = getComputedStyle(el);
    if (/blur\(/.test(s.filter)) continue;
    const tag = el.tagName.toLowerCase();
    if (tag === 'svg') {
      if (el.parentElement?.closest('svg')) continue;
      add(el.getBoundingClientRect());
      continue;
    }
    if (el.closest('svg')) continue;
    if (tag === 'img' || tag === 'canvas' || tag === 'video') {
      add(el.getBoundingClientRect());
      continue;
    }
    const nodes = Array.from(el.childNodes).filter((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
    if (nodes.length) {
      const range = document.createRange();
      range.setStartBefore(nodes[0]);
      range.setEndAfter(nodes[nodes.length - 1]);
      add(range.getBoundingClientRect());
    }
    const bg = s.backgroundColor;
    const hasBg = (bg && bg !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(bg)) || s.backgroundImage !== 'none';
    const hasBorder = ['Top', 'Right', 'Bottom', 'Left'].some((side) => parseFloat(s.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0 && !/rgba\([^)]*,\s*0\)$/.test(s.getPropertyValue(`border-${side.toLowerCase()}-color`)));
    if (hasBg || hasBorder) add(el.getBoundingClientRect());
  }
  spans.sort((a, b) => a[0] - b[0]);
  let covered = 0;
  let cur: [number, number] | null = null;
  for (const sp of spans) {
    if (!cur || sp[0] > cur[1]) {
      if (cur) covered += cur[1] - cur[0];
      cur = [sp[0], sp[1]];
    } else cur[1] = Math.max(cur[1], sp[1]);
  }
  if (cur) covered += cur[1] - cur[0];
  return Math.round((covered / (bottom - top)) * 100) / 100;
};

// What is on screen, independent of background textures and camera drift: one entry per visible content item
// (text with its words, image, outermost SVG with a fingerprint of its shapes, boxes with a fill), with its box.
// reel-build compares consecutive samples: an item appearing/leaving, text or shapes changing, or real movement = a beat.
type SigItem = [string, number, number, number, number, number];
const SVG_ATTRS = ['d', 'width', 'height', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'r', 'points', 'transform', 'opacity', 'stroke-dashoffset'];
const signature = (root: HTMLElement): SigItem[] => {
  const R = root.getBoundingClientRect();
  const k = R.width / WIDTH;
  const out: SigItem[] = [];
  const push = (key: string, r: DOMRect, op: number) => {
    const y = (r.top - R.top) / k;
    const w = r.width / k;
    const h = r.height / k;
    if (w < 4 || h < 4 || h >= 1500 || y > CAPTION_TOP - 20 || (w >= 1000 && h >= 1500)) return;
    out.push([key, Math.round((r.left - R.left) / k), Math.round(y), Math.round(w), Math.round(h), Math.round(op * 4) / 4]);
  };
  const opacity = (el: Element) => {
    let op = 1;
    for (let e: Element | null = el; e; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
    return op;
  };
  for (const el of Array.from(root.querySelectorAll('*'))) {
    // The stand-in host lip-syncs every frame: that's not a visual beat.
    if (!visible(el) || el.closest('[data-qa="presenter"]')) continue;
    const s = getComputedStyle(el);
    if (/blur\(/.test(s.filter)) continue;
    const tag = el.tagName.toLowerCase();
    if (tag === 'svg') {
      if (el.parentElement?.closest('svg')) continue;
      const fp = Array.from(el.querySelectorAll('*')).map((c) => SVG_ATTRS.map((a) => {
        const v = c.getAttribute(a) ?? (a === 'stroke-dashoffset' || a === 'opacity' ? (c as SVGElement).style?.getPropertyValue(a) : '');
        return v ? (v.length > 24 ? String(v.length) + v.slice(0, 12) : v) : '';
      }).join(',')).join('|');
      let hsh = 0;
      for (let i = 0; i < fp.length; i++) hsh = (hsh * 31 + fp.charCodeAt(i)) | 0;
      push(`svg:${hsh}`, el.getBoundingClientRect(), opacity(el));
      continue;
    }
    if (el.closest('svg')) continue;
    if (tag === 'img' || tag === 'canvas' || tag === 'video') {
      push(`${tag}:${(el as HTMLImageElement).src?.slice(-40) ?? ''}`, el.getBoundingClientRect(), opacity(el));
      continue;
    }
    const nodes = Array.from(el.childNodes).filter((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
    if (nodes.length) {
      const range = document.createRange();
      range.setStartBefore(nodes[0]);
      range.setEndAfter(nodes[nodes.length - 1]);
      push(`t:${nodes.map((n) => n.textContent).join(' ').trim().slice(0, 60)}`, range.getBoundingClientRect(), opacity(el));
    }
  }
  return out;
};

// For the auto-fit (mode 'fit', rendered without fit): the box around the scene's content in frame px, leaving out
// full-frame layers, blurred glows, captions and anything inside <Unfit> (backgrounds, source lines). fineTop = the
// highest source line (data-fit="fine") so the fit keeps content above it.
const fitBox = (root: HTMLElement) => {
  const R = root.getBoundingClientRect();
  const k = R.width / WIDTH;
  let box: [number, number, number, number] | null = null;
  let fineTop: number | null = null;
  const add = (r: DOMRect) => {
    const x1 = (r.left - R.left) / k;
    const y1 = (r.top - R.top) / k;
    const w = r.width / k;
    const h = r.height / k;
    if (w < 8 || h < 4 || h >= 1500 || (w >= 1000 && h >= 1200) || y1 > CAPTION_TOP - 10) return;
    const b: [number, number, number, number] = [Math.max(0, x1), Math.max(0, y1), Math.min(WIDTH, x1 + w), Math.min(CAPTION_TOP, y1 + h)];
    box = box ? [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])] : b;
  };
  for (const el of Array.from(root.querySelectorAll('*'))) {
    if (!visible(el)) continue;
    const fine = el.closest('[data-fit="fine"]');
    if (fine) {
      if (el === fine) fineTop = Math.min(fineTop ?? 1e9, (el.getBoundingClientRect().top - R.top) / k);
      continue;
    }
    if (el.closest('[data-fit="fixed"]')) continue;
    const s = getComputedStyle(el);
    if (/blur\(/.test(s.filter)) continue;
    const tag = el.tagName.toLowerCase();
    if (tag === 'svg') {
      if (!el.parentElement?.closest('svg')) add(el.getBoundingClientRect());
      continue;
    }
    if (el.closest('svg')) continue;
    if (tag === 'img' || tag === 'canvas' || tag === 'video') {
      add(el.getBoundingClientRect());
      continue;
    }
    const nodes = Array.from(el.childNodes).filter((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
    if (nodes.length) {
      const range = document.createRange();
      range.setStartBefore(nodes[0]);
      range.setEndAfter(nodes[nodes.length - 1]);
      add(range.getBoundingClientRect());
    }
    const bg = s.backgroundColor;
    const hasBg = (bg && bg !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(bg)) || s.backgroundImage !== 'none';
    const hasBorder = ['top', 'right', 'bottom', 'left'].some((side) => parseFloat(s.getPropertyValue(`border-${side}-width`)) > 0 && !/rgba\([^)]*,\s*0\)$/.test(s.getPropertyValue(`border-${side}-color`)));
    if (hasBg || hasBorder) add(el.getBoundingClientRect());
  }
  return {box, fineTop};
};

export const QAProbe: React.FC<{compId: string; theme?: string; mode?: string}> = ({compId, theme, mode}) => {
  const reel = REELS.find((r) => r.compId === compId);
  const ref = useRef<HTMLDivElement>(null);
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const h = delayRender('qa-measure');
    (async () => {
      await document.fonts.ready;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      // eslint-disable-next-line no-console
      const el = ref.current;
      console.log('QA:' + JSON.stringify(mode === 'fit' ? {frame, ...(el ? fitBox(el) : {box: null, fineTop: null})} : mode === 'sig' ? {frame, sig: el ? signature(el) : []} : {frame, issues: el ? [...measure(el), ...overlaps(el)] : [], coverage: el ? coverage(el) : 1}));
      continueRender(h);
    })();
  }, [frame]);
  if (!reel) return null;
  const C = reel.component as React.FC<{theme?: string; showSceneIds?: boolean; noFit?: boolean}>;
  return (
    <AbsoluteFill ref={ref}>
      <C theme={theme ?? reel.defaultTheme} showSceneIds={false} noFit={mode === 'fit'} />
    </AbsoluteFill>
  );
};

export const qaFrames = (compId: string) => REELS.find((r) => r.compId === compId)?.frames ?? 1;
