import { useMemo } from 'react'
import * as THREE from 'three'
import { Text } from '@react-three/drei'
import { PITCH } from '../constants'

function Grass({ preset }) {
  const texture = useMemo(() => {
    const size = 1024
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    const stripeW = size / 10
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#3aa047' : '#2e8438'
      ctx.fillRect(0, i * stripeW, size, stripeW)
    }
    for (let i = 0; i < 18000; i++) {
      const x = Math.random() * size
      const y = Math.random() * size
      const g = Math.floor(70 + Math.random() * 80)
      const a = 0.06 + Math.random() * 0.08
      ctx.fillStyle = `rgba(${g - 30}, ${g + 35}, ${g - 30}, ${a})`
      ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2)
    }
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * size
      const y = Math.random() * size
      ctx.fillStyle = 'rgba(95, 170, 70, 0.10)'
      ctx.fillRect(x, y, 2, 6)
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.anisotropy = 8
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])

  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow position={[0, 0, 0]}>
      <planeGeometry args={[PITCH.width + 4, PITCH.length + 4]} />
      <meshStandardMaterial map={texture} roughness={preset === 'day' ? 0.9 : 0.95} metalness={0.04} />
    </mesh>
  )
}

function FieldLines() {
  const y = 0.01
  const w = PITCH.width
  const l = PITCH.length
  const hw = w / 2
  const hl = l / 2
  const lineMat = { color: '#f2f6ff', transparent: true, opacity: 0.9 }

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, y, hl]}>
        <planeGeometry args={[w, 0.12]} />
        <meshBasicMaterial {...lineMat} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, y, -hl]}>
        <planeGeometry args={[w, 0.12]} />
        <meshBasicMaterial {...lineMat} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[hw, y, 0]}>
        <planeGeometry args={[0.12, l]} />
        <meshBasicMaterial {...lineMat} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-hw, y, 0]}>
        <planeGeometry args={[0.12, l]} />
        <meshBasicMaterial {...lineMat} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]}>
        <planeGeometry args={[w, 0.12]} />
        <meshBasicMaterial {...lineMat} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]}>
        <ringGeometry args={[3, 3.12, 64]} />
        <meshBasicMaterial {...lineMat} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]}>
        <circleGeometry args={[0.25, 24]} />
        <meshBasicMaterial {...lineMat} />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side} position={[0, 0, side * (hl - 4.5)]}>
          <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]}>
            <planeGeometry args={[14, 0.12]} />
            <meshBasicMaterial {...lineMat} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[-7, y, -side * 2.25]}>
            <planeGeometry args={[0.12, 4.5]} />
            <meshBasicMaterial {...lineMat} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[7, y, -side * 2.25]}>
            <planeGeometry args={[0.12, 4.5]} />
            <meshBasicMaterial {...lineMat} />
          </mesh>
        </group>
      ))}

      {[-1, 1].map((side) => (
        <group key={`s${side}`} position={[0, 0, side * (hl - 2)]}>
          <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]}>
            <planeGeometry args={[8, 0.12]} />
            <meshBasicMaterial {...lineMat} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[-4, y, -side * 1]}>
            <planeGeometry args={[0.12, 2]} />
            <meshBasicMaterial {...lineMat} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[4, y, -side * 1]}>
            <planeGeometry args={[0.12, 2]} />
            <meshBasicMaterial {...lineMat} />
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
  const frame = <meshStandardMaterial color="#f2f2f2" metalness={0.3} roughness={0.4} />
  const net = <meshStandardMaterial color="#ffffff" transparent opacity={0.18} side={THREE.DoubleSide} />

  return (
    <group position={[0, 0, z]} rotation-y={rotationY}>
      <mesh position={[-w / 2, h / 2, 0]} castShadow>
        <cylinderGeometry args={[postR, postR, h, 12]} />
        {frame}
      </mesh>
      <mesh position={[w / 2, h / 2, 0]} castShadow>
        <cylinderGeometry args={[postR, postR, h, 12]} />
        {frame}
      </mesh>
      <mesh position={[0, h, 0]} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[postR, postR, w, 12]} />
        {frame}
      </mesh>
      <mesh position={[-w / 2, h / 2, -d]}>
        <cylinderGeometry args={[postR * 0.7, postR * 0.7, h, 10]} />
        {frame}
      </mesh>
      <mesh position={[w / 2, h / 2, -d]}>
        <cylinderGeometry args={[postR * 0.7, postR * 0.7, h, 10]} />
        {frame}
      </mesh>
      <mesh position={[0, h, -d / 2]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[postR * 0.7, postR * 0.7, d, 10]} />
        {frame}
      </mesh>
      <mesh position={[-w / 2, h, -d / 2]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[postR * 0.6, postR * 0.6, d, 10]} />
        {frame}
      </mesh>
      <mesh position={[w / 2, h, -d / 2]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[postR * 0.6, postR * 0.6, d, 10]} />
        {frame}
      </mesh>

      <mesh position={[0, h / 2, -d]}>
        <planeGeometry args={[w, h]} />
        {net}
      </mesh>
      <mesh position={[-w / 2, h / 2, -d / 2]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[d, h]} />
        {net}
      </mesh>
      <mesh position={[w / 2, h / 2, -d / 2]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[d, h]} />
        {net}
      </mesh>
      <mesh position={[0, h, -d / 2]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[w, d]} />
        {net}
      </mesh>
    </group>
  )
}

