// Hearth Ledger: the entry program (Node 22, standard library only).
//
// It hands the site in. The site itself is plain static files under app/:
// index.html plus one JavaScript file per job and one stylesheet, no build
// step, nothing loaded over the network. This program copies app/ and
// screenshots/ from beside this file into the output directory and writes
// output/dossier.json with the vendored make.fun library, the summary the
// scorer checks against its own copy.
//
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer
// rebuilds the dossier with its own copy and compares the two byte for
// byte, so this file must not edit the library or its options.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyDir(name) {
  const from = join(repoRoot, name);
  if (!existsSync(from) || !statSync(from).isDirectory()) return 0;
  cpSync(from, join(outDir, name), { recursive: true });
  return 1;
}

mkdirSync(outDir, { recursive: true });
const copiedApp = copyDir('app');
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
const copiedShots = copyDir('screenshots');

if (!copiedApp || !existsSync(join(outDir, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing from the repository');
}

// The caps are the scorer's own: at most 4 screenshots of 256 KiB each,
// at most 993 files and 16 MiB under app/, and a dossier text of 160 KiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`hearth-ledger: app copied=${copiedApp} screenshots copied=${copiedShots} dossier bytes=${dossier.length}`);
