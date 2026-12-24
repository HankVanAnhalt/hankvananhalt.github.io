// Rebuilds the rotating text ring (#RING_ROTATE) of app/assets/icons/logo-ring.svg from its glyph outlines.
//
//   node scripts/logo-ring.mjs extract [source.svg]   read glyphs + original placement -> scripts/logo-ring.glyphs.json
//   node scripts/logo-ring.mjs build [--warp=0.5] [--keep-spacing] [--out=file.svg]
//
// `extract` is only needed after a new export from Affinity (defaults to the current logo-ring.svg).
// `build` always starts from the extracted, undistorted outlines, so it can be re-run any number of times.
//
// What `build` changes compared to the Affinity export:
// - WARP bends every glyph along the circle (polar mapping) instead of rotating it rigidly. At 1, vertical
//   strokes point exactly at the ring's centre, so neighbouring edges are (almost) parallel; the glyphs
//   become slightly wider at the outside. Widths are kept at mid-height. 0 = rigid, like the original.
// - The gaps around the separator dots are made equal, and the text closes the circle exactly (no seam).
// - TRACKING and KERNING adjust letter spacing inside words, in 1/1000 em like Affinity's character panel.
//
// The website only ever gets the static SVG this writes; nothing here runs at build or page load.
import { readFile, writeFile } from 'node:fs/promises'

const ROOT = new URL('../', import.meta.url)
const LOGO = new URL('app/assets/icons/logo-ring.svg', ROOT)
const GLYPHS = new URL('scripts/logo-ring.glyphs.json', ROOT)
const RING_CENTRE = JSON.parse(await readFile(new URL('app/data/logo-ring.json', ROOT), 'utf8')).centre

// Reading order of the 34 glyphs, starting at the first glyph in the SVG. '·' are the separator dots.
const TEXT = 'VIDEO·XR·SOUND·ART·GAME·WEB·MEDIA·'

// ---- Design settings -----------------------------------------------------------------------------------
const WARP = 1
// Centre of the face's outer arc, measured from the artwork (app/data/logo-ring.json). The ring is placed on
// it and Logo.vue rotates the ring around the same point, so ring, face and pivot share one centre.
const TRACKING = 0 // added between all letters inside a word, 1/1000 em
// Extra space for a letter pair (or letter/dot pair, e.g. 'A·'), 1/1000 em. Negative = tighter.
const KERNING = {
}
// ---------------------------------------------------------------------------------------------------------

const args = process.argv.slice(2)
const flag = (name) => args.find(a => a.startsWith(`--${name}`))
const flagValue = (name, fallback) => {
  const f = flag(name)
  return f && f.includes('=') ? f.split('=')[1] : fallback
}

// ---- Geometry helpers ---------------------------------------------------------------------------------
const add = (a, b) => [a[0] + b[0], a[1] + b[1]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const mul = (a, k) => [a[0] * k, a[1] * k]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
const lerp = (a, b, t) => add(a, mul(sub(b, a), t))
const rot = (p, deg) => {
  const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r)
  return [c * p[0] - s * p[1], s * p[0] + c * p[1]]
}

