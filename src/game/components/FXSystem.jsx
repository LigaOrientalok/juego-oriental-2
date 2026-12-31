import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

const MAX = 220

export function FXSystem({ fxRef, ballRef }) {
  const pointsRef = useRef()
  const trailRef = useRef()
  const ringRef = useRef()
  const state = useRef({
    particles: [],
    trail: [],
    ring: { t: 0, x: 0, z: 0, color: '#f5c518' },
    flash: 0,
  })
  const dummy = new THREE.Object3D()
  const positions = useRef(new Float32Array(MAX * 3))
  const colors = useRef(new Float32Array(MAX * 3))
  const sizes = useRef(new Float32Array(MAX))

  if (fxRef) {
    fxRef.current = {
      burst({ x, y = 0.2, z, count = 16, color = '#7CFC6A', speed = 2, up = 1.2, size = 0.12, life = 0.7 }) {
        const s = state.current
        for (let i = 0; i < count; i++) {
          if (s.particles.length >= MAX) s.particles.shift()
          const a = Math.random() * Math.PI * 2
          const r = Math.random() * speed
          s.particles.push({
            x, y, z,
            vx: Math.cos(a) * r,
            vy: up * (0.4 + Math.random()),
            vz: Math.sin(a) * r,
            life,
            max: life,
            size: size * (0.6 + Math.random() * 0.8),
            color: new THREE.Color(color),
          })
        }
      },
      trailPoint(x, y, z, color = '#7fd7ff') {
        const s = state.current
        s.trail.push({ x, y, z, life: 0.35, max: 0.35, color: new THREE.Color(color) })
        if (s.trail.length > 40) s.trail.shift()
      },
      goalRing(x, z, color = '#f5c518') {
        state.current.ring = { t: 0.8, x, z, color }
        state.current.flash = 0.25
      },
      kickFlash() { state.current.flash = 0.08 },
    }
  }

  useFrame((_, delta) => {
    const s = state.current
    const dt = Math.min(delta, 0.05)
    // update particles
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i]
      p.life -= dt
      p.vy -= 5 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.z += p.vz * dt
      if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.2; p.vx *= 0.7; p.vz *= 0.7 }
      if (p.life <= 0) s.particles.splice(i, 1)
    }
    for (let i = s.trail.length - 1; i >= 0; i--) {
      s.trail[i].life -= dt
      if (s.trail[i].life <= 0) s.trail.splice(i, 1)
    }
    if (s.ring.t > 0) s.ring.t -= dt
    if (s.flash > 0) s.flash -= dt

    // render particles as instanced meshes via simple points-like sprites
    const geo = pointsRef.current
    if (geo) {
      const pos = positions.current
      const col = colors.current
      let n = 0
      for (let i = 0; i < s.particles.length && n < MAX; i++) {
        const p = s.particles[i]
        pos[n * 3] = p.x
        pos[n * 3 + 1] = p.y
        pos[n * 3 + 2] = p.z
        col[n * 3] = p.color.r
        col[n * 3 + 1] = p.color.g
        col[n * 3 + 2] = p.color.b
        n++
      }
      for (let i = n; i < MAX; i++) { pos[i * 3 + 1] = -999 }
      geo.geometry.attributes.position.needsUpdate = true
      geo.geometry.attributes.color.needsUpdate = true
      geo.geometry.setDrawRange(0, n)
    }

    // trail line
    if (trailRef.current) {
      const arr = []
      for (const t of s.trail) arr.push(t.x, t.y, t.z)
      // pad to min 2 points
      const posAttr = trailRef.current.geometry.getAttribute('position')
      const maxPts = 40
      for (let i = 0; i < maxPts; i++) {
        const src = i < s.trail.length ? s.trail[i] : (s.trail[s.trail.length - 1] || { x: 0, y: -99, z: 0 })
        posAttr.setXYZ(i, src.x, src.y, src.z)
      }
      posAttr.needsUpdate = true
      trailRef.current.geometry.setDrawRange(0, s.trail.length)
      trailRef.current.material.opacity = s.trail.length ? 0.8 : 0
    }

    // goal ring
    if (ringRef.current) {
      const r = s.ring
      ringRef.current.visible = r.t > 0
      if (r.t > 0) {
        const k = 1 - r.t / 0.8
        const scale = 0.5 + k * 5
        ringRef.current.position.set(r.x, 0.2, r.z)
        ringRef.current.scale.set(scale, scale, scale)
        ringRef.current.material.opacity = r.t * 0.8
        ringRef.current.material.color.set(r.color)
      }
    }
  })

  return (
    <group>
      <points ref={pointsRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={MAX} array={positions.current} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={MAX} array={colors.current} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.22} vertexColors transparent opacity={0.9} depthWrite={false} sizeAttenuation />
      </points>

      <line ref={trailRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={40} array={new Float32Array(40 * 3)} itemSize={3} />
        </bufferGeometry>
        <lineBasicMaterial color="#7fd7ff" transparent opacity={0.8} />
      </line>

      <mesh ref={ringRef} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.7, 0.9, 48]} />
        <meshBasicMaterial color="#f5c518" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
