const test = require('node:test');
const assert = require('node:assert/strict');
const { server, replyFor } = require('./server');

test('fixed test responses do not pretend AI is connected', () => {
  assert.match(replyFor('Hello Friday'), /connected hai/i);
  assert.match(replyFor('tell me a poem'), /AI API abhi connected nahi/i);
});

test('health and command endpoints respond as expected', async (t) => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const h = await fetch(base + '/api/health');
  assert.equal(h.status, 200);
  const health = await h.json();
  assert.equal(health.status, 'ok');
  assert.equal(health.serverConnected, true);
  assert.equal(health.aiConnected, false);
  const r = await fetch(base + '/api/command', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({command:'Hello Friday'})});
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.match(body.reply, /Friday test server connected/i);
  assert.equal(body.aiConnected, false);
  const invalid = await fetch(base + '/api/command', {method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify({command:''})});
  assert.equal(invalid.status, 400);
});