function Fence() {
  const w = PITCH.width / 2 + 1.2
  const l = PITCH.length / 2 + 1.2
  const h = PITCH.wallHeight
  const posts = []
  for (let x = -w; x <= w; x += 4) {
    posts.push([x, l], [x, -l])
  }
  for (let z = -l; z <= l; z += 4) {
    posts.push([w, z], [-w, z])
  }
  return (
    <group>
      <mesh position={[0, h / 2, l]}>
        <boxGeometry args={[w * 2, h, 0.15]} />
        <meshStandardMaterial color="#1a3f7a" transparent opacity={0.25} />
      </mesh>
      <mesh position={[0, h / 2, -l]}>
        <boxGeometry args={[w * 2, h, 0.15]} />
        <meshStandardMaterial color="#1a3f7a" transparent opacity={0.25} />
      </mesh>
      <mesh position={[w, h / 2, 0]}>
        <boxGeometry args={[0.15, h, l * 2]} />
        <meshStandardMaterial color="#1a3f7a" transparent opacity={0.25} />
      </mesh>
      <mesh position={[-w, h / 2, 0]}>
        <boxGeometry args={[0.15, h, l * 2]} />
        <meshStandardMaterial color="#1a3f7a" transparent opacity={0.25} />
      </mesh>
      {posts.map(([x, z], i) => (
        <mesh key={i} position={[x, h / 2, z]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, h, 8]} />
          <meshStandardMaterial color="#d7e6ff" metalness={0.2} roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

function Stands() {
  const standDepth = 4
  const standHeight = 3
  const l = PITCH.length / 2 + 1.5
  const w = PITCH.width / 2 + 1.5
  const rows = 4
  const seatsPerRow = 18

  const SeatBlock = ({ position, rotationY, length }) => {
    const seats = []
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < seatsPerRow; i++) {
        const x = (i - (seatsPerRow - 1) / 2) * (length / seatsPerRow)
        const y = 0.5 + r * 0.55
        const z = -standDepth / 2 + 0.6 + r * 0.7
        const m = (i + r) % 5
        const color = m === 0 ? '#f5c518' : m === 1 ? '#e8eef8' : '#1e63d8'
        seats.push({ pos: [x, y, z], color, key: `${r}-${i}` })
      }
    }
    return (
      <group position={position} rotation-y={rotationY}>
        <mesh position={[0, standHeight / 2 - 0.2, -standDepth / 2]} receiveShadow castShadow>
          <boxGeometry args={[length, standHeight, standDepth]} />
          <meshStandardMaterial color="#183b6b" />
        </mesh>
        {Array.from({ length: rows }).map((_, r) => (
          <mesh key={r} position={[0, 0.25 + r * 0.55, -standDepth / 2 + 0.3 + r * 0.7]} receiveShadow>
            <boxGeometry args={[length - 0.2, 0.1, 0.7]} />
            <meshStandardMaterial color={r % 2 === 0 ? '#204a84' : '#1a3f73'} />
          </mesh>
        ))}
        {seats.map((s) => (
          <mesh key={s.key} position={s.pos} castShadow>
            <boxGeometry args={[0.45, 0.35, 0.35]} />
            <meshStandardMaterial color={s.color} />
          </mesh>
        ))}
      </group>
    )
  }

  return (
    <group>
      <SeatBlock position={[0, 0, l + 3.2]} rotationY={Math.PI} length={PITCH.width + 2} />
      <SeatBlock position={[0, 0, -l - 3.2]} rotationY={0} length={PITCH.width + 2} />
      <SeatBlock position={[w + 3.2, 0, 0]} rotationY={-Math.PI / 2} length={PITCH.length - 4} />
      <SeatBlock position={[-w - 3.2, 0, 0]} rotationY={Math.PI / 2} length={PITCH.length - 4} />
    </group>
  )
}

function Floodlights({ preset }) {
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
            <cylinderGeometry args={[0.18, 0.22, 10, 10]} />
            <meshStandardMaterial color="#9aa7b8" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 10, 0]} castShadow>
            <boxGeometry args={[1.8, 0.5, 0.6]} />
            <meshStandardMaterial color="#8f9aa8" metalness={0.5} roughness={0.3} />
          </mesh>
          {[-0.5, 0, 0.5].map((ox, j) => (
            <mesh key={j} position={[ox, 9.8, 0.31]}>
              <circleGeometry args={[0.18, 16]} />
              <meshStandardMaterial color="#fff6b0" emissive="#fff6b0" emissiveIntensity={preset === 'night' ? 3 : 0.4} />
            </mesh>
          ))}
          {preset === 'night' && (
            <spotLight position={[0, 9.8, 0]} angle={0.55} penumbra={0.6} intensity={45} color="#fff2c8" castShadow={false} distance={70} decay={1} />
          )}
        </group>
      ))}
    </group>
  )
}

