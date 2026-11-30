import fs from 'node:fs';
import path from 'node:path';
import {Readable} from 'node:stream';
import type {NextRequest} from 'next/server';
import {resolveVideoFile} from '@/lib/store';

// Streams a rendered MP4 with HTTP Range support (needed for seeking in <video>).
// ?path=reel-004/renders/v1-midnight.mp4[&download=1]
export async function GET(request: NextRequest) {
  const rel = request.nextUrl.searchParams.get('path') ?? '';
  const full = resolveVideoFile(rel);
  if (!full) return new Response('Not found', {status: 404});
  const {size} = fs.statSync(full);
  const headers: Record<string, string> = {'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache'};
  if (request.nextUrl.searchParams.get('download')) headers['Content-Disposition'] = `attachment; filename="${path.basename(full)}"`;

  const range = /bytes=(\d*)-(\d*)/.exec(request.headers.get('range') ?? '');
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start >= size || start > end) return new Response(null, {status: 416, headers: {'Content-Range': `bytes */${size}`}});
    const stream = Readable.toWeb(fs.createReadStream(full, {start, end})) as ReadableStream;
    return new Response(stream, {status: 206, headers: {...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1)}});
  }
  const stream = Readable.toWeb(fs.createReadStream(full)) as ReadableStream;
  return new Response(stream, {headers: {...headers, 'Content-Length': String(size)}});
}