// ---- SVG path parsing: everything becomes absolute cubic segments ---------------------------------------
// Supports M L H V C Q A Z (absolute and relative), which is what Affinity's text outlines use.
function parsePath(d) {
  let i = 0
  const skip = () => { while (i < d.length && /[\s,]/.test(d[i])) i++ }
  const number = () => {
    skip()
    const m = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(d.slice(i))
    if (!m) throw new Error(`Number expected at ${i} in path: ${d.slice(i, i + 20)}`)
    i += m[0].length
    return parseFloat(m[0])
  }
  const arcFlag = () => { skip(); const f = d[i++]; if (f !== '0' && f !== '1') throw new Error('Bad arc flag'); return f === '1' }

  const segments = [] // { c: [p0, p1, p2, p3], line: boolean }
  let cur = [0, 0], start = [0, 0], cmd = null
  const line = (to) => { segments.push({ c: [cur, lerp(cur, to, 1 / 3), lerp(cur, to, 2 / 3), to], line: true }); cur = to }

  while (true) {
    skip()
    if (i >= d.length) break
    if (/[a-zA-Z]/.test(d[i])) cmd = d[i++]
    else if (!cmd) throw new Error('Path must start with a command')
    const rel = cmd === cmd.toLowerCase()
    const pt = () => { const p = [number(), number()]; return rel ? add(cur, p) : p }
    switch (cmd.toUpperCase()) {
      case 'M':
        cur = start = pt()
        segments.push({ move: true, p: cur })
        cmd = rel ? 'l' : 'L' // further pairs are implicit line-tos
        break
      case 'L': line(pt()); break
      case 'H': { const x = number(); line([rel ? cur[0] + x : x, cur[1]]); break }
      case 'V': { const y = number(); line([cur[0], rel ? cur[1] + y : y]); break }
      case 'C': { const p1 = pt(), p2 = pt(), p3 = pt(); segments.push({ c: [cur, p1, p2, p3] }); cur = p3; break }
      case 'Q': {
        const q = pt(), p3 = pt()
        segments.push({ c: [cur, lerp(cur, q, 2 / 3), lerp(p3, q, 2 / 3), p3] })
        cur = p3
        break
      }
      case 'A': {
        const rx = number(), ry = number(), phi = number(), large = arcFlag(), sweep = arcFlag(), to = pt()
        for (const c of arcToCubics(cur, rx, ry, phi, large, sweep, to)) segments.push({ c })
        cur = to
        break
      }
      case 'Z':
        if (Math.hypot(...sub(cur, start)) > 1e-9) line(start)
        segments.push({ close: true })
        cur = start
        cmd = null
        break
      default: throw new Error(`Unsupported path command ${cmd}`)
    }
  }
  return segments
}

// SVG arc (endpoint parameterisation) -> cubic Béziers, at most 90° each.
function arcToCubics(p1, rx, ry, phiDeg, large, sweep, p2) {
  rx = Math.abs(rx); ry = Math.abs(ry)
  if (!rx || !ry) return [[p1, lerp(p1, p2, 1 / 3), lerp(p1, p2, 2 / 3), p2]]
  const phi = phiDeg * Math.PI / 180, cos = Math.cos(phi), sin = Math.sin(phi)
  const dx = (p1[0] - p2[0]) / 2, dy = (p1[1] - p2[1]) / 2
  const x1 = cos * dx + sin * dy, y1 = -sin * dx + cos * dy
  const lambda = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry)
  if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda) }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1
  const den = rx * rx * y1 * y1 + ry * ry * x1 * x1
  const coef = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den))
  const cxp = coef * rx * y1 / ry, cyp = -coef * ry * x1 / rx
  const cx = cos * cxp - sin * cyp + (p1[0] + p2[0]) / 2
  const cy = sin * cxp + cos * cyp + (p1[1] + p2[1]) / 2
  const angle = (u, v) => Math.atan2(u[0] * v[1] - u[1] * v[0], dot(u, v))
  const u = [(x1 - cxp) / rx, (y1 - cyp) / ry], v = [(-x1 - cxp) / rx, (-y1 - cyp) / ry]
  const t1 = angle([1, 0], u)
  let dt = angle(u, v)
  if (!sweep && dt > 0) dt -= 2 * Math.PI
  if (sweep && dt < 0) dt += 2 * Math.PI
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9)), step = dt / n
  const k = 4 / 3 * Math.tan(step / 4)
  const toEllipse = ([ux, uy]) => [cx + rx * cos * ux - ry * sin * uy, cy + rx * sin * ux + ry * cos * uy]
  const out = []
  for (let s = 0; s < n; s++) {
    const a = t1 + s * step, b = a + step
    const pa = [Math.cos(a), Math.sin(a)], pb = [Math.cos(b), Math.sin(b)]
    out.push([pa, add(pa, mul([-pa[1], pa[0]], k)), sub(pb, mul([-pb[1], pb[0]], k)), pb].map(toEllipse))
  }
  out[0][0] = p1; out[out.length - 1][3] = p2
  return out
}

const bezier = (c, t) => {
  const m = 1 - t
  return add(add(mul(c[0], m * m * m), mul(c[1], 3 * m * m * t)), add(mul(c[2], 3 * m * t * t), mul(c[3], t * t * t)))
}

