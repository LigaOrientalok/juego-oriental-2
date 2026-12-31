import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const MAX_PARTICLES = 260
const MAX_TRAIL = 44
const MAX_RINGS = 5

function makeRing(color = '#f5c518') {
  return {
    t: 0, max: 0.8, x: 0, z: 0, y: 0.15,
    from: 0.5, to: 5, color: new THREE.Color(color), opacity: 0.8,
  }
}

export function FXSystem({ fxRef, quality = 'high' }) {
  const dustPoints = useRef()
  const sparkPoints = useRef()
  const ribbon = useRef()
  const ringMeshes = useRef([])
  const passLine = useRef()
  const passArrow = useRef()
  const flashMesh = useRef()
  const chargeRing = useRef()

  const state = useRef({
    dust: [],
    sparks: [],
    trail: [],
    rings: Array.from({ length: MAX_RINGS }, () => makeRing()),
    flash: { t: 0, max: 0.2, x: 0, y: 0, z: 0, color: new THREE.Color('#f5c518') },
    indicator: { t: 0, x1: 0, z1: 0, x2: 0, z2: 0 },
    charge: { t: 0, x: 0, z: 0 },
    spin: 0,
  })

  const dustBuf = useMemo(() => ({ pos: new Float32Array(MAX_PARTICLES * 3), col: new Float32Array(MAX_PARTICLES * 3) }), [])
  const sparkBuf = useMemo(() => ({ pos: new Float32Array(MAX_PARTICLES * 3), col: new Float32Array(MAX_PARTICLES * 3) }), [])
  const ribbonBuf = useMemo(() => ({
    pos: new Float32Array(MAX_TRAIL * 2 * 3),
    col: new Float32Array(MAX_TRAIL * 2 * 3),
  }), [])

  useEffect(() => {
    if (!fxRef) return
    const scale = quality === 'high' ? 1 : 0.6
    const push = (arr, p, limit) => {
      if (arr.length >= limit) arr.shift()
      arr.push(p)
    }
    const makeParticle = (x, y, z, a, r, up, life, size, color) => ({
      x, y, z,
      vx: Math.cos(a) * r,
      vy: up * (0.4 + Math.random()),
      vz: Math.sin(a) * r,
      life, max: life,
      size: size * (0.6 + Math.random() * 0.8),
      color: new THREE.Color(color),
    })

    fxRef.current = {
      burst({ x, y = 0.2, z, count = 16, color = '#7CFC6A', speed = 2, up = 1.2, size = 0.12, life = 0.7, spark = false }) {
        const s = state.current
        const list = spark ? s.sparks : s.dust
        const n = Math.max(2, Math.round(count * scale))
        for (let i = 0; i < n; i++) {
          push(list, makeParticle(x, y, z, Math.random() * Math.PI * 2, Math.random() * speed, up, life, size, color), MAX_PARTICLES)
        }
      },
      trailPoint(x, y, z, color = '#7fd7ff', curve = 0) {
        const s = state.current
        s.trail.push({ x, y, z, life: 0.4, max: 0.4, color: new THREE.Color(color), curve })
        if (s.trail.length > MAX_TRAIL) s.trail.shift()
      },
      goalRing(x, z, color = '#f5c518') {
        const s = state.current
        for (let i = 0; i < MAX_RINGS; i++) {
          if (s.rings[i].t <= 0) {
            s.rings[i] = { ...makeRing(color), t: 1.0, max: 1.0, x, z, from: 0.5, to: 6.5, opacity: 0.9 }
            break
          }
        }
        s.flash = { t: 0.3, max: 0.3, x, y: 1.2, z, color: new THREE.Color(color) }
      },
      kickFlash(x = 0, y = 0.3, z = 0, color = '#f5c518') {
        state.current.flash = { t: 0.12, max: 0.12, x, y, z, color: new THREE.Color(color) }
      },
      powerCharge(x, z) {
        state.current.charge = { t: 0.25, x, z }
      },
      powerShot({ x, y = 0.3, z, color = '#f5c518' }) {
        const s = state.current
        s.flash = { t: 0.24, max: 0.24, x, y, z, color: new THREE.Color(color) }
        fxRef.current.burst({ x, y, z, count: 30, color: '#4fbf4f', speed: 3.6, up: 2.4, size: 0.14, life: 0.75 })
        fxRef.current.burst({ x, y, z, count: 26, color: '#f5c518', speed: 4.5, up: 2.8, size: 0.12, life: 0.65, spark: true })
        for (let i = 0; i < MAX_RINGS; i++) {
          if (s.rings[i].t <= 0) {
            s.rings[i] = { ...makeRing(color), t: 0.55, max: 0.55, x, z, from: 0.4, to: 3.6, opacity: 0.85 }
            break
          }
        }
      },
      curvedShot({ x, y = 0.3, z, color = '#8be9ff' }) {
        fxRef.current.burst({ x, y, z, count: 20, color, speed: 2.8, up: 1.8, size: 0.11, life: 0.7, spark: true })
        fxRef.current.burst({ x, y: 0.08, z, count: 10, color: '#5fd0ff', speed: 1.6, up: 0.8, size: 0.1, life: 0.5 })
        state.current.spin = 1
      },
      precisionPass({ from, to, color = '#6ec1ff' }) {
        const s = state.current
        const dx = to.x - from.x
        const dz = to.z - from.z
        const d = Math.hypot(dx, dz) || 1
        s.indicator = { t: 0.45, max: 0.45, x1: from.x, z1: from.z, x2: from.x + (dx / d) * Math.min(d, 8), z2: from.z + (dz / d) * Math.min(d, 8) }
        s.flash = { t: 0.1, max: 0.1, x: from.x, y: 0.35, z: from.z, color: new THREE.Color(color) }
      },
      sprintDust(x, z) {
        fxRef.current.burst({ x, y: 0.06, z, count: 3, color: '#b9d89b', speed: 0.9, up: 0.6, size: 0.09, life: 0.4 })
      },
      tackleImpact(x, z) {
        fxRef.current.burst({ x, y: 0.1, z, count: 22, color: '#56b83f', speed: 3, up: 2.1, size: 0.13, life: 0.65 })
        fxRef.current.burst({ x, y: 0.12, z, count: 12, color: '#e8d8a6', speed: 2.2, up: 1.4, size: 0.1, life: 0.5 })
        for (let i = 0; i < MAX_RINGS; i++) {
          if (state.current.rings[i].t <= 0) {
            state.current.rings[i] = { ...makeRing('#ffffff'), t: 0.35, max: 0.35, x, z, from: 0.2, to: 2.2, opacity: 0.7 }
            break
          }
        }
      },
      goalCelebration(x, z, color = '#f5c518') {
        fxRef.current.goalRing(x, z, color)
        fxRef.current.burst({ x, y: 1, z, count: 70, color: '#f5c518', speed: 5, up: 4.2, size: 0.17, life: 1.4, spark: true })
        fxRef.current.burst({ x, y: 1, z, count: 44, color: '#6ec1ff', speed: 4.2, up: 3.6, size: 0.14, life: 1.3, spark: true })
        fxRef.current.burst({ x, y: 0.1, z, count: 26, color: '#4fbf4f', speed: 2.4, up: 1.8, size: 0.13, life: 0.8 })
      },
      reset() {
        const s = state.current
        s.dust.length = 0
        s.sparks.length = 0
        s.trail.length = 0
        s.rings.forEach((r) => { r.t = 0 })
        s.flash.t = 0
        s.indicator.t = 0
        s.charge.t = 0
      },
    }
    return () => { fxRef.current = null }
  }, [fxRef, quality])

  useFrame((_, delta) => {
    const s = state.current
    const dt = Math.min(delta, 0.05)
    const updateList = (list) => {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        p.life -= dt
        p.vy -= 5.5 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt
        if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.22; p.vx *= 0.7; p.vz *= 0.7 }
        if (p.life <= 0) list.splice(i, 1)
      }
    }
    updateList(s.dust)
    updateList(s.sparks)
    for (let i = s.trail.length - 1; i >= 0; i--) {
      s.trail[i].life -= dt
      if (s.trail[i].life <= 0) s.trail.splice(i, 1)
    }
    for (const r of s.rings) if (r.t > 0) r.t = Math.max(0, r.t - dt)
    if (s.flash.t > 0) s.flash.t = Math.max(0, s.flash.t - dt)
    if (s.indicator.t > 0) s.indicator.t = Math.max(0, s.indicator.t - dt)
    if (s.charge.t > 0) s.charge.t = Math.max(0, s.charge.t - dt)
    s.spin = Math.max(0, s.spin - dt)

    const writePoints = (ref, buf, list) => {
      if (!ref.current) return
      let n = 0
      for (let i = 0; i < list.length && n < MAX_PARTICLES; i++) {
        const p = list[i]
        const fade = Math.max(0, p.life / p.max)
        buf.pos[n * 3] = p.x
        buf.pos[n * 3 + 1] = p.y
        buf.pos[n * 3 + 2] = p.z
        buf.col[n * 3] = p.color.r * fade
        buf.col[n * 3 + 1] = p.color.g * fade
        buf.col[n * 3 + 2] = p.color.b * fade
        n++
      }
      for (let i = n; i < MAX_PARTICLES; i++) buf.pos[i * 3 + 1] = -999
      const geo = ref.current.geometry
      geo.attributes.position.needsUpdate = true
      geo.attributes.color.needsUpdate = true
      geo.setDrawRange(0, n)
    }
    writePoints(dustPoints, dustBuf, s.dust)
    writePoints(sparkPoints, sparkBuf, s.sparks)

    if (ribbon.current) {
      const geo = ribbon.current.geometry
      const pos = ribbonBuf.pos
      const col = ribbonBuf.col
      const count = s.trail.length
      for (let i = 0; i < count; i++) {
        const t = s.trail[i]
        const prev = s.trail[Math.max(0, i - 1)]
        const next = s.trail[Math.min(count - 1, i + 1)]
        const dx = next.x - prev.x
        const dz = next.z - prev.z
        const d = Math.hypot(dx, dz) || 1
        const nx = -dz / d
        const nz = dx / d
        const k = i / Math.max(1, count - 1)
        const w = (0.09 + 0.2 * k) * (t.life / t.max)
        const offset = t.curve * Math.sin(k * Math.PI) * 0.45
        const cx = t.x + nx * offset
        const cz = t.z + nz * offset
        for (let side = 0; side < 2; side++) {
          const sign = side === 0 ? 1 : -1
          const idx = (i * 2 + side) * 3
          pos[idx] = cx + nx * w * sign
          pos[idx + 1] = t.y + 0.05
          pos[idx + 2] = cz + nz * w * sign
          const fade = (t.life / t.max) * (0.35 + 0.65 * k)
          col[idx] = t.color.r * fade
          col[idx + 1] = t.color.g * fade
          col[idx + 2] = t.color.b * fade
        }
      }
      geo.attributes.position.needsUpdate = true
      geo.attributes.color.needsUpdate = true
      geo.setDrawRange(0, Math.max(0, (count - 1) * 6))
      ribbon.current.material.opacity = count > 1 ? 0.9 : 0
    }

    ringMeshes.current.forEach((mesh, i) => {
      const r = s.rings[i]
      if (!mesh) return
      mesh.visible = r.t > 0
      if (r.t > 0) {
        const k = 1 - r.t / r.max
        const scale = r.from + (r.to - r.from) * k
        mesh.position.set(r.x, r.y, r.z)
        mesh.scale.set(scale, scale, scale)
        mesh.material.opacity = (r.t / r.max) * r.opacity
        mesh.material.color.copy(r.color)
      }
    })

    if (flashMesh.current) {
      const f = s.flash
      flashMesh.current.visible = f.t > 0
      if (f.t > 0) {
        const k = f.t / f.max
        flashMesh.current.position.set(f.x, f.y, f.z)
        flashMesh.current.scale.setScalar(0.5 + (1 - k) * 2.4)
        flashMesh.current.material.opacity = k * 0.75
        flashMesh.current.material.color.copy(f.color)
      }
    }

    if (chargeRing.current) {
      const c = s.charge
      chargeRing.current.visible = c.t > 0
      if (c.t > 0) {
        const k = 1 - c.t / 0.25
        chargeRing.current.position.set(c.x, 0.06, c.z)
        chargeRing.current.scale.setScalar(0.4 + k * 1.2)
        chargeRing.current.material.opacity = (1 - k) * 0.8
      }
    }

    if (passLine.current && passArrow.current) {
      const ind = s.indicator
      passLine.current.visible = ind.t > 0
      passArrow.current.visible = ind.t > 0
      if (ind.t > 0) {
        const dx = ind.x2 - ind.x1
        const dz = ind.z2 - ind.z1
        const attr = passLine.current.geometry.getAttribute('position')
        attr.setXYZ(0, ind.x1, 0.08, ind.z1)
        attr.setXYZ(1, ind.x2, 0.08, ind.z2)
        attr.needsUpdate = true
        passLine.current.material.opacity = (ind.t / ind.max) * 0.85
        passArrow.current.position.set(ind.x2, 0.1, ind.z2)
        passArrow.current.rotation.y = Math.atan2(dx, dz)
        passArrow.current.material.opacity = (ind.t / ind.max) * 0.9
      }
    }
  })

  return (
    <group>
      <points ref={dustPoints} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustBuf.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[dustBuf.col, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.22} vertexColors transparent opacity={0.9} depthWrite={false} sizeAttenuation />
      </points>

      <points ref={sparkPoints} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparkBuf.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[sparkBuf.col, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.3} vertexColors transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
      </points>

      <mesh ref={ribbon} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ribbonBuf.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[ribbonBuf.col, 3]} />
          <bufferAttribute attach="index" args={[new Uint16Array(Array.from({ length: (MAX_TRAIL - 1) * 6 }, (_, i) => {
            const seg = Math.floor(i / 6)
            const o = seg * 2
            return [o, o + 1, o + 2, o + 1, o + 3, o + 2][i % 6]
          })), 1]} />
        </bufferGeometry>
        <meshBasicMaterial vertexColors transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      {Array.from({ length: MAX_RINGS }).map((_, i) => (
        <mesh key={i} ref={(el) => { ringMeshes.current[i] = el }} rotation-x={-Math.PI / 2} visible={false}>
          <ringGeometry args={[0.72, 1, 40]} />
          <meshBasicMaterial color="#f5c518" transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}

      <mesh ref={flashMesh} visible={false}>
        <sphereGeometry args={[0.85, 16, 12]} />
        <meshBasicMaterial color="#f5c518" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <mesh ref={chargeRing} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.55, 0.75, 32]} />
        <meshBasicMaterial color="#f5c518" transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <line ref={passLine} visible={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(6), 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#6ec1ff" transparent opacity={0.8} depthWrite={false} />
      </line>
      <mesh ref={passArrow} visible={false} rotation-x={Math.PI / 2}>
        <coneGeometry args={[0.14, 0.34, 10]} />
        <meshBasicMaterial color="#6ec1ff" transparent opacity={0.9} depthWrite={false} />
      </mesh>
    </group>
  )
}
