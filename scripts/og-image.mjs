// Renders the social preview image (og:image) from the logo: node scripts/og-image.mjs
// The text is rasterized with the system's Inter font, so Inter must be installed locally.
// The result is committed; the deploy does not run this script.
import sharp from 'sharp'

const logoPath = new URL('../public/icons/Logo_Filled.png', import.meta.url).pathname
const outPath = new URL('../public/icons/og-image.png', import.meta.url).pathname

const W = 1200, H = 630, LOGO = 430
const textX = 600
const textWidth = 310 // width of "Developer"; the gradient spans exactly this
// Inter's Æ has a wide right side bearing that the SVG renderer does not kern, leaving Æ–N visibly wider
// than N–K (both are stem-to-stem pairs). This pulls "NK." in so both gaps match (measured: 4px each).
// It also makes up for the -4 letter-spacing that is lost where the <tspan> starts.
const AE_N_KERN = -9

// Neighbours of the logo's green (#33ff00): bluish green -> logo green -> light lime.
const stops = ['#00d68f', '#33ff00', '#c6ff4d']
  .map((color, i, all) => `<stop offset="${(i / (all.length - 1)) * 100}%" stop-color="${color}"/>`)
  .join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="${textX}" x2="${textX + textWidth}" y1="0" y2="0" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs>
  <rect width="100%" height="100%" fill="#09090b"/>
  <text x="${textX}" y="250" font-family="Inter" font-weight="900" font-size="132" letter-spacing="-4" fill="#fafafa">HÆ<tspan dx="${AE_N_KERN}">NK.</tspan></text>
  <text x="${textX + 4}" y="330" font-family="Inter" font-weight="200" font-size="46" fill="#d4d4d8">cross-domain</text>
  <text x="${textX}" y="400" font-family="Inter" font-weight="900" font-size="64" letter-spacing="-1.5" fill="url(#g)">Developer</text>
  <text x="${textX}" y="470" font-family="Inter" font-size="64" letter-spacing="-1.5"><tspan font-weight="200" fill="#d4d4d8" font-size="40">&amp;</tspan><tspan dx="16" font-weight="900" fill="url(#g)">Designer</tspan></text>
</svg>`

const logo = await sharp(logoPath).resize(LOGO, LOGO).toBuffer()
await sharp(Buffer.from(svg))
  .composite([{ input: logo, left: 110, top: Math.round((H - LOGO) / 2) }])
  .png({ compressionLevel: 9 })
  .toFile(outPath)

console.log(`Wrote ${outPath}`)
