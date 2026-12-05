// Bundle once, render one QA still per scene (mid-frame), at half resolution to save memory.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const frames = (process.argv[2] || '165,525,990,1485,1950,2415,2790,3120,3510,3870,4140,4380').split(',').map(Number);
const comp = process.argv[3] || 'TasksmithFilm';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: comp});
fs.mkdirSync('out/stills', {recursive: true});
for (const f of frames) {
  const output = `out/stills/${comp}_${String(f).padStart(4, '0')}.png`;
  await renderStill({composition, serveUrl, output, frame: f, scale: 0.5});
  console.log('wrote', output);
}