// Part of a cubic between t=a and t=b (de Casteljau).
function cubicPart(c, a, b) {
  const split = (c, t) => {
    const p01 = lerp(c[0], c[1], t), p12 = lerp(c[1], c[2], t), p23 = lerp(c[2], c[3], t)
    const p012 = lerp(p01, p12, t), p123 = lerp(p12, p23, t), p = lerp(p012, p123, t)
    return [[c[0], p01, p012, p], [p, p123, p23, c[3]]]
  }
  const left = b < 1 ? split(c, b)[0] : c
  return a > 0 ? split(left, a / b)[1] : left
}

function inkBounds(segments) {
  let xMin = Infinity, xMax = -Infinity, yMin = Infinity
  for (const s of segments) {
    if (!s.c) continue
    for (let k = 0; k <= 24; k++) {
      const [x, y] = bezier(s.c, k / 24)
      xMin = Math.min(xMin, x); xMax = Math.max(xMax, x); yMin = Math.min(yMin, y)
    }
  }
  return { xMin, xMax, yMin }
}

function ringGroup(svg) {
  const start = svg.indexOf('<g id="RING_ROTATE"')
  if (start < 0) throw new Error('No <g id="RING_ROTATE"> found')
  let depth = 0
  for (const m of svg.slice(start).matchAll(/<g\b|<\/g>/g)) {
    depth += m[0] === '</g>' ? -1 : 1
    if (depth === 0) return { start, end: start + m.index + 4 }
  }
  throw new Error('Unclosed RING_ROTATE group')
}

// ---- extract ----------------------------------------------------------------------------------------------
async function extract(sourceUrl) {
  const svg = await readFile(sourceUrl, 'utf8')
  const { start, end } = ringGroup(svg)
  const paths = [...svg.slice(start, end).matchAll(/<path\b[^>]*?\sd="([^"]+)"[^>]*?transform="rotate\(([^)]+)\)\s*scale\(([^)]+)\)"/g)]
  if (paths.length !== TEXT.length) throw new Error(`Expected ${TEXT.length} glyphs, found ${paths.length}`)

  const glyphs = paths.map(([, d, rotateArgs, scale], index) => {
    const [a, px, py] = rotateArgs.trim().split(/[\s,]+/).map(Number)
    const s = Number(scale)
    // rotate(a px py) scale(s): local p -> R(a)(s p - P) + P
    const place = p => add(rot(sub(mul(p, s), [px, py]), a), [px, py])
    const bounds = inkBounds(parsePath(d))
    return {
      char: TEXT[index], d, s, ...bounds,
      origin: place([0, 0]),
      tangent: rot([1, 0], a), // baseline direction
      up: rot([0, -1], a), // away from the ring centre
      inkCentre: place([(bounds.xMin + bounds.xMax) / 2, 0])
    }
  })

  // Separator dots are far lower than any capital; if they don't sit where TEXT has '·', the order is off.
  const misplaced = glyphs.filter(g => (g.char === '·') !== (-g.yMin < 0.5))
  if (misplaced.length) throw new Error(`Glyphs do not match TEXT at: ${misplaced.map(g => glyphs.indexOf(g)).join(', ')}`)

  // Ring centre: least-squares intersection of all glyphs' "up" lines.
  let a11 = 0, a12 = 0, a22 = 0, b1 = 0, b2 = 0
  for (const g of glyphs) {
    const [ux, uy] = g.up
    const m11 = 1 - ux * ux, m12 = -ux * uy, m22 = 1 - uy * uy
    a11 += m11; a12 += m12; a22 += m22
    b1 += m11 * g.inkCentre[0] + m12 * g.inkCentre[1]
    b2 += m12 * g.inkCentre[0] + m22 * g.inkCentre[1]
  }
  const det = a11 * a22 - a12 * a12
  const centre = [(a22 * b1 - a12 * b2) / det, (a11 * b2 - a12 * b1) / det]

  const radii = glyphs.map(g => dot(sub(g.origin, centre), g.up))
  const baselineRadius = radii.reduce((x, y) => x + y) / radii.length
  const scale = glyphs.reduce((x, g) => x + g.s, 0) / glyphs.length
  const direction = Math.sign(dot(glyphs[0].tangent, [-glyphs[0].up[1], glyphs[0].up[0]]))

  const out = {
    source: decodeURIComponent(new URL(sourceUrl).pathname.split('/').pop()),
    centre, baselineRadius, scale, direction,
    capHeight: Math.max(...glyphs.filter(g => g.char !== '·').map(g => -g.yMin)),
    glyphs: glyphs.map(g => {
      const foot = add(centre, mul(g.up, baselineRadius))
      return {
        char: g.char, d: g.d, xMin: g.xMin, xMax: g.xMax,
        anchor: dot(sub(foot, g.origin), g.tangent) / g.s, // local x (em) where the glyph touches the circle
        angle: Math.atan2(g.up[1], g.up[0]) // radians, direction from centre
      }
    })
  }
  await writeFile(GLYPHS, JSON.stringify(out, null, 2) + '\n')

  const spread = Math.max(...radii) - Math.min(...radii)
  console.log(`Extracted ${glyphs.length} glyphs -> ${GLYPHS.pathname}`)
  console.log(`Ring centre ${centre.map(v => v.toFixed(2)).join(', ')}, baseline radius ${baselineRadius.toFixed(2)} (spread ${spread.toFixed(3)})`)
}

