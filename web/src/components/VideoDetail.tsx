'use client';

import Link from 'next/link';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {lookFromFile, lookOf, versionFromFile} from '@/lib/looks';
import type {NicheUi} from '@/lib/niches';
import {useNiche} from './AccountsProvider';
import {ago, fileUrl, mb, type Video, type VideoFile} from '@/lib/ui';
import {IconAlert, IconBack, IconCheck, IconClipboard, IconDownload, IconSend, IconSpark, IconX} from './Icons';
import {useVideos} from './VideosProvider';

// The reel page: the reel on a stage with its versions underneath; status, changes, script,
// research and settings in one panel beside it (stacked on phones).

const STEPS = [
  {id: 'inbox', label: 'Queued'},
  {id: 'building', label: 'Writing'},
  {id: 'built', label: 'Up next'},
  {id: 'rendering', label: 'Rendering'},
  {id: 'ready', label: 'Ready'},
] as const;
const QUICK = ['Punchier hook', 'Shorter, under 60 s', 'Slower voice', 'Different music', 'Bigger numbers on screen'];
const TABS = ['changes', 'rating', 'script', 'research', 'details'] as const;
type Tab = (typeof TABS)[number];
const busy = (s: Video['status']) => s !== 'ready' && s !== 'failed' && s !== 'cancelled';

export function VideoDetail({id}: {id: string}) {
  const [video, setVideo] = useState<Video | null | undefined>(undefined);
  const [selected, setSelected] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>();
  const ui = useNiche(video?.niche);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch(`/api/videos/${id}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((v) => alive && setVideo(v))
        .catch(() => {});
    load();
    const t = setInterval(load, 3000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [id]);

  useEffect(() => {
    if (video?.title) document.title = `${video.title} · Reel Engine`;
  }, [video?.title]);

  if (video === undefined) return <Skeleton />;
  if (video === null)
    return (
      <div className="grid place-items-center px-6 py-32 text-center">
        <h1 className="display text-2xl">This reel doesn&apos;t exist</h1>
        <Link href="/reels" className="mt-3 text-sm text-fg-3 hover:text-fg">
          Back to your reels
        </Link>
      </div>
    );

  const current = video.versions.find((f) => f.file === selected) ?? video.latest;
  return (
    <div className="grid lg:h-[calc(100dvh-56px)] lg:grid-cols-[460px_minmax(0,1fr)] xl:grid-cols-[500px_minmax(0,1fr)]">
      <Stage video={video} current={current} ui={ui} onPick={(f) => setSelected(f.file)} onDuration={setDuration} />
      <Panel video={video} current={current} ui={ui} duration={duration} onPick={(f) => setSelected(f.file)} />
    </div>
  );
}

/* ───────────────────────── Stage ───────────────────────── */

function Stage({video, current, ui, onPick, onDuration}: {video: Video; current?: VideoFile; ui: NicheUi; onPick: (f: VideoFile) => void; onDuration: (d: number) => void}) {
  const look = lookOf(current ? lookFromFile(current.file) : video.theme);
  const isLatest = current?.file === video.latest?.file;
  return (
    <section className="relative isolate flex flex-col items-center justify-center gap-5 overflow-hidden px-4 pb-6 pt-5 sm:pt-8 lg:px-8 lg:py-6">
      {/* Ambient glow from the reel's own colours */}
      <div className="absolute inset-0 -z-10" aria-hidden>
        {current ? (
          <video key={`bg-${current.file}`} src={`${fileUrl(current)}#t=3`} preload="metadata" muted playsInline className="h-full w-full scale-125 object-cover opacity-35 blur-3xl saturate-150" />
        ) : (
          <div className="h-full w-full opacity-30 blur-3xl" style={{background: look?.bg ?? '#18181b'}} />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-canvas/30 via-canvas/40 to-canvas" />
      </div>

      <div className="relative aspect-[9/16] h-[min(68dvh,calc((100vw-32px)*16/9))] max-w-full overflow-hidden rounded-[30px] bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)] ring-1 ring-white/10 lg:h-[calc(100dvh-56px-150px)] lg:max-h-[860px]">
        {current ? <Player file={current} onDuration={onDuration} /> : <Making video={video} ui={ui} />}
      </div>

      {video.versions.length > 1 && <Filmstrip video={video} current={current} ui={ui} onPick={onPick} />}
      {current && !isLatest && video.latest && (
        <button type="button" onClick={() => onPick(video.latest!)} className="-mt-2 text-[12px] text-fg-3 underline-offset-4 hover:text-fg hover:underline">
          You&apos;re viewing an older version · show latest
        </button>
      )}
      {current && (
        <p className="absolute bottom-4 right-6 hidden items-center gap-3 text-[11px] text-fg-5 xl:flex" aria-hidden>
          <span><Kbd>Space</Kbd> play</span>
          <span><Kbd>←</Kbd> <Kbd>→</Kbd> 5 s</span>
          <span><Kbd>F</Kbd> full screen</span>
        </p>
      )}
    </section>
  );
}

// No render yet: the stage itself shows what the engine is doing.
function Making({video, ui}: {video: Video; ui: NicheUi}) {
  const look = lookOf(video.theme);
  const failed = video.status === 'failed';
  const cancelled = video.status === 'cancelled';
  const pct = pctOf(video);
  return (
    <div className={`absolute inset-0 ${failed || cancelled ? '' : 'shimmer'}`} style={{background: look?.bg ?? '#111114'}}>
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/55 to-black/75" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-8 text-center">
        {failed ? (
          <span className="grid size-12 place-items-center rounded-full bg-rose-500/15 text-rose-300 ring-1 ring-rose-300/30">
            <IconAlert className="size-5" />
          </span>
        ) : cancelled ? (
          <span className="grid size-12 place-items-center rounded-full bg-white/10 text-white/70 ring-1 ring-white/20">
            <IconX className="size-5" />
          </span>
        ) : pct != null ? (
          <Ring pct={pct} hex={ui.accent.hex} size={64} />
        ) : (
          <span className="relative grid size-14 place-items-center">
            <span className={`absolute inset-0 animate-ping rounded-full opacity-20 ${ui.accent.dot}`} />
            <span className={`grid size-10 place-items-center rounded-full ${ui.accent.solid}`}>
              <IconSpark className="size-5" />
            </span>
          </span>
        )}
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/55">{failed ? 'Failed' : cancelled ? 'Cancelled' : STEPS.find((s) => s.id === video.status)?.label}</p>
          <p className="mt-2 max-w-[250px] text-[15px] font-medium leading-snug text-white balance">{stageText(video)}</p>
        </div>
      </div>
    </div>
  );
}

