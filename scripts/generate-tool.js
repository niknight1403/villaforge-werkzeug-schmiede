#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const [,, name] = process.argv;
if (!name) {
  console.error('Usage: node generate-tool.js <tool-name>');
  process.exit(1);
}

if (name === 'projekt-check') {
  const root = path.join(__dirname, '..');
  const target = path.join(root, 'tools', 'projekt-check.js');
  const source = path.join(root, 'templates', 'projekt-check.js');
  try {
    fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    if (!fs.readFileSync(source).equals(fs.readFileSync(target))) {
      console.error('Vorhandenes Werkzeug weicht von der Vorlage ab.');
      process.exit(1);
    }
  }
  console.log(target);
  process.exit(0);
}

console.error('Unbekanntes Werkzeug. Verfügbar: projekt-check. Weitere Werkzeuge: npm run toolsmith -- catalog');
process.exitCode = 1;
