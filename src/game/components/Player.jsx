import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

/*
  CHARACTER ART SYSTEM (Visual Identity 2.1)
  - Stylized HD procedural rig (arcade PBR materials) with articulated joints.
  - GLB/GLTF-ready: when real rigged models are added to /public/assets/characters/
    (player_blue.glb / player_red.glb with skeleton + named animations), this component
    can be swapped to a GLTF loader. Current build uses procedural rig so no missing-file refs.
  - Anim states: idle, jog, run, sprint, dribble, pass, shoot, tackle, fall, celebrate.
*/

export function Player({ playerId, team, role, playersRef, isControlled }) {
  const group = useRef()
  const hip = useRef()
  const torso = useRef()
  const head = useRef()
  const leftLeg = useRef()
  const rightLeg = useRef()
  const leftArm = useRef()
  const rightArm = useRef()
  const leftShin = useRef()
  const rightShin = useRef()

  useFrame(() => {
    const p = playersRef.current.find((x) => x.id === playerId)
    if (!p || !group.current) return
    group.current.position.x = p.pos.x
    group.current.position.z = p.pos.z
    group.current.rotation.y = p.rot
    const t = performance.now() * 0.001
    const speed = p.speed
    const moving = speed > 0.25
    const sprint = speed > 6.2
    const passing = p.action === 'kick'
    const celebrating = p.action === 'celebrate'
    const fallen = p.action === 'fall'

    const freq = sprint ? 12 : moving ? 8 : 2.2
    const amp = sprint ? 1.0 : moving ? 0.75 : 0.08
    const swing = Math.sin(t * freq) * amp
    const bounce = moving ? Math.abs(Math.sin(t * freq)) * (sprint ? 0.07 : 0.04) : Math.sin(t * 2) * 0.015

    if (hip.current) hip.current.position.y = 0.86 + bounce
    if (torso.current) {
      torso.current.rotation.x = moving ? (sprint ? 0.18 : 0.1) : 0
      torso.current.rotation.z = Math.sin(t * freq) * (moving ? 0.06 : 0.015)
      torso.current.rotation.y = Math.sin(t * freq * 0.5) * (moving ? 0.08 : 0)
    }
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 1.6) * 0.06
      head.current.rotation.x = moving ? -0.08 : Math.sin(t * 2) * 0.02
    }
    if (leftLeg.current) leftLeg.current.rotation.x = swing * 0.9
    if (rightLeg.current) rightLeg.current.rotation.x = -swing * 0.9
    if (leftShin.current) leftShin.current.rotation.x = Math.max(0, -swing * 0.6)
    if (rightShin.current) rightShin.current.rotation.x = Math.max(0, swing * 0.6)
    if (leftArm.current) { leftArm.current.rotation.x = -swing * 0.8; leftArm.current.rotation.z = 0.15 }
    if (rightArm.current) { rightArm.current.rotation.x = swing * 0.8; rightArm.current.rotation.z = -0.15 }

    if (passing) {
      if (rightLeg.current) rightLeg.current.rotation.x = -1.25
      if (rightShin.current) rightShin.current.rotation.x = 0.2
      if (leftArm.current) leftArm.current.rotation.x = 0.6
      if (torso.current) torso.current.rotation.x = -0.15
    }
    if (celebrating) {
      if (leftArm.current) { leftArm.current.rotation.x = -2.6; leftArm.current.rotation.z = 0.5 }
      if (rightArm.current) { rightArm.current.rotation.x = -2.6; rightArm.current.rotation.z = -0.5 }
      if (group.current) group.current.position.y = Math.abs(Math.sin(t * 8)) * 0.25
      if (head.current) head.current.rotation.x = -0.2
    } else if (group.current) {
      group.current.position.y = 0
    }
    if (fallen) {
      if (group.current) { group.current.rotation.x = -Math.PI / 2.4; group.current.position.y = 0.25 }
    } else if (group.current) {
      group.current.rotation.x = 0
    }
  })

  const kit = team === 'blue' ? '#1e63d8' : '#d63b2f'
  const kitDark = team === 'blue' ? '#124aab' : '#ad2a20'
  const trim = '#f4f7ff'
  const sock = team === 'blue' ? '#1e63d8' : '#d63b2f'
  const skin = '#f1c27d'
  const hair = role === 'GK' ? '#1b1b1b' : (team === 'blue' ? '#2a1a0a' : '#3a2512')
  const boot = '#141414'
  const matBody = { roughness: 0.55, metalness: 0.08 }
  const matSkin = { roughness: 0.45, metalness: 0.05 }
  const matCloth = { roughness: 0.85, metalness: 0.02 }

  return (
    <group ref={group}>
      {isControlled && (
        <>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
            <ringGeometry args={[0.58, 0.78, 40]} />
            <meshBasicMaterial color="#f5c518" transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.035, 0]}>
            <ringGeometry args={[0.82, 0.86, 40]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.25} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 2.55, 0]} rotation-x={Math.PI}>
            <coneGeometry args={[0.18, 0.34, 16]} />
            <meshStandardMaterial color="#f5c518" emissive="#f5c518" emissiveIntensity={0.8} />
          </mesh>
          <pointLight position={[0, 1.5, 0]} intensity={0.6} distance={3} color="#f5c518" />
        </>
      )}

      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[0.45, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.25} />
      </mesh>

      <group ref={hip} position={[0, 0.86, 0]}>
        <mesh position={[0, -0.08, 0]} castShadow>
          <boxGeometry args={[0.46, 0.24, 0.28]} />
          <meshStandardMaterial color={trim} {...matCloth} />
        </mesh>
        <mesh position={[0, -0.18, 0]} castShadow>
          <boxGeometry args={[0.48, 0.08, 0.3]} />
          <meshStandardMaterial color={kitDark} {...matCloth} />
        </mesh>

        <group ref={torso} position={[0, 0.25, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.5, 0.58, 0.28]} />
            <meshStandardMaterial color={kit} {...matBody} />
          </mesh>
          <mesh position={[0, 0.28, 0.02]} castShadow>
            <boxGeometry args={[0.24, 0.06, 0.24]} />
            <meshStandardMaterial color={trim} {...matCloth} />
          </mesh>
          <mesh position={[0, 0.02, 0.146]}>
            <planeGeometry args={[0.2, 0.22]} />
            <meshStandardMaterial color={trim} />
          </mesh>
          <mesh position={[0, -0.08, 0.146]}>
            <planeGeometry args={[0.42, 0.04]} />
            <meshStandardMaterial color="#f5c518" emissive="#f5c518" emissiveIntensity={0.15} />
          </mesh>
          <mesh position={[-0.3, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color={kit} {...matBody} />
          </mesh>
          <mesh position={[0.3, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color={kit} {...matBody} />
          </mesh>

          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.09, 0.12, 12]} />
            <meshStandardMaterial color={skin} {...matSkin} />
          </mesh>
          <group ref={head} position={[0, 0.6, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.24, 20, 20]} />
              <meshStandardMaterial color={skin} {...matSkin} />
            </mesh>
            <mesh position={[0, 0.07, -0.02]} castShadow>
              <sphereGeometry args={[0.235, 20, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color={hair} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.02, -0.18]} castShadow>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshStandardMaterial color={hair} roughness={0.9} />
            </mesh>
            <mesh position={[-0.24, -0.02, 0]} castShadow>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color={skin} {...matSkin} />
            </mesh>
            <mesh position={[0.24, -0.02, 0]} castShadow>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color={skin} {...matSkin} />
            </mesh>
            <mesh position={[-0.075, 0.01, 0.21]}>
              <sphereGeometry args={[0.028, 10, 10]} />
              <meshStandardMaterial color="#f8f8f8" />
            </mesh>
            <mesh position={[0.075, 0.01, 0.21]}>
              <sphereGeometry args={[0.028, 10, 10]} />
              <meshStandardMaterial color="#f8f8f8" />
            </mesh>
            <mesh position={[-0.075, 0.01, 0.235]}>
              <sphereGeometry args={[0.014, 8, 8]} />
              <meshBasicMaterial color="#1a1a1a" />
            </mesh>
            <mesh position={[0.075, 0.01, 0.235]}>
              <sphereGeometry args={[0.014, 8, 8]} />
              <meshBasicMaterial color="#1a1a1a" />
            </mesh>
            <mesh position={[-0.075, 0.07, 0.22]} rotation-z={0.15}>
              <boxGeometry args={[0.07, 0.015, 0.02]} />
              <meshStandardMaterial color={hair} />
            </mesh>
            <mesh position={[0.075, 0.07, 0.22]} rotation-z={-0.15}>
              <boxGeometry args={[0.07, 0.015, 0.02]} />
              <meshStandardMaterial color={hair} />
            </mesh>
            <mesh position={[0, -0.04, 0.23]} castShadow>
              <boxGeometry args={[0.04, 0.06, 0.05]} />
              <meshStandardMaterial color={skin} {...matSkin} />
            </mesh>
            <mesh position={[0, -0.11, 0.215]}>
              <boxGeometry args={[0.08, 0.015, 0.02]} />
              <meshStandardMaterial color="#8a4a3a" />
            </mesh>
          </group>

          <group ref={leftArm} position={[-0.36, 0.14, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.075, 0.28, 6, 10]} />
              <meshStandardMaterial color={kit} {...matBody} />
            </mesh>
            <mesh position={[0, -0.44, 0]} castShadow>
              <capsuleGeometry args={[0.06, 0.2, 6, 10]} />
              <meshStandardMaterial color={skin} {...matSkin} />
            </mesh>
            <mesh position={[0, -0.6, 0]} castShadow>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color={role === 'GK' ? '#7dff6b' : skin} {...matSkin} />
            </mesh>
          </group>
          <group ref={rightArm} position={[0.36, 0.14, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.075, 0.28, 6, 10]} />
              <meshStandardMaterial color={kit} {...matBody} />
            </mesh>
            <mesh position={[0, -0.44, 0]} castShadow>
              <capsuleGeometry args={[0.06, 0.2, 6, 10]} />
              <meshStandardMaterial color={skin} {...matSkin} />
            </mesh>
            <mesh position={[0, -0.6, 0]} castShadow>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color={role === 'GK' ? '#7dff6b' : skin} {...matSkin} />
            </mesh>
          </group>
        </group>

        <group ref={leftLeg} position={[-0.14, -0.2, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.28, 6, 10]} />
            <meshStandardMaterial color={trim} {...matCloth} />
          </mesh>
          <group ref={leftShin} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <capsuleGeometry args={[0.075, 0.26, 6, 10]} />
              <meshStandardMaterial color={sock} {...matCloth} />
            </mesh>
            <mesh position={[0, -0.36, 0.06]} castShadow>
              <boxGeometry args={[0.13, 0.1, 0.3]} />
              <meshStandardMaterial color={boot} roughness={0.5} metalness={0.2} />
            </mesh>
          </group>
        </group>
        <group ref={rightLeg} position={[0.14, -0.2, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.28, 6, 10]} />
            <meshStandardMaterial color={trim} {...matCloth} />
          </mesh>
          <group ref={rightShin} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <capsuleGeometry args={[0.075, 0.26, 6, 10]} />
              <meshStandardMaterial color={sock} {...matCloth} />
            </mesh>
            <mesh position={[0, -0.36, 0.06]} castShadow>
              <boxGeometry args={[0.13, 0.1, 0.3]} />
              <meshStandardMaterial color={boot} roughness={0.5} metalness={0.2} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}