function Banners({ preset }) {
  const banners = [
    { pos: [0, 1.2, -PITCH.length / 2 - 1.15], rot: 0, text: 'LIGA ORIENTAL' },
    { pos: [0, 1.2, PITCH.length / 2 + 1.15], rot: Math.PI, text: 'LIGA ORIENTAL' },
    { pos: [-PITCH.width / 2 - 1.15, 1.2, 0], rot: Math.PI / 2, text: 'FOOTBALL UNIVERSE' },
    { pos: [PITCH.width / 2 + 1.15, 1.2, 0], rot: -Math.PI / 2, text: 'FOOTBALL UNIVERSE' },
  ]
  return (
    <group>
      {banners.map((b, i) => (
        <group key={i} position={b.pos} rotation-y={b.rot}>
          <mesh>
            <boxGeometry args={[10, 1.4, 0.15]} />
            <meshStandardMaterial color="#0f2e63" />
          </mesh>
          <mesh position={[0, 0.55, 0.08]}>
            <boxGeometry args={[10.1, 0.12, 0.02]} />
            <meshStandardMaterial color="#f5c518" emissive="#f5c518" emissiveIntensity={preset === 'night' ? 0.9 : 0.15} />
          </mesh>
          <mesh position={[0, -0.55, 0.08]}>
            <boxGeometry args={[10.1, 0.12, 0.02]} />
            <meshStandardMaterial color="#f5c518" emissive="#f5c518" emissiveIntensity={preset === 'night' ? 0.9 : 0.15} />
          </mesh>
          <Text position={[0, 0, 0.1]} fontSize={0.55} color="#f5c518" anchorX="center" anchorY="middle" fontWeight="bold">
            {b.text}
          </Text>
        </group>
      ))}
    </group>
  )
}

export function Stadium({ preset = 'night' }) {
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
      <Stands />
      <Floodlights preset={preset} />
      <Banners preset={preset} />
    </group>
  )
}
