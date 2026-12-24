// Draws the audio cable of the "Get in touch" link: a wall socket with a plug in it, seen slightly from the
// upper left, and a 1.5px cable hanging from it. The shapes are redrawn after a trace of a reference image.
//
//   node scripts/jack.mjs
//
// writes two mask images to app/assets/images/:
// - jack-contact.svg: socket at the top; the cable bends out of the plug, swings back under the socket, hangs
//   straight and docks onto the contact button's top edge with a small concave flare.
// - jack-landing.svg: the same, upside down and shorter: the cable hangs from "Get in touch" into a socket.
//
// Units are CSS px; the CSS shows each file at its own size, so the cable stays exactly 1.5px wide. The cable's
// attach point (button or text) is at x = 0, the horizontal centre of the viewBox, so the element can simply
// be centred; socketX: 0 puts the socket right above or below it. Only the alpha channel matters: main.css paints the shape with its own gradients.
// The website only ever gets the static SVGs this writes; nothing here runs at build or page load.
import { writeFile } from 'node:fs/promises'

const OUT = new URL('../app/assets/images/', import.meta.url)
const CABLE = 1.5

const f = v => +v.toFixed(2)
const pt = ([x, y]) => `${f(x)} ${f(y)}`

// H: height of the piece; the cable ends at (0, H). socketX: horizontal position of the socket's centre.
export function jack(H, { flare, socketX, slope = 0.55, hang }) {
  const socket = [socketX, 6.5]
  // The plug's axis, pointing out of the wall towards the viewer and down to the right (slope: dy per dx).
  const len = Math.hypot(1, slope)
  const a = [1 / len, slope / len]
  const n = [-a[1], a[0]]
  const at = (t, r = 0) => [socket[0] + a[0] * t + n[0] * r, socket[1] + a[1] * t + n[1] * r]

  // The cable starts inside the strain relief, so no seam shows where it leaves the tip.
  const start = at(12.5)
  // The cable keeps the plug's direction and, being stiff, bends in a wide arc (a circle of hang.radius) until it
  // is vertical: the apex, its outermost point. From there it swings back to the attach point's x and reaches the
  // vertical hang.drop below the plug, then hangs straight. hang.swing and hang.settle are the handle lengths
  // leaving the apex and entering the vertical: the longer, the softer those bends.
  const phi = Math.atan2(a[1], a[0])
  const apex = [start[0] + hang.radius * (1 - Math.sin(phi)), start[1] + hang.radius * Math.cos(phi)]
  const h = 4 / 3 * Math.tan((Math.PI / 2 - phi) / 4) * hang.radius   // cubic approximation of the arc
  const joint = Math.min(start[1] + hang.drop, H)
  const curves = [
    [start, at(12.5 + h), [apex[0], apex[1] - h], apex],
    [apex, [apex[0], apex[1] + hang.swing], [0, joint - hang.settle], [0, joint]],
  ]
  const cable = `M${pt(at(11.5))}L${pt(start)}` + curves.map(([, c1, c2, e]) => `C${pt(c1)} ${pt(c2)} ${pt(e)}`).join('')
    + (joint < H ? `L0 ${H}` : '')
  // How far the cable reaches sideways, for the width of the file.
  const bez = ([p0, p1, p2, p3], t) => (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3
  let reach = Math.abs(socketX) + 6
  for (const c of curves) for (let i = 0; i <= 50; i++) reach = Math.max(reach, Math.abs(bez(c.map(p => p[0]), i / 50)) + CABLE / 2)

  // Each plug part is drawn twice: first a wider black copy that cuts a 1px gap into whatever lies behind it,
  // then the part itself. Later parts are nearer the viewer.
  const bar = (t0, t1, w, colour) =>
    `<path d="M${pt(at(t0))}L${pt(at(t1))}" stroke="${colour}" stroke-width="${w}" stroke-linecap="round"/>`
  const part = (t0, t1, w) => bar(t0, t1, w + 2, '#000') + bar(t0, t1, w, '#fff')
  // Strain relief: tapers from the barrel down to the cable, rounded at the back.
  const relief = `M${pt(at(9.5, 1.75))}L${pt(at(12.5, 0.75))}L${pt(at(12.5, -0.75))}L${pt(at(9.5, -1.75))}`
    + `A1.75 1.75 0 0 0 ${pt(at(9.5, 1.75))}Z`

  // Inside the rim is the hole in the wall, left in the background colour: the barrel disappears into it, and
  // only a thin dark crescent of the hole shows beside it.
  const shapes = `<circle cx="${socket[0]}" cy="${socket[1]}" r="5.25" fill="none" stroke="#fff" stroke-width="1.5"/>`
    + part(1, 6.5, 6)                                      // barrel, starting a little down from the centre
    + `<path d="${relief}" fill="#000" stroke="#000" stroke-width="2" stroke-linejoin="round"/><path d="${relief}" fill="#fff"/>`
    + `<path d="${cable}" fill="none" stroke="#fff" stroke-width="${CABLE}"/>`
    + (flare ? `<path fill="#fff" d="M-0.75 ${H - 4}C-0.75 ${H - 1.5} -2 ${H} -4.75 ${H}H4.75C2 ${H} 0.75 ${H - 1.5} 0.75 ${H - 4}Z"/>` : '')
  // Symmetric around the attach point, wide enough for everything.
  return { shapes, H, WIDTH: 2 * Math.max(15, Math.ceil(reach + 0.5)) }
}

// The gaps are cut with an internal luminance mask, so the file's own alpha is the final shape.
export function svg({ shapes, H, WIDTH }, flip = false) {
  const x = -WIDTH / 2
  const body = flip ? `<g transform="translate(0 ${H}) scale(1 -1)">${shapes}</g>` : shapes
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} 0 ${WIDTH} ${H}" width="${WIDTH}" height="${H}">`
    + `<mask id="m" maskUnits="userSpaceOnUse" x="${x}" y="0" width="${WIDTH}" height="${H}">`
    + `<rect x="${x}" width="${WIDTH}" height="${H}"/>${body}</mask>`
    + `<rect x="${x}" width="${WIDTH}" height="${H}" mask="url(#m)"/></svg>\n`
}

// Only when run, not when imported (e.g. to try out variants).
if (import.meta.url === `file://${process.argv[1]}`) {
  await writeFile(new URL('jack-contact.svg', OUT), svg(jack(80, { flare: true, socketX: 0, slope: 1, hang: { radius: 12, drop: 56.5, swing: 16, settle: 22 } })))
  await writeFile(new URL('jack-landing.svg', OUT), svg(jack(48, { flare: false, socketX: 0, slope: 1, hang: { radius: 6, drop: 32, swing: 12, settle: 14 } }), true))
}
