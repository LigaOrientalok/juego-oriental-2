import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BALL } from '../constants'

export function Ball({ ballRef }) {
  const inner = useRef()
  const shadow = useRef()

  useFrame(() => {
    if (!ballRef.current || !inner.current) return
    // spin visual based on movement stored on ref
    const vx = ballRef.current.userData.vx || 0
    const vz = ballRef.current.userData.vz || 0
    inner.current.rotation.x += vz * 0.03
    inner.current.rotation.z -= vx * 0.03
    // shadow scale based on height
    const h = ballRef.current.position.y
    const s = 1 + (h - BALL.radius) * 0.25
    if (shadow.current) {
      shadow.current.scale.set(s, s, s)
      shadow.current.material.opacity = Math.max(0.05, 0.25 - (h - BALL.radius) * 0.05)
    }
  })

  return (
    <group ref={ballRef} position={[0, BALL.radius, 0]}>
      <mesh ref={inner} castShadow>
        <sphereGeometry args={[BALL.radius, 28, 28]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.4} metalness={0.15} />
      </mesh>
      <mesh rotation={[0.8, 0.5, 0.2]}>
        <icosahedronGeometry args={[BALL.radius + 0.012, 0]} />
        <meshBasicMaterial color="#1a1a1a" wireframe transparent opacity={0.35} />
      </mesh>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} position={[0, -BALL.radius + 0.02, 0]}>
        <circleGeometry args={[BALL.radius * 0.9, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.25} />
      </mesh>
    </group>
  )
}
