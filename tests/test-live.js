const assert = require('assert');
const { start } = require('../src/live-server');

async function main() {
  const server = start(0); // zufälliger freier Port
  await new Promise((r) => server.on('listening', r));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  // Live-Ansicht (HTML)
  const page = await (await fetch(`${base}/`)).text();
  assert.ok(page.includes('Generator-Villa'), 'Live-Ansicht lädt nicht');
  assert.ok(page.includes('EventSource'), 'Kein SSE-Live-Code im Frontend');

  // Snapshot-API
  const snap = await (await fetch(`${base}/api/state`)).json();
  assert.ok(snap.state && snap.state.status, 'Kein state.json-Status in /api/state');
  assert.ok(Array.isArray(snap.tools), 'Tools-Liste fehlt');
  assert.ok(snap.git && snap.git.branch, 'Git-Info fehlt');

  // SSE-Stream liefert sofort ein Event
  const res = await fetch(`${base}/api/stream`);
  const reader = res.body.getReader();
  const first = await reader.read();
  const chunk = new TextDecoder().decode(first.value);
  assert.ok(chunk.startsWith('data: '), 'SSE kein data-Event');
  assert.ok(chunk.includes('state'), 'SSE ohne state-Daten');

  // Health
  const health = await (await fetch(`${base}/health`)).json();
  assert.strictEqual(health.status, 'ok');

  server.close();
  console.log('Live-Ansicht OK: /, /api/state, /api/stream (SSE), /health');
  process.exit(0);
}
main().catch((e) => { console.error('FAIL:', e.message); process.exit(1); });
