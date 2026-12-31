import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { PITCH } from '../constants'
import { grassTexture, grassBumpTexture, netTexture, adTexture, glowTexture } from './stadiumTextures'

function Grass({ preset }) {
  const tex = useMemo(() => grassTexture(preset), [preset])
  const bump = useMemo(() => grassBumpTexture(), [])
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow position={[0, 0, 0]}>
      <planeGeometry args={[PITCH.width + 4, PITCH.length + 4]} />
      <meshStandardMaterial
        map={tex}
        bumpMap={bump}
        bumpScale={0.08}
        roughness={preset === 'day' ? 0.86 : 0.92}
        metalness={0.03}
      />
    </mesh>
  )
}

function FieldLines() {
  const y = 0.012
  const w = PITCH.width
  const l = PITCH.length
  const hw = w / 2
  const hl = l / 2
  const lineMat = { color: '#f4f8ff', transparent: true, opacity: 0.92 }
  const line = (args, pos, rotX = -Math.PI / 2) => (
    <mesh rotation-x={rotX} position={pos}>
      <planeGeometry args={args} />
      <meshBasicMaterial {...lineMat} />
    </mesh>
  )

  return (
    <group>
      {line([w, 0.13], [0, y, hl])}
      {line([w, 0.13], [0, y, -hl])}
      {line([0.13, l], [hw, y, 0])}
      {line([0.13, l], [-hw, y, 0])}
      {line([w, 0.13], [0, y, 0])}
      <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]}>
        <ringGeometry args={[3, 3.13, 64]} />
        <meshBasicMaterial {...lineMat} side={THREE.DoubleSide} />
      </mesh>
      {line([0.34, 0.34], [0, y, 0])}
      {[-1, 1].map((side) => (
        <group key={side} position={[0, 0, side * (hl - 4.5)]}>
          {line([14, 0.13], [0, y, 0])}
          {line([0.13, 4.5], [-7, y, -side * 2.25])}
          {line([0.13, 4.5], [7, y, -side * 2.25])}
          {line([8, 0.13], [0, y, side * 2.5])}
          {line([0.13, 2], [-4, y, side * 3.5])}
          {line([0.13, 2], [4, y, side * 3.5])}
        </group>
      ))}
      {[[-hw, -hl], [hw, -hl], [-hw, hl], [hw, hl]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.03, 1.2, 8]} />
            <meshStandardMaterial color="#f5c518" metalness={0.3} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.05, 0]} rotation-y={Math.PI / 4}>
            <planeGeometry args={[0.36, 0.24]} />
            <meshStandardMaterial color="#f5c518" side={THREE.DoubleSide} emissive="#f5c518" emissiveIntensity={0.15} />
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
  const frame = <meshStandardMaterial color="#f2f6ff" metalness={0.45} roughness={0.28} />
  const netMat = <meshStandardMaterial map={net} color="#ffffff" transparent opacity={0.48} side={THREE.DoubleSide} alphaTest={0.05} depthWrite={false} />
  const post = (pos, r = postR, len = h, rotZ = 0, rotX = 0) => (
    <mesh position={pos} rotation={[rotX, 0, rotZ]} castShadow>
      <cylinderGeometry args={[r, r, len, 12]} />
      {frame}
    </mesh>
  )

  return (
    <group position={[0, 0, z]} rotation-y={rotationY}>
      {post([-w / 2, h / 2, 0])}
      {post([w / 2, h / 2, 0])}
      {post([0, h, 0], postR, w, Math.PI / 2)}
      {post([-w / 2, h / 2, -d], postR * 0.7)}
      {post([w / 2, h / 2, -d], postR * 0.7)}
      {post([0, h, -d / 2], postR * 0.7, d, 0, Math.PI / 2)}
      {post([-w / 2, h, -d / 2], postR * 0.6, d, 0, Math.PI / 2)}
      {post([w / 2, h, -d / 2], postR * 0.6, d, 0, Math.PI / 2)}
      <mesh position={[0, h / 2, -d]}>{<planeGeometry args={[w, h]} />}{netMat}</mesh>
      <mesh position={[-w / 2, h / 2, -d / 2]} rotation-y={Math.PI / 2}><planeGeometry args={[d, h]} />{netMat}</mesh>
      <mesh position={[w / 2, h / 2, -d / 2]} rotation-y={Math.PI / 2}><planeGeometry args={[d, h]} />{netMat}</mesh>
      <mesh position={[0, h, -d / 2]} rotation-x={Math.PI / 2}><planeGeometry args={[w, d]} />{netMat}</mesh>
    </group>
  )
}

function Fence() {
  const w = PITCH.width / 2 + 1.2
  const l = PITCH.length / 2 + 1.2
  const h = PITCH.wallHeight
  const posts = []
  for (let x = -w; x <= w; x += 4) posts.push([x, l], [x, -l])
  for (let z = -l; z <= l; z += 4) posts.push([w, z], [-w, z])
  return (
    <group>
      {[[0, h / 2, l, w * 2, 0.15], [0, h / 2, -l, w * 2, 0.15], [w, h / 2, 0, 0.15, l * 2], [-w, h / 2, 0, 0.15, l * 2]].map(([x, y, z, sx, sz], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[sx, h, sz]} />
          <meshStandardMaterial color="#1a3f7a" transparent opacity={0.22} />
        </mesh>
      ))}
      {posts.map(([x, z], i) => (
        <mesh key={i} position={[x, h / 2, z]} castShadow>
          <cylinderGeometry args={[0.07, 0.08, h, 8]} />
          <meshStandardMaterial color="#d7e6ff" metalness={0.35} roughness={0.45} />
        </mesh>
      ))}
    </group>
  )
}

