// Shared job-file helpers for the background scripts (worker, autobuild).
// Several processes write jobs/*.json at once, so never save a whole job object you read earlier:
// patchJob() re-reads the file and changes only the fields you pass, so one writer can't wipe another's fields.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// REEL_JOBS_DIR: test-only override so tests never touch the live queue.
export const JOBS = process.env.REEL_JOBS_DIR ? path.resolve(process.env.REEL_JOBS_DIR) : path.join(ROOT, 'jobs');
const file = (id) => path.join(JOBS, `${id}.json`);

export const readJob = (id) => JSON.parse(fs.readFileSync(file(id), 'utf8'));

export const listJobs = () =>
  fs.existsSync(JOBS)
    ? fs.readdirSync(JOBS).filter((f) => f.endsWith('.json')).flatMap((f) => {
        try {
          return [JSON.parse(fs.readFileSync(path.join(JOBS, f), 'utf8'))];
        } catch {
          return []; // mid-write or hand-edited: skip this tick
        }
      })
    : [];

// Write atomically (temp file + rename) so readers never see half a file.
const write = (job) => {
  fs.mkdirSync(JOBS, {recursive: true});
  job.updatedAt = new Date().toISOString();
  const tmp = `${file(job.id)}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(job, null, 2) + '\n');
  // Windows: rename fails with EPERM/EBUSY/EACCES while another process (the web app, antivirus,
  // indexer) has the target open for a moment. Retry for up to ~3 s instead of failing the job.
  for (let attempt = 1; ; attempt++) {
    try {
      fs.renameSync(tmp, file(job.id));
      return job;
    } catch (e) {
      if (!['EPERM', 'EBUSY', 'EACCES'].includes(e.code) || attempt >= 30) {
        fs.rmSync(tmp, {force: true});
        throw e;
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50 + attempt * 5);
    }
  }
};

// fields: object to merge, or a function (current) => object. Returns the updated job.
export const patchJob = (id, fields) => {
  const current = readJob(id);
  const change = typeof fields === 'function' ? fields(current) : fields;
  return write({...current, ...change});
};

export const createJob = (job) => write(job);
