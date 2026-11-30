# Reel Engine API: integration guide (for other apps)

Send a script or brief → get a finished vertical reel back. Jobs share the queue with the web app, so anything sent here also shows up under **My videos** at http://localhost:3000.

- **Base URL:** `http://localhost:4000/v1` (same PC). See *Reaching it from another app* below for other setups.
- **Auth:** `Authorization: Bearer <token>`. The token and webhook secret are in `api/config.json` (created on first run, git-ignored). Keep them out of client-side code.
- **Start:** `npm run reels` starts the web app, render worker and API together (`npm run api` starts the API alone).

## Lifecycle
`inbox` → `building` (Claude writes and builds) → `built` → `rendering` (progress 0–1) → `ready` (video available) · or `failed` (`error` says why).
Requesting changes on a `ready` job sends it back to `inbox`, and a new version (v2, v3…) appears when ready.

> Until background Claude is connected (ROADMAP phase 2), jobs wait in `inbox` until Claude builds them ("make the pending reels").

## Endpoints

### `POST /v1/jobs`: create a reel
```json
{
  "script": "Full script or research brief (40–20,000 chars)",
  "title": "Optional title",
  "niche": "consumer-tech | indian-business (optional; default consumer-tech — separate accounts, never mixed)",
  "language": "hinglish | english",
  "theme": "auto | midnight | paper | cloud | terminal | neon | newsprint | luxe | pop | bharat",
  "source": "my-app",
  "externalId": "your story id (makes the call idempotent)",
  "callbackUrl": "https://your-app/webhooks/reel-engine",
  "meta": {"anything": "you want echoed back"}
}
```
`201` → the job (below). The same `externalId` again → `200` with the existing job and `"duplicate": true`.

### `GET /v1/jobs/:id`: status
```json
{
  "id": "j20261113-190511-e0b9", "externalId": "story-123", "source": "my-app",
  "title": "…", "language": "hinglish", "theme": "bharat",
  "status": "rendering", "stage": "Rendering 42%", "progress": 0.42, "error": null,
  "video": {"version": "v1-bharat", "size": 30501537, "url": "http://localhost:4000/v1/jobs/…/video?version=v1-bharat"},
  "versions": [{"version": "v1-bharat", "size": 30501537, "createdAt": "…", "url": "…"}],
  "revisions": [{"note": "Make the hook punchier", "at": "…", "status": "pending"}],
  "createdAt": "…", "updatedAt": "…"
}
```

### `GET /v1/jobs?externalId=&status=&limit=`: list (newest first, max 100)

### `POST /v1/jobs/:id/revisions`: request changes
`{"note": "Make the hook punchier; use the paper look"}` → `202`. Only when the job is `ready` or `failed` (else `409`).

### `GET /v1/jobs/:id/video[?version=v2-bharat][&download=1]`: the MP4
Supports HTTP Range (seeking). For a plain link (e.g. `<video src>`), auth also works as `?token=…`, but only on server-side or trusted pages.

### `GET /v1/health`: no auth
`{"ok": true, "queue": 2}`

## Webhooks
If a job has `callbackUrl`, the API POSTs on every status change (and at 25% steps while rendering):
```
POST <callbackUrl>
X-Reel-Event: job.updated
X-Reel-Signature: sha256=<hex HMAC-SHA256 of the raw body, key = webhookSecret>
{"event": "job.updated", "job": { …same shape as GET /v1/jobs/:id… }}
```
Verify before trusting (Node):
```js
import crypto from 'node:crypto';
const expected = 'sha256=' + crypto.createHmac('sha256', process.env.REEL_WEBHOOK_SECRET).update(rawBody).digest('hex');
const ok = crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(req.headers['x-reel-signature'] ?? ''));
```
Delivery: 3 tries with backoff, 10 s timeout. Polling `GET /v1/jobs/:id` also always works.

## Example (Node / Next.js server code in the other app)
```js
const res = await fetch('http://localhost:4000/v1/jobs', {
  method: 'POST',
  headers: {Authorization: `Bearer ${process.env.REEL_ENGINE_TOKEN}`, 'Content-Type': 'application/json'},
  body: JSON.stringify({script, title, language: 'hinglish', theme: 'auto', source: 'my-app', externalId: story.id, callbackUrl}),
});
const job = await res.json(); // job.id, job.status === 'inbox'
```

## Reaching it from another app
| The other app runs… | Use |
|---|---|
| On this PC | `http://localhost:4000/v1`, nothing to set up |
| On another machine in your network | `http://<this-PC-IP>:4000/v1` (allow port 4000 in Windows Firewall) |
| In the cloud | A tunnel (e.g. Cloudflare Tunnel) to port 4000; set `publicUrl` in `api/config.json` so video links use it. Or the other app exposes a job queue this PC polls. Decide before setting this up: it exposes the API to the internet. |

`corsOrigins` in `api/config.json` lists browser origins allowed to call the API directly (prefer server-to-server calls).

## Reel options (v2)
`POST /v1/jobs` also accepts optional `options`: `{format, length, voice, music, face, variants, notes}` (or the same keys flat on the body). `GET /v1/options` (no auth) lists every allowed value with `available` flags for this PC. Unknown values become `auto`. Choices needing a service that isn't set up (e.g. `voice: "my-voice"`) fall back and are listed in `options.fallbacks`. `variants` (up to 3 extra themes) render as extra versions with the same number: `v2-midnight`, `v2-paper`.
