import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Player, type PlayerRef} from '@remotion/player';
import {REELS, type ReelEntry} from '../src/reels';
import {THEMES, type ThemeName} from '../templates/theme';
import {fileUrl, post, sizeMb, useJobs, useProjects, when, type Job, type LogoEntry, type Project} from './api';

const THEME_NAMES = Object.keys(THEMES) as ThemeName[];
const FPS = 30;
const fmt = (frames: number) => `${Math.floor(frames / FPS / 60)}:${String(Math.round((frames / FPS) % 60)).padStart(2, '0')}`;

type View = {kind: 'reel'; compId: string} | {kind: 'logos'};

export const App: React.FC = () => {
  const jobs = useJobs();
  const projects = useProjects(jobs);
  const [view, setView] = useState<View>({kind: 'reel', compId: REELS[REELS.length - 2]?.compId ?? REELS[0].compId});
  const reel = view.kind === 'reel' ? REELS.find((r) => r.compId === view.compId)! : null;
  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          Reel <span>Studio</span>
        </div>
        <nav className="nav">
          <h4>Reels</h4>
          {[...REELS].reverse().map((r) => (
            <button key={r.compId} className={`navItem ${view.kind === 'reel' && view.compId === r.compId ? 'on' : ''}`} onClick={() => setView({kind: 'reel', compId: r.compId})}>
              {r.title}
              {r.variant && <span className="badge">{r.variant}</span>}
              <small>
                {r.project} · {fmt(r.frames)} · {r.scenes.length} scenes
              </small>
            </button>
          ))}
          <h4>Library</h4>
          <button className={`navItem ${view.kind === 'logos' ? 'on' : ''}`} onClick={() => setView({kind: 'logos'})}>
            Logos
          </button>
        </nav>
        <JobsPanel jobs={jobs} />
      </aside>
      <main className="main">
        {reel ? <ReelView key={reel.compId} reel={reel} project={projects.find((p) => p.project === reel.project)} jobs={jobs} /> : <LogosView jobs={jobs} />}
      </main>
    </div>
  );
};

const JobsPanel: React.FC<{jobs: Job[]}> = ({jobs}) => (
  <div className="jobs">
    <h4>
      Jobs
      {jobs.some((j) => j.status === 'done' || j.status === 'failed') && (
        <a href="#" onClick={(e) => (e.preventDefault(), post('/api/jobs/clear', {}))}>
          clear
        </a>
      )}
    </h4>
    {jobs.length === 0 && <div className="hint">No jobs yet.</div>}
    {[...jobs].reverse().map((j) => (
      <div key={j.id} className={`job ${j.status}`}>
        <div className="t">
          {j.status === 'running' ? '⏳ ' : j.status === 'done' ? '✅ ' : j.status === 'failed' ? '❌ ' : '🕒 '}
          {j.label}
        </div>
        <div className="m">{j.message}</div>
        {(j.status === 'running' || j.status === 'done') && (
          <div className="bar">
            <i style={{width: `${Math.round(j.progress * 100)}%`}} />
          </div>
        )}
      </div>
    ))}
  </div>
);

type Tab = 'preview' | 'storyboard' | 'renders' | 'voice' | 'files';