function Filmstrip({video, current, ui, onPick}: {video: Video; current?: VideoFile; ui: NicheUi; onPick: (f: VideoFile) => void}) {
  return (
    <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto rounded-2xl border border-line bg-surface/70 p-1.5 backdrop-blur-xl elev">
      {video.versions.map((f) => {
        const on = f.file === current?.file;
        const latest = f.file === video.latest?.file;
        return (
          <button
            key={f.file}
            type="button"
            onClick={() => onPick(f)}
            aria-pressed={on}
            className={`flex shrink-0 items-center gap-2.5 rounded-xl py-1 pl-1 pr-3 text-left transition ${on ? 'bg-fill-strong' : 'hover:bg-fill'}`}
          >
            <span className={`relative block h-[52px] w-[29px] overflow-hidden rounded-md bg-black ${on ? `ring-2 ${ui.accent.ring}` : 'ring-1 ring-line'}`}>
              <video src={`${fileUrl(f)}#t=2`} preload="metadata" muted playsInline className="h-full w-full object-cover" />
            </span>
            <span className="leading-tight">
              <span className={`block text-[13px] font-semibold tabular-nums ${on ? 'text-fg' : 'text-fg-2'}`}>v{versionFromFile(f.file)}</span>
              <span className="block text-[11px] capitalize text-fg-4">{latest ? 'Latest' : lookFromFile(f.file)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ───────────────────────── Player ───────────────────────── */

const clock = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

function Player({file, onDuration}: {file: VideoFile; onDuration: (d: number) => void}) {
  const src = fileUrl(file);
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [poster, setPoster] = useState<string>();
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [idle, setIdle] = useState(false);
  const [scrub, setScrub] = useState(false);
  const hide = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Many reels open on a dark frame: use a frame ~2 s in as the poster.
  useEffect(() => {
    setPoster(undefined);
    setPlaying(false);
    setT(0);
    const v = document.createElement('video');
    v.muted = true;
    v.preload = 'auto';
    v.src = `${src}#t=2`;
    const grab = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 540;
        c.height = Math.round((540 * v.videoHeight) / (v.videoWidth || 1)) || 960;
        c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height);
        setPoster(c.toDataURL('image/jpeg', 0.82));
      } catch {
        /* frame not available */
      }
    };
    v.addEventListener('seeked', grab, {once: true});
    v.addEventListener('loadeddata', () => (v.currentTime < 1 ? (v.currentTime = 2) : grab()), {once: true});
    return () => {
      v.removeAttribute('src');
      v.load();
    };
  }, [src]);

  // Smooth progress while playing.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const v = vid.current;
      if (v) setT(v.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const toggle = useCallback(() => {
    const v = vid.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }, []);
  const seek = useCallback((to: number) => {
    const v = vid.current;
    if (!v || !v.duration) return;
    v.currentTime = Math.max(0, Math.min(v.duration, to));
    setT(v.currentTime);
  }, []);
  const full = useCallback(() => {
    const el = box.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen?.().catch(() => vid.current?.requestFullscreen?.());
  }, []);
  const wake = () => {
    setIdle(false);
    clearTimeout(hide.current);
    hide.current = setTimeout(() => setIdle(true), 2200);
  };

  // Keyboard: Space/K play, ←/→ 5 s, M mute, F full screen (not while typing).
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('input,textarea,select,[contenteditable="true"]') || e.metaKey || e.ctrlKey || e.altKey) return;
      const v = vid.current;
      if (!v) return;
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'k') {
        if (el.closest('button,a') && k === ' ') return;
        e.preventDefault();
        toggle();
      } else if (k === 'arrowleft') seek(v.currentTime - 5);
      else if (k === 'arrowright') seek(v.currentTime + 5);
      else if (k === 'm') v.muted = !v.muted;
      else if (k === 'f') full();
      else return;
      wake();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [toggle, seek, full]);

  const scrubTo = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * dur);
  };
  const shown = !playing || !idle || scrub;
  const p = dur ? (t / dur) * 100 : 0;

  return (
    <div ref={box} className={`group/player relative h-full w-full bg-black ${shown ? '' : 'cursor-none'}`} onPointerMove={wake} onPointerLeave={() => playing && setIdle(true)}>
      <video
        ref={vid}
        key={file.file}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        onClick={toggle}
        onPlay={() => {
          setPlaying(true);
          wake();
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onLoadedMetadata={(e) => {
          setDur(e.currentTarget.duration);
          onDuration(e.currentTarget.duration);
        }}
        onTimeUpdate={(e) => !playing && setT(e.currentTarget.currentTime)}
        onProgress={(e) => {
          const v = e.currentTarget;
          if (v.buffered.length && v.duration) setBuffered((v.buffered.end(v.buffered.length - 1) / v.duration) * 100);
        }}
        className="h-full w-full object-contain"
      />

      {/* Big play button while paused */}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause' : 'Play'}
        className={`absolute left-1/2 top-1/2 grid size-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white shadow-2xl ring-1 ring-white/20 backdrop-blur-md transition duration-300 hover:scale-105 hover:bg-black/60 ${playing ? 'pointer-events-none scale-90 opacity-0' : 'opacity-100'}`}
      >
        <svg viewBox="0 0 24 24" className="ml-1 size-7" fill="currentColor" aria-hidden>
          <path d="M7 4.5v15l12.5-7.5z" />
        </svg>
      </button>

      {/* Control bar */}
      <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pb-3.5 pt-14 transition-opacity duration-300 ${shown ? 'opacity-100' : 'opacity-0'}`}>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(dur)}
          aria-valuenow={Math.round(t)}
          aria-valuetext={`${clock(t)} of ${clock(dur)}`}
          className="group/bar relative flex h-5 cursor-pointer touch-none items-center"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setScrub(true);
            scrubTo(e);
          }}
          onPointerMove={(e) => scrub && scrubTo(e)}
          onPointerUp={() => setScrub(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.stopPropagation();
            if (e.key === 'ArrowLeft') seek(t - 5);
            if (e.key === 'ArrowRight') seek(t + 5);
          }}
        >
          <div className={`relative w-full overflow-hidden rounded-full bg-white/20 transition-all ${scrub ? 'h-[5px]' : 'h-[3px] group-hover/bar:h-[5px]'}`}>
            <div className="absolute inset-y-0 left-0 bg-white/25" style={{width: `${buffered}%`}} />
            <div className="absolute inset-y-0 left-0 bg-white" style={{width: `${p}%`}} />
          </div>
          <div className={`absolute size-3 -translate-x-1/2 rounded-full bg-white shadow transition-transform ${scrub ? 'scale-100' : 'scale-0 group-hover/bar:scale-100'}`} style={{left: `${p}%`}} />
        </div>
        <div className="mt-1.5 flex items-center gap-1 text-white">
          <CtrlBtn label={playing ? 'Pause' : 'Play'} onClick={toggle}>
            {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none" /> : <path d="M7.5 5v14l11-7z" fill="currentColor" stroke="none" />}
          </CtrlBtn>
          <CtrlBtn label={muted ? 'Unmute' : 'Mute'} onClick={() => vid.current && (vid.current.muted = !vid.current.muted)}>
            <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none" />
            {muted ? <path d="m16 9.5 5 5m0-5-5 5" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />}
          </CtrlBtn>
          <span className="ml-1 text-[12px] font-medium tabular-nums text-white/85">
            {clock(t)} <span className="text-white/45">/ {clock(dur)}</span>
          </span>
          <span className="flex-1" />
          <CtrlBtn label="Full screen" onClick={full}>
            <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />
          </CtrlBtn>
        </div>
      </div>
    </div>
  );
}

const CtrlBtn = ({label, onClick, children}: {label: string; onClick: () => void; children: React.ReactNode}) => (
  <button type="button" aria-label={label} title={label} onClick={onClick} className="grid size-8 place-items-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white">
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  </button>
);

/* ───────────────────────── Panel ───────────────────────── */

function Panel({video, current, ui, duration, onPick}: {video: Video; current?: VideoFile; ui: NicheUi; duration?: number; onPick: (f: VideoFile) => void}) {
  const [tab, setTab] = useState<Tab>('changes');
  const {script, research} = useMemo(() => parseScript(video.script), [video.script]);
  const version = current ? versionFromFile(current.file) : undefined;
  const lookName = current ? lookFromFile(current.file) : video.theme;
  const format = video.options?.format && video.options.format !== 'auto' ? video.options.format : undefined;
  const meta = [format, video.language === 'english' ? 'English' : video.language ? 'Hinglish' : undefined, lookName && lookName !== 'auto' ? `${lookName} look` : undefined, duration ? clock(duration) : undefined].filter(Boolean);
  const tabs = TABS.filter((t) => (t !== 'research' || research) && (t !== 'rating' || current));
  const pending = video.revisions?.filter((r) => r.status === 'pending').length ?? 0;
  // "Fix" on the rating card drops that fix into the Changes composer.
  const [seed, setSeed] = useState<{text: string; n: number}>({text: '', n: 0});
  const takeFix = (text: string) => {
    setTab('changes');
    setSeed((p) => ({text, n: p.n + 1}));
  };

  return (
    <aside className="border-t border-line bg-canvas lg:order-first lg:overflow-y-auto lg:border-r lg:border-t-0">
      <div className="px-5 pb-20 pt-6 sm:px-8 lg:pt-7">
        {/* Header */}
        <header className="rise">
          <div className="flex items-center justify-between gap-3 text-[12.5px]">
            <Link href="/reels" className="-ml-1 inline-flex items-center gap-1 rounded-full px-1 py-0.5 text-fg-4 transition hover:text-fg">
              <IconBack className="size-3.5" />
              Reels
            </Link>
            <span className="text-fg-5" title={new Date(video.createdAt).toLocaleString()}>
              Made {ago(video.createdAt)}
            </span>
          </div>
          <h1 className="display mt-4 text-[26px] leading-[1.12] text-fg balance sm:text-[28px]">{video.title}</h1>
          {meta.length > 0 && (
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-fg-3">
              {meta.map((m, i) => (
                <span key={m} className="flex items-center gap-2">
                  {i > 0 && <span className="size-[3px] rounded-full bg-fg-5" />}
                  {m![0].toUpperCase() + m!.slice(1)}
                </span>
              ))}
            </p>
          )}
        </header>

        {/* Status and the main action */}
        <div className="mt-6 space-y-3">
          {busy(video.status) || video.status === 'failed' || video.status === 'cancelled' ? <Progress video={video} ui={ui} /> : null}
          {current && <Actions video={video} current={current} version={version} ui={ui} primary={video.status === 'ready'} />}
          {current && <RatingSummary video={video} version={version} ui={ui} onOpen={() => setTab('rating')} />}
        </div>

        {/* Tabs */}
        <nav className="sticky top-0 z-10 -mx-5 mt-8 bg-canvas/85 px-5 py-2 backdrop-blur-xl sm:-mx-8 sm:px-8" aria-label="Reel sections">
          <div role="tablist" className="flex gap-1 rounded-full bg-fill p-1">
            {tabs.map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-[13px] capitalize transition ${tab === t ? 'bg-surface font-medium text-fg shadow-sm ring-1 ring-line' : 'text-fg-4 hover:text-fg-2'}`}
              >
                {t}
                {t === 'changes' && pending > 0 && <span className={`pulse-dot size-1.5 rounded-full ${ui.accent.dot}`} />}
              </button>
            ))}
          </div>
        </nav>

        <div key={tab} className="rise mt-5">
          {tab === 'changes' && <Changes video={video} ui={ui} onPick={onPick} seed={seed} />}
          {tab === 'rating' && current && <RatingCard video={video} version={version} ui={ui} onFix={video.id.startsWith('j') ? takeFix : undefined} />}
          {tab === 'script' && <Script text={script} />}
          {tab === 'research' && research && <Research r={research} ideaId={video.ideaId} />}
          {tab === 'details' && <Details video={video} />}
        </div>
      </div>
    </aside>
  );
}

