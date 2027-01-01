import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { PITCH } from '../constants'
import { grassTexture, grassNormalTexture, grassRoughnessTexture, netTexture, adTexture, glowTexture, concreteTexture, fenceTexture, crowdTexture } from './stadiumTextures'

function Grass({ preset }) {
  const tex = useMemo(() => grassTexture(preset), [preset])
  const normal = useMemo(() => grassNormalTexture(), [])
  const rough = useMemo(() => grassRoughnessTexture(), [])
  const concrete = useMemo(() => concreteTexture(), [])
  const normalScale = useMemo(() => new THREE.Vector2(0.18, 0.18), [])
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[PITCH.width + 4, PITCH.length + 4]} />
        <meshStandardMaterial map={tex} normalMap={normal} normalScale={normalScale} roughnessMap={rough} roughness={preset === 'day' ? 0.92 : 0.96} metalness={0.03} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow position={[0, -0.06, 0]}>
        <planeGeometry args={[PITCH.width + 8, PITCH.length + 8]} />
        <meshStandardMaterial map={concrete} color="#b9bec6" roughness={0.95} metalness={0.02} />
      </mesh>
    </group>
  )
}

function FieldLines() {
  const y = 0.012
  const w = PITCH.width
  const l = PITCH.length
  const hw = w / 2
  const hl = l / 2
  const lineMat = { color: '#f4f8ff', transparent: true, opacity: 0.95 }
  const line = (args, pos, rotX = -Math.PI / 2) => (
    <mesh rotation-x={rotX} position={pos}><planeGeometry args={args} /><meshBasicMaterial {...lineMat} /></mesh>
  )
  return (
    <group>
      {line([w, 0.14], [0, y, hl])}
      {line([w, 0.14], [0, y, -hl])}
      {line([0.14, l], [hw, y, 0])}
      {line([0.14, l], [-hw, y, 0])}
      {line([w, 0.14], [0, y, 0])}
      <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]}><ringGeometry args={[3, 3.14, 64]} /><meshBasicMaterial {...lineMat} side={THREE.DoubleSide} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]}><circleGeometry args={[0.16, 20]} /><meshBasicMaterial {...lineMat} /></mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[0, 0, side * (hl - 4.5)]}>
          {line([14, 0.14], [0, y, 0])}
          {line([0.14, 4.5], [-7, y, -side * 2.25])}
          {line([0.14, 4.5], [7, y, -side * 2.25])}
          {line([8, 0.14], [0, y, side * 2.5])}
          {line([0.14, 2], [-4, y, side * 3.5])}
          {line([0.14, 2], [4, y, side * 3.5])}
          <mesh rotation-x={-Math.PI / 2} position={[0, y, side * 1.2]}><ringGeometry args={[2.2, 2.32, 48, 1, side === 1 ? Math.PI : 0, Math.PI]} /><meshBasicMaterial {...lineMat} side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      {[[-hw, -hl], [hw, -hl], [-hw, hl], [hw, hl]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.65, 0]} castShadow><cylinderGeometry args={[0.03, 0.035, 1.3, 8]} /><meshStandardMaterial color="#f5c518" metalness={0.35} roughness={0.35} /></mesh>
          <mesh position={[Math.sign(x || 1) * -0.12, 1.15, Math.sign(z || 1) * -0.08]} rotation-y={Math.PI / 4}>
            <planeGeometry args={[0.34, 0.24]} /><meshStandardMaterial color={i % 2 === 0 ? '#f5c518' : '#1e63d8'} side={THREE.DoubleSide} emissive={i % 2 === 0 ? '#f5c518' : '#1e63d8'} emissiveIntensity={0.12} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Goal({ z, rotationY }) {
  const w = PITCH.goalWidth
  const h = PITCH.goalHeight
  const d = PITCH.goalDepth
  const postR = 0.1
  const net = useMemo(() => netTexture(), [])
  const frameMat = <meshStandardMaterial color="#eef3fb" metalness={0.55} roughness={0.22} />
  const netMat = <meshStandardMaterial map={net} color="#ffffff" transparent opacity={0.55} side={THREE.DoubleSide} alphaTest={0.04} depthWrite={false} />
  const post = (pos, r = postR, len = h, rotZ = 0, rotX = 0) => (
    <mesh position={pos} rotation={[rotX, 0, rotZ]} castShadow><cylinderGeometry args={[r, r, len, 12]} />{frameMat}</mesh>
  )
  return (
    <group position={[0, 0, z]} rotation-y={rotationY}>
      {post([-w / 2, h / 2, 0])}
      {post([w / 2, h / 2, 0])}
      {post([0, h, 0], postR, w, Math.PI / 2)}
      {post([-w / 2, h / 2, -d], postR * 0.75)}
      {post([w / 2, h / 2, -d], postR * 0.75)}
      {post([0, h, -d / 2], postR * 0.7, d, 0, Math.PI / 2)}
      {post([-w / 2, h, -d / 2], postR * 0.6, d, 0, Math.PI / 2)}
      {post([w / 2, h, -d / 2], postR * 0.6, d, 0, Math.PI / 2)}
      <mesh position={[0, h / 2, -d]}><planeGeometry args={[w, h]} />{netMat}</mesh>
      <mesh position={[-w / 2, h / 2, -d / 2]} rotation-y={Math.PI / 2}><planeGeometry args={[d, h]} />{netMat}</mesh>
      <mesh position={[w / 2, h / 2, -d / 2]} rotation-y={Math.PI / 2}><planeGeometry args={[d, h]} />{netMat}</mesh>
      <mesh position={[0, h, -d / 2]} rotation-x={Math.PI / 2}><planeGeometry args={[w, d]} />{netMat}</mesh>
    </group>
  )
}

