import * as THREE from 'three'

const cache = new Map()
const cached = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k) }
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
function finish(canvas, srgb = true, repeat = true) {
  const t = new THREE.CanvasTexture(canvas)
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping }
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function grassTexture(preset = 'night') {
  return cached(`grass-${preset}`, () => {
    const [c, ctx] = makeCanvas(1024, 1024)
    const light = preset === 'day' ? '#57bf58' : '#2f9542'
    const dark = preset === 'day' ? '#3ea348' : '#237634'
    const stripe = 1024 / 10
    for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 === 0 ? light : dark; ctx.fillRect(0, i * stripe, 1024, stripe) }
    for (let i = 0; i < 26000; i++) {
      const g = 70 + Math.random() * 110
      ctx.fillStyle = `rgba(${g - 35},${g + 55},${g - 30},${0.05 + Math.random() * 0.08})`
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 1 + Math.random() * 2, 2 + Math.random() * 4)
    }
    for (let i = 0; i < 2200; i++) { ctx.strokeStyle = `rgba(190,255,170,${0.04 + Math.random() * 0.05})`; ctx.beginPath(); const x=Math.random()*1024,y=Math.random()*1024; ctx.moveTo(x,y); ctx.lineTo(x+(Math.random()-0.5)*5,y+6+Math.random()*10); ctx.stroke() }
    for (let i = 0; i < 28; i++) { const x=Math.random()*1024,y=Math.random()*1024,r=30+Math.random()*90; const g=ctx.createRadialGradient(x,y,2,x,y,r); g.addColorStop(0,'rgba(20,55,20,0.13)'); g.addColorStop(1,'rgba(20,55,20,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill() }
    return finish(c)
  })
}

export function grassRoughnessTexture() {
  return cached('grassRough', () => {
    const [c, ctx] = makeCanvas(512, 512)
    ctx.fillStyle = '#b8b8b8'; ctx.fillRect(0,0,512,512)
    for (let i=0;i<18000;i++){ const v=140+Math.floor(Math.random()*90); ctx.fillStyle=`rgb(${v},${v},${v})`; ctx.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*2,2+Math.random()*4) }
    return finish(c, false)
  })
}
export function grassNormalTexture() {
  return cached('grassNormal', () => {
    const [c, ctx] = makeCanvas(512, 512)
    ctx.fillStyle = '#8080ff'; ctx.fillRect(0,0,512,512)
    for (let i=0;i<9000;i++){ ctx.fillStyle = Math.random()>0.5 ? '#8a86ff' : '#7680f2'; ctx.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*2,3+Math.random()*5) }
    return finish(c, false)
  })
}

export function concreteTexture() {
  return cached('concrete', () => {
    const [c, ctx] = makeCanvas(512, 512)
    ctx.fillStyle = '#8f949a'; ctx.fillRect(0,0,512,512)
    for (let i=0;i<12000;i++){ const v=110+Math.floor(Math.random()*70); ctx.fillStyle=`rgba(${v},${v+2},${v+5},${0.15+Math.random()*0.2})`; ctx.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*3,1+Math.random()*3) }
    ctx.strokeStyle='rgba(70,72,76,0.18)'; ctx.lineWidth=2; for(let x=0;x<=512;x+=128){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,512);ctx.stroke()} for(let y=0;y<=512;y+=128){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);ctx.stroke()}
    return finish(c)
  })
}

export function fenceTexture() {
  return cached('fence', () => {
    const [c, ctx] = makeCanvas(256, 256)
    ctx.clearRect(0,0,256,256)
    ctx.strokeStyle='rgba(210,225,240,0.85)'; ctx.lineWidth=2
    const step=16
    for(let i=-256;i<=512;i+=step){ ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i+256,256); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i,256); ctx.lineTo(i+256,0); ctx.stroke() }
    ctx.strokeStyle='rgba(120,140,160,0.35)'; ctx.lineWidth=1
    for(let i=-256;i<=512;i+=step){ ctx.beginPath(); ctx.moveTo(i+1,0); ctx.lineTo(i+257,256); ctx.stroke() }
    return finish(c)
  })
}

