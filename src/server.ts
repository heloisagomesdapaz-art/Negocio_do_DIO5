import http from 'http';
import { readJson, writeJson } from './utils/fsStore';
import { Episode, Subscription, Analytics } from './models';
import { generateRss } from './utils/rss';
import path from 'path';
import { promises as fs } from 'fs';

const uploadsDir = path.resolve(__dirname, '..', 'uploads');

async function ensureUploads() {
  await fs.mkdir(uploadsDir, { recursive: true });
}

async function parseJsonBody(req: http.IncomingMessage) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const txt = Buffer.concat(chunks).toString('utf8') || '{}';
  try {
    return JSON.parse(txt);
  } catch (e) {
    return {};
  }
}

export function createServer() {
  const server = http.createServer(async (req, res) => {
    const url = req.url || '/';
    if (url.startsWith('/uploads/')) {
      // Serve static uploads
      const file = path.join(uploadsDir, url.replace('/uploads/', ''));
      try {
        const data = await fs.readFile(file);
        res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
        res.end(data);
      } catch (e) {
        res.writeHead(404);
        res.end('Not found');
      }
      return;
    }

    if (req.method === 'GET' && url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.method === 'POST' && url === '/episodes') {
      const body = await parseJsonBody(req as any);
      const { title, description, audioBase64 } = body as any;
      if (!title || !audioBase64) {
        res.writeHead(400);
        res.end('Missing title or audioBase64');
        return;
      }
      await ensureUploads();
      const id = String(Date.now());
      const filename = `${id}.mp3`;
      const buffer = Buffer.from(audioBase64, 'base64');
      await fs.writeFile(path.join(uploadsDir, filename), buffer);

      const episodes = await readJson<Episode[]>('episodes.json', []);
      const ep: Episode = {
        id,
        title,
        description,
        filename,
        publishedAt: new Date().toISOString(),
      };
      episodes.unshift(ep);
      await writeJson('episodes.json', episodes);

      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(ep));
      return;
    }

    if (req.method === 'GET' && url === '/feed.xml') {
      const episodes = await readJson<Episode[]>('episodes.json', []);
      const xml = generateRss(episodes);
      res.writeHead(200, { 'Content-Type': 'application/rss+xml' });
      res.end(xml);
      return;
    }

    if (req.method === 'POST' && url === '/subscribe') {
      const body = await parseJsonBody(req as any);
      const { email } = body as any;
      if (!email) {
        res.writeHead(400);
        res.end('Missing email');
        return;
      }
      const subs = await readJson<Subscription[]>('subscriptions.json', []);
      subs.push({ email, subscribedAt: new Date().toISOString() });
      await writeJson('subscriptions.json', subs);
      res.writeHead(201);
      res.end('ok');
      return;
    }

    if (req.method === 'GET' && url === '/analytics') {
      const analytics = await readJson<Analytics>('analytics.json', {});
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(analytics));
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  return server;
}