function Fence() {
  const w = PITCH.width / 2 + 1.4
  const l = PITCH.length / 2 + 1.4
  const h = 4.2
  const fenceTex = useMemo(() => { const t = fenceTexture(); t.repeat.set(6, 2); return t }, [])
  const panelMat = <meshStandardMaterial map={fenceTex} color="#dce8f5" transparent opacity={0.55} roughness={0.35} metalness={0.65} side={THREE.DoubleSide} alphaTest={0.08} />
  const frameMat = <meshStandardMaterial color="#8f9aa8" metalness={0.72} roughness={0.28} />
  const posts = []
  for (let x = -w; x <= w; x += 3) posts.push([x, l], [x, -l])
  for (let z = -l + 3; z <= l - 3; z += 3) posts.push([w, z], [-w, z])
  return (
    <group>
      <mesh position={[0, h / 2, l]}><planeGeometry args={[w * 2, h]} />{panelMat}</mesh>
      <mesh position={[0, h / 2, -l]}><planeGeometry args={[w * 2, h]} />{panelMat}</mesh>
      <mesh position={[w, h / 2, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[l * 2, h]} />{panelMat}</mesh>
      <mesh position={[-w, h / 2, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[l * 2, h]} />{panelMat}</mesh>
      {[[0, h, l], [0, h, -l]].map((p, i) => (<mesh key={i} position={p} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.07, 0.07, w * 2, 8]} />{frameMat}</mesh>))}
      {[[w, h, 0], [-w, h, 0]].map((p, i) => (<mesh key={i} position={p} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.07, 0.07, l * 2, 8]} />{frameMat}</mesh>))}
      {posts.map(([x, z], i) => (
        <mesh key={i} position={[x, h / 2, z]} castShadow><cylinderGeometry args={[0.075, 0.09, h, 8]} /><meshStandardMaterial color="#c9d5e4" metalness={0.55} roughness={0.35} /></mesh>
      ))}
    </group>
  )
}

const STAND_BLOCKS = (() => {
  const l = PITCH.length / 2 + 1.8
  return [
    { pos: [0, 0, l + 4.4], rot: Math.PI, length: PITCH.width + 2 },
    { pos: [0, 0, -l - 4.4], rot: 0, length: PITCH.width + 2 },
  ]
})()
const SEAT_PALETTE = ['#f5c518', '#e8eef8', '#1e63d8', '#1e63d8', '#123f96']

function CrowdBillboard({ position, rotationY, width, preset }) {
  const tex = useMemo(() => { const t = crowdTexture(); t.repeat.set(width / 8, 1); return t }, [width])
  return (
    <mesh position={position} rotation-y={rotationY}>
      <planeGeometry args={[width, 1.5]} />
      <meshStandardMaterial map={tex} transparent alphaTest={0.2} side={THREE.DoubleSide} emissive="#1a2a44" emissiveIntensity={preset === 'night' ? 0.15 : 0} />
    </mesh>
  )
}

