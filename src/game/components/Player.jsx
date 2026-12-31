import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

export function Player({ playerId, team, role, playersRef, isControlled }) {
  const group = useRef()
  const leftLeg = useRef()
  const rightLeg = useRef()
  const leftArm = useRef()
  const rightArm = useRef()
  const body = useRef()

  useFrame(() => {
    const p = playersRef.current.find((x) => x.id === playerId)
    if (!p || !group.current) return
    group.current.position.set(p.pos.x, 0, p.pos.z)
    group.current.rotation.y = p.rot

    const t = performance.now() * 0.01
    const swing = Math.min(1, p.speed / 5) * Math.sin(t * (1.2 + p.speed * 0.25)) * 0.8
    if (leftLeg.current) leftLeg.current.rotation.x = swing
    if (rightLeg.current) rightLeg.current.rotation.x = -swing
    if (leftArm.current) leftArm.current.rotation.x = -swing * 0.7
    if (rightArm.current) rightArm.current.rotation.x = swing * 0.7
    if (body.current) {
      body.current.position.y = p.speed < 0.2 ? Math.sin(t * 0.8) * 0.03 : Math.abs(Math.sin(t * (1.2 + p.speed * 0.25))) * 0.04
      body.current.rotation.z = p.action === 'kick' ? 0.12 : 0
    }
    if (rightLeg.current && p.action === 'kick') rightLeg.current.rotation.x = -1.1
  })

  const kitColor = team === 'blue' ? '#1e63d8' : '#d63b2f'
  const trimColor = '#ffffff'
  const sockColor = team === 'blue' ? '#1e63d8' : '#d63b2f'
  const skin = '#f1c27d'

  const Leg = ({ side, legRef }) => (
    <group ref={legRef} position={[side * 0.15, 0.55, 0]}>
      <mesh position={[0, -0.22, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.3, 6, 8]} />
        <meshStandardMaterial color={trimColor} />
      </mesh>
      <mesh position={[0, -0.52, 0]} castShadow>
        <capsuleGeometry args={[0.085, 0.24, 6, 8]} />
        <meshStandardMaterial color={sockColor} />
      </mesh>
      <mesh position={[0, -0.76, 0.07]} castShadow>
        <boxGeometry args={[0.14, 0.1, 0.28]} />
        <meshStandardMaterial color="#151515" />
      </mesh>
    </group>
  )

  const Arm = ({ side, armRef }) => (
    <group ref={armRef} position={[side * 0.34, 1.15, 0]}>
      <mesh position={[0, -0.23, 0]} castShadow>
        <capsuleGeometry args={[0.07, 0.32, 6, 8]} />
        <meshStandardMaterial color={kitColor} />
      </mesh>
      <mesh position={[0, -0.48, 0]} castShadow>
        <sphereGeometry args={[0.08, 10, 10]} />
        <meshStandardMaterial color={role === 'GK' ? '#7dff6b' : skin} />
      </mesh>
    </group>
  )

  return (
    <group ref={group}>
      {isControlled && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.55, 0.72, 32]} />
          <meshBasicMaterial color="#f5c518" transparent opacity={0.95} side={2} />
        </mesh>
      )}
      {isControlled && (
        <mesh position={[0, 2.45, 0]} rotation-x={Math.PI}>
          <coneGeometry args={[0.18, 0.34, 16]} />
          <meshStandardMaterial color="#f5c518" emissive="#f5c518" emissiveIntensity={0.6} />
        </mesh>
      )}

      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.42, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.25} />
      </mesh>

      <group ref={body}>
        <Leg side={-1} legRef={leftLeg} />
        <Leg side={1} legRef={rightLeg} />

        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[0.48, 0.2, 0.28]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
        <mesh position={[0, 1.0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.6, 0.28]} />
          <meshStandardMaterial color={kitColor} />
        </mesh>
        <mesh position={[0, 1.02, 0.145]}>
          <boxGeometry args={[0.18, 0.22, 0.02]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>

        <Arm side={-1} armRef={leftArm} />
        <Arm side={1} armRef={rightArm} />

        <mesh position={[0, 1.38, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 0.12, 10]} />
          <meshStandardMaterial color={skin} />
        </mesh>
        <mesh position={[0, 1.62, 0]} castShadow>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial color={skin} />
        </mesh>
        <mesh position={[0, 1.74, -0.02]} castShadow>
          <sphereGeometry args={[0.22, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#2a1a0a" />
        </mesh>
        <mesh position={[-0.08, 1.64, 0.2]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshBasicMaterial color="#111111" />
        </mesh>
        <mesh position={[0.08, 1.64, 0.2]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshBasicMaterial color="#111111" />
        </mesh>
      </group>
    </group>
  )
}
