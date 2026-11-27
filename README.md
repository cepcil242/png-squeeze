# Squeeze screenshots into the smallest PNG

[![make.fun](https://make.fun/badge/png-squeeze-01-run-20261127.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127)
[![rank](https://make.fun/badge/png-squeeze-01-run-20261127/cepcil242/png-squeeze/rank.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127)
[![reward](https://make.fun/badge/png-squeeze-01-run-20261127/cepcil242/png-squeeze/reward.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127)

Entry for the [make.fun bounty "Squeeze screenshots into the smallest PNG, 27 November 2026"](https://make.fun/bounty/png-squeeze-01-run-20261127): a program that rewrites each 1280x720 screenshot as a lossless PNG in as few bytes as it can.

## How it works

For each screenshot it screens every lossless form the kit's own scale compressor screens — a palette (by count or by luminance) when the image holds at most 256 colours, grey or grey+alpha when every pixel is grey, RGB or RGBA otherwise, with a tRNS key when one fully transparent value exists — across every filter choice (one fixed filter per row, the minimum-sum heuristic, fewest distinct byte pairs, and per-row brute force weighed by zlib). The winner is re-deflated at zlib level 9, trying the default and filtered strategies at memLevel 8 and 9, and the smallest stream is written.

## Run

```sh
node main.ts
```

This reads `/input/<id>/image.png` and writes `/output/<id>/image.png`. Set `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` to point it elsewhere:

```sh
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node standard library only — no dependencies, no network. The program is fully deterministic: two runs on the same input write byte-identical outputs. The PNG codec (`png.mjs`) and the screening code (`scale.mjs`) are make.fun's own kit files (MIT).
