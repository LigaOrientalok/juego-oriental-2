import * as THREE from 'three'

const cache = new Map()

function cached(key, factory) {
  if (!cache.has(key)) cache.set(key, factory())
  return cache.get(key)
}

function lathe(points, segments = 16) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments)
}

function extrude(shape, depth = 0.1, bevel = 0.02) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 2, curveSegments: 14,
  })
  geo.center()
  return geo
}

export const GEO = {
  torso: () => cached('torso', () => lathe([
    [0.0, -0.33], [0.19, -0.33], [0.23, -0.24], [0.27, -0.05],
    [0.295, 0.16], [0.285, 0.31], [0.22, 0.39], [0.11, 0.42], [0.0, 0.42],
  ], 22)),
  neck: () => cached('neck', () => lathe([
    [0.0, -0.08], [0.085, -0.08], [0.095, 0.0], [0.085, 0.08], [0.0, 0.08],
  ], 16)),
  collar: () => cached('collar', () => lathe([
    [0.09, -0.03], [0.15, -0.03], [0.155, 0.04], [0.12, 0.065], [0.09, 0.03],
  ], 20)),
  shorts: () => cached('shorts', () => lathe([
    [0.0, -0.28], [0.23, -0.28], [0.255, -0.18], [0.245, 0.02], [0.21, 0.13], [0.0, 0.13],
  ], 20)),
  shortsLeg: () => cached('shortsLeg', () => lathe([
    [0.078, -0.19], [0.14, -0.19], [0.145, -0.04], [0.13, 0.07], [0.092, 0.09],
  ], 14)),
  thigh: () => cached('thigh', () => lathe([
    [0.082, -0.35], [0.13, -0.31], [0.15, -0.12], [0.155, 0.06], [0.14, 0.25], [0.1, 0.31],
  ], 14)),
  shin: () => cached('shin', () => lathe([
    [0.066, -0.35], [0.098, -0.29], [0.118, -0.14], [0.11, 0.02], [0.095, 0.19], [0.088, 0.31],
  ], 14)),
  sock: () => cached('sock', () => lathe([
    [0.067, -0.31], [0.098, -0.27], [0.108, -0.12], [0.103, 0.0], [0.108, 0.06],
    [0.105, 0.1], [0.108, 0.14], [0.104, 0.17], [0.098, 0.25],
  ], 14)),
  sleeve: () => cached('sleeve', () => lathe([
    [0.088, -0.22], [0.11, -0.17], [0.13, -0.04], [0.14, 0.09], [0.118, 0.16],
  ], 14)),
  forearm: () => cached('forearm', () => lathe([
    [0.056, -0.29], [0.078, -0.23], [0.088, -0.08], [0.098, 0.08], [0.088, 0.19],
  ], 12)),
  glove: () => cached('glove', () => lathe([
    [0.0, -0.13], [0.062, -0.12], [0.082, -0.05], [0.078, 0.04], [0.058, 0.1], [0.0, 0.11],
  ], 12)),
  hand: () => cached('hand', () => lathe([
    [0.0, -0.11], [0.055, -0.1], [0.07, -0.04], [0.065, 0.03], [0.05, 0.08], [0.0, 0.09],
  ], 12)),
  finger: () => cached('finger', () => lathe([
    [0.0, -0.055], [0.018, -0.05], [0.02, 0.01], [0.018, 0.05], [0.0, 0.06],
  ], 8)),
  boot: () => cached('boot', () => {
    const s = new THREE.Shape()
    s.moveTo(-0.11, -0.075)
    s.quadraticCurveTo(-0.135, 0.02, -0.085, 0.095)
    s.quadraticCurveTo(-0.01, 0.135, 0.125, 0.08)
    s.quadraticCurveTo(0.26, 0.07, 0.28, -0.01)
    s.quadraticCurveTo(0.28, -0.08, 0.185, -0.09)
    s.lineTo(-0.095, -0.09)
    s.closePath()
    return extrude(s, 0.16, 0.03)
  }),
  bootStud: () => cached('bootStud', () => new THREE.ConeGeometry(0.022, 0.045, 6)),
  head: () => cached('head', () => lathe([
    [0.0, -0.25], [0.12, -0.24], [0.19, -0.17], [0.225, -0.05],
    [0.24, 0.08], [0.225, 0.2], [0.16, 0.275], [0.0, 0.295],
  ], 22)),
  ear: () => cached('ear', () => {
    const s = new THREE.Shape()
    s.moveTo(0, -0.055)
    s.quadraticCurveTo(0.06, -0.04, 0.055, 0.02)
    s.quadraticCurveTo(0.04, 0.07, 0, 0.055)
    s.closePath()
    return extrude(s, 0.025, 0.008)
  }),
  nose: () => cached('nose', () => lathe([
    [0.0, -0.048], [0.034, -0.032], [0.03, 0.028], [0.02, 0.058], [0.0, 0.062],
  ], 10)),
  brow: () => cached('brow', () => {
    const s = new THREE.Shape()
    s.moveTo(-0.058, 0)
    s.quadraticCurveTo(0, 0.02, 0.058, -0.005)
    s.quadraticCurveTo(0, 0.005, -0.058, -0.012)
    s.closePath()
    return extrude(s, 0.012, 0.003)
  }),
  mouth: () => cached('mouth', () => {
    const s = new THREE.Shape()
    s.moveTo(-0.055, 0.01)
    s.quadraticCurveTo(0, -0.02, 0.055, 0.01)
    s.quadraticCurveTo(0, -0.005, -0.055, 0.015)
    s.closePath()
    return extrude(s, 0.008, 0.002)
  }),
  hairCap: () => cached('hairCap', () => lathe([
    [0.0, 0.295], [0.125, 0.29], [0.215, 0.24], [0.245, 0.145],
    [0.245, 0.065], [0.225, 0.045], [0.21, 0.145], [0.135, 0.225], [0.0, 0.235],
  ], 22)),
  hairTuft: () => cached('hairTuft', () => {
    const s = new THREE.Shape()
    s.moveTo(-0.075, -0.03)
    s.quadraticCurveTo(-0.02, 0.12, 0.055, 0.075)
    s.quadraticCurveTo(0.095, 0.03, 0.075, -0.03)
    s.closePath()
    return extrude(s, 0.055, 0.014)
  }),
  eye: () => cached('eye', () => new THREE.SphereGeometry(0.033, 12, 10)),
  iris: () => cached('iris', () => new THREE.SphereGeometry(0.019, 10, 8)),
  pupil: () => cached('pupil', () => new THREE.SphereGeometry(0.01, 8, 8)),
  shadow: () => cached('shadow', () => new THREE.CircleGeometry(0.5, 24)),
  controlRing: () => cached('controlRing', () => new THREE.RingGeometry(0.58, 0.78, 40)),
  controlRingOuter: () => cached('controlRingOuter', () => new THREE.RingGeometry(0.82, 0.86, 40)),
  controlArrow: () => cached('controlArrow', () => new THREE.ConeGeometry(0.18, 0.34, 16)),
  dorsal: () => cached('dorsal', () => new THREE.PlaneGeometry(0.28, 0.26)),
  chestStripe: () => cached('chestStripe', () => new THREE.PlaneGeometry(0.065, 0.52)),
  crest: () => cached('crest', () => new THREE.CircleGeometry(0.055, 20)),
  shortsStripe: () => cached('shortsStripe', () => new THREE.PlaneGeometry(0.03, 0.2)),
}

