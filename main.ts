// Comet Tail — hand-in program: copies game/ and screenshots/ into the
// output directory and writes /output/dossier.json with buildDossier
// from vendor/makefun-game.ts (the kit's copy, unchanged).
// Node standard library only. The output directory is created, never
// removed, so both runs write the same bytes.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeSorted(srcDir, destDir) {
  mkdirSync(destDir, { recursive: true });
  const entries = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  for (const entry of entries) {
    const src = join(srcDir, entry.name);
    const dest = join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyTreeSorted(src, dest);
    } else if (entry.isFile()) {
      cpSync(src, dest);
    }
  }
}

mkdirSync(outDir, { recursive: true });

const gameSrc = join(repoRoot, 'game');
const shotsSrc = join(repoRoot, 'screenshots');
if (!existsSync(gameSrc) || !statSync(gameSrc).isDirectory()) {
  throw new Error('game/: no such directory');
}
if (!existsSync(shotsSrc) || !statSync(shotsSrc).isDirectory()) {
  throw new Error('screenshots/: no such directory');
}
copyTreeSorted(gameSrc, join(outDir, 'game'));
copyTreeSorted(shotsSrc, join(outDir, 'screenshots'));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