const ReelView: React.FC<{reel: ReelEntry; project?: Project; jobs: Job[]}> = ({reel, project, jobs}) => {
  const [tab, setTab] = useState<Tab>('preview');
  const [theme, setTheme] = useState<ThemeName>(reel.defaultTheme);
  const [focus, setFocus] = useState<string | null>(null);
  const busy = jobs.some((j) => (j.status === 'running' || j.status === 'queued') && j.params?.project === reel.project);
  const openScene = (id: string) => {
    setFocus(id);
    setTab('preview');
  };
  return (
    <>
      <div className="header">
        <h1>
          {reel.title}
          {reel.variant && <span className="badge">{reel.variant}</span>}
        </h1>
        <div className="meta">
          {reel.project} · {reel.compId} · {fmt(reel.frames)} · {reel.scenes.length} scenes · {reel.scenes.filter((s) => s.kind !== 'V').length} on-camera/split scenes
          {busy && ' · ⏳ job running'}
        </div>
        <div className="row" style={{marginTop: 12}}>
          <label className="check">
            Theme
            <select value={theme} onChange={(e) => setTheme(e.target.value as ThemeName)}>
              {THEME_NAMES.map((t) => (
                <option key={t} value={t}>
                  {t}
                  {t === reel.defaultTheme ? ' (default)' : ''}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="tabs">
        {(['preview', 'storyboard', 'renders', 'voice', 'files'] as Tab[]).map((t) => (
          <button key={t} className={`tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      <div className="body">
        {tab === 'preview' && <PreviewTab reel={reel} theme={theme} focus={focus} setFocus={setFocus} />}
        {tab === 'storyboard' && <StoryboardTab reel={reel} theme={theme} project={project} openScene={openScene} />}
        {tab === 'renders' && <RendersTab reel={reel} theme={theme} project={project} />}
        {tab === 'voice' && <VoiceTab reel={reel} project={project} />}
        {tab === 'files' && <FilesTab reel={reel} project={project} />}
      </div>
    </>
  );
};

const PreviewTab: React.FC<{reel: ReelEntry; theme: ThemeName; focus: string | null; setFocus: (id: string) => void}> = ({reel, theme, focus, setFocus}) => {
  const ref = useRef<PlayerRef>(null);
  const [ids, setIds] = useState(true);
  const [current, setCurrent] = useState(0);
  const inputProps = useMemo(() => ({theme, showSceneIds: ids}), [theme, ids]);
  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    const onFrame = (e: {detail: {frame: number}}) => setCurrent(e.detail.frame);
    p.addEventListener('frameupdate', onFrame);
    return () => p.removeEventListener('frameupdate', onFrame);
  }, []);
  useEffect(() => {
    const s = reel.scenes.find((x) => x.id === focus);
    if (s) ref.current?.seekTo(s.from);
  }, [focus, reel]);
  const active = reel.scenes.find((s) => current >= s.from && current < s.from + s.dur);
  const renderScene = (id: string) => {
    const s = reel.scenes.find((x) => x.id === id)!;
    post('/api/render', {project: reel.project, compId: reel.compId, theme, quality: 'scene', scene: s});
  };
  return (
    <>
      <div className="row">
        <span className="hint">Live preview: plays instantly in the browser, no render needed. Click a scene to jump.</span>
        <label className="check">
          <input type="checkbox" checked={ids} onChange={(e) => setIds(e.target.checked)} /> Scene IDs
        </label>
      </div>
      <div className="previewWrap">
        <div className="player">
          <Player
            ref={ref}
            component={reel.component}
            inputProps={inputProps}
            durationInFrames={reel.frames}
            fps={FPS}
            compositionWidth={1080}
            compositionHeight={1920}
            style={{width: '100%', aspectRatio: '9 / 16'}}
            controls
            acknowledgeRemotionLicense
          />
        </div>
        <div className="scenes">
          {reel.scenes.map((s) => (
            <div key={s.id} className={`scene ${active?.id === s.id ? 'on' : ''}`} onClick={() => setFocus(s.id)}>
              <span className="sid">{s.id}</span> <span className="hint">{fmt(s.from)}</span>
              <span className="kind">{s.kind === 'A' ? 'A-ROLL' : s.kind === 'S' ? 'SPLIT' : 'VISUAL'}</span>
              <div className="line">{s.line.replace(/\*/g, '')}</div>
              {active?.id === s.id && (
                <div className="row" style={{marginTop: 8}}>
                  <button className="btn" onClick={(e) => (e.stopPropagation(), renderScene(s.id))}>
                    Render this scene
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

const StoryboardTab: React.FC<{reel: ReelEntry; theme: ThemeName; project?: Project; openScene: (id: string) => void}> = ({reel, theme, project, openScene}) => {
  const key = `${reel.compId}-${theme}`;
  const shots = project?.storyboards[key] ?? [];
  const make = () =>
    post('/api/storyboard', {
      project: reel.project, compId: reel.compId, theme,
      // ~70% into each scene: animations have landed, captions are mid-line.
      frames: reel.scenes.map((s) => ({id: s.id, frame: s.from + Math.floor(s.dur * 0.7)})),
    });
  return (
    <>
      <div className="row">
        <button className="btn primary" onClick={make}>
          {shots.length ? 'Regenerate storyboard' : 'Generate storyboard'}
        </button>
        <span className="hint">One frame per scene ({reel.scenes.length}) in “{theme}”. About a minute on this PC. Click a frame to open it in the preview.</span>
      </div>
      {shots.length === 0 && <p className="hint">No storyboard for this theme yet.</p>}
      <div className="grid">
        {reel.scenes.map((s) => {
          const shot = shots.find((x) => x.id === s.id);
          if (!shot) return null;
          return (
            <div key={s.id} className="card">
              <img src={fileUrl(reel.project, shot.path, shot.mtime)} onClick={() => openScene(s.id)} />
              <div className="cap">
                <b>{s.id}</b> {s.line.replace(/\*/g, '').slice(0, 70)}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

const RendersTab: React.FC<{reel: ReelEntry; theme: ThemeName; project?: Project}> = ({reel, theme, project}) => {
  const all = [...(project?.renders ?? []), ...(project?.drafts ?? [])].sort((a, b) => b.mtime - a.mtime);
  const [sel, setSel] = useState<string | null>(null);
  const current = all.find((f) => f.path === sel) ?? all[0];
  const render = (quality: 'draft' | 'final') => post('/api/render', {project: reel.project, compId: reel.compId, theme, quality, variant: reel.variant});
  return (
    <>
      <div className="row">
        <button className="btn" onClick={() => render('draft')}>
          Draft render
        </button>
        <button className="btn primary" onClick={() => render('final')}>
          Final render
        </button>
        <span className="hint">
          Draft: half resolution, all CPU cores, scene IDs shown (for review). Final: full quality, saved as the next vN, never overwrites.
        </span>
      </div>
      <div className="previewWrap">
        <div>{current ? <video key={current.path} src={fileUrl(reel.project, current.path, current.mtime)} controls /> : <p className="hint">No renders yet.</p>}</div>
        <div className="list">
          {all.map((f) => (
            <div key={f.path} className={`item ${current?.path === f.path ? 'on' : ''}`} onClick={() => setSel(f.path)}>
              <div className="name">{f.path.replace('renders/', '')}</div>
              <div className="sub">
                {sizeMb(f.size)} · {when(f.mtime)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

type LinesFile = {voice?: string; speed?: number; lines: Record<string, {line: string; say?: string}>};
const VOICES = ['hm_omega', 'hm_psi', 'hf_beta', 'hf_alpha', 'am_michael', 'af_heart'];

const VoiceTab: React.FC<{reel: ReelEntry; project?: Project}> = ({reel, project}) => {
  const linesFile = reel.variant === 'English' ? 'lines-en.json' : 'lines.json';
  const has = project?.files.includes(linesFile);
  const [data, setData] = useState<LinesFile | null>(null);
  const [pick, setPick] = useState<string[]>(['hm_omega', 'hm_psi']);
  useEffect(() => {
    if (has) fetch(fileUrl(reel.project, linesFile, Date.now())).then((r) => r.json()).then(setData);
  }, [has, reel.project, linesFile]);
  if (!has) return <p className="hint">This reel has no {linesFile} (no generated voiceover). Its captions are timed by estimate.</p>;
  return (
    <>
      <div className="row">
        <button className="btn primary" onClick={() => post('/api/voice', {project: reel.project, linesFile})}>
          Regenerate voiceover
        </button>
        <span className="hint">
          Voice <b>{data?.voice}</b> at {data?.speed}× from {linesFile}. Re-run after editing lines; the preview updates with the new timing.
        </span>
      </div>
      <h3 style={{marginTop: 26}}>Audition voices</h3>
      <div className="row">
        {VOICES.map((v) => (
          <label key={v} className="check">
            <input type="checkbox" checked={pick.includes(v)} onChange={(e) => setPick(e.target.checked ? [...pick, v] : pick.filter((x) => x !== v))} /> {v}
          </label>
        ))}
        <button className="btn" onClick={() => post('/api/voice-samples', {project: reel.project, voices: pick})}>
          Make samples
        </button>
      </div>
      <div className="list">
        {(project?.voiceSamples ?? []).map((f) => (
          <div key={f.path} className="item">
            <div className="name">{f.name.replace('.wav', '')}</div>
            <audio src={fileUrl(reel.project, f.path, f.mtime)} controls />
          </div>
        ))}
      </div>
      <table>
        <thead>
          <tr>
            <th>Scene</th>
            <th>Caption</th>
            <th>Voice reads</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(data?.lines ?? {}).map(([id, l]) => (
            <tr key={id}>
              <td className="sid">{id}</td>
              <td>{l.line}</td>
              <td className="hint">{l.say ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

const FilesTab: React.FC<{reel: ReelEntry; project?: Project}> = ({reel, project}) => {
  const files = (project?.files ?? []).filter((f) => f.endsWith('.md'));
  const [sel, setSel] = useState(files.includes('scene-plan.md') ? 'scene-plan.md' : files[0]);
  const [text, setText] = useState('');
  useEffect(() => {
    if (sel) fetch(fileUrl(reel.project, sel, Date.now())).then((r) => r.text()).then(setText);
  }, [sel, reel.project]);
  return (
    <>
      <div className="row">
        {files.map((f) => (
          <button key={f} className={`btn ${f === sel ? 'primary' : ''}`} onClick={() => setSel(f)}>
            {f}
          </button>
        ))}
      </div>
      <pre>{text}</pre>
    </>
  );
};

const LogosView: React.FC<{jobs: Job[]}> = ({jobs}) => {
  const [reg, setReg] = useState<Record<string, LogoEntry>>({});
  const [names, setNames] = useState('');
  const doneCount = jobs.filter((j) => j.status === 'done').length;
  useEffect(() => {
    fetch('/api/logos').then((r) => r.json()).then(setReg);
  }, [doneCount]);
  const entries = Object.entries(reg).sort((a, b) => a[1].name.localeCompare(b[1].name));
  const add = () => {
    const list = names.split(/[,\n]/).map((n) => n.trim()).filter(Boolean);
    if (list.length) post('/api/logos', {names: list}).then(() => setNames(''));
  };
  return (
    <>
      <div className="header">
        <h1>Logo library</h1>
        <div className="meta">
          {entries.filter(([, e]) => e.file).length} logos · {entries.filter(([, e]) => !e.file).length} text labels · fetched automatically (Wikidata → Commons → Wikipedia → Simple Icons)
        </div>
      </div>
      <div className="body">
        <div className="row">
          <input type="text" placeholder="Add companies, comma-separated (e.g. Hyundai, Lenskart)" value={names} onChange={(e) => setNames(e.target.value)} style={{flex: 1, minWidth: 320}} onKeyDown={(e) => e.key === 'Enter' && add()} />
          <button className="btn primary" onClick={add}>
            Fetch logos
          </button>
        </div>
        <div className="logos">
          {entries.map(([id, e]) => (
            <div key={id} className="logo" title={e.source ?? ''}>
              <div className={`art ${e.file ? '' : 'text'}`}>{e.file ? <img src={`/logos/${id}/${e.file}`} /> : e.label ?? e.name}</div>
              <div className="n">{e.label ?? e.name}</div>
              <div className="v">
                {e.via}
                {e.source && (
                  <>
                    {' · '}
                    <a href={e.source} target="_blank" rel="noreferrer">
                      source
                    </a>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
