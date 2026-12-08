const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'werkzeug-'));
try {
  for (const dir of ['src', 'scripts', 'templates', 'tools']) {
    fs.cpSync(path.join(root, dir), path.join(temp, dir), { recursive: true });
  }
  fs.copyFileSync(path.join(root, 'package.json'), path.join(temp, 'package.json'));
  const tool = path.join(temp, 'tools/projekt-check.js');
  fs.rmSync(tool, { force: true });
  const generate = () => execFileSync(process.execPath, [path.join(temp, 'scripts/generate-tool.js'), 'projekt-check']);
  generate();
  generate();
  const report = JSON.parse(execFileSync(process.execPath, [tool, root]));
  assert.equal(report.ok, true);
  assert.equal(report.scripts.test, require('../package.json').scripts.test);
  assert.equal(report.scripts.build, require('../package.json').scripts.build);
  assert.equal(report.scripts.live, undefined);
  const { snapshot } = require(path.join(temp, 'src/live-server.js'));
  const data = snapshot(new Date());
  assert.deepEqual(data.projectCheck, report);
  assert.ok(data.tools.includes('projekt-check.js'));
  assert.equal(spawnSync(process.execPath, [tool, path.join(temp, 'missing')]).status, 1);
  assert.equal(snapshot(new Date()).projectCheck.ok, false);
  console.log('Projekt-Check OK: Installation, Wiederholung, Skripte, Dashboard-Daten und Fehlerfall');
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
