import http from 'node:http';
import { Readable } from 'node:stream';

const PORT = Number(process.env.PORT || 4173);
const TARGET = 'https://veldy.framer.website';

const hopByHop = new Set([
  'connection','keep-alive','proxy-authenticate','proxy-authorization',
  'te','trailers','transfer-encoding','upgrade','content-length',
  'content-encoding','content-security-policy','content-security-policy-report-only',
  'x-frame-options'
]);

const server = http.createServer(async (req, res) => {
  try {
    const incoming = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const upstreamUrl = new URL(incoming.pathname + incoming.search, TARGET);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (!value) continue;
      const k = key.toLowerCase();
      if (['host','connection','content-length','accept-encoding'].includes(k)) continue;
      headers.set(key, Array.isArray(value) ? value.join(', ') : value);
    }
    headers.set('accept-encoding', 'identity');
    headers.set('origin', TARGET);
    headers.set('referer', TARGET + '/');

    let body;
    if (!['GET','HEAD'].includes(req.method || 'GET')) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      body = Buffer.concat(chunks);
    }

    const upstream = await fetch(upstreamUrl, {
      method: req.method,
      headers,
      body,
      redirect: 'manual'
    });

    res.statusCode = upstream.status;
    for (const [key, value] of upstream.headers) {
      if (hopByHop.has(key.toLowerCase())) continue;
      if (key.toLowerCase() === 'location') {
        const location = new URL(value, TARGET);
        if (location.origin === TARGET) {
          res.setHeader('location', location.pathname + location.search + location.hash);
        } else {
          res.setHeader('location', value);
        }
        continue;
      }
      res.setHeader(key, value);
    }
    res.setHeader('cache-control', 'no-store');

    if (req.method === 'HEAD' || !upstream.body) {
      res.end();
      return;
    }
    Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    res.statusCode = 502;
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    res.end(`VELDY mirror error: ${error?.message || error}`);
  }
});

server.listen(PORT, () => {
  console.log(`VELDY exact mirror: http://localhost:${PORT}`);
});