function Stands({ quality, preset }) {
  const seatRef = useRef()
  const rows = 4
  const seatsPerRow = quality === 'high' ? 18 : 12
  const standDepth = 4.2
  const standHeight = 3.1
  const total = STAND_BLOCKS.length * rows * seatsPerRow
  const concrete = useMemo(() => concreteTexture(), [])
  const instances = useMemo(() => {
    const out = []
    for (const b of STAND_BLOCKS) {
      const blockMat = new THREE.Matrix4().compose(
        new THREE.Vector3(...b.pos),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.rot),
        new THREE.Vector3(1, 1, 1),
      )
      for (let r = 0; r < rows; r++) {
        for (let i = 0; i < seatsPerRow; i++) {
          const x = (i - (seatsPerRow - 1) / 2) * (b.length / seatsPerRow)
          const m = new THREE.Matrix4().makeTranslation(x, 0.55 + r * 0.55, -standDepth / 2 + 0.7 + r * 0.72).premultiply(blockMat)
          out.push({ matrix: m, color: SEAT_PALETTE[(i * 3 + r * 2) % SEAT_PALETTE.length] })
        }
      }
    }
    return out
  }, [seatsPerRow])

  useEffect(() => {
    const inst = seatRef.current
    if (!inst) return
    for (let i = 0; i < instances.length; i++) {
      inst.setMatrixAt(i, instances[i].matrix)
      inst.setColorAt(i, new THREE.Color(instances[i].color))
    }
    inst.instanceMatrix.needsUpdate = true
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true
  }, [instances])

  return (
    <group>
      {STAND_BLOCKS.map((b, i) => (
        <group key={i} position={b.pos} rotation-y={b.rot}>
          <mesh position={[0, standHeight / 2 - 0.2, -standDepth / 2]} receiveShadow castShadow>
            <boxGeometry args={[b.length, standHeight, standDepth]} />
            <meshStandardMaterial map={concrete} color="#8a93a0" roughness={0.88} metalness={0.06} />
          </mesh>
          {Array.from({ length: rows }).map((_, r) => (
            <mesh key={r} position={[0, 0.25 + r * 0.55, -standDepth / 2 + 0.35 + r * 0.72]} receiveShadow>
              <boxGeometry args={[b.length - 0.2, 0.1, 0.72]} />
              <meshStandardMaterial color={r % 2 === 0 ? '#9aa3b0' : '#848d99'} roughness={0.8} />
            </mesh>
          ))}
          <CrowdBillboard position={[0, 2.15, -standDepth / 2 + 0.15]} rotationY={0} width={b.length - 1} preset={preset} />
        </group>
      ))}
      <instancedMesh ref={seatRef} args={[undefined, undefined, total]}>
        <boxGeometry args={[0.44, 0.34, 0.34]} />
        <meshStandardMaterial roughness={0.68} metalness={0.05} />
      </instancedMesh>
    </group>
  )
}

function Floodlights({ preset }) {
  const glow = useMemo(() => glowTexture(), [])
  const positions = [
    [-PITCH.width / 2 - 5.5, 0, -PITCH.length / 2 - 2.5],
    [PITCH.width / 2 + 5.5, 0, -PITCH.length / 2 - 2.5],
    [-PITCH.width / 2 - 5.5, 0, PITCH.length / 2 + 2.5],
    [PITCH.width / 2 + 5.5, 0, PITCH.length / 2 + 2.5],
  ]
  return (
    <group>
      {positions.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 5.5, 0]} castShadow><cylinderGeometry args={[0.16, 0.25, 11, 10]} /><meshStandardMaterial color="#9aa7b8" metalness={0.72} roughness={0.24} /></mesh>
          <mesh position={[0, 11, 0]} castShadow><boxGeometry args={[2.1, 0.55, 0.7]} /><meshStandardMaterial color="#8f9aa8" metalness={0.6} roughness={0.28} /></mesh>
          {[-0.65, 0, 0.65].map((ox, j) => (
            <group key={j} position={[ox, 10.8, 0.38]}>
              <mesh><circleGeometry args={[0.2, 16]} /><meshStandardMaterial color="#fff6b0" emissive="#fff6b0" emissiveIntensity={preset === 'night' ? 3.4 : 0.45} /></mesh>
              {preset === 'night' && <mesh position={[0, 0, 0.08]}><planeGeometry args={[3.8, 3.8]} /><meshBasicMaterial map={glow} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>}
            </group>
          ))}
          {preset === 'night' && <spotLight position={[0, 10.8, 0]} angle={0.58} penumbra={0.65} intensity={55} color="#fff2c8" castShadow={false} distance={85} decay={1} />}
        </group>
      ))}
    </group>
  )
}