const STAND_BLOCKS = (() => {
  const l = PITCH.length / 2 + 1.5
  const w = PITCH.width / 2 + 1.5
  return [
    { pos: [0, 0, l + 3.2], rot: Math.PI, length: PITCH.width + 2 },
    { pos: [0, 0, -l - 3.2], rot: 0, length: PITCH.width + 2 },
    { pos: [w + 3.2, 0, 0], rot: -Math.PI / 2, length: PITCH.length - 4 },
    { pos: [-w - 3.2, 0, 0], rot: Math.PI / 2, length: PITCH.length - 4 },
  ]
})()

const SEAT_PALETTE = ['#f5c518', '#e8eef8', '#1e63d8', '#1e63d8', '#123f96']

function Stands({ quality }) {
  const seatRef = useRef()
  const rows = 4
  const seatsPerRow = quality === 'high' ? 18 : 14
  const standDepth = 4
  const standHeight = 3
  const total = STAND_BLOCKS.length * rows * seatsPerRow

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
          const y = 0.5 + r * 0.55
          const z = -standDepth / 2 + 0.6 + r * 0.7
          const m = new THREE.Matrix4().makeTranslation(x, y, z).premultiply(blockMat)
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
            <meshStandardMaterial color="#183b6b" roughness={0.8} />
          </mesh>
          {Array.from({ length: rows }).map((_, r) => (
            <mesh key={r} position={[0, 0.25 + r * 0.55, -standDepth / 2 + 0.3 + r * 0.7]} receiveShadow>
              <boxGeometry args={[b.length - 0.2, 0.1, 0.7]} />
              <meshStandardMaterial color={r % 2 === 0 ? '#204a84' : '#1a3f73'} roughness={0.75} />
            </mesh>
          ))}
        </group>
      ))}
      <instancedMesh ref={seatRef} args={[undefined, undefined, total]}>
        <boxGeometry args={[0.44, 0.34, 0.34]} />
        <meshStandardMaterial roughness={0.65} metalness={0.05} />
      </instancedMesh>
    </group>
  )
}

function Floodlights({ preset }) {
  const glow = useMemo(() => glowTexture(), [])
  const positions = [
    [-PITCH.width / 2 - 5, 0, -PITCH.length / 2 - 2],
    [PITCH.width / 2 + 5, 0, -PITCH.length / 2 - 2],
    [-PITCH.width / 2 - 5, 0, PITCH.length / 2 + 2],
    [PITCH.width / 2 + 5, 0, PITCH.length / 2 + 2],
  ]
  return (
    <group>
      {positions.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 5, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.23, 10, 10]} />
            <meshStandardMaterial color="#9aa7b8" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, 10, 0]} castShadow>
            <boxGeometry args={[1.9, 0.55, 0.6]} />
            <meshStandardMaterial color="#8f9aa8" metalness={0.55} roughness={0.3} />
          </mesh>
          {[-0.55, 0, 0.55].map((ox, j) => (
            <group key={j} position={[ox, 9.8, 0.33]}>
              <mesh>
                <circleGeometry args={[0.2, 16]} />
                <meshStandardMaterial color="#fff6b0" emissive="#fff6b0" emissiveIntensity={preset === 'night' ? 3.2 : 0.5} />
              </mesh>
              {preset === 'night' && (
                <mesh position={[0, 0, 0.08]}>
                  <planeGeometry args={[3.6, 3.6]} />
                  <meshBasicMaterial map={glow} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
                </mesh>
              )}
            </group>
          ))}
          {preset === 'night' && (
            <spotLight position={[0, 9.8, 0]} angle={0.58} penumbra={0.65} intensity={48} color="#fff2c8" castShadow={false} distance={75} decay={1} />
          )}
        </group>
      ))}
    </group>
  )
}

function Banners({ preset }) {
  const mainAd = useMemo(() => adTexture('LIGA ORIENTAL', preset), [preset])
  const sideAd = useMemo(() => adTexture('FOOTBALL UNIVERSE', preset), [preset])
  const banners = [
    { pos: [0, 1.2, -PITCH.length / 2 - 1.15], rot: 0, tex: mainAd, w: 12 },
    { pos: [0, 1.2, PITCH.length / 2 + 1.15], rot: Math.PI, tex: mainAd, w: 12 },
    { pos: [-PITCH.width / 2 - 1.15, 1.2, 0], rot: Math.PI / 2, tex: sideAd, w: 16 },
    { pos: [PITCH.width / 2 + 1.15, 1.2, 0], rot: -Math.PI / 2, tex: sideAd, w: 16 },
  ]
  return (
    <group>
      {banners.map((b, i) => (
        <group key={i} position={b.pos} rotation-y={b.rot}>
          <mesh>
            <boxGeometry args={[b.w, 1.4, 0.14]} />
            <meshStandardMaterial color="#0f2e63" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[b.w - 0.1, 1.3]} />
            <meshStandardMaterial
              map={b.tex}
              emissiveMap={b.tex}
              emissive="#ffffff"
              emissiveIntensity={preset === 'night' ? 0.35 : 0.04}
              roughness={0.45}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Stadium({ preset = 'night', quality = 'high' }) {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color={preset === 'day' ? '#1c5a24' : '#0e2b1a'} roughness={1} />
      </mesh>
      <Grass preset={preset} />
      <FieldLines />
      <Goal z={-PITCH.length / 2} rotationY={0} />
      <Goal z={PITCH.length / 2} rotationY={Math.PI} />
      <Fence />
      <Stands quality={quality} />
      <Floodlights preset={preset} />
      <Banners preset={preset} />
    </group>
  )
}