function Actions({video, current, version, ui, primary}: {video: Video; current: VideoFile; version?: string; ui: NicheUi; primary: boolean}) {
  const sent = video.telegram?.filter((s) => String(s.version) === version).at(-1);
  return (
    <div>
      <div className="flex gap-2">
        <a
          href={fileUrl(current, true)}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-[14.5px] font-semibold transition active:scale-[0.98] ${primary ? `${ui.accent.solid} ${ui.accent.solidHover} shadow-lg shadow-black/10` : 'border border-line bg-surface text-fg hover:border-line-strong elev'}`}
        >
          <IconDownload className="size-4" />
          Download{version ? ` v${version}` : ''}
          <span className={`text-[12px] font-medium tabular-nums ${primary ? 'opacity-60' : 'text-fg-4'}`}>· {mb(current.size)}</span>
        </a>
        {video.id.startsWith('j') && Number(version) > 0 && <RateButton video={video} version={Number(version)} />}
      </div>
      {sent && (
        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[12px] text-fg-4">
          {sent.ok ? <IconCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" /> : <IconAlert className="size-3.5 text-rose-500" />}
          {sent.ok ? `Sent to Telegram ${ago(sent.at)}` : 'Telegram send failed'}
        </p>
      )}
    </div>
  );
}

type RatingT = NonNullable<Video['rating']>[number];
const SCORE_LABEL: [keyof RatingT['scores'], string][] = [['hook', 'Hook'], ['story', 'Story'], ['visuals', 'Visuals'], ['pacing', 'Pacing'], ['clarity', 'Clarity'], ['polish', 'Polish']];
const VERDICT: Record<RatingT['verdict'], {label: string; tone: string}> = {
  post: {label: 'Post it', tone: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'},
  'fix first': {label: 'Fix first', tone: 'bg-amber-500/14 text-amber-700 dark:text-amber-300'},
  "don't post": {label: "Don't post", tone: 'bg-rose-500/12 text-rose-700 dark:text-rose-300'},
};
const scoreTone = (v: number) => (v >= 8 ? 'bg-emerald-500' : v >= 6 ? 'bg-amber-500' : 'bg-rose-500');

// One quiet line above the tabs: score, verdict, the critic's one-liner. The full rating lives in the Rating tab.
function RatingSummary({video, version, ui, onOpen}: {video: Video; version?: string; ui: NicheUi; onOpen: () => void}) {
  const v = Number(version ?? 0);
  const r = video.rating?.find((x) => x.version === v);
  const st = video.ratingState?.version === v ? video.ratingState : undefined;
  if (!r)
    return st?.status === 'rating' ? (
      <p className="flex items-center gap-2 px-1 text-[12.5px] text-fg-4">
        <span className={`pulse-dot size-1.5 rounded-full ${ui.accent.dot}`} />
        Rating v{v} honestly… 2–4 minutes
      </p>
    ) : null;
  const vd = VERDICT[r.verdict] ?? VERDICT['fix first'];
  return (
    <button type="button" onClick={onOpen} className="panel group flex w-full items-center gap-3.5 rounded-[20px] px-4 py-3 text-left transition hover:border-line-strong">
      <span className="display shrink-0 text-[28px] leading-none tabular-nums text-fg">
        {r.overall.toFixed(1)}
        <span className="text-[12px] font-medium text-fg-5">/10</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${vd.tone}`}>{vd.label}</span>
          <span className="text-[11px] text-fg-5">v{v}{st?.status === 'rating' ? ' · re-rating…' : ''}</span>
        </span>
        {r.oneLine && <span className="mt-1 line-clamp-1 text-[12.5px] text-fg-3">{r.oneLine}</span>}
      </span>
      <span className="shrink-0 text-[12px] text-fg-4 transition group-hover:text-fg">
        {r.fixes.length ? `${r.fixes.length} fixes` : 'Details'} ›
      </span>
    </button>
  );
}

