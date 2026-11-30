'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const MAX_REQUEST_BYTES = 16 * 1024;
const indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'));

function json(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*', // demo-only; restrict before production integration
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function replyFor(command) {
  const x = command.toLocaleLowerCase('en-US').trim();
  if (/^(hi|hello|hey|namaste|नमस्ते)/i.test(x)) return 'Namaste! Friday test server connected hai.';
  if (/(time|samay|kitne baje|वक्त|समय)/i.test(x)) {
    return 'India mein ab ' + new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()) + ' ho rahe hain.';
  }
  if (/(date|tarikh|तारीख)/i.test(x)) {
    return 'Aaj ki date ' + new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full' }).format(new Date()) + ' hai.';
  }
  if (/(name|naam|tum kaun|तुम कौन)/i.test(x)) return 'Mera naam Friday / EDITH test assistant hai.';
  if (/(help|madad|commands)/i.test(x)) return 'Test commands: Hello Friday, time, date, naam. Abhi AI API connected nahi hai.';
  return 'Command server tak pahunch gaya: ' + command + '. Abhi sirf connection test active hai; AI API abhi connected nahi hai.';
}

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;

  if (req.method === 'OPTIONS' && pathname.startsWith('/api/')) {
    json(res, 204, {});
    return;
  }
  if (req.method === 'GET' && pathname === '/') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': indexHtml.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY'
    });
    res.end(indexHtml);
    return;
  }
  if (req.method === 'GET' && pathname === '/api/health') {
    json(res, 200, {
      status: 'ok',
      service: 'Friday / EDITH free server test',
      serverConnected: true,
      aiConnected: false,
      timestamp: new Date().toISOString()
    });
    return;
  }
  if (req.method === 'POST' && pathname === '/api/command') {
    let raw = '';
    let received = 0;
    req.on('data', chunk => {
      received += chunk.length;
      if (received > MAX_REQUEST_BYTES) {
        json(res, 413, { ok: false, error: 'Request too large' });
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (received > MAX_REQUEST_BYTES || res.writableEnded) return;
      let input;
      try { input = JSON.parse(raw); }
      catch { json(res, 400, { ok: false, error: 'Invalid JSON' }); return; }
      if (typeof input.command !== 'string' || input.command.trim().length < 1 || input.command.length > 300) {
        json(res, 400, { ok: false, error: 'Command must be 1 to 300 characters' });
        return;
      }
      json(res, 200, {
        ok: true,
        received: input.command.trim(),
        reply: replyFor(input.command.trim()),
        aiConnected: false
      });
    });
    return;
  }
  json(res, 404, { ok: false, error: 'Not found' });
});

if (require.main === module) {
  server.listen(PORT, HOST, () => console.log(`Friday test server listening on http://localhost:${PORT}`));
}
module.exports = { server, replyFor };
