import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR?.trim() || '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
rmSync(join(output, 'game'), { recursive: true, force: true });
rmSync(join(output, 'screenshots'), { recursive: true, force: true });
cpSync(join(repository, 'game'), join(output, 'game'), { recursive: true, force: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(repository, 'screenshots'))) {
  cpSync(join(repository, 'screenshots'), join(output, 'screenshots'), { recursive: true, force: true });
}

try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(refusalReport(output, caps, error));
  process.exitCode = 1;
}

function refusalReport(directory: string, limits: DossierCaps, cause: DossierError): string {
  const reasons: string[] = [];
  const number = (value: number) => value.toLocaleString('en-US');
  const gameDirectory = join(directory, 'game');
  const isDirectory = (path: string) => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };

  if (!isDirectory(gameDirectory)) {
    reasons.push('dossier: game/ is missing or is not a directory containing index.html.');
  } else {
    const files: { path: string; bytes: number }[] = [];
    const directories: string[] = [];
    const longPaths: string[] = [];
    let entries = 0;
    const walk = (parent: string, relative: string) => {
      for (const entry of readdirSync(parent, { withFileTypes: true })) {
        const path = relative ? `${relative}/${entry.name}` : entry.name;
        const bytes = Buffer.byteLength(path);
        if (bytes > (limits.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
          longPaths.push(`dossier cap: game/${path} is a path of ${number(bytes)} bytes (max ${number(limits.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)}).`);
        }
        entries += 1;
        const absolute = join(parent, entry.name);
        const stats = lstatSync(absolute);
        if (stats.isDirectory()) {
          directories.push(path);
          walk(absolute, path);
        } else if (stats.isFile()) {
          files.push({ path, bytes: stats.size });
        } else {
          reasons.push(`dossier: game/${path} is a symbolic link or special file.`);
        }
      }
    };

    walk(gameDirectory, '');
    reasons.push(...longPaths.slice(0, 5));
    if (longPaths.length > 5) reasons.push(`dossier cap: ${number(longPaths.length - 5)} more paths exceed the game path limit.`);
    if (entries > (limits.game_max_files ?? Infinity)) reasons.push(`dossier cap: game/ has ${number(entries)} files and directories (max ${number(limits.game_max_files)}).`);
    const totalBytes = files.reduce((sum, file) => sum + file.bytes, 0);
    if (totalBytes > (limits.game_max_bytes ?? Infinity)) reasons.push(`dossier cap: game/ files total ${number(totalBytes)} bytes (max ${number(limits.game_max_bytes)}).`);
    const page = files.find((file) => file.path === 'index.html');
    if (directories.includes('index.html')) reasons.push('dossier: game/index.html is a directory, not a page.');
    else if (!page) reasons.push('dossier: game/index.html is missing.');
    else if (page.bytes > INDEX_HTML_MAX_BYTES) reasons.push(`dossier cap: game/index.html is ${number(page.bytes)} bytes (max ${number(INDEX_HTML_MAX_BYTES)}).`);
  }

  const shotsDirectory = join(directory, 'screenshots');
  if (!isDirectory(shotsDirectory)) {
    reasons.push('dossier: screenshots/ is missing or is not a directory.');
  } else {
    const shots = readdirSync(shotsDirectory, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();
    const maxImages = Math.min(limits.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxBytes = Math.min(limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    if (shots.length === 0) reasons.push('dossier: screenshots/ holds no image.');
    if (shots.length > maxImages) reasons.push(`dossier cap: screenshots/ has ${number(shots.length)} files (max ${number(maxImages)}).`);
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const imagePath = join(shotsDirectory, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) reasons.push(`dossier: screenshots/${name} has an invalid image filename.`);
      const size = lstatSync(imagePath).size;
      if (size > maxBytes) reasons.push(`dossier cap: screenshots/${name} is ${number(size)} bytes (max ${number(maxBytes)}).`);
      const header = Buffer.alloc(8);
      const handle = openSync(imagePath, 'r');
      try {
        readSync(handle, header, 0, 8, 0);
      } finally {
        closeSync(handle);
      }
      if (!header.equals(pngHeader) && !(header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff)) {
        reasons.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG.`);
      }
    }
  }

  if (reasons.length === 0) return `main.ts: no dossier.json written: ${cause.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier found ${reasons.length} refusal${reasons.length === 1 ? '' : 's'}:`,
    ...reasons.map((reason) => `  ${reason}`),
    `(buildDossier stopped at the first issue: ${cause.message})`,
  ].join('\n');
}
