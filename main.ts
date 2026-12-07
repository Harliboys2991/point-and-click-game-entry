// The Clockwork Conservatory — make.fun hand-in program (Node 22).
// The game itself is static files under game/; this program copies
// game/ and screenshots/ beside it into the output directory and
// writes dossier.json with the vendored make.fun library, exactly as
// the kit requires. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(name: string): void {
  const source = join(here, name);
  if (!existsSync(source)) {
    throw new Error(`missing ${name}/ beside main.ts`);
  }
  cpSync(source, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyEntryTree('game');
copyEntryTree('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`main.ts: no dossier.json written: ${message}`);
  process.exitCode = 1;
}
