// Hand the same static files a player opens to the competition packager.
import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const limits: DossierCaps = {
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  text_max_bytes: 160 * 1024,
  game_max_bytes: 48 * 1024 * 1024,
  game_max_files: 993,
  game_path_max_bytes: 1000,
};

mkdirSync(destination, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(resolve(root, folder), resolve(destination, folder), { recursive: true });
}

// The game kit allows a smaller set of images than this entry needs.
const pictures = readdirSync(resolve(destination, 'screenshots')).sort();
const expected = ['1-battle.jpg', '2-campaign.jpg', '3-ability.jpg', '4-boss.jpg'];
if (pictures.length !== expected.length || expected.some((file, i) => file !== pictures[i])) {
  throw new Error('Expected the four game captures listed in shots.json');
}

// The platform also limits the combined size after image encoding.
const dossier = buildDossier(destination, limits);
if (dossier.byteLength > 1572864) {
  throw new RangeError(`Dossier exceeds 1.5 MiB at ${dossier.byteLength} bytes`);
}
writeFileSync(resolve(destination, 'dossier.json'), dossier);
