import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { getKit } from '../constants'
import { GEO, mat, dorsalTexture } from './characterGeometry'
import { createPose, updatePose } from '../animation/characterAnimator'

const SKIN_MAT = (color) => mat(color, { roughness: 0.46, metalness: 0.03 })
const CLOTH_MAT = (color) => mat(color, { roughness: 0.82, metalness: 0.02 })
const BODY_MAT = (color) => mat(color, { roughness: 0.52, metalness: 0.08 })
const BOOT_MAT = (color) => mat(color, { roughness: 0.34, metalness: 0.22 })
const GOLD_MAT = mat('#f5c518', { roughness: 0.32, metalness: 0.4, emissive: '#f5c518', emissiveIntensity: 0.18 })

function Hand({ skin }) {
  const s = SKIN_MAT(skin)
  return (
    <group>
      <mesh geometry={GEO.hand()} material={s} />
      {[-0.045, -0.015, 0.015, 0.045].map((x, i) => (
        <mesh key={i} geometry={GEO.finger()} material={s} position={[x, -0.145, 0.01]} scale-y={i === 0 || i === 3 ? 0.85 : 1} />
      ))}
      <mesh geometry={GEO.finger()} material={s} position={[-0.072, -0.09, 0.035]} rotation-z={0.8} />
    </group>
  )
}

function Boot({ color, trim }) {
  return (
    <group>
      <mesh geometry={GEO.boot()} material={BOOT_MAT(color)} rotation-y={-Math.PI / 2} castShadow />
      <mesh geometry={GEO.boot()} material={mat(trim, { roughness: 0.5 })} rotation-y={-Math.PI / 2} position={[0, 0.045, -0.01]} scale={[0.95, 0.28, 0.9]} />
      {[-0.04, 0.07, 0.17].map((z, i) => (
        <mesh key={i} geometry={GEO.bootStud()} material={BOOT_MAT('#222222')} position={[0, -0.115, z]} rotation-x={Math.PI} />
      ))}
    </group>
  )
}

function Face({ skin, hair, number }) {
  const s = SKIN_MAT(skin)
  const h = mat(hair, { roughness: 0.88, metalness: 0.02 })
  const dark = mat('#141414', { roughness: 0.3 })
  const irisColor = number % 2 === 0 ? '#3b6ea8' : '#3f7043'
  return (
    <group>
      <mesh geometry={GEO.head()} material={s} scale={[1, 1, 0.92]} castShadow />
      <mesh geometry={GEO.ear()} material={s} position={[-0.215, -0.02, -0.01]} rotation-y={Math.PI / 2} />
      <mesh geometry={GEO.ear()} material={s} position={[0.215, -0.02, -0.01]} rotation-y={-Math.PI / 2} />
      <mesh geometry={GEO.nose()} material={s} position={[0, -0.035, 0.204]} rotation-x={Math.PI / 2} />
      {[-0.075, 0.075].map((x, i) => (
        <group key={i} position={[x, 0.035, 0.198]}>
          <mesh geometry={GEO.eye()} material={mat('#f8f9fc', { roughness: 0.2 })} scale={[1, 0.9, 0.5]} />
          <mesh geometry={GEO.iris()} material={mat(irisColor, { roughness: 0.2 })} position={[0, 0, 0.019]} scale={[1, 1, 0.5]} />
          <mesh geometry={GEO.pupil()} material={dark} position={[0, 0, 0.028]} scale={[1, 1, 0.4]} />
          <mesh geometry={GEO.brow()} material={h} position={[0, 0.058, 0.016]} />
        </group>
      ))}
      <mesh geometry={GEO.mouth()} material={mat('#8a4a3a', { roughness: 0.6 })} position={[0, -0.105, 0.193]} />
    </group>
  )
}

function Hair({ color, hairRef }) {
  const h = mat(color, { roughness: 0.88, metalness: 0.02 })
  return (
    <group ref={hairRef}>
      <mesh geometry={GEO.hairCap()} material={h} scale={[1.01, 1, 0.94]} castShadow />
      <mesh geometry={GEO.hairTuft()} material={h} position={[-0.11, 0.22, 0.17]} rotation-z={0.25} />
      <mesh geometry={GEO.hairTuft()} material={h} position={[-0.015, 0.24, 0.19]} rotation-z={-0.12} />
      <mesh geometry={GEO.hairTuft()} material={h} position={[0.085, 0.22, 0.175]} rotation-z={-0.3} />
    </group>
  )
}

