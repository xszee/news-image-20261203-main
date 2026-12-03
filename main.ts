// News-image entry for 3 December 2026.
//
// The artwork itself is a finished front page that lives next to this file
// as entry.png. This program does one small job: it places that image at
// the location the make.fun runner expects, then reports what it placed.
//
// The front page covers six stories from the day: the Kim-Xi meeting in
// Beijing, Warren Buffett's death at 96, the 6.8 quake in Mexico, the UN
// findings on Lebanon, the 224 deaths off Mauritania, and the strikes on
// diplomatic sites in Kyiv.
//
// Usage: node main.ts
// Output: $MAKEFUN_OUTPUT_DIR/entry.png (falls back to /output/entry.png)
//

import { copyFileSync, statSync, readFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

// Read the JPEG header to find the frame size. We walk the marker
// segments until we meet a start-of-frame marker (SOF0/SOF2), whose
// payload holds height then width as two big-endian 16-bit values.
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) {
    throw new Error("entry.png is not a JPEG file");
  }
  let off = 2;
  while (off + 9 < buf.length) {
    if (buf[off] !== 0xff) throw new Error("broken JPEG marker stream");
    const marker = buf[off + 1];
    const len = buf.readUInt16BE(off + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = buf.readUInt16BE(off + 5);
      const width = buf.readUInt16BE(off + 7);
      return { width, height };
    }
    off += 2 + len;
  }
  throw new Error("no JPEG frame marker found");
}

const bytes = readFileSync(source);
const size = jpegSize(bytes);
mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
const written = statSync(target).size;
console.error(`entry.png: ${written} bytes, ${size.width}x${size.height}`);
console.error(`copied ${source} -> ${target}`);