const matCache = new Map()

export function mat(color, opts = {}) {
  const key = `${color}|${opts.roughness ?? 0.6}|${opts.metalness ?? 0.05}|${opts.emissive || ''}|${opts.emissiveIntensity ?? 0}|${opts.transparent ? 1 : 0}|${opts.opacity ?? 1}|${opts.side || 0}|${opts.flat || 0}`
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.6,
      metalness: opts.metalness ?? 0.05,
      emissive: opts.emissive || '#000000',
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: !!opts.transparent,
      opacity: opts.opacity ?? 1,
      side: opts.side || THREE.FrontSide,
      flatShading: !!opts.flat,
    }))
  }
  return matCache.get(key)
}

const numberTextures = new Map()
export function dorsalTexture(number, color) {
  const key = `${number}-${color}`
  if (!numberTextures.has(key)) {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 128
    const ctx = c.getContext('2d')
    ctx.clearRect(0, 0, 128, 128)
    ctx.fillStyle = 'rgba(0,0,0,0.12)'
    ctx.fillText(String(number), 67, 71)
    ctx.fillStyle = color
    ctx.font = '900 92px "Segoe UI", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(number), 64, 68)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    numberTextures.set(key, tex)
  }
  return numberTextures.get(key)
}

const crestTextures = new Map()
export function crestTexture(text = 'LO', bg = '#f5c518', fg = '#0f2e63') {
  const key = `${text}-${bg}-${fg}`
  if (!crestTextures.has(key)) {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 128
    const ctx = c.getContext('2d')
    ctx.clearRect(0, 0, 128, 128)
    ctx.fillStyle = bg
    ctx.beginPath(); ctx.arc(64, 64, 54, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = fg
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.fillStyle = fg
    ctx.font = '900 44px "Segoe UI", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 64, 67)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    crestTextures.set(key, tex)
  }
  return crestTextures.get(key)
}
