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

  // A 1px gap separates each plug part from the one behind it; later parts are nearer the viewer. The parts are
  // drawn with the gaps already cut out, as plain paths: an SVG <mask> would be simpler, but Safari has shown
  // the whole rectangle instead of the cable, most likely by dropping that mask inside a CSS mask image.
  const arc = (r, large, sweep, t, y) => `A${r} ${r} 0 ${large} ${sweep} ${pt(at(t, y))}`
  const RIM = [6, 4.5]          // outer and inner radius of the socket's rim
  const BARREL = [1, 6.5, 3]    // from, to (centres of its round ends) and radius; starts a little down from the centre
  const RELIEF = [9.5, 1.75]    // centre and radius of the strain relief's round back
  const GAP = 1

  // Rim: a ring, open where the barrel and its gap cross it.
  const cut = BARREL[2] + GAP
  const [outer, inner] = RIM.map(r => Math.sqrt(r * r - cut * cut))
  const rim = `M${pt(at(outer, cut))}${arc(RIM[0], 1, 1, outer, -cut)}L${pt(at(inner, -cut))}${arc(RIM[1], 1, 0, inner, cut)}Z`

  // Barrel: a capsule whose front end is hollowed out by the strain relief's gap (two circles intersecting at t, y).
  const [from, to, r] = BARREL
  const hollow = RELIEF[1] + GAP
  const d = RELIEF[0] - to
  const dt = (d * d + r * r - hollow * hollow) / (2 * d)
  const [t, y] = [to + dt, Math.sqrt(r * r - dt * dt)]
  const barrel = `M${pt(at(from, r))}${arc(r, 0, 1, from, -r)}L${pt(at(to, -r))}${arc(r, 0, 1, t, -y)}`
    + `${arc(hollow, 0, 0, t, y)}${arc(r, 0, 1, to, r)}Z`

  // Strain relief: tapers from the barrel down to the cable, rounded at the back.
  const relief = `M${pt(at(9.5, 1.75))}L${pt(at(12.5, 0.75))}L${pt(at(12.5, -0.75))}L${pt(at(9.5, -1.75))}`
    + `${arc(RELIEF[1], 0, 0, 9.5, 1.75)}Z`

  // Inside the rim is the hole in the wall, left in the background colour: the barrel disappears into it, and
  // only a thin dark crescent of the hole shows beside it.
  const shapes = `<path d="${rim}${barrel}${relief}"/>`
    + `<path d="${cable}" fill="none" stroke="#000" stroke-width="${CABLE}"/>`
    + (flare ? `<path d="M-0.75 ${H - 4}C-0.75 ${H - 1.5} -2 ${H} -4.75 ${H}H4.75C2 ${H} 0.75 ${H - 1.5} 0.75 ${H - 4}Z"/>` : '')
  // Symmetric around the attach point, wide enough for everything.
  return { shapes, H, WIDTH: 2 * Math.max(15, Math.ceil(reach + 0.5)) }
}

export function svg({ shapes, H, WIDTH }, flip = false) {
  const body = flip ? `<g transform="translate(0 ${H}) scale(1 -1)">${shapes}</g>` : shapes
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-WIDTH / 2} 0 ${WIDTH} ${H}" width="${WIDTH}" height="${H}">${body}</svg>\n`
}

// Only when run, not when imported (e.g. to try out variants).
if (import.meta.url === `file://${process.argv[1]}`) {
  await writeFile(new URL('jack-contact.svg', OUT), svg(jack(80, { flare: true, socketX: 0, slope: 1, hang: { radius: 12, drop: 56.5, swing: 16, settle: 22 } })))
  await writeFile(new URL('jack-landing.svg', OUT), svg(jack(48, { flare: false, socketX: 0, slope: 1, hang: { radius: 6, drop: 32, swing: 12, settle: 14 } }), true))
}