// Honest critic score for the version on screen (a separate Claude run rates every render: scripts/rate-reel.mjs).
function RatingCard({video, version, ui, onFix}: {video: Video; version?: string; ui: NicheUi; onFix?: (text: string) => void}) {
  const [open, setOpen] = useState(true);
  const v = Number(version ?? 0);
  const r = video.rating?.find((x) => x.version === v);
  const st = video.ratingState?.version === v ? video.ratingState : undefined;
  if (!r) {
    if (st?.status === 'rating')
      return (
        <div className="panel flex items-center gap-3 rounded-[20px] p-4 text-[13px] text-fg-3">
          <span className={`pulse-dot size-2 rounded-full ${ui.accent.dot}`} />
          Rating v{v} honestly… takes 2–4 minutes
        </div>
      );
    return (
      <div className="panel flex flex-wrap items-center gap-3 rounded-[20px] p-4">
        <p className="min-w-0 flex-1 text-[13px] text-fg-3">{st?.status === 'failed' ? `The rating for v${v} didn't finish (${st.error ?? 'unknown error'}).` : `v${v} has no honest rating yet.`}</p>
        {v > 0 && video.id.startsWith('j') && <span className="text-[12px] text-fg-4">Tap Rate above to score it.</span>}
      </div>
    );
  }
  const vd = VERDICT[r.verdict] ?? VERDICT['fix first'];
  const fixText = (f: RatingT['fixes'][number]) => `${f.where}: ${f.fix}`;
  // While a version is being made (queued, building, rendering, auto-fix), fixes can't be sent: they'd pile onto a reel mid-build.
  const locked = busy(video.status);
  const lockedWhy = 'Wait until the version being made is finished';
  return (
    <section className="panel rounded-[20px] p-4" aria-label={`Rating for v${v}`}>
      <div className="flex items-start gap-4">
        <p className="display shrink-0 text-[40px] leading-none tabular-nums text-fg">
          {r.overall.toFixed(1)}
          <span className="text-[15px] font-medium text-fg-5">/10</span>
        </p>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${vd.tone}`}>{vd.label}</span>
            <span className="flex items-center gap-2 text-[11px] text-fg-5" title={new Date(r.at).toLocaleString()}>
              Honest rating · v{v}
              {st?.status === 'rating' && <span className="text-fg-4">· re-rating…</span>}
            </span>
          </div>
          {r.oneLine && <p className="mt-2 text-[13px] leading-snug text-fg-2">“{r.oneLine}”</p>}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-x-4 gap-y-3">
        {SCORE_LABEL.map(([k, label]) => (
          <div key={k}>
            <div className="flex items-baseline justify-between text-[11.5px]">
              <span className="text-fg-4">{label}</span>
              <span className="font-semibold tabular-nums text-fg">{r.scores[k]}</span>
            </div>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-fill-strong">
              <div className={`h-full rounded-full ${scoreTone(r.scores[k])}`} style={{width: `${r.scores[k] * 10}%`}} />
            </div>
          </div>
        ))}
      </div>

      {(r.changes?.better?.length || r.changes?.worse?.length) ? (
        <details className="group/since mt-4 space-y-1.5 border-t border-line pt-3 text-[12.5px] leading-snug">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[12.5px] font-semibold text-fg [&::-webkit-details-marker]:hidden">
            What changed since v{v - 1}
            <span className="text-[11.5px] font-normal text-fg-4">
              {(r.changes?.better?.length ?? 0) > 0 && <span className="text-emerald-600 dark:text-emerald-400">↑{r.changes!.better!.length}</span>}
              {(r.changes?.worse?.length ?? 0) > 0 && <span className="ml-1.5 text-rose-600 dark:text-rose-400">↓{r.changes!.worse!.length}</span>}
            </span>
          </summary>
          {(r.changes?.better ?? []).map((x, i) => (
            <p key={`b${i}`} className="flex gap-2 text-fg-2">
              <span className="shrink-0 font-semibold text-emerald-600 dark:text-emerald-400">↑</span>
              {x}
            </p>
          ))}
          {(r.changes?.worse ?? []).map((x, i) => (
            <p key={`w${i}`} className="flex gap-2 text-fg-2">
              <span className="shrink-0 font-semibold text-rose-600 dark:text-rose-400">↓</span>
              {x}
            </p>
          ))}
        </details>
      ) : null}

      {r.fixes.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-[12.5px] font-semibold text-fg" aria-expanded={open}>
            Top fixes
            <svg viewBox="0 0 24 24" className={`size-3.5 text-fg-4 transition ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {open && (
            <>
              <ol className="mt-2.5 space-y-3">
                {r.fixes.map((f, i) => (
                  <li key={i} className="flex gap-2.5 text-[12.5px] leading-snug">
                    <span className="mt-px grid size-[18px] shrink-0 place-items-center rounded-full bg-fill-strong text-[10.5px] font-semibold tabular-nums text-fg-3">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-fg-2">
                        <span className="font-mono text-[11.5px] text-fg-4">{f.where}</span> · {f.problem}
                      </p>
                      <p className="mt-1 text-fg-4">→ {f.fix}</p>
                    </div>
                    {onFix && (
                      <button
                        type="button"
                        disabled={locked}
                        title={locked ? lockedWhy : undefined}
                        onClick={() => onFix(fixText(f))}
                        className="h-6 shrink-0 self-start rounded-full border border-line px-2.5 text-[11px] text-fg-3 transition hover:border-line-strong hover:bg-fill hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-transparent disabled:hover:text-fg-3"
                      >
                        Fix
                      </button>
                    )}
                  </li>
                ))}
              </ol>
              {onFix && r.fixes.length > 1 && (
                <button
                  type="button"
                  disabled={locked}
                  title={locked ? lockedWhy : undefined}
                  onClick={() => onFix(r.fixes.map(fixText).join('\n'))}
                  className={`mt-3.5 w-full rounded-full py-2 text-[12.5px] font-semibold transition ${ui.accent.soft} ${ui.accent.text} hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {locked ? `Fix all: wait until ${video.latest ? `v${Number(versionFromFile(video.latest.file) ?? 0) + 1}` : 'the reel'} is ready` : `Fix all ${r.fixes.length} in v${v + 1}`}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}

function Progress({video, ui}: {video: Video; ui: NicheUi}) {
  const failed = video.status === 'failed';
  if (video.status === 'cancelled')
    return (
      <div className="panel rounded-[20px] border p-4">
        <p className="flex items-center gap-2 text-[13.5px] font-semibold text-fg">
          <IconX className="size-4 text-fg-4" />
          Cancelled
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-fg-3">You stopped this reel before its first version. {video.ideaId ? 'Its idea is back at "Script ready", so you can make it again from there.' : 'Paste the script again to make it.'}</p>
      </div>
    );
  const idx = STEPS.findIndex((s) => s.id === video.status);
  const pct = pctOf(video);
  const next = video.latest ? Number(versionFromFile(video.latest.file) ?? 0) + 1 : 1;
  return (
    <div className={`rounded-[20px] border p-4 ${failed ? 'border-rose-400/30 bg-rose-500/[0.06]' : 'panel'}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13.5px] font-semibold text-fg">{failed ? 'Something went wrong' : video.latest ? `Making v${next}` : 'Making your reel'}</p>
        {!failed && video.updatedAt && <span className="text-[11.5px] text-fg-5">updated {ago(video.updatedAt)}</span>}
      </div>

      {!failed && (
        <ol className="mt-4 flex items-start">
          {STEPS.map((s, i) => {
            const done = i < idx;
            const now = i === idx;
            return (
              <li key={s.id} className="relative flex flex-1 flex-col items-center">
                {i > 0 && <span className={`absolute left-[calc(-50%+14px)] right-[calc(50%+14px)] top-[9px] h-[2px] rounded-full ${done || now ? ui.accent.dot : 'bg-fill-strong'}`} />}
                <span className={`relative z-[1] grid size-5 place-items-center rounded-full ${done ? `${ui.accent.solid}` : now ? `bg-surface ring-2 ${ui.accent.ring}` : 'bg-fill-strong'}`}>
                  {done ? <IconCheck className="size-3" /> : now ? <span className={`pulse-dot size-2 rounded-full ${ui.accent.dot}`} /> : null}
                </span>
                <span className={`mt-1.5 text-[10.5px] ${now ? 'font-semibold text-fg' : done ? 'text-fg-3' : 'text-fg-5'}`}>{s.label}</span>
              </li>
            );
          })}
        </ol>
      )}

      <p className={`mt-4 flex items-start gap-2 text-[13px] leading-relaxed ${failed ? 'text-rose-700 dark:text-rose-200' : 'text-fg-2'}`}>
        {failed && <IconAlert className="mt-0.5 size-3.5 shrink-0" />}
        <span className="min-w-0 flex-1">{stageText(video)}</span>
        {pct != null && <span className="shrink-0 font-semibold tabular-nums text-fg">{pct}%</span>}
      </p>
      {pct != null && (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-fill-strong">
          <div className={`h-full rounded-full ${ui.accent.dot} transition-[width] duration-700`} style={{width: `${pct}%`}} />
        </div>
      )}
      {!failed && video.id.startsWith('j') && <CancelReel video={video} />}
    </div>
  );
}

// Ask the critic for an honest rating of this version now (2–4 minutes; the card updates by itself).
function RateButton({video, version}: {video: Video; version: number}) {
  const {refresh} = useVideos();
  const [starting, setStarting] = useState(false);
  const st = video.ratingState;
  const rating = st?.status === 'rating' && Date.now() - Date.parse(st.at) < 20 * 60000;
  const rated = video.rating?.some((x) => x.version === version);
  const go = async () => {
    setStarting(true);
    const res = await fetch(`/api/videos/${video.id}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({action: 'rate', version})});
    const data = await res.json().catch(() => ({}));
    setStarting(false);
    if (!res.ok) alert(data.error ?? 'Could not start the rating');
    refresh?.();
  };
  return (
    <button
      type="button"
      disabled={starting || rating}
      onClick={go}
      title={rating ? `Rating v${st!.version}… (2–4 minutes)` : `Ask the critic for an honest score of v${version}`}
      className="flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-5 py-3.5 text-[14px] font-semibold text-fg transition elev hover:border-line-strong active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden>
        <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
      </svg>
      {starting ? 'Starting…' : rating ? 'Rating…' : rated ? 'Rate again' : 'Rate'}
    </button>
  );
}

// Stop whatever is being made, at any step (asks once). A reel with an earlier version keeps it.
export function CancelReel({video, onDone}: {video: Pick<Video, 'id'> & {latest?: VideoFile | null}; onDone?: () => void}) {
  const {refresh} = useVideos();
  const [confirm, setConfirm] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [msg, setMsg] = useState('');
  const keep = video.latest ? versionFromFile(video.latest.file) : null;
  const stop = async () => {
    setStopping(true);
    setMsg('');
    const res = await fetch(`/api/videos/${video.id}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({action: 'cancel'})});
    const data = await res.json().catch(() => ({}));
    setStopping(false);
    if (!res.ok) return setMsg(data.error ?? 'Could not cancel');
    setConfirm(false);
    refresh?.();
    onDone?.();
  };
  return confirm ? (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
      <span className="min-w-0 flex-1 text-[12.5px] text-fg-2">{keep ? `Stop these changes? v${keep} stays as it is.` : video.latest === null ? 'Stop making this reel? A version that is already finished stays.' : 'Stop making this reel? Nothing has been rendered yet.'}</span>
      <button type="button" disabled={stopping} onClick={stop} className="rounded-full bg-rose-600 px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50">
        {stopping ? 'Stopping…' : 'Stop'}
      </button>
      <button type="button" onClick={() => setConfirm(false)} className="px-2 text-[12.5px] text-fg-4 hover:text-fg">
        Keep going
      </button>
      {msg && <p className="w-full text-[12px] text-rose-600 dark:text-rose-300">{msg}</p>}
    </div>
  ) : (
    <button type="button" onClick={() => setConfirm(true)} className="mt-4 flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] font-medium text-fg-3 transition hover:border-rose-400/40 hover:text-rose-600 dark:hover:text-rose-300">
      <IconX className="size-3.5" />
      {keep ? 'Cancel changes' : 'Cancel reel'}
    </button>
  );
}

/* ───────────────────────── Tabs ───────────────────────── */

// A change request in the history: first 3 lines, the rest behind "Show all".
function HistoryNote({text}: {text: string}) {
  const [open, setOpen] = useState(false);
  const long = text.length > 180 || text.split('\n').length > 3;
  return (
    <div className="mt-1.5 rounded-xl rounded-tl-sm bg-fill px-3 py-2 text-[13px] leading-relaxed text-fg-2">
      <p className={`whitespace-pre-line ${long && !open ? 'line-clamp-3' : ''}`}>{text}</p>
      {long && (
        <button type="button" onClick={() => setOpen((o) => !o)} className="mt-1 text-[11.5px] font-medium text-fg-4 transition hover:text-fg">
          {open ? 'Show less' : 'Show all'}
        </button>
      )}
    </div>
  );
}

function Changes({video, ui, onPick, seed}: {video: Video; ui: NicheUi; onPick: (f: VideoFile) => void; seed?: {text: string; n: number}}) {
  const {refresh} = useVideos();
  const [note, setNote] = useState(seed?.text ?? '');
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!seed?.n) return;
    setNote((n) => (n.trim() && !n.includes(seed.text) ? `${n.trim()}\n${seed.text}` : seed.text));
    requestAnimationFrame(() => box.current?.focus());
  }, [seed?.n, seed?.text]);
  const isJob = video.id.startsWith('j');
  const revisions = video.revisions ?? [];
  const fileOf = (v: number) => video.versions.find((f) => versionFromFile(f.file) === String(v));

  const send = async () => {
    if (note.trim().length < 3 || sending) return;
    setSending(true);
    setMsg('');
    const res = await fetch(`/api/videos/${video.id}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({note})});
    const data = await res.json().catch(() => ({}));
    setSending(false);
    if (!res.ok) return setMsg(data.error ?? 'Could not send');
    setNote('');
    refresh();
  };

  // Newest first: each request, then the first cut. Request n makes version n + 1.
  const history = [
    ...revisions.map((r, i) => ({kind: 'change' as const, note: r.note, at: r.at, done: r.status === 'done', v: i + 2, auto: Boolean(r.auto)})).reverse(),
    {kind: 'first' as const, note: '', at: video.createdAt, done: Boolean(fileOf(1)), v: 1, auto: false},
  ];

  return (
    <div>
      {isJob ? (
        <div>
          <div className={`rounded-[20px] border border-line bg-surface transition elev ${ui.accent.focus}`}>
            <textarea
              ref={box}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send();
              }}
              rows={3}
              placeholder="What should change in the next version?"
              className="block w-full resize-none bg-transparent px-4 pt-3.5 text-[14.5px] leading-relaxed text-fg outline-none placeholder:text-fg-5 focus-visible:outline-none"
            />
            <div className="flex items-center justify-between gap-2 px-2 pb-2 pl-4">
              <span className="hidden text-[11px] text-fg-5 sm:inline">Ctrl + Enter to send</span>
              <span className="sm:hidden" />
              <button
                type="button"
                onClick={send}
                disabled={note.trim().length < 3 || sending}
                className={`flex h-8 items-center gap-1.5 rounded-full pl-3 pr-3.5 text-[13px] font-semibold transition disabled:bg-fill disabled:text-fg-5 ${ui.accent.solid} ${ui.accent.solidHover}`}
              >
                {sending ? <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <IconSend className="size-3.5" />}
                Request
              </button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setNote((n) => (n.trim() ? `${n.trim().replace(/\.$/, '')}. ${q}` : q));
                  box.current?.focus();
                }}
                className="rounded-full border border-line px-3 py-1.5 text-[12px] text-fg-3 transition hover:border-line-strong hover:bg-fill hover:text-fg"
              >
                + {q}
              </button>
            ))}
          </div>
          {msg && <p className="mt-2 text-[12.5px] text-rose-600 dark:text-rose-300">{msg}</p>}
        </div>
      ) : (
        <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-[13px] text-fg-4 elev">This reel was made in the studio, not the app, so changes can&apos;t be requested here.</p>
      )}

      <h3 className="mb-1 mt-8 text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-5">History</h3>
      <ol>
        {history.map((h, i) => {
          const f = fileOf(h.v);
          const last = i === history.length - 1;
          return (
            <li key={`${h.kind}-${h.at}`} className="relative flex gap-3.5 pb-5">
              {!last && <span className="absolute bottom-0 left-[11px] top-7 w-px bg-line" />}
              <span className={`relative mt-0.5 grid size-[23px] shrink-0 place-items-center rounded-full text-[10px] font-bold ${h.done ? 'bg-fill-strong text-fg-2' : `${ui.accent.soft} ${ui.accent.text}`}`}>
                {h.done ? `v${h.v}` : <span className={`pulse-dot size-1.5 rounded-full ${ui.accent.dot}`} />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="flex items-center gap-2 text-[13px] font-medium text-fg">
                    {h.kind === 'first' ? 'First cut' : h.done ? `v${h.v} made` : `Working on v${h.v}`}
                    {h.kind === 'change' && h.auto && <span className="rounded-full bg-fill-strong px-2 py-0.5 text-[10.5px] font-semibold text-fg-3">Auto-fix</span>}
                  </p>
                  <span className="shrink-0 text-[11.5px] text-fg-5">{ago(h.at)}</span>
                </div>
                {h.kind === 'change' && <HistoryNote text={h.note} />}
                {f && (
                  <button type="button" onClick={() => onPick(f)} className="mt-1 text-[12px] text-fg-4 transition hover:text-fg">
                    Watch v{h.v} →
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Script({text}: {text: string}) {
  const [copied, setCopied] = useState(false);
  if (!text) return <p className="text-[13px] text-fg-5">No script saved for this reel.</p>;
  const words = text.split(/\s+/).filter(Boolean).length;
  const paras = text.includes('\n') ? text.split(/\n{2,}/) : sentencesInto(text, 3);
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-[12px] text-fg-4">
          {words} words
        </p>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(text).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1500)))}
          className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[12px] text-fg-3 transition hover:border-line-strong hover:text-fg"
        >
          {copied ? <IconCheck className="size-3.5" /> : <IconClipboard className="size-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="space-y-4 text-[15px] text-fg-2 read">
        {paras.map((p, i) => (
          <p key={i} className={i === 0 ? 'text-[16.5px] font-medium text-fg' : ''}>
            {p.trim()}
          </p>
        ))}
      </div>
    </div>
  );
}

type ResearchData = {event?: string; when?: string; companies: string[]; sources: string[]; caveats: string[]; uncertain: string[]; other: [string, string][]};

function Research({r, ideaId}: {r: ResearchData; ideaId?: string}) {
  const [all, setAll] = useState(false);
  const care = [...r.caveats, ...r.uncertain];
  return (
    <div className="space-y-7">
      {r.event && (
        <section>
          <Label>What happened{r.when ? ` · ${r.when}` : ''}</Label>
          <p className="text-[14px] text-fg-2 read">{r.event}</p>
          {r.companies.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.companies.map((c) => (
                <span key={c} className="rounded-full bg-fill px-2.5 py-1 text-[12px] font-medium text-fg-2">
                  {c}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {(r.caveats.length > 0 || r.uncertain.length > 0) && (
        <section className="rounded-[18px] border border-amber-500/25 bg-amber-500/[0.06] p-4">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-amber-800 dark:text-amber-200">
            <IconAlert className="size-3.5" />
            Handle with care
          </p>
          <ul className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-fg-2">
            {(all ? care : care.slice(0, 3)).map((c, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-[9px] size-1 shrink-0 rounded-full bg-amber-500" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
          {care.length > 3 && (
            <button type="button" onClick={() => setAll(!all)} className="mt-3 text-[12.5px] font-medium text-amber-800 hover:underline dark:text-amber-200">
              {all ? 'Show less' : `Show all ${care.length}`}
            </button>
          )}
        </section>
      )}

      {r.sources.length > 0 && (
        <section>
          <Label>Sources · {r.sources.length}</Label>
          <ul className="divide-y divide-line overflow-hidden rounded-[18px] border border-line bg-surface elev">
            {r.sources.map((u) => {
              const s = sourceOf(u);
              return (
                <li key={u}>
                  <a href={u} target="_blank" rel="noreferrer noopener" className="group flex items-center gap-3 px-4 py-3 transition hover:bg-fill">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-fill-strong text-[11px] font-bold uppercase text-fg-3">{s.host[0]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-fg">{s.title}</span>
                      <span className="block truncate text-[11.5px] text-fg-4">{s.host}</span>
                    </span>
                    <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-fg-5 transition group-hover:text-fg" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M7 17 17 7M9 7h8v8" />
                    </svg>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {r.other.map(([k, v]) => (
        <section key={k}>
          <Label>{k}</Label>
          <p className="text-[13.5px] text-fg-2 read">{v}</p>
        </section>
      ))}

      {ideaId && (
        <Link href={`/ideas/${ideaId}`} className="flex items-center justify-between rounded-[18px] border border-line px-4 py-3 text-[13px] text-fg-2 transition hover:border-line-strong hover:text-fg">
          Open the idea this reel came from
          <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}

function Details({video}: {video: Video}) {
  const o = video.options;
  const tiles: [string, string | undefined][] = [
    ['Reel type', o?.format],
    ['Length', o?.length === 'auto' ? 'Auto' : o?.length ? `~${o.length} s` : undefined],
    ['Language', video.language],
    ['Look', video.theme],
    ['Voice', o?.voice?.replace('ai-', 'AI ')],
    ['Music', o?.music],
    ['Face', o?.face],
    ['Extra looks', o?.variants?.length ? o.variants.join(', ') : undefined],
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2">
        {tiles
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-line bg-surface px-3.5 py-3 elev">
              <p className="text-[11px] text-fg-4">{k}</p>
              <p className="mt-0.5 truncate text-[14px] font-medium capitalize text-fg">{v}</p>
            </div>
          ))}
      </div>
      {o?.notes && (
        <div>
          <Label>Your notes for this reel</Label>
          <p className="text-[13.5px] text-fg-2 read">{o.notes}</p>
        </div>
      )}
      {video.project && <p className="text-[12px] text-fg-5">Project folder: {video.project}</p>}
      {video.notes?.trim() && (
        <details className="group rounded-[18px] border border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[13px] font-medium text-fg-2 hover:text-fg">
            Editor&apos;s log
            <span className="text-fg-5 transition group-open:rotate-90">›</span>
          </summary>
          <div className="max-h-[420px] overflow-y-auto whitespace-pre-wrap border-t border-line px-4 py-3 font-mono text-[11.5px] leading-relaxed text-fg-3">{video.notes}</div>
        </details>
      )}
    </div>
  );
}

/* ───────────────────────── Bits ───────────────────────── */

const Kbd = ({children}: {children: React.ReactNode}) => <kbd className="rounded-md border border-line bg-surface/70 px-1.5 py-0.5 font-sans text-[10.5px] text-fg-4">{children}</kbd>;

const Label = ({children}: {children: React.ReactNode}) => <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-5">{children}</h3>;

function Ring({pct, hex, size}: {pct: number; hex: string; size: number}) {
  const r = size / 2 - 4;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid place-items-center" style={{width: size, height: size}}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={4} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={hex} strokeWidth={4} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} className="transition-[stroke-dashoffset] duration-700" />
      </svg>
      <span className="absolute text-[14px] font-semibold tabular-nums text-white">{pct}%</span>
    </span>
  );
}

function Skeleton() {
  return (
    <div className="grid lg:h-[calc(100dvh-56px)] lg:grid-cols-[460px_minmax(0,1fr)] xl:grid-cols-[500px_minmax(0,1fr)]">
      <div className="grid place-items-center p-6 lg:order-last">
        <div className="shimmer aspect-[9/16] h-[70vh] max-w-full rounded-[30px] bg-surface" />
      </div>
      <div className="space-y-4 border-r border-line p-8">
        <div className="shimmer h-4 w-16 rounded bg-surface" />
        <div className="shimmer h-16 w-5/6 rounded-lg bg-surface" />
        <div className="shimmer h-12 rounded-full bg-surface" />
        <div className="shimmer h-40 rounded-2xl bg-surface" />
      </div>
    </div>
  );
}

const pctOf = (v: Video) => (v.status === 'rendering' && v.progress != null ? Math.round(v.progress * 100) : null);

// The engine's stage line, minus a percentage we already show.
const stageText = (v: Video) => {
  if (v.status === 'failed') return v.error ?? v.stage ?? 'The build failed.';
  const s = (v.stage || 'Waiting for the engine…').replace(/\s*[·:-]?\s*\d+\s*%\s*$/, '').trim();
  return s || 'Rendering';
};

// The app saves the idea's research under the script, after a "---" line.
function parseScript(raw?: string): {script: string; research: ResearchData | null} {
  if (!raw?.trim()) return {script: '', research: null};
  const [main, ...rest] = raw.split(/\n-{3,}\n/);
  const tail = rest.join('\n');
  if (!tail.trim()) return {script: main.trim(), research: null};
  const r: ResearchData = {companies: [], sources: [], caveats: [], uncertain: [], other: []};
  for (const line of tail.split('\n')) {
    const m = /^([A-Z][\w ]*?)(?:\s*\(([^)]*)\))?:\s+(.*)$/.exec(line.trim());
    if (!m) continue;
    const [, key, paren, value] = m;
    const k = key.toLowerCase();
    if (k === 'idea') continue;
    else if (k === 'event') (r.event = value), (r.when = paren);
    else if (k === 'companies') r.companies = value.split(/,\s*/).filter(Boolean);
    else if (k === 'sources') r.sources = value.split(/\s+·\s+/).filter((u) => /^https?:\/\//.test(u));
    else if (k === 'caveats') r.caveats = value.split(/;\s+/).filter(Boolean).map(cap);
    else if (k === 'still uncertain') r.uncertain = value.split(/;\s+/).filter(Boolean).map(cap);
    else r.other.push([key, value]);
  }
  return {script: main.trim(), research: r};
}

const cap = (x: string) => x[0].toUpperCase() + x.slice(1);

// "https://www.livemint.com/industry/.../mumbai-ahmedabad-bullet-train-cost-11795.html" → readable title + host.
function sourceOf(u: string) {
  try {
    const url = new URL(u);
    const host = url.hostname.replace(/^www\./, '');
    const segs = url.pathname.split('/').filter(Boolean).map((s) => decodeURIComponent(s));
    const slug = [...segs].reverse().find((s) => /[a-z]-[a-z]/i.test(s) && s.length > 12) ?? segs.at(-1) ?? host;
    const words = slug
      .replace(/\.(html?|php|aspx?)$/i, '')
      .replace(/^amp-/, '')
      .split(/[-_]+/)
      .filter((w) => !/^\d{5,}$/.test(w) && !/^article$/i.test(w) && !/^amp$/i.test(w));
    const t = words.join(' ').replace(/\brs\b/gi, 'Rs').trim();
    return {host, title: t ? t[0].toUpperCase() + t.slice(1) : host};
  } catch {
    return {host: u, title: u};
  }
}

// One long paragraph reads badly: break it every few sentences.
function sentencesInto(text: string, per: number) {
  const s = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? [text];
  const out: string[] = [];
  for (let i = 0; i < s.length; i += per) out.push(s.slice(i, i + per).join(''));
  return out;
}
