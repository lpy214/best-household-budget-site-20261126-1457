// Penny Jar hand-in program (Node 22, standard library only). It copies the
// finished site (app/) and its screenshots (screenshots/) into the output
// directory and writes dossier.json there with the vendored make.fun library,
// which is the summary the judge reads. Run it as:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output; inside the
// grader it is unset and /output is used. The run is deterministic: the same
// files in always produce the same bytes out.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appOut = join(outDir, 'app');
const shotsOut = join(outDir, 'screenshots');

mkdirSync(outDir, { recursive: true });
if (existsSync(appOut)) rmSync(appOut, { recursive: true, force: true });
if (existsSync(shotsOut)) rmSync(shotsOut, { recursive: true, force: true });
cpSync(join(repoRoot, 'app'), appOut, { recursive: true });
mkdirSync(shotsOut, { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), shotsOut, { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('wrote ' + join(outDir, 'dossier.json') + ' (' + Buffer.byteLength(dossier) + ' bytes)');
