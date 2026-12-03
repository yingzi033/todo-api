/**
 * HTTP 入口：把请求交给 router.handle，本身不含业务逻辑。
 */

import http from 'node:http';
import { handle } from './router.js';

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  if (raw.trim() === '') return null;
  return JSON.parse(raw);
}

const server = http.createServer(async (req, res) => {
  let body = null;

  if (req.method === 'POST' || req.method === 'PATCH' || req.method === 'PUT') {
    try {
      body = await readJson(req);
    } catch {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'invalid_json', message: '请求体不是合法 JSON' }));
      return;
    }
  }

  const result = handle(req.method, req.url, body);

  if (result.body === null) {
    res.writeHead(result.status);
    res.end();
    return;
  }

  res.writeHead(result.status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(result.body));
});

server.listen(PORT, HOST, () => {
  console.log(`todo-api listening on http://${HOST}:${PORT}`);
});