// ---- build -------------------------------------------------------------------------------------------------
async function build() {
  const ring = JSON.parse(await readFile(GLYPHS, 'utf8'))
  const warp = Number(flagValue('warp', WARP))
  const keepSpacing = !!flag('keep-spacing')
  const outUrl = flag('out') ? new URL(flagValue('out'), `file://${process.cwd()}/`) : LOGO
  const { baselineRadius: Rb, scale: s, direction, glyphs } = ring
  const C = RING_CENTRE

  // Arc lengths are converted to angles at this radius: the baseline for rigid glyphs (matches Affinity),
  // mid-height for fully warped ones (keeps each glyph's width there).
  const Rl = Rb + warp * (ring.capHeight * s / 2)
  const em = v => v / 1000 * s // 1/1000 em -> SVG units

  const isDot = g => g.char === '·'
  const n = glyphs.length
  const right = g => (g.xMax - g.anchor) * s // ink extent right of the anchor
  const left = g => (g.anchor - g.xMin) * s

  // Angle from glyph i's anchor to glyph i+1's anchor.
  const steps = []
  let fixed = 0, boundaries = 0
  for (let i = 0; i < n; i++) {
    const a = glyphs[i], b = glyphs[(i + 1) % n]
    const kern = em(KERNING[a.char + b.char] ?? 0)
    if (isDot(a) === isDot(b)) {
      // Inside a word: keep the original ink gap, plus tracking and kerning.
      let dPhi = b.angle - a.angle
      dPhi = Math.atan2(Math.sin(dPhi), Math.cos(dPhi)) * direction
      const originalGap = dPhi * Rb - right(a) - left(b)
      const step = (right(a) + originalGap + em(TRACKING) + kern + left(b)) / Rl
      steps.push({ step }); fixed += step
    } else {
      const step = (right(a) + kern + left(b)) / Rl
      steps.push({ step, boundary: true }); fixed += step; boundaries++
    }
  }
  // Remaining angle is shared equally by all word/dot boundaries, so the text closes the circle exactly.
  const separatorGap = (2 * Math.PI - fixed) / boundaries

  const angles = [glyphs[0].angle]
  for (let i = 1; i < n; i++) {
    const prev = steps[i - 1]
    angles.push(angles[i - 1] + direction * (prev.step + (prev.boundary ? separatorGap : 0)))
  }
  if (keepSpacing) glyphs.forEach((g, i) => { angles[i] = g.angle })

  // One decimal is 0.04px at the logo's display size. Relative commands keep the file small; each delta is
  // taken from the previous *rounded* point, so rounding never accumulates.
  const round = v => Math.round(v * 10) / 10
  const fmt = v => {
    const t = Number(v.toFixed(1)).toString()
    return t.replace(/^(-?)0\./, '$1.')
  }
  const join = values => values.map(fmt).join(' ').replace(/ -/g, '-')
  let ringRadius = 0 // outermost point of the ring (curve control points bound their curves)
  const track = q => { ringRadius = Math.max(ringRadius, Math.hypot(...sub(q, C))) }
  const pathData = glyphs.map((g, i) => {
    const theta = angles[i]
    const U = [Math.cos(theta), Math.sin(theta)]
    const T = mul([-U[1], U[0]], direction)
    // Local glyph point (em, y down) -> SVG.
    const map = ([x, y]) => {
      const along = (x - g.anchor) * s, height = -y * s
      const rigid = add(add(C, mul(U, Rb + height)), mul(T, along))
      if (!warp) return rigid
      const t = theta + direction * along / Rl
      const polar = add(C, mul([Math.cos(t), Math.sin(t)], Rb + height))
      return lerp(rigid, polar, warp)
    }
    // Control points follow the mapping's local derivative, so curves stay tangent-continuous.
    const jacobian = p => {
      const e = 1e-5, m = map(p)
      return [mul(sub(map(add(p, [e, 0])), m), 1 / e), mul(sub(map(add(p, [0, e])), m), 1 / e)]
    }
    const mapVector = (p, v) => { const [jx, jy] = jacobian(p); return add(mul(jx, v[0]), mul(jy, v[1])) }

    let d = '', pen = [0, 0], subpathStart = [0, 0]
    const rel = (q) => { const r = [round(q[0]), round(q[1])]; return [r[0] - pen[0], r[1] - pen[1]] }
    const moveTo = (q) => { track(q); const r = [round(q[0]), round(q[1])]; d += `M${join(r)}`; pen = r; subpathStart = r }
    const lineTo = (q) => { track(q); const delta = rel(q); d += `l${join(delta)}`; pen = add(pen, delta).map(round) }
    const curveTo = (q1, q2, q3) => {
      [q1, q2, q3].forEach(track)
      const end = rel(q3)
      d += `c${join([...rel(q1), ...rel(q2), ...end])}`
      pen = add(pen, end).map(round)
    }
    for (const seg of parsePath(g.d)) {
      if (seg.move) { moveTo(map(seg.p)); continue }
      if (seg.close) { d += 'z'; pen = subpathStart; continue }
      const c = seg.c
      // Vertical lines stay straight under every mapping; with no warp, all lines do.
      if (seg.line && (!warp || Math.abs(c[3][0] - c[0][0]) < 1e-9)) { lineTo(map(c[3])); continue }
      const length = Math.hypot(...sub(c[3], c[0])) + Math.hypot(...sub(c[1], c[0])) + Math.hypot(...sub(c[2], c[3]))
      const pieces = warp ? Math.max(1, Math.ceil(length / 0.25)) : 1
      for (let k = 0; k < pieces; k++) {
        const p = cubicPart(c, k / pieces, (k + 1) / pieces)
        const p0 = map(p[0]), p3 = map(p[3])
        const p1 = add(p0, mapVector(p[0], sub(p[1], p[0])))
        const p2 = add(p3, mapVector(p[3], sub(p[2], p[3])))
        curveTo(p1, p2, p3)
      }
    }
    return `<path d="${d}" style="fill:#fff;fill-rule:nonzero"/>`
  })

  let svg = await readFile(LOGO, 'utf8')
  // The spinning ring sweeps a full circle, so the canvas is a square around the ring centre with 1 unit of
  // room: otherwise letters get cut off at the edges as they pass (the Affinity canvas is cropped to the art).
  const half = Math.ceil(ringRadius + 1)
  const viewBox = [C[0] - half, C[1] - half, 2 * half, 2 * half].map(v => Number(v.toFixed(2))).join(' ')
  if (!/viewBox="[^"]*"/.test(svg)) throw new Error('logo-ring.svg has no viewBox')
  svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${viewBox}"`)
  const { start, end } = ringGroup(svg)
  const group = `<g id="RING_ROTATE"><g id="RING_TEXT">${pathData.join('')}</g></g>`
  await writeFile(outUrl, svg.slice(0, start) + group + svg.slice(end))

  const deg = r => (r * 180 / Math.PI).toFixed(2)
  console.log(`warp ${warp}${keepSpacing ? ', original spacing' : `, separator gap ${deg(separatorGap)}°`}, viewBox ${viewBox} -> ${decodeURIComponent(outUrl.pathname)}`)
}

const command = args[0]
if (command === 'extract') await extract(args[1] ? new URL(args[1], `file://${process.cwd()}/`) : LOGO)
else if (command === 'build') await build()
else console.log('Usage: node scripts/logo-ring.mjs extract [source.svg] | build [--warp=0.5] [--keep-spacing] [--out=file.svg]')
