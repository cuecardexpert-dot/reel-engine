// Set a job's stage (or fail it) without hand-editing JSON.
//   node scripts/job-stage.mjs <jobId> "Fact-checking…"
//   node scripts/job-stage.mjs <jobId> --fail "short reason I can act on"
import {patchJob} from './job-store.mjs';

const [id, a, b] = process.argv.slice(2);
if (!id || !a) {
  console.log('usage: node scripts/job-stage.mjs <jobId> "<stage>" | --fail "<reason>"');
  process.exit(1);
}
if (a === '--fail') patchJob(id, {status: 'failed', error: b || 'Build failed', stage: 'Failed'});
else patchJob(id, {stage: a});
console.log(`job ${id}: ${a === '--fail' ? `failed (${b})` : a}`);
