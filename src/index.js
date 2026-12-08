#!/usr/bin/env node

const args = process.argv.slice(2);

if (args.includes('--version')) {
  console.log(require('../package.json').version);
  process.exit(0);
}

console.log('Use npm run toolsmith -- catalog or npm run toolsmith -- all <project>.');