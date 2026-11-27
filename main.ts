// png-squeeze-01-run-20261127: squeeze 8 screenshots into the smallest lossless PNGs.
// For each 1280x720 RGBA screenshot: screen every lossless form the kit's own
// scale compressor screens (palette by count/luminance when <=256 colours, grey /
// grey+alpha when grey, RGB / RGBA otherwise, tRNS key when one fully transparent
// value exists) across every filter choice (fixed, min-sum, fewest-pairs and
// per-row brute force), then re-deflate the winner at zlib level 9. Node standard
// library only, no network. Fully deterministic: the same input always writes the
// same bytes (no wall-clock or random input to any decision).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { decodePng } from './png.mjs';
import { pngOfForm, screen } from './scale.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The final deflate settings tried for the screened winner, smallest kept. */
const COMBOS = [
  { level: 9, strategy: 0, memLevel: 8 },
  { level: 9, strategy: 1, memLevel: 8 },
  { level: 9, strategy: 0, memLevel: 9 },
  { level: 9, strategy: 1, memLevel: 9 },
];

/** The bytes a form's PLTE and tRNS chunks take in its file. */
const chunkBytes = (form) =>
  (form.plte === null ? 0 : 12 + form.plte.length) +
  (form.trns === null ? 0 : 12 + form.trns.length);

for (const id of readdirSync(I).sort()) {
  const image = decodePng(new Uint8Array(readFileSync(join(I, id, 'image.png'))));
  if (!image.ok) throw new Error(`${id}/image.png: ${image.why}`);
  const { form, data } = screen(image.rgba, image.width, image.height, { brute: true });
  let best = null;
  for (const c of COMBOS) {
    const z = deflateSync(data, c);
    const bytes = z.length + chunkBytes(form);
    if (best === null || bytes < best.bytes) best = { zlib: z, bytes };
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'image.png'), pngOfForm(image.width, image.height, form, best.zlib));
}
