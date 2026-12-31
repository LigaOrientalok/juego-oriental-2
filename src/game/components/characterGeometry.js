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
    bevelSegments: 2, curveSegments: 12,
  })
  geo.center()
  return geo
}

export const GEO = {
  torso: () => cached('torso', () => lathe([
    [0.0, -0.30], [0.19, -0.30], [0.22, -0.22], [0.25, -0.05],
    [0.275, 0.16], [0.27, 0.30], [0.21, 0.37], [0.10, 0.40], [0.0, 0.40],
  ], 20)),
  collar: () => cached('collar', () => lathe([
    [0.09, -0.03], [0.14, -0.03], [0.145, 0.04], [0.115, 0.06], [0.09, 0.03],
  ], 18)),
  shorts: () => cached('shorts', () => lathe([
    [0.0, -0.26], [0.22, -0.26], [0.245, -0.16], [0.235, 0.02], [0.20, 0.12], [0.0, 0.12],
  ], 18)),
  shortsLeg: () => cached('shortsLeg', () => lathe([
    [0.075, -0.18], [0.135, -0.18], [0.14, -0.04], [0.125, 0.06], [0.09, 0.08],
  ], 14)),
  thigh: () => cached('thigh', () => lathe([
    [0.08, -0.34], [0.125, -0.30], [0.145, -0.12], [0.15, 0.06], [0.135, 0.24], [0.10, 0.30],
  ], 14)),
  shin: () => cached('shin', () => lathe([
    [0.065, -0.34], [0.095, -0.28], [0.115, -0.14], [0.105, 0.02], [0.09, 0.18], [0.085, 0.30],
  ], 14)),
  sock: () => cached('sock', () => lathe([
    [0.065, -0.30], [0.095, -0.26], [0.105, -0.12], [0.10, 0.0], [0.105, 0.06],
    [0.102, 0.09], [0.105, 0.13], [0.102, 0.16], [0.095, 0.24],
  ], 14)),
  sleeve: () => cached('sleeve', () => lathe([
    [0.085, -0.20], [0.105, -0.16], [0.125, -0.04], [0.135, 0.08], [0.115, 0.15],
  ], 14)),
  forearm: () => cached('forearm', () => lathe([
    [0.055, -0.28], [0.075, -0.22], [0.085, -0.08], [0.095, 0.08], [0.085, 0.18],
  ], 12)),
  hand: () => cached('hand', () => lathe([
    [0.0, -0.11], [0.055, -0.10], [0.07, -0.04], [0.065, 0.03], [0.05, 0.08], [0.0, 0.09],
  ], 12)),
  finger: () => cached('finger', () => lathe([
    [0.0, -0.055], [0.018, -0.05], [0.02, 0.01], [0.018, 0.05], [0.0, 0.06],
  ], 8)),
  boot: () => cached('boot', () => {
    const s = new THREE.Shape()
    s.moveTo(-0.105, -0.07)
    s.quadraticCurveTo(-0.13, 0.02, -0.08, 0.09)
    s.quadraticCurveTo(0.0, 0.13, 0.12, 0.075)
    s.quadraticCurveTo(0.25, 0.065, 0.27, -0.01)
    s.quadraticCurveTo(0.27, -0.075, 0.18, -0.085)
    s.lineTo(-0.09, -0.085)
    s.closePath()
    return extrude(s, 0.15, 0.025)
  }),
  bootStud: () => cached('bootStud', () => new THREE.ConeGeometry(0.022, 0.045, 6)),
  head: () => cached('head', () => lathe([
    [0.0, -0.24], [0.12, -0.23], [0.185, -0.16], [0.215, -0.04],
    [0.23, 0.08], [0.215, 0.19], [0.155, 0.26], [0.0, 0.28],
  ], 20)),
  ear: () => cached('ear', () => {
    const s = new THREE.Shape()
    s.moveTo(0, -0.055)
    s.quadraticCurveTo(0.06, -0.04, 0.055, 0.02)
    s.quadraticCurveTo(0.04, 0.07, 0, 0.055)
    s.closePath()
    return extrude(s, 0.025, 0.008)
  }),
  nose: () => cached('nose', () => lathe([
    [0.0, -0.045], [0.032, -0.03], [0.028, 0.025], [0.018, 0.055], [0.0, 0.06],
  ], 10)),
  brow: () => cached('brow', () => {
    const s = new THREE.Shape()
    s.moveTo(-0.055, 0)
    s.quadraticCurveTo(0, 0.018, 0.055, -0.005)
    s.quadraticCurveTo(0, 0.004, -0.055, -0.012)
    s.closePath()
    return extrude(s, 0.012, 0.003)
  }),
  mouth: () => cached('mouth', () => {
    const s = new THREE.Shape()
    s.moveTo(-0.055, 0.008)
    s.quadraticCurveTo(0, -0.018, 0.055, 0.008)
    s.quadraticCurveTo(0, -0.005, -0.055, 0.014)
    s.closePath()
    return extrude(s, 0.008, 0.002)
  }),
  hairCap: () => cached('hairCap', () => lathe([
    [0.0, 0.28], [0.12, 0.275], [0.205, 0.23], [0.235, 0.14],
    [0.235, 0.06], [0.215, 0.04], [0.20, 0.14], [0.13, 0.21], [0.0, 0.22],
  ], 20)),
  hairTuft: () => cached('hairTuft', () => {
    const s = new THREE.Shape()
    s.moveTo(-0.07, -0.03)
    s.quadraticCurveTo(-0.02, 0.11, 0.05, 0.07)
    s.quadraticCurveTo(0.09, 0.03, 0.07, -0.03)
    s.closePath()
    return extrude(s, 0.05, 0.012)
  }),
  eye: () => cached('eye', () => new THREE.SphereGeometry(0.032, 12, 10)),
  iris: () => cached('iris', () => new THREE.SphereGeometry(0.018, 10, 8)),
  pupil: () => cached('pupil', () => new THREE.SphereGeometry(0.01, 8, 8)),
  shadow: () => cached('shadow', () => new THREE.CircleGeometry(0.48, 24)),
  controlRing: () => cached('controlRing', () => new THREE.RingGeometry(0.58, 0.78, 40)),
  controlRingOuter: () => cached('controlRingOuter', () => new THREE.RingGeometry(0.82, 0.86, 40)),
  controlArrow: () => cached('controlArrow', () => new THREE.ConeGeometry(0.18, 0.34, 16)),
  dorsal: () => cached('dorsal', () => new THREE.PlaneGeometry(0.28, 0.26)),
}

const matCache = new Map()

export function mat(color, opts = {}) {
  const key = `${color}|${opts.roughness ?? 0.6}|${opts.metalness ?? 0.05}|${opts.emissive || ''}|${opts.emissiveIntensity ?? 0}|${opts.transparent ? 1 : 0}|${opts.opacity ?? 1}`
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
