import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { getKit } from '../constants'
import { GEO, mat, dorsalTexture, crestTexture } from './characterGeometry'
import { createPose, updatePose } from '../animation/characterAnimator'

const SKIN_MAT = (color) => mat(color, { roughness: 0.48, metalness: 0.03 })
const CLOTH_MAT = (color) => mat(color, { roughness: 0.84, metalness: 0.02 })
const BODY_MAT = (color) => mat(color, { roughness: 0.56, metalness: 0.08 })
const BOOT_MAT = (color) => mat(color, { roughness: 0.34, metalness: 0.22 })
const GLOVE_MAT = (color) => mat(color, { roughness: 0.72, metalness: 0.04 })
const GOLD_MAT = mat('#f5c518', { roughness: 0.32, metalness: 0.4, emissive: '#f5c518', emissiveIntensity: 0.18 })

function Hand({ skin, glove }) {
  if (glove) {
    const g = GLOVE_MAT(glove)
    const cuff = mat('#111111', { roughness: 0.7, metalness: 0.05 })
    return (
      <group>
        <mesh geometry={GEO.glove()} material={g} />
        <mesh geometry={GEO.glove()} material={cuff} position={[0, 0.04, 0]} scale={[0.92, 0.18, 0.92]} />
        {[-0.05, -0.017, 0.017, 0.05].map((x, i) => (
          <mesh key={i} geometry={GEO.finger()} material={g} position={[x, -0.155, 0.01]} scale={[1.2, i === 0 || i === 3 ? 0.9 : 1.05, 1.2]} />
        ))}
        <mesh geometry={GEO.finger()} material={g} position={[-0.08, -0.09, 0.04]} rotation-z={0.8} scale={1.2} />
      </group>
    )
  }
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
  const h = mat(hair, { roughness: 0.9, metalness: 0.02 })
  const dark = mat('#141414', { roughness: 0.3 })
  const irisColor = number % 2 === 0 ? '#3b6ea8' : '#3f7043'
  return (
    <group>
      <mesh geometry={GEO.head()} material={s} scale={[1, 1, 0.92]} castShadow />
      <mesh geometry={GEO.ear()} material={s} position={[-0.225, -0.02, -0.01]} rotation-y={Math.PI / 2} />
      <mesh geometry={GEO.ear()} material={s} position={[0.225, -0.02, -0.01]} rotation-y={-Math.PI / 2} />
      <mesh geometry={GEO.nose()} material={s} position={[0, -0.04, 0.212]} rotation-x={Math.PI / 2} />
      {[-0.078, 0.078].map((x, i) => (
        <group key={i} position={[x, 0.038, 0.206]}>
          <mesh geometry={GEO.eye()} material={mat('#f8f9fc', { roughness: 0.2 })} scale={[1, 0.9, 0.5]} />
          <mesh geometry={GEO.iris()} material={mat(irisColor, { roughness: 0.2 })} position={[0, 0, 0.019]} scale={[1, 1, 0.5]} />
          <mesh geometry={GEO.pupil()} material={dark} position={[0, 0, 0.028]} scale={[1, 1, 0.4]} />
          <mesh geometry={GEO.brow()} material={h} position={[0, 0.06, 0.016]} />
        </group>
      ))}
      <mesh geometry={GEO.mouth()} material={mat('#8a4a3a', { roughness: 0.6 })} position={[0, -0.112, 0.198]} />
      <mesh geometry={GEO.mouth()} material={mat('#c07a72', { roughness: 0.55 })} position={[0, -0.132, 0.188]} scale={[0.75, 0.35, 0.8]} />
    </group>
  )
}

