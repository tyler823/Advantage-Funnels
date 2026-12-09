// npm test: build everything, run the compliance sweep, then the browser checks.
import { execSync } from 'node:child_process';
const run = (c) => execSync(c, { stdio: 'inherit' });
run('node build.mjs');
run('node build.mjs --offer-live --out dist-live');
run('node tests/compliance.mjs dist dist-live src public');
run('node tests/e2e.mjs');