export function Player({ playerId, team, role, playersRef, isControlled, kitPreset = 'clasico', phase = 'playing', paused = false }) {
  const group = useRef()
  const body = useRef()
  const hip = useRef()
  const torso = useRef()
  const head = useRef()
  const hair = useRef()
  const jersey = useRef()
  const leftArm = useRef()
  const rightArm = useRef()
  const leftLeg = useRef()
  const rightLeg = useRef()
  const leftShin = useRef()
  const rightShin = useRef()
  const poseRef = useRef(createPose())

  const number = Number(playerId.replace(/\D/g, '')) + 1
  const kit = getKit(team, role, kitPreset)
  const kitMat = BODY_MAT(kit.kit)
  const kitDarkMat = BODY_MAT(kit.kitDark)
  const shortsMat = CLOTH_MAT(kit.shorts)
  const sockMat = CLOTH_MAT(kit.socks)
  const trimMat = CLOTH_MAT(kit.trim)
  const skinMat = SKIN_MAT(kit.skin)

  useFrame((_, delta) => {
    const p = playersRef.current.find((x) => x.id === playerId)
    if (!p || !group.current || paused) return
    group.current.position.x = p.pos.x
    group.current.position.z = p.pos.z
    group.current.rotation.y = p.rot

    const t = performance.now() * 0.001
    const pose = updatePose(poseRef.current, {
      action: p.action,
      actionTime: p.actionTime,
      actionDuration: p.actionDuration,
      speed: p.speed,
      sprint: p.isSprinting,
      dribble: p.hasBall,
      t,
      phase,
    }, delta)

    if (body.current) {
      body.current.rotation.x = pose.bodyX
      body.current.position.y = pose.bodyY
    }
    if (hip.current) hip.current.position.set(pose.hipX, pose.hipY, pose.hipZ)
    if (torso.current) torso.current.rotation.set(pose.torsoX, pose.torsoY, pose.torsoZ)
    if (head.current) head.current.rotation.set(pose.headX, pose.headY, pose.headZ)
    if (hair.current) hair.current.rotation.x = pose.hair
    if (jersey.current) jersey.current.rotation.x = pose.jersey
    if (leftLeg.current) leftLeg.current.rotation.x = pose.legLX
    if (rightLeg.current) rightLeg.current.rotation.x = pose.legRX
    if (leftShin.current) leftShin.current.rotation.x = pose.shinLX
    if (rightShin.current) rightShin.current.rotation.x = pose.shinRX
    if (leftArm.current) {
      leftArm.current.rotation.x = pose.armLX
      leftArm.current.rotation.z = pose.armLZ
    }
    if (rightArm.current) {
      rightArm.current.rotation.x = pose.armRX
      rightArm.current.rotation.z = pose.armRZ
    }
  })

  return (
    <group ref={group}>
      {isControlled && (
        <>
          <mesh geometry={GEO.controlRing()} rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
            <meshBasicMaterial color="#f5c518" transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={GEO.controlRingOuter()} rotation-x={-Math.PI / 2} position={[0, 0.035, 0]}>
            <meshBasicMaterial color="#ffffff" transparent opacity={0.25} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={GEO.controlArrow()} material={GOLD_MAT} position={[0, 2.55, 0]} rotation-x={Math.PI} />
          <pointLight position={[0, 1.5, 0]} intensity={0.6} distance={3} color="#f5c518" />
        </>
      )}

      <mesh geometry={GEO.shadow()} rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} receiveShadow>
        <meshBasicMaterial color="#000000" transparent opacity={0.25} />
      </mesh>

      <group ref={body}>
        <group ref={hip} position={[0, 0.86, 0]}>
          <mesh geometry={GEO.shorts()} material={shortsMat} scale={[1, 1, 0.78]} castShadow />
          <mesh geometry={GEO.shorts()} material={trimMat} position={[0, 0.09, 0]} scale={[1.04, 0.12, 0.82]} castShadow />
          <mesh geometry={GEO.shortsLeg()} material={shortsMat} position={[-0.13, -0.16, 0]} />
          <mesh geometry={GEO.shortsLeg()} material={shortsMat} position={[0.13, -0.16, 0]} />

          <group ref={torso} position={[0, 0.28, 0]}>
            <mesh geometry={GEO.torso()} material={kitMat} scale={[1, 1, 0.64]} castShadow />
            <mesh geometry={GEO.torso()} material={trimMat} position={[0, -0.19, 0]} scale={[1.015, 0.16, 0.65]} castShadow />
            <mesh ref={jersey} geometry={GEO.shorts()} material={kitDarkMat} position={[0, -0.28, 0]} scale={[1.02, 0.16, 0.66]} castShadow />
            <mesh geometry={GEO.collar()} material={trimMat} position={[0, 0.39, 0]} scale={[1, 1, 0.8]} />
            <mesh geometry={GEO.dorsal()} position={[0, 0.12, -0.179]} rotation-y={Math.PI}>
              <meshBasicMaterial map={dorsalTexture(number, kit.number)} transparent depthWrite={false} />
            </mesh>
            <mesh geometry={GEO.dorsal()} position={[0, -0.06, -0.165]} rotation-y={Math.PI} scale={[1.1, 0.12, 1]}>
              <meshBasicMaterial color={kit.trim} transparent opacity={0.9} depthWrite={false} />
            </mesh>

            <group ref={head} position={[0, 0.64, 0]}>
              <Face skin={kit.skin} hair={kit.hair} number={number} />
              <Hair color={kit.hair} hairRef={hair} />
            </group>

            <group ref={leftArm} position={[-0.31, 0.28, 0]}>
              <mesh geometry={GEO.sleeve()} material={kitMat} position={[0, -0.04, 0]} rotation-z={0.12} />
              <mesh geometry={GEO.forearm()} material={skinMat} position={[0, -0.34, 0]} castShadow />
              <mesh geometry={GEO.sleeve()} material={trimMat} position={[0, -0.18, 0]} scale={[0.9, 0.22, 0.9]} />
              <group position={[0, -0.61, 0]}><Hand skin={kit.skin} /></group>
            </group>
            <group ref={rightArm} position={[0.31, 0.28, 0]}>
              <mesh geometry={GEO.sleeve()} material={kitMat} position={[0, -0.04, 0]} rotation-z={-0.12} />
              <mesh geometry={GEO.forearm()} material={skinMat} position={[0, -0.34, 0]} castShadow />
              <mesh geometry={GEO.sleeve()} material={trimMat} position={[0, -0.18, 0]} scale={[0.9, 0.22, 0.9]} />
              <group position={[0, -0.61, 0]}><Hand skin={kit.skin} /></group>
            </group>
          </group>

          <group ref={leftLeg} position={[-0.13, -0.18, 0]}>
            <mesh geometry={GEO.thigh()} material={skinMat} position={[0, -0.17, 0]} castShadow />
            <group ref={leftShin} position={[0, -0.40, 0]}>
              <mesh geometry={GEO.shin()} material={skinMat} position={[0, -0.02, 0]} castShadow />
              <mesh geometry={GEO.sock()} material={sockMat} position={[0, -0.04, 0]} />
              <mesh geometry={GEO.sock()} material={trimMat} position={[0, 0.06, 0]} scale={[1.04, 0.12, 1.04]} />
              <group position={[0, -0.34, 0.02]}><Boot color={kit.boots} trim={kit.trim} /></group>
            </group>
          </group>
          <group ref={rightLeg} position={[0.13, -0.18, 0]}>
            <mesh geometry={GEO.thigh()} material={skinMat} position={[0, -0.17, 0]} castShadow />
            <group ref={rightShin} position={[0, -0.40, 0]}>
              <mesh geometry={GEO.shin()} material={skinMat} position={[0, -0.02, 0]} castShadow />
              <mesh geometry={GEO.sock()} material={sockMat} position={[0, -0.04, 0]} />
              <mesh geometry={GEO.sock()} material={trimMat} position={[0, 0.06, 0]} scale={[1.04, 0.12, 1.04]} />
              <group position={[0, -0.34, 0.02]}><Boot color={kit.boots} trim={kit.trim} /></group>
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}
