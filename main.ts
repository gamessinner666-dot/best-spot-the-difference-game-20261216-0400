// MATCHCUT — make.fun entry packager (Node 22 stdlib only, deterministic).
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function packageEntry(): void {
  mkdirSync(targetDir, { recursive: true });
  const srcGame = join(repoRoot, 'game');
  const dstGame = join(targetDir, 'game');
  cpSync(srcGame, dstGame, { recursive: true });

  const srcShots = join(repoRoot, 'screenshots');
  const dstShots = join(targetDir, 'screenshots');
  mkdirSync(dstShots, { recursive: true });
  if (existsSync(srcShots)) {
    cpSync(srcShots, dstShots, { recursive: true });
  }

  try {
    const payload = buildDossier(targetDir, GATE_CAPS);
    writeFileSync(join(targetDir, 'dossier.json'), payload);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`MATCHCUT packaging refused [${err.limit ?? 'rule'}]: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

packageEntry();
