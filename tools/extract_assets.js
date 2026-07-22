const Jimp = require('jimp');
const path = require('path');
const fs = require('fs');

async function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function isWhiteish(r, g, b, threshold = 240) {
  return r >= threshold && g >= threshold && b >= threshold;
}

function rgbaFromInt(intColor) {
  const { r, g, b, a } = Jimp.intToRGBA(intColor);
  return { r, g, b, a };
}

async function run() {
  const src = path.join(__dirname, '..', 'src', 'assets', 'landingassets.png');
  const outDir = path.join(__dirname, '..', 'src', 'assets', 'landing_extracted');
  await ensureDir(outDir);

  console.log('Loading', src);
  const img = await Jimp.read(src);
  const w = img.bitmap.width;
  const h = img.bitmap.height;

  // 1) create transparent version by removing white-ish background
  const thresh = 245;
  const transparent = img.clone();
  transparent.scan(0, 0, w, h, function (x, y, idx) {
    const r = this.bitmap.data[idx + 0];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];
    if (isWhiteish(r, g, b, thresh)) {
      this.bitmap.data[idx + 3] = 0;
    }
  });

  const transparentPath = path.join(outDir, 'landingassets_transparent.png');
  await transparent.writeAsync(transparentPath);
  console.log('Wrote transparent source ->', transparentPath);

  // 2) Flood-fill to find connected non-transparent components
  const processed = new Uint8Array(w * h);
  const components = [];
  const alphaThreshold = 16;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (processed[idx]) continue;
      const px = transparent.getPixelColor(x, y);
      const { a } = rgbaFromInt(px);
      if (a <= alphaThreshold) {
        processed[idx] = 1;
        continue;
      }

      // start flood
      const stack = [[x, y]];
      processed[idx] = 1;
      let minX = x,
        minY = y,
        maxX = x,
        maxY = y;
      const pixels = [];

      while (stack.length) {
        const [cx, cy] = stack.pop();
        pixels.push([cx, cy]);
        if (cx < minX) minX = cx;
        if (cy < minY) minY = cy;
        if (cx > maxX) maxX = cx;
        if (cy > maxY) maxY = cy;

        // 4-neighbors
        const neigh = [
          [cx - 1, cy],
          [cx + 1, cy],
          [cx, cy - 1],
          [cx, cy + 1],
        ];
        for (const [nx, ny] of neigh) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const nidx = ny * w + nx;
          if (processed[nidx]) continue;
          const np = transparent.getPixelColor(nx, ny);
          const { a: na } = rgbaFromInt(np);
          if (na > alphaThreshold) {
            processed[nidx] = 1;
            stack.push([nx, ny]);
          } else {
            processed[nidx] = 1;
          }
        }
      }

      // filter tiny specks
      if (pixels.length < 30) continue;

      components.push({ minX, minY, maxX, maxY, pixelsCount: pixels.length });
    }
  }

  console.log('Found components:', components.length);

  // Save crops
  const crops = [];
  let i = 0;
  for (const comp of components) {
    const { minX, minY, maxX, maxY } = comp;
    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    const crop = new Jimp(cw, ch, 0x00000000);
    crop.composite(transparent, -minX, -minY);
    const file = path.join(outDir, `part_${i}.png`);
    await crop.writeAsync(file);
    crops.push({ file, x: minX, y: minY, w: cw, h: ch });
    console.log('Wrote', file, `(${cw}x${ch}) at ${minX},${minY}`);
    i++;
  }

  // 3) Create composite verification image by placing the crops back
  const composite = new Jimp(w, h, 0x00000000);
  for (const c of crops) {
    const imgPart = await Jimp.read(c.file);
    composite.composite(imgPart, c.x, c.y);
  }
  const compositePath = path.join(outDir, 'composite_test.png');
  await composite.writeAsync(compositePath);
  console.log('Wrote composite verification ->', compositePath);

  // 5) Merge nearby small components into larger groups for meaningful assets
  function mergeBoxes(boxes, gap = 24) {
    const merged = [];
    for (const b of boxes) {
      let placed = false;
      for (const m of merged) {
        // expand m by gap and test overlap
        const mx1 = m.minX - gap;
        const my1 = m.minY - gap;
        const mx2 = m.maxX + gap;
        const my2 = m.maxY + gap;
        const overlap = !(b.maxX < mx1 || b.minX > mx2 || b.maxY < my1 || b.minY > my2);
        if (overlap) {
          m.minX = Math.min(m.minX, b.minX);
          m.minY = Math.min(m.minY, b.minY);
          m.maxX = Math.max(m.maxX, b.maxX);
          m.maxY = Math.max(m.maxY, b.maxY);
          placed = true;
          break;
        }
      }
      if (!placed) merged.push({ ...b });
    }
    // second pass to merge any newly intersecting boxes
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < merged.length; i++) {
        for (let j = i + 1; j < merged.length; j++) {
          const a = merged[i];
          const b = merged[j];
          if (!(a.maxX < b.minX || a.minX > b.maxX || a.maxY < b.minY || a.minY > b.maxY)) {
            // overlap -> union
            a.minX = Math.min(a.minX, b.minX);
            a.minY = Math.min(a.minY, b.minY);
            a.maxX = Math.max(a.maxX, b.maxX);
            a.maxY = Math.max(a.maxY, b.maxY);
            merged.splice(j, 1);
            changed = true;
            break;
          }
        }
        if (changed) break;
      }
    }
    return merged;
  }

  const rawBoxes = components.map((c) => ({ minX: c.minX, minY: c.minY, maxX: c.maxX, maxY: c.maxY }));
  const mergedBoxes = mergeBoxes(rawBoxes, 28);
  console.log('Merged into', mergedBoxes.length, 'boxes');

  const mergedOut = path.join(outDir, 'merged');
  await ensureDir(mergedOut);
  const mergedCrops = [];
  for (let k = 0; k < mergedBoxes.length; k++) {
    const b = mergedBoxes[k];
    const mw = b.maxX - b.minX + 1;
    const mh = b.maxY - b.minY + 1;
    const crop = new Jimp(mw, mh, 0x00000000);
    crop.composite(transparent, -b.minX, -b.minY);
    const file = path.join(mergedOut, `merged_${k}.png`);
    await crop.writeAsync(file);
    mergedCrops.push({ file, x: b.minX, y: b.minY, w: mw, h: mh });
  }

  const compositeMerged = new Jimp(w, h, 0x00000000);
  for (const c of mergedCrops) {
    const p = await Jimp.read(c.file);
    compositeMerged.composite(p, c.x, c.y);
  }
  const compositeMergedPath = path.join(mergedOut, 'composite_merged.png');
  await compositeMerged.writeAsync(compositeMergedPath);
  console.log('Wrote merged composite ->', compositeMergedPath);

  manifest.merged = {
    dir: mergedOut,
    parts: mergedCrops,
    composite: compositeMergedPath,
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('Updated manifest with merged parts');

  // 4) Generate a simple manifest
  const manifest = {
    source: src,
    transparent: transparentPath,
    parts: crops,
    composite: compositePath,
    found: components.length,
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('Wrote manifest.json');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
