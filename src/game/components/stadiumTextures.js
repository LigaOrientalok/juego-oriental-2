import * as THREE from 'three'

const cache = new Map()

function cached(key, factory) {
  if (!cache.has(key)) cache.set(key, factory())
  return cache.get(key)
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function finish(canvas, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function grassTexture(preset = 'night') {
  return cached(`grass-${preset}`, () => {
    const [c, ctx] = makeCanvas(1024, 1024)
    const light = preset === 'day' ? '#43b24f' : '#2c8c3d'
    const dark = preset === 'day' ? '#329640' : '#217232'
    const stripeW = 1024 / 12
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 === 0 ? light : dark
      ctx.fillRect(0, i * stripeW, 1024, stripeW)
    }
    for (let i = 0; i < 22000; i++) {
      const x = Math.random() * 1024
      const y = Math.random() * 1024
      const g = Math.floor(70 + Math.random() * 90)
      const a = 0.05 + Math.random() * 0.09
      ctx.fillStyle = `rgba(${g - 30}, ${g + 40}, ${g - 25}, ${a})`
      ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 3)
    }
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = 'rgba(120, 200, 90, 0.10)'
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 7)
    }
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 1024
      const y = Math.random() * 1024
      const rad = 20 + Math.random() * 70
      const grd = ctx.createRadialGradient(x, y, 2, x, y, rad)
      grd.addColorStop(0, 'rgba(20, 60, 25, 0.12)')
      grd.addColorStop(1, 'rgba(20, 60, 25, 0)')
      ctx.fillStyle = grd
      ctx.beginPath()
      ctx.arc(x, y, rad, 0, Math.PI * 2)
      ctx.fill()
    }
    return finish(c)
  })
}

export function grassBumpTexture() {
  return cached('grassBump', () => {
    const [c, ctx] = makeCanvas(512, 512)
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 16000; i++) {
      const v = Math.floor(90 + Math.random() * 90)
      ctx.fillStyle = `rgb(${v},${v},${v})`
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 2, 2 + Math.random() * 4)
    }
    return finish(c, false)
  })
}

export function netTexture() {
  return cached('net', () => {
    const [c, ctx] = makeCanvas(256, 256)
    ctx.clearRect(0, 0, 256, 256)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 3
    for (let i = 0; i <= 256; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke()
    }
    return finish(c)
  })
}

export function adTexture(text, preset = 'night') {
  return cached(`ad-${text}-${preset}`, () => {
    const [c, ctx] = makeCanvas(1024, 160)
    const bg = ctx.createLinearGradient(0, 0, 1024, 0)
    bg.addColorStop(0, '#0f2e63')
    bg.addColorStop(0.5, '#1e63d8')
    bg.addColorStop(1, '#0f2e63')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 1024, 160)
    ctx.fillStyle = '#f5c518'
    ctx.fillRect(0, 0, 1024, 10)
    ctx.fillRect(0, 150, 1024, 10)
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.09)'
      ctx.beginPath()
      ctx.moveTo(i * 200 - 60, 0)
      ctx.lineTo(i * 200, 0)
      ctx.lineTo(i * 200 - 60, 160)
      ctx.lineTo(i * 200 - 120, 160)
      ctx.closePath()
      ctx.fill()
    }
    ctx.fillStyle = '#f5c518'
    ctx.beginPath()
    ctx.arc(90, 80, 42, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#0f2e63'
    ctx.font = '900 30px "Segoe UI", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('LO', 90, 82)
    ctx.fillStyle = '#ffffff'
    ctx.font = '900 62px "Segoe UI", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(text, 570, 84)
    if (preset === 'night') {
      ctx.fillStyle = 'rgba(245,197,24,0.16)'
      ctx.fillRect(0, 0, 1024, 160)
    }
    return finish(c)
  })
}

export function glowTexture() {
  return cached('glow', () => {
    const [c, ctx] = makeCanvas(128, 128)
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,250,215,0.95)')
    g.addColorStop(0.25, 'rgba(255,245,190,0.45)')
    g.addColorStop(1, 'rgba(255,240,170,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return finish(c)
  })
}
