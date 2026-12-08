#!/usr/bin/env node
/**
 * Live-Ansicht (Dashboard) für die Autonome Generator-Villa.
 * - Serviert public/live.html unter /
 * - Liefert den aktuellen Systemzustand (state.json) live per SSE unter /api/stream
 *   und als Snapshot unter /api/state (Fallback-Polling im Frontend).
 * - Keine externen Abhängigkeiten (reines Node.js, passend zu package.json).
 * Start: npm run live   (PORT env, Default 3000)
 */
const fs = require('fs');
const http = require('http');
const path = require('path');
const { execSync } = require('child_process');

const { catalog } = require('./toolsmith');
const version = require('../package.json').version;
const ROOT = path.join(__dirname, '..');
const STATE_PATH = path.join(ROOT, 'state.json');
const PUBLIC_DIR = path.join(ROOT, 'public');
const TOOLS_DIR = path.join(ROOT, 'tools');

function readState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  } catch (_) {
    return { status: 'UNKNOWN', metrics: {}, healingConditions: [] };
  }
}

function gitInfo() {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const commit = execSync('git rev-parse --short HEAD', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return { branch, commit };
  } catch (_) {
    return { branch: 'unknown', commit: 'unknown' };
  }
}

function lastProjectCheck() {
  try {
    return JSON.parse(fs.readFileSync(path.join(TOOLS_DIR, '.projekt-check.json'), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    return { ok: false, error: 'Prüfergebnis konnte nicht gelesen werden.' };
  }
}

function listTools() {
  try {
    return fs.readdirSync(TOOLS_DIR).filter((f) => f.endsWith('.js'));
  } catch (_) {
    return [];
  }
}

function snapshot(startedAt) {
  return {
    state: readState(),
    version,
    catalog,
    server: {
      startedAt: startedAt.toISOString(),
      uptimeSeconds: Math.round((Date.now() - startedAt.getTime()) / 1000),
      time: new Date().toISOString(),
    },
    git: gitInfo(),
    tools: listTools(),
    projectCheck: lastProjectCheck(),
  };
}

function start(port = process.env.PORT || 3000) {
  const startedAt = new Date();
  const clients = new Set();

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (url.pathname === '/' || url.pathname === '/live') {
      const file = path.join(PUBLIC_DIR, 'live.html');
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(500); res.end('live.html fehlt'); return; }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(data);
      });
      return;
    }

    if (url.pathname === '/api/state') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(snapshot(startedAt), null, 2));
      return;
    }

    if (url.pathname === '/api/stream') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        });
      res.write(`data: ${JSON.stringify(snapshot(startedAt))}\n\n`);
      clients.add(res);
      const ping = setInterval(() => res.write(': ping\n\n'), 15000);
      req.on('close', () => { clearInterval(ping); clients.delete(res); });
      return;
    }

    if ((url.pathname === '/health' || url.pathname === '/api/health')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', time: new Date().toISOString() }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not found' }));
  });

  // Live: Änderungen an state.json sofort an alle Clients senden.
  const broadcast = () => {
    const payload = `data: ${JSON.stringify(snapshot(startedAt))}\n\n`;
    for (const res of clients) res.write(payload);
  };
  try {
    const watcher = fs.watch(STATE_PATH, { persistent: false }, broadcast);
    server.once('close', () => watcher.close());
    const toolsWatcher = fs.watch(TOOLS_DIR, { persistent: false }, (_, file) => {
      if (!file || file.endsWith('.js') || file === '.projekt-check.json') broadcast();
    });
    server.once('close', () => toolsWatcher.close());
  } catch (_) { /* fs.watch nicht verfügbar -> Frontend pollt /api/state */ }

  server.listen(port, () => {
    console.log(`Live-Ansicht: http://localhost:${server.address().port}/  (API: /api/state, /api/stream)`);
  });
  return server;
}

if (require.main === module) start();

module.exports = { start, readState, snapshot };
