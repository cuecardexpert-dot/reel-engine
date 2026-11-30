import {useEffect, useState} from 'react';

// Thin client for studio/server.mjs.

export type Job = {id: string; type: string; label: string; status: 'queued' | 'running' | 'done' | 'failed'; progress: number; message: string; output?: {path?: string}; params?: {project?: string}};
export type FileInfo = {name: string; path: string; size: number; mtime: number};
export type Project = {
  project: string;
  files: string[];
  renders: FileInfo[];
  drafts: FileInfo[];
  voiceSamples: FileInfo[];
  storyboards: Record<string, {id: string; path: string; mtime: number}[]>;
};
export type LogoEntry = {name: string; label?: string; file: string | null; via: string; source?: string; license?: string};

export const post = async (url: string, body: unknown) => {
  const res = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `HTTP ${res.status}`);
  return res.json();
};

export const fileUrl = (project: string, rel: string, mtime?: number) => `/projects/${project}/${rel}${mtime ? `?t=${Math.round(mtime)}` : ''}`;

export const sizeMb = (b: number) => `${(b / 1e6).toFixed(1)} MB`;
export const when = (ms: number) => new Date(ms).toLocaleString([], {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});

// Live job list over server-sent events.
export const useJobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  useEffect(() => {
    const es = new EventSource('/api/events');
    es.onmessage = (e) => setJobs(JSON.parse(e.data));
    return () => es.close();
  }, []);
  return jobs;
};

// Project files; refetched whenever a job finishes so new renders/storyboards appear.
export const useProjects = (jobs: Job[]) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const doneCount = jobs.filter((j) => j.status === 'done').length;
  useEffect(() => {
    fetch('/api/projects').then((r) => r.json()).then(setProjects);
  }, [doneCount]);
  return projects;
};
