// Kebun Langit — hand-in program (Node 22, standard library only).
//
// The entry lives in this repository as plain static files: game/ is the
// playable garden (index.html plus its own scripts and styles, no network),
// screenshots/ holds the four real renders, and vendor/makefun-game.ts is
// the kit's dossier builder, copied unchanged. This program's only job is to
// hand those files in: it copies game/ and screenshots/ next to this file
// into the output directory and writes dossier.json there with buildDossier,
// the summary the judge reads. Run it locally as:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader MAKEFUN_OUTPUT_DIR is unset and the output is /output.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps, so a local run refuses exactly what the grader refuses.
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(source: string, target: string): void {
  // Start from a clean target so a stale file from an earlier run can never
  // leak into this entry; the grader's /output is fresh, this is for local runs.
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));

try {
  const dossier = buildDossier(outDir, dossierCaps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Kebun Langit handed in: ${outDir}/dossier.json written.`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
