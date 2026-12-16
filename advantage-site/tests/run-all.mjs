// npm test: build everything, run the static checks, the compliance sweep, then the browser checks.
import { execSync } from 'node:child_process';
const run = (c) => execSync(c, { stdio: 'inherit' });
run('node build.mjs');
run('node build.mjs --offer-off --out dist-off');
run('node tests/static.mjs');
run('node tests/compliance.mjs dist dist-off src public');
run('node tests/e2e.mjs');
