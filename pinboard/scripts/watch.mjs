import { watch } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let timer = null;
let building = false;
let queued = false;

async function runBuild() {
  if (building) {
    queued = true;
    return;
  }
  building = true;
  try {
    await build();
  } catch (error) {
    console.error(error);
  } finally {
    building = false;
    if (queued) {
      queued = false;
      await runBuild();
    }
  }
}

await runBuild();
console.log('Watching src/ and package.json for changes...');
watch(path.join(root, 'src'), { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(runBuild, 80);
});
watch(path.join(root, 'package.json'), () => {
  clearTimeout(timer);
  timer = setTimeout(runBuild, 80);
});