function Hair({ color, hairRef }) {
  const h = mat(color, { roughness: 0.9, metalness: 0.02 })
  return (
    <group ref={hairRef}>
      <mesh geometry={GEO.hairCap()} material={h} scale={[1.01, 1, 0.94]} castShadow />
      <mesh geometry={GEO.hairTuft()} material={h} position={[-0.12, 0.23, 0.17]} rotation-z={0.25} />
      <mesh geometry={GEO.hairTuft()} material={h} position={[-0.02, 0.25, 0.19]} rotation-z={-0.12} />
      <mesh geometry={GEO.hairTuft()} material={h} position={[0.09, 0.23, 0.175]} rotation-z={-0.3} />
      <mesh geometry={GEO.hairTuft()} material={h} position={[0.0, 0.19, -0.18]} rotation-x={-0.3} scale={[1.1, 0.7, 0.8]} />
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
  const isGK = role === 'GK'
  const kitMat = BODY_MAT(kit.kit)
  const kitDarkMat = BODY_MAT(kit.kitDark)
  const shortsMat = CLOTH_MAT(kit.shorts)
  const sockMat = CLOTH_MAT(kit.socks)
  const trimMat = CLOTH_MAT(kit.trim)
  const accentMat = CLOTH_MAT(kit.accent || kit.trim)
  const skinMat = SKIN_MAT(kit.skin)
  const crestTex = crestTexture(kit.crest || (team === 'blue' ? 'LO' : 'DR'))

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
          <mesh geometry={GEO.controlArrow()} material={GOLD_MAT} position={[0, 2.65, 0]} rotation-x={Math.PI} />
          <pointLight position={[0, 1.5, 0]} intensity={0.6} distance={3} color="#f5c518" />
        </>
      )}

      <mesh geometry={GEO.shadow()} rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} receiveShadow>
        <meshBasicMaterial color="#000000" transparent opacity={0.25} />
      </mesh>

    
      <group ref={body}>
        <group ref={hip} position={[0, 0.88, 0]}>
          <mesh geometry={GEO.shorts()} material={shortsMat} scale={[1, 1, 0.8]} castShadow />
          <mesh geometry={GEO.shorts()} material={trimMat} position={[0, 0.09, 0]} scale={[1.04, 0.12, 0.84]} />
          <mesh geometry={GEO.shortsLeg()} material={shortsMat} position={[-0.14, -0.16, 0]} />
          <mesh geometry={GEO.shortsLeg()} material={shortsMat} position={[0.14, -0.16, 0]} />
          <mesh geometry={GEO.shortsStripe()} material={accentMat} position={[-0.24, -0.08, 0.02]} rotation-y={Math.PI / 2} />
          <mesh geometry={GEO.shortsStripe()} material={accentMat} position={[0.24, -0.08, 0.02]} rotation-y={-Math.PI / 2} />

          <group ref={torso} position={[0, 0.3, 0]}>
            <mesh geometry={GEO.torso()} material={kitMat} scale={[1.02, 1, 0.66]} castShadow />
            <mesh geometry={GEO.torso()} material={trimMat} position={[0, -0.2, 0]} scale={[1.035, 0.16, 0.67]} />
            <mesh ref={jersey} geometry={GEO.shorts()} material={kitDarkMat} position={[0, -0.28, 0]} scale={[1.03, 0.16, 0.68]} />
            <mesh geometry={GEO.collar()} material={trimMat} position={[0, 0.41, 0]} scale={[1, 1, 0.82]} />
            <mesh geometry={GEO.neck()} material={skinMat} position={[0, 0.48, 0]} />
            {!isGK && team === 'blue' && (
              <>
                <mesh geometry={GEO.chestStripe()} material={accentMat} position={[-0.12, 0.08, 0.185]} />
                <mesh geometry={GEO.chestStripe()} material={trimMat} position={[0, 0.08, 0.188]} />
                <mesh geometry={GEO.chestStripe()} material={accentMat} position={[0.12, 0.08, 0.185]} />
              </>
            )}
            {!isGK && team === 'red' && (
              <>
                <mesh geometry={GEO.chestStripe()} material={accentMat} position={[-0.08, 0.08, 0.186]} scale={[0.8, 1, 1]} />
                <mesh geometry={GEO.chestStripe()} material={accentMat} position={[0.08, 0.08, 0.186]} scale={[0.8, 1, 1]} />
              </>
            )}
            {isGK && (
              <mesh geometry={GEO.chestStripe()} material={mat(kit.accent || '#7cff6b', { roughness: 0.7, emissive: kit.accent || '#7cff6b', emissiveIntensity: 0.08 })} position={[0, 0.06, 0.186]} scale={[4.2, 0.22, 1]} />
            )}
            <mesh geometry={GEO.crest()} position={[0.17, 0.2, 0.188]}>
              <meshBasicMaterial map={crestTex} transparent />
            </mesh>
            <mesh geometry={GEO.dorsal()} position={[0, 0.12, -0.184]} rotation-y={Math.PI}>
              <meshBasicMaterial map={dorsalTexture(number, kit.number)} transparent depthWrite={false} />
            </mesh>
            <mesh geometry={GEO.dorsal()} position={[0, -0.06, -0.17]} rotation-y={Math.PI} scale={[1.1, 0.12, 1]}>
              <meshBasicMaterial color={kit.trim} transparent opacity={0.9} depthWrite={false} />
            </mesh>

            <group ref={head} position={[0, 0.68, 0]}>
              <Face skin={kit.skin} hair={kit.hair} number={number} />
              <Hair color={kit.hair} hairRef={hair} />
            </group>

            <group ref={leftArm} position={[-0.33, 0.28, 0]}>
              <mesh geometry={GEO.sleeve()} material={kitMat} position={[0, -0.04, 0]} rotation-z={0.12} />
              <mesh geometry={GEO.forearm()} material={isGK ? GLOVE_MAT(kit.kitDark) : skinMat} position={[0, -0.34, 0]} castShadow />
              <mesh geometry={GEO.sleeve()} material={trimMat} position={[0, -0.18, 0]} scale={[0.9, 0.22, 0.9]} />
              <group position={[0, -0.62, 0]}><Hand skin={kit.skin} glove={isGK ? kit.gloves : null} /></group>
            </group>
            <group ref={rightArm} position={[0.33, 0.28, 0]}>
              <mesh geometry={GEO.sleeve()} material={kitMat} position={[0, -0.04, 0]} rotation-z={-0.12} />
              <mesh geometry={GEO.forearm()} material={isGK ? GLOVE_MAT(kit.kitDark) : skinMat} position={[0, -0.34, 0]} castShadow />
              <mesh geometry={GEO.sleeve()} material={trimMat} position={[0, -0.18, 0]} scale={[0.9, 0.22, 0.9]} />
              <group position={[0, -0.62, 0]}><Hand skin={kit.skin} glove={isGK ? kit.gloves : null} /></group>
            </group>
          </group>

          <group ref={leftLeg} position={[-0.14, -0.2, 0]}>
            <mesh geometry={GEO.thigh()} material={skinMat} position={[0, -0.17, 0]} castShadow />
            <group ref={leftShin} position={[0, -0.42, 0]}>
              <mesh geometry={GEO.shin()} material={skinMat} position={[0, -0.02, 0]} castShadow />
              <mesh geometry={GEO.sock()} material={sockMat} position={[0, -0.04, 0]} />
              <mesh geometry={GEO.sock()} material={trimMat} position={[0, 0.06, 0]} scale={[1.04, 0.12, 1.04]} />
              <group position={[0, -0.35, 0.02]}><Boot color={kit.boots} trim={kit.trim} /></group>
            </group>
          </group>
          <group ref={rightLeg} position={[0.14, -0.2, 0]}>
            <mesh geometry={GEO.thigh()} material={skinMat} position={[0, -0.17, 0]} castShadow />
            <group ref={rightShin} position={[0, -0.42, 0]}>
              <mesh geometry={GEO.shin()} material={skinMat} position={[0, -0.02, 0]} castShadow />
              <mesh geometry={GEO.sock()} material={sockMat} position={[0, -0.04, 0]} />
              <mesh geometry={GEO.sock()} material={trimMat} position={[0, 0.06, 0]} scale={[1.04, 0.12, 1.04]} />
              <group position={[0, -0.35, 0.02]}><Boot color={kit.boots} trim={kit.trim} /></group>
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}
