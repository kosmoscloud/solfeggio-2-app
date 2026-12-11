import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const [directory, extension] = process.argv.slice(2);
const maximumBytes = 30_000_000;

if (!directory || !extension) {
  throw new Error(
    'Usage: node scripts/check-installer-size.mjs <directory> <extension>',
  );
}

const installers = (await readdir(directory))
  .filter(file => path.extname(file) === extension)
  .map(file => path.join(directory, file));

if (installers.length === 0) {
  throw new Error(`No ${extension} installers found in ${directory}.`);
}

for (const installer of installers) {
  const { size } = await stat(installer);
  console.log(`${installer}: ${(size / 1_000_000).toFixed(2)} MB`);
  if (size > maximumBytes) {
    throw new Error(`${installer} exceeds the 30 MB installer limit.`);
  }
}
