/**
 * Derives every brand asset the site needs from the single logo master.
 *
 *   node scripts/build-brand-assets.mjs
 *
 * Run it whenever `src/assets/brand/globin-logo.png` is replaced. The outputs
 * are committed rather than generated at build time: they change only when the
 * logo does, and keeping them in the repo means a clone builds without needing
 * this script to have run.
 *
 * The master arrived as an opaque 400x400 PNG with the dark background baked in.
 * That is fine on the page background but wrong in the header, where the logo
 * sits over the hero gradient and the baked square would show as a dark tile.
 * So the alpha channel is reconstructed from the distance to the background
 * colour: the artwork stays opaque, the soft drop shadow fades out the way it
 * was drawn, and no hard cut-out halo appears.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const master = resolve(root, 'src/assets/brand/globin-logo.png');

/** Background colour baked into the master, sampled from its corners. */
const BG = { r: 9, g: 16, b: 22 };
/** How fast a pixel becomes opaque as it separates from the background. */
const ALPHA_GAIN = 5;
/**
 * Distance below which a pixel is still background. The master's backdrop is
 * not perfectly flat — compression noise puts most of it 2–4 steps off BG —
 * and without a floor that noise becomes a 10–20 alpha haze over the whole
 * square. Invisible on the old dark page; a grey tile on the white one.
 */
const NOISE_FLOOR = 4;

/** Dark ground of the share card. */
const INK = '#091016';
/** Page background, for the one icon that has to be opaque. */
const PAPER = '#ffffff';

async function transparentMark() {
  const { data, info } = await sharp(master).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    const distance = Math.max(
      Math.abs(data[i] - BG.r),
      Math.abs(data[i + 1] - BG.g),
      Math.abs(data[i + 2] - BG.b),
    );
    data[i + 3] = Math.min(255, Math.max(0, distance - NOISE_FLOOR) * ALPHA_GAIN);
  }

  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
}

/*
 * Note on the single-colour variant: it cannot be derived here, and the attempt
 * was removed rather than shipped. Thresholding the alpha produces a filled
 * blob — the mark's ribbons read only through shading, so a flat silhouette
 * loses every internal edge. A real monochrome lockup has to decide where the
 * negative space goes, which is a drawing decision, not an image operation.
 */

async function main() {
  const mark = await transparentMark();

  await sharp(mark).toFile(resolve(root, 'src/assets/brand/globin-mark-alpha.png'));

  // Favicons: the mark alone on transparency. They used to sit on a dark
  // plate, which read as a black square once the site turned white. The mark's
  // teal and silver hold up on dark browser chrome too. Trimmed first, so the
  // master's empty margin does not shrink it inside a 32px tab.
  const trimmed = await sharp(mark).trim({ threshold: 8 }).toBuffer();
  const clear = { r: 0, g: 0, b: 0, alpha: 0 };

  for (const size of [32, 192, 512]) {
    await sharp(trimmed)
      .resize(size, size, { fit: 'contain', background: clear })
      .png()
      .toFile(resolve(root, 'public', `favicon-${size}.png`));
  }

  // The home-screen icon is the exception: iOS fills transparency with black,
  // so it gets the page's white, with the margin Apple's icon grid expects.
  const touch = 180;
  const inset = Math.round(touch * 0.72);
  await sharp({
    create: { width: touch, height: touch, channels: 4, background: PAPER },
  })
    .composite([
      {
        input: await sharp(trimmed)
          .resize(inset, inset, { fit: 'contain', background: clear })
          .toBuffer(),
        gravity: 'center',
      },
    ])
    .png()
    .toFile(resolve(root, 'public/apple-touch-icon.png'));

  // Share card. No text: the only typeface that would be on-brand is the
  // self-hosted variable font, which this renderer cannot embed, and a share
  // card set in whatever font the machine happens to have is worse than one
  // that is purely the mark. Title and description come from the meta tags.
  const cardSize = 420;
  await sharp({
    create: { width: 1200, height: 630, channels: 4, background: INK },
  })
    .composite([
      {
        input: await sharp(mark).resize(cardSize, cardSize).toBuffer(),
        top: Math.round((630 - cardSize) / 2),
        left: Math.round((1200 - cardSize) / 2),
      },
    ])
    .png()
    .toFile(resolve(root, 'public/og-image.png'));

  console.log('brand assets written');
}

await main();
