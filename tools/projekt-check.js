#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

function inspect(project) {
  const pkg = JSON.parse(fs.readFileSync(path.resolve(project, 'package.json'), 'utf8'));
  const scripts = Object.fromEntries(Object.entries(pkg.scripts || {}).filter(
    ([name, command]) => /^(build|test)(:|$)/.test(name) && typeof command === 'string'
  ));
  return { project: pkg.name || path.basename(path.resolve(project)), scripts };
}

let result;
try {
  result = { ok: true, ...inspect(process.argv[2] || '.') };
} catch (error) {
  result = { ok: false, error: 'package.json fehlt oder ist ungültig.' };
  process.exitCode = 1;
}
result.checkedAt = new Date().toISOString();
const target = path.join(__dirname, '.projekt-check.json');
const temporary = target + '.' + randomUUID();
try {
  fs.writeFileSync(temporary, JSON.stringify(result), { mode: 0o600 });
  fs.renameSync(temporary, target);
} finally {
  fs.rmSync(temporary, { force: true });
}
console.log(JSON.stringify(result, null, 2));