export function netTexture() {
  return cached('net', () => {
    const [c, ctx] = makeCanvas(256, 256)
    ctx.clearRect(0,0,256,256)
    ctx.strokeStyle='#f5f8ff'; ctx.lineWidth=2.2
    for(let i=0;i<=256;i+=16){ ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,256);ctx.stroke(); ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(256,i);ctx.stroke() }
    ctx.strokeStyle='rgba(200,210,225,0.35)'; ctx.lineWidth=1
    for(let i=8;i<=256;i+=16){ ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,256);ctx.stroke(); ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(256,i);ctx.stroke() }
    return finish(c)
  })
}

export function adTexture(text, preset = 'night', sub = '') {
  return cached(`ad-${text}-${sub}-${preset}`, () => {
    const [c, ctx] = makeCanvas(1024, 192)
    const bg = ctx.createLinearGradient(0,0,1024,0)
    bg.addColorStop(0,'#0a2452'); bg.addColorStop(0.5,'#1e63d8'); bg.addColorStop(1,'#0a2452')
    ctx.fillStyle = bg; ctx.fillRect(0,0,1024,192)
    ctx.fillStyle='#f5c518'; ctx.fillRect(0,0,1024,12); ctx.fillRect(0,180,1024,12)
    for(let i=0;i<7;i++){ ctx.fillStyle='rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(i*180-80,0); ctx.lineTo(i*180+10,0); ctx.lineTo(i*180-90,192); ctx.lineTo(i*180-180,192); ctx.closePath(); ctx.fill() }
    ctx.fillStyle='#f5c518'; ctx.beginPath(); ctx.arc(96,96,46,0,Math.PI*2); ctx.fill()
    ctx.strokeStyle='#0f2e63'; ctx.lineWidth=5; ctx.stroke()
    ctx.fillStyle='#0f2e63'; ctx.font='900 34px "Segoe UI", Arial, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('LO',96,99)
    ctx.fillStyle='#ffffff'; ctx.font='900 68px "Segoe UI", Arial, sans-serif'; ctx.textAlign='center'; ctx.fillText(text, 585, sub ? 82 : 100)
    if (sub) { ctx.fillStyle='#f5c518'; ctx.font='800 28px "Segoe UI", Arial, sans-serif'; ctx.fillText(sub, 585, 136) }
    if (preset === 'night') { ctx.fillStyle='rgba(245,197,24,0.14)'; ctx.fillRect(0,0,1024,192) }
    return finish(c)
  })
}

export function crowdTexture() {
  return cached('crowd', () => {
    const [c, ctx] = makeCanvas(512, 128)
    ctx.clearRect(0,0,512,128)
    const colors=['#1e63d8','#f5c518','#f2f6ff','#d63b2f','#0f2e63','#89b8ff']
    for(let i=0;i<120;i++){
      const x = 8 + (i%30)*17 + (Math.random()*6)
      const y = 62 + Math.floor(i/30)*14 + (Math.random()*4)
      ctx.fillStyle = 'rgba(30,25,20,0.9)'; ctx.beginPath(); ctx.arc(x,y-12,5,0,Math.PI*2); ctx.fill()
      ctx.fillStyle = colors[i%colors.length]; ctx.fillRect(x-6,y-8,12,18)
    }
    return finish(c)
  })
}

export function glowTexture() {
  return cached('glow', () => {
    const [c, ctx] = makeCanvas(128,128)
    const g = ctx.createRadialGradient(64,64,2,64,64,64)
    g.addColorStop(0,'rgba(255,250,215,0.95)'); g.addColorStop(0.25,'rgba(255,245,190,0.45)'); g.addColorStop(1,'rgba(255,240,170,0)')
    ctx.fillStyle=g; ctx.fillRect(0,0,128,128)
    return finish(c)
  })
}