function Banners({ preset }) {
  const mainAd = useMemo(() => adTexture('LIGA ORIENTAL', preset, 'FÚTBOL 5 • PASIÓN Y BARRIO'), [preset])
  const sideAd = useMemo(() => adTexture('COMPLEJO LOS LAURELES', preset, 'FOOTBALL UNIVERSE'), [preset])
  const banners = [
    { pos: [0, 1.25, -PITCH.length / 2 - 1.35], rot: 0, tex: mainAd, w: 14 },
    { pos: [0, 1.25, PITCH.length / 2 + 1.35], rot: Math.PI, tex: mainAd, w: 14 },
    { pos: [-PITCH.width / 2 - 1.35, 1.25, 0], rot: Math.PI / 2, tex: sideAd, w: 16 },
    { pos: [PITCH.width / 2 + 1.35, 1.25, 0], rot: -Math.PI / 2, tex: sideAd, w: 16 },
  ]
  return (
    <group>
      {banners.map((b, i) => (
        <group key={i} position={b.pos} rotation-y={b.rot}>
          <mesh><boxGeometry args={[b.w, 1.5, 0.14]} /><meshStandardMaterial color="#0f2e63" roughness={0.55} /></mesh>
          <mesh position={[0, 0, 0.08]}><planeGeometry args={[b.w - 0.1, 1.34]} /><meshStandardMaterial map={b.tex} emissiveMap={b.tex} emissive="#ffffff" emissiveIntensity={preset === 'night' ? 0.35 : 0.05} roughness={0.45} /></mesh>
        </group>
      ))}
    </group>
  )
}

function Benches() {
  const concrete = useMemo(() => concreteTexture(), [])
  const bench = (x, z, rot) => (
    <group position={[x, 0, z]} rotation-y={rot}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[3.2, 0.12, 0.8]} /><meshStandardMaterial color="#1e63d8" roughness={0.45} metalness={0.15} /></mesh>
      <mesh position={[0, 0.9, -0.34]} castShadow><boxGeometry args={[3.2, 0.8, 0.1]} /><meshStandardMaterial color="#0f2e63" roughness={0.5} /></mesh>
      {[-1.3, 0, 1.3].map((bx, i) => (<mesh key={i} position={[bx, 0.22, 0]} castShadow><boxGeometry args={[0.12, 0.44, 0.7]} /><meshStandardMaterial color="#aeb8c6" metalness={0.7} roughness={0.25} /></mesh>))}
      <mesh position={[0, 0.05, 0]} receiveShadow><boxGeometry args={[3.6, 0.1, 1.3]} /><meshStandardMaterial map={concrete} color="#9aa3af" roughness={0.9} /></mesh>
    </group>
  )
  return <group>{bench(-PITCH.width / 2 - 2.6, -5, Math.PI / 2)}{bench(PITCH.width / 2 + 2.6, 5, -Math.PI / 2)}</group>
}

function Entrance({ preset }) {
  const sign = useMemo(() => adTexture('COMPLEJO LOS LAURELES', preset, 'LIGA ORIENTAL • FOOTBALL UNIVERSE'), [preset])
  const concrete = useMemo(() => concreteTexture(), [])
  return (
    <group position={[0, 0, PITCH.length / 2 + 8.2]}>
      <mesh position={[0, 0.08, 0]} receiveShadow><boxGeometry args={[8, 0.16, 3.2]} /><meshStandardMaterial map={concrete} color="#a7b0bb" roughness={0.92} /></mesh>
      {[-3.2, 3.2].map((x, i) => (<mesh key={i} position={[x, 1.8, -0.8]} castShadow><boxGeometry args={[0.35, 3.6, 0.35]} /><meshStandardMaterial color="#8f9aa8" metalness={0.6} roughness={0.3} /></mesh>))}
      <mesh position={[0, 3.6, -0.8]} castShadow><boxGeometry args={[7.2, 0.45, 0.5]} /><meshStandardMaterial color="#0f2e63" roughness={0.5} /></mesh>
      <mesh position={[0, 2.6, -0.55]}><planeGeometry args={[5.8, 1.2]} /><meshStandardMaterial map={sign} emissiveMap={sign} emissive="#ffffff" emissiveIntensity={preset === 'night' ? 0.4 : 0.06} roughness={0.4} /></mesh>
    </group>
  )
}

export function Stadium({ preset = 'night', quality = 'high' }) {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color={preset === 'day' ? '#3a7a42' : '#13331d'} roughness={1} />
      </mesh>
      <Grass preset={preset} />
      <FieldLines />
      <Goal z={-PITCH.length / 2} rotationY={0} />
      <Goal z={PITCH.length / 2} rotationY={Math.PI} />
      <Fence />
      <Stands quality={quality} preset={preset} />
      <Floodlights preset={preset} />
      <Banners preset={preset} />
      <Benches />
      <Entrance preset={preset} />
    </group>
  )
}
