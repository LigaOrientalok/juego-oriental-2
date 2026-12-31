import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Stadium } from './Stadium'
import { Player } from './Player'
import { Ball } from './Ball'
import { FXSystem } from './FXSystem'
import { useGameStore } from '../store'
import { PITCH, PLAYER, BALL, BLUE_FORMATION, RED_FORMATION } from '../constants'

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)) }
function lerp(a, b, t) { return a + (b - a) * t }

function makePlayerState(def, team) {
  return {
    id: def.id,
    team,
    role: def.role,
    label: def.label,
    homeX: def.x,
    homeZ: def.z,
    pos: new THREE.Vector3(def.x, 0, def.z),
    vel: new THREE.Vector3(0, 0, 0),
    rot: team === 'blue' ? 0 : Math.PI,
    speed: 0,
    action: 'idle',
    actionTime: 0,
  }
}

export function GameScene({ inputRef, audioRef }) {
  const { camera } = useThree()
  const ballRef = useRef()
  const ballVel = useRef(new THREE.Vector3(0, 0, 0))
  const playersRef = useRef([])
  const goalCooldownRef = useRef(0)
  const kickoffOwnerRef = useRef('blue')
  const camTarget = useRef(new THREE.Vector3(0, 0, 0))
  const aiSwitchTimer = useRef(0)
  const fxRef = useRef(null)
  const goalShakeRef = useRef(0)
  const trailTimer = useRef(0)
  const controlledRef = useRef(null)

  const phase = useGameStore((s) => s.phase)
  const paused = useGameStore((s) => s.paused)
  const kickTick = useGameStore((s) => s.kickTick)
  const controlledId = useGameStore((s) => s.controlledId)
  const visualPreset = useGameStore((s) => s.visualPreset)
  const cameraZoom = useGameStore((s) => s.cameraZoom)
  const quality = useGameStore((s) => s.quality)

  const initialPlayers = useMemo(() => {
    const blue = BLUE_FORMATION.map((d) => makePlayerState(d, 'blue'))
    const red = RED_FORMATION.map((d) => makePlayerState(d, 'red'))
    return [...blue, ...red]
  }, [])

  useEffect(() => {
    playersRef.current = initialPlayers.map((p) => ({
      ...p,
      pos: p.pos.clone(),
      vel: p.vel.clone(),
    }))
  }, [initialPlayers])

  useEffect(() => {
    const ps = playersRef.current
    if (!ps.length) return
    for (const p of ps) {
      p.pos.set(p.homeX, 0, p.homeZ)
      p.vel.set(0, 0, 0)
      p.speed = 0
      p.action = 'idle'
      p.actionTime = 0
      p.rot = p.team === 'blue' ? 0 : Math.PI
    }
    const k = kickoffOwnerRef.current
    const mid = ps.find((p) => p.team === k && p.role === 'MID')
    const otherMid = ps.find((p) => p.team !== k && p.role === 'MID')
    if (mid) mid.pos.set(0, 0, k === 'blue' ? -1.5 : 1.5)
    if (otherMid) otherMid.pos.set(2.5, 0, k === 'blue' ? 1.5 : -1.5)
    ballVel.current.set(0, 0, 0)
    if (ballRef.current) ballRef.current.position.set(0, BALL.radius, 0)
    goalCooldownRef.current = 1.0
    useGameStore.getState().setPhase('playing')
    if (audioRef.current) audioRef.current.whistle()
  }, [kickTick, audioRef])

  useEffect(() => {
    camera.position.set(0, 28, 28)
    camera.lookAt(0, 0, 0)
  }, [camera])

  useEffect(() => {
    const tick = () => {
      const s = useGameStore.getState()
      if (s.phase === 'playing' && !s.paused) {
        const next = Math.max(0, s.timeLeft - 1)
        s.setTimeLeft(next)
        if (next <= 0) {
          s.endMatch()
          if (audioRef.current) audioRef.current.whistle()
        }
      }
    }
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [audioRef])

  useEffect(() => {
    if (phase === 'goal' && !paused) {
      const timer = setTimeout(() => {
        const s = useGameStore.getState()
        kickoffOwnerRef.current = kickoffOwnerRef.current === 'blue' ? 'red' : 'blue'
        s.resetAfterGoal()
      }, 2200)
      return () => clearTimeout(timer)
    }
  }, [phase, paused])

  function kickBall(fromPos, dir, power, lift = 0, fxKind = 'pass', team = 'blue') {
    const v = ballVel.current
    const n = dir.clone()
    n.y = 0
    if (n.lengthSq() < 0.0001) n.set(0, 0, 1)
    n.normalize()
    v.copy(n).multiplyScalar(power)
    v.y = lift
    if (ballRef.current) {
      ballRef.current.position.x = fromPos.x + n.x * 0.8
      ballRef.current.position.z = fromPos.z + n.z * 0.8
      ballRef.current.position.y = Math.max(BALL.radius, ballRef.current.position.y)
    }
    if (fxRef.current) {
      const accent = team === 'blue' ? '#6ec1ff' : '#ff8b7b'
      const bx = ballRef.current.position.x
      const bz = ballRef.current.position.z
      fxRef.current.kickFlash()
      if (fxKind === 'shot') {
        fxRef.current.burst({ x: bx, y: 0.25, z: bz, count: 22, color: '#f5c518', speed: 3.5, up: 2.2, size: 0.13, life: 0.7 })
        fxRef.current.burst({ x: fromPos.x, y: 0.1, z: fromPos.z, count: 14, color: '#4fbf4f', speed: 2, up: 1.4, life: 0.6 })
      } else if (fxKind === 'curve') {
        fxRef.current.burst({ x: bx, y: 0.25, z: bz, count: 16, color: '#8be9ff', speed: 2.8, up: 1.6, life: 0.7 })
      } else if (fxKind === 'pass') {
        fxRef.current.burst({ x: bx, y: 0.2, z: bz, count: 8, color: accent, speed: 1.3, up: 0.6, size: 0.09, life: 0.35 })
      }
    }
    if (audioRef.current) audioRef.current.kick()
  }

  function steerTowards(p, tx, tz, dt, speedMul = 1) {
    const dx = tx - p.pos.x
    const dz = tz - p.pos.z
    const dist = Math.hypot(dx, dz)
    if (dist < 0.05) {
      p.vel.x = lerp(p.vel.x, 0, Math.min(1, PLAYER.decel * dt * 0.15))
      p.vel.z = lerp(p.vel.z, 0, Math.min(1, PLAYER.decel * dt * 0.15))
      p.speed = Math.hypot(p.vel.x, p.vel.z)
      return dist
    }
    const desiredSpeed = PLAYER.speed * speedMul
    const nx = dx / dist
    const nz = dz / dist
    const rate = Math.min(1, PLAYER.accel * dt * 0.12)
    p.vel.x = lerp(p.vel.x, nx * desiredSpeed, rate)
    p.vel.z = lerp(p.vel.z, nz * desiredSpeed, rate)
    const targetRot = Math.atan2(p.vel.x, p.vel.z)
    let diff = targetRot - p.rot
    while (diff > Math.PI) diff -= Math.PI * 2
    while (diff < -Math.PI) diff += Math.PI * 2
    p.rot += diff * Math.min(1, PLAYER.turnSpeed * dt)
    p.speed = Math.hypot(p.vel.x, p.vel.z)
    return dist
  }

  function applyPlayerBounds(p) {
    const margin = 0.6
    p.pos.x = clamp(p.pos.x, -PITCH.halfW + margin, PITCH.halfW - margin)
    p.pos.z = clamp(p.pos.z, -PITCH.halfL + margin, PITCH.halfL - margin)
  }

  function updateHuman(p, dt) {
    const inp = inputRef.current
    let mx = 0
    let mz = 0
    if (inp.left) mx -= 1
    if (inp.right) mx += 1
    if (inp.up) mz -= 1
    if (inp.down) mz += 1
    if (Math.abs(inp.stick.x) > 0.1 || Math.abs(inp.stick.y) > 0.1) {
      mx = inp.stick.x
      mz = inp.stick.y
    }
    const mag = Math.hypot(mx, mz)
    const maxSpeed = inp.sprint ? PLAYER.sprintSpeed : PLAYER.speed
    if (mag > 0.01) {
      const nx = mx / Math.max(1, mag)
      const nz = mz / Math.max(1, mag)
      const rate = Math.min(1, PLAYER.accel * dt * 0.12)
      p.vel.x = lerp(p.vel.x, nx * maxSpeed, rate)
      p.vel.z = lerp(p.vel.z, nz * maxSpeed, rate)
      const targetRot = Math.atan2(p.vel.x, p.vel.z)
      let diff = targetRot - p.rot
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      p.rot += diff * Math.min(1, PLAYER.turnSpeed * dt)
      p.action = 'run'
    } else {
      const rate = Math.min(1, PLAYER.decel * dt * 0.15)
      p.vel.x = lerp(p.vel.x, 0, rate)
      p.vel.z = lerp(p.vel.z, 0, rate)
      if (Math.hypot(p.vel.x, p.vel.z) < 0.2) p.action = 'idle'
    }
    p.speed = Math.hypot(p.vel.x, p.vel.z)
  }

  function nearestBlueToBall(ballPos, excludeId = null) {
    let best = null
    let bestD = Infinity
    for (const p of playersRef.current) {
      if (p.team !== 'blue' || p.role === 'GK') continue
      if (excludeId && p.id === excludeId) continue
      const d = p.pos.distanceTo(ballPos)
      if (d < bestD) { bestD = d; best = p }
    }
    return best
  }

  function updateAI(p, dt, ballPos) {
    const isBlue = p.team === 'blue'
    const goalDir = isBlue ? 1 : -1
    const ownGoalZ = isBlue ? -PITCH.halfL : PITCH.halfL
    const attackGoalZ = isBlue ? PITCH.halfL : -PITCH.halfL

    if (p.role === 'GK') {
      const dBall = p.pos.distanceTo(ballPos)
      const targetX = clamp(ballPos.x * 0.4, -2.2, 2.2)
      const targetZ = ownGoalZ + (isBlue ? 2.2 : -2.2)
      if (dBall < 5 && Math.abs(ballPos.z - ownGoalZ) < 8) {
        steerTowards(p, ballPos.x, ballPos.z, dt, 1.1)
      } else {
        steerTowards(p, targetX, targetZ, dt, 0.9)
      }
      if (dBall < 1.2 && goalCooldownRef.current <= 0) {
        const dir = new THREE.Vector3((Math.random() - 0.5) * 0.6, 0, goalDir).normalize()
        kickBall(p.pos, dir, BALL.passPower + 2, 1.5)
      }
      p.action = p.speed > 0.3 ? 'run' : 'idle'
      return
    }

    const teammates = playersRef.current.filter((x) => x.team === p.team && x.role !== 'GK')
    let closest = teammates[0]
    let closestD = Infinity
    for (const t of teammates) {
      const d = t.pos.distanceTo(ballPos)
      if (d < closestD) { closestD = d; closest = t }
    }
    const isChaser = closest && closest.id === p.id

    let tx = p.homeX
    let tz = p.homeZ
    let speedMul = 0.85

    if (isChaser) {
      tx = ballPos.x
      tz = ballPos.z
      speedMul = 1.0
      const towardOwnGoal = isBlue ? p.pos.z > ballPos.z + 0.5 : p.pos.z < ballPos.z - 0.5
      if (towardOwnGoal && Math.abs(p.pos.x - ballPos.x) < 1.5) {
        tx = ballPos.x
        tz = isBlue ? ballPos.z - 0.8 : ballPos.z + 0.8
      }
    } else if (p.role === 'DEF') {
      tx = p.homeX + clamp((ballPos.x - p.homeX) * 0.35, -4, 4)
      tz = p.homeZ + clamp((ballPos.z - p.homeZ) * 0.25, -4, 4)
      if ((isBlue && ballPos.z < -5) || (!isBlue && ballPos.z > 5)) {
        tz = lerp(tz, ballPos.z + (isBlue ? -2 : 2), 0.4)
        tx = lerp(tx, ballPos.x, 0.4)
      }
      speedMul = 0.8
    } else if (p.role === 'MID') {
      tx = p.homeX + clamp((ballPos.x - p.homeX) * 0.4, -5, 5)
      tz = clamp(ballPos.z + (isBlue ? -3 : 3), -PITCH.halfL + 4, PITCH.halfL - 4)
      speedMul = 0.85
    } else if (p.role === 'FWD') {
      tx = p.homeX + clamp((ballPos.x - p.homeX) * 0.5, -5, 5)
      tz = isBlue ? clamp(ballPos.z + 4, -2, PITCH.halfL - 3) : clamp(ballPos.z - 4, -PITCH.halfL + 3, 2)
      speedMul = 0.9
    }

    tx = clamp(tx, -PITCH.halfW + 1, PITCH.halfW - 1)
    tz = clamp(tz, -PITCH.halfL + 1, PITCH.halfL - 1)
    steerTowards(p, tx, tz, dt, speedMul)
    p.action = p.speed > 0.3 ? 'run' : 'idle'

    const dBall = p.pos.distanceTo(ballPos)
    if (dBall < 1.15 && goalCooldownRef.current <= 0) {
      const distToGoal = Math.abs(attackGoalZ - p.pos.z)
      if (distToGoal < 14) {
        const aimX = clamp((Math.random() - 0.5) * 3.5, -2.5, 2.5)
        const dir = new THREE.Vector3(aimX - p.pos.x * 0.1, 0, attackGoalZ - p.pos.z).normalize()
        kickBall(p.pos, dir, BALL.shotPower + Math.random() * 2, 0.5 + Math.random() * 1.5, Math.random() > 0.6 ? 'curve' : 'shot', p.team)
        p.action = 'kick'
        p.actionTime = 0.3
      } else {
        let passTarget = null
        let bestScore = -Infinity
        for (const t of teammates) {
          if (t.id === p.id) continue
          const forward = isBlue ? (t.pos.z - p.pos.z) : (p.pos.z - t.pos.z)
          const d = p.pos.distanceTo(t.pos)
          if (d < 4 || d > 18) continue
          const score = forward * 1.5 - d * 0.2 + Math.random() * 2
          if (score > bestScore) { bestScore = score; passTarget = t }
        }
        if (passTarget && Math.random() > 0.25) {
          const dir = new THREE.Vector3(passTarget.pos.x - p.pos.x, 0, passTarget.pos.z - p.pos.z).normalize()
          kickBall(p.pos, dir, BALL.passPower + Math.min(4, p.pos.distanceTo(passTarget.pos) * 0.3), 0.2, 'pass', p.team)
        } else {
          const dir = new THREE.Vector3((Math.random() - 0.5) * 0.5, 0, goalDir).normalize()
          kickBall(p.pos, dir, 4.5, 0)
        }
        p.action = 'kick'
        p.actionTime = 0.2
      }
    }
  }

  function updateAITeammate(p, dt, ballPos, controlled) {
    const ownGoalZ = -PITCH.halfL
    const attackGoalZ = PITCH.halfL

    if (p.role === 'GK') {
      const dBall = p.pos.distanceTo(ballPos)
      const targetX = clamp(ballPos.x * 0.4, -2.2, 2.2)
      if (dBall < 5 && ballPos.z < -8) {
        steerTowards(p, ballPos.x, clamp(ballPos.z, -PITCH.halfL + 0.5, -PITCH.halfL + 6), dt, 1.1)
      } else {
        steerTowards(p, targetX, ownGoalZ + 2.2, dt, 0.9)
      }
      if (dBall < 1.2 && goalCooldownRef.current <= 0) {
        const dir = new THREE.Vector3((Math.random() - 0.5) * 0.6, 0, 1).normalize()
        kickBall(p.pos, dir, BALL.passPower + 2, 1.5)
      }
      p.action = p.speed > 0.3 ? 'run' : 'idle'
      return
    }

    const teammates = playersRef.current.filter((x) => x.team === 'blue' && x.role !== 'GK')
    let closest = teammates[0]
    let closestD = Infinity
    for (const t of teammates) {
      const d = t.pos.distanceTo(ballPos)
      if (d < closestD) { closestD = d; closest = t }
    }
    const controlledDist = controlled ? controlled.pos.distanceTo(ballPos) : 999
    const myDist = p.pos.distanceTo(ballPos)

    let tx = p.homeX
    let tz = p.homeZ
    let speedMul = 0.82

    if (closest && closest.id === p.id && myDist < controlledDist - 1.5) {
      tx = ballPos.x
      tz = ballPos.z
      speedMul = 0.98
    } else if (p.role === 'DEF') {
      tx = p.homeX + clamp((ballPos.x - p.homeX) * 0.35, -4, 4)
      tz = p.homeZ + clamp((ballPos.z - p.homeZ) * 0.25, -4, 4)
      if (ballPos.z < -5) { tz = lerp(tz, ballPos.z - 2, 0.4); tx = lerp(tx, ballPos.x, 0.4) }
      speedMul = 0.78
    } else if (p.role === 'MID') {
      tx = p.homeX + clamp((ballPos.x - p.homeX) * 0.45, -5, 5)
      tz = clamp(ballPos.z - 3, -PITCH.halfL + 4, PITCH.halfL - 4)
      speedMul = 0.84
    } else if (p.role === 'FWD') {
      tx = p.homeX + clamp((ballPos.x - p.homeX) * 0.5, -5, 5)
      tz = clamp(ballPos.z + 5, -2, PITCH.halfL - 3)
      speedMul = 0.9
    }

    tx = clamp(tx, -PITCH.halfW + 1, PITCH.halfW - 1)
    tz = clamp(tz, -PITCH.halfL + 1, PITCH.halfL - 1)
    steerTowards(p, tx, tz, dt, speedMul)
    p.action = p.speed > 0.3 ? 'run' : 'idle'

    const dBall = p.pos.distanceTo(ballPos)
    if (dBall < 1.1 && goalCooldownRef.current <= 0 && (!controlled || controlledDist > 2.0)) {
      if (attackGoalZ - p.pos.z < 14) {
        const aimX = clamp((Math.random() - 0.5) * 3, -2.5, 2.5)
        const dir = new THREE.Vector3(aimX - p.pos.x * 0.1, 0, attackGoalZ - p.pos.z).normalize()
        kickBall(p.pos, dir, BALL.shotPower + 1, 1, 'shot', 'blue')
        p.action = 'kick'; p.actionTime = 0.25
      } else {
        const dir = new THREE.Vector3((Math.random() - 0.5) * 0.8, 0, 1).normalize()
        kickBall(p.pos, dir, BALL.passPower, 0.3)
        p.action = 'kick'; p.actionTime = 0.2
      }
    }
  }

  function handlePlayerBallCollision(p, ballPos) {
    const dx = ballPos.x - p.pos.x
    const dz = ballPos.z - p.pos.z
    const dist = Math.hypot(dx, dz)
    const minDist = PLAYER.radius + BALL.radius
    if (dist < minDist && dist > 0.0001) {
      const nx = dx / dist
      const nz = dz / dist
      const overlap = minDist - dist
      if (ballRef.current) {
        ballRef.current.position.x += nx * overlap
        ballRef.current.position.z += nz * overlap
      }
      const push = p.speed * 0.35
      ballVel.current.x += nx * push * 0.2
      ballVel.current.z += nz * push * 0.2
      const bs = ballVel.current.length()
      if (bs > BALL.maxSpeed) ballVel.current.multiplyScalar(BALL.maxSpeed / bs)
    }
  }

  function resolvePlayerCollisions(players) {
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        const a = players[i]
        const b = players[j]
        const dx = b.pos.x - a.pos.x
        const dz = b.pos.z - a.pos.z
        const dist = Math.hypot(dx, dz)
        const minDist = PLAYER.radius * 2
        if (dist < minDist && dist > 0.0001) {
          const nx = dx / dist
          const nz = dz / dist
          const overlap = (minDist - dist) / 2
          a.pos.x -= nx * overlap
          a.pos.z -= nz * overlap
          b.pos.x += nx * overlap
          b.pos.z += nz * overlap
        } else if (dist <= 0.0001) {
          a.pos.x -= 0.1
          b.pos.x += 0.1
        }
      }
    }
  }

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const s = useGameStore.getState()
    if (s.paused) return
    const players = playersRef.current
    if (!players.length || !ballRef.current) return
    const ballPos = ballRef.current.position
    const inp = inputRef.current

    if (inp.switch) {
      inp.switch = false
      const best = nearestBlueToBall(ballPos, s.controlledId)
      if (best) s.setControlledId(best.id)
    }

    goalCooldownRef.current = Math.max(0, goalCooldownRef.current - dt)

    if (s.phase === 'playing') {
      const controlled = players.find((p) => p.id === s.controlledId) || players.find((p) => p.team === 'blue' && p.role === 'MID')
      controlledRef.current = controlled
      if (controlled) {
        updateHuman(controlled, dt)
        const dBall = controlled.pos.distanceTo(ballPos)
        if (dBall < 1.25) {
          if (controlled.actionTime <= 0) {
            const fwdX = Math.sin(controlled.rot)
            const fwdZ = Math.cos(controlled.rot)
            ballPos.x = lerp(ballPos.x, controlled.pos.x + fwdX * 0.8, 0.25)
            ballPos.z = lerp(ballPos.z, controlled.pos.z + fwdZ * 0.8, 0.25)
            ballVel.current.x = lerp(ballVel.current.x, controlled.vel.x * 0.9, 0.4)
            ballVel.current.z = lerp(ballVel.current.z, controlled.vel.z * 0.9, 0.4)
          }
          if (inp.pass) {
            inp.pass = false
            let target = null
            let bestScore = -Infinity
            const fwd = new THREE.Vector3(Math.sin(controlled.rot), 0, Math.cos(controlled.rot))
            for (const t of players) {
              if (t.team !== 'blue' || t.id === controlled.id) continue
              const toT = new THREE.Vector3(t.pos.x - controlled.pos.x, 0, t.pos.z - controlled.pos.z)
              const d = toT.length()
              if (d < 0.5) continue
              toT.normalize()
              const score = fwd.dot(toT) * 2 - d * 0.05
              if (score > bestScore) { bestScore = score; target = t }
            }
            let dir
            if (target && bestScore > -0.2) {
              dir = new THREE.Vector3(target.pos.x - controlled.pos.x, 0, target.pos.z - controlled.pos.z).normalize()
              const dist = controlled.pos.distanceTo(target.pos)
              kickBall(controlled.pos, dir, clamp(dist * 0.7 + 4, 6, 12), 0.3, 'pass', 'blue')
            } else {
              dir = new THREE.Vector3(Math.sin(controlled.rot), 0, Math.cos(controlled.rot))
              kickBall(controlled.pos, dir, BALL.passPower, 0.3, 'pass', 'blue')
            }
            controlled.action = 'kick'
            controlled.actionTime = 0.25
          } else if (inp.shoot) {
            inp.shoot = false
            const dir = new THREE.Vector3(Math.sin(controlled.rot), 0, Math.cos(controlled.rot))
            const toGoal = new THREE.Vector3(-controlled.pos.x, 0, PITCH.halfL - controlled.pos.z).normalize()
            dir.lerp(toGoal, 0.25).normalize()
            kickBall(controlled.pos, dir, BALL.shotPower + (inp.sprint ? 2 : 0), 1.2, inp.sprint ? 'shot' : 'curve', 'blue')
            controlled.action = 'kick'
            controlled.actionTime = 0.25
          }
        }
      }

      for (const p of players) {
        if (p.team === 'blue') {
          if (controlled && p.id === controlled.id) continue
          updateAITeammate(p, dt, ballPos, controlled)
        } else {
          updateAI(p, dt, ballPos)
        }
      }

      for (const p of players) {
        p.pos.x += p.vel.x * dt
        p.pos.z += p.vel.z * dt
        applyPlayerBounds(p)
        if (p.actionTime > 0) {
          p.actionTime -= dt
          if (p.actionTime <= 0 && p.action === 'kick') p.action = 'idle'
        }
        handlePlayerBallCollision(p, ballPos)
      }
      resolvePlayerCollisions(players)

      const bv = ballVel.current
      ballPos.x += bv.x * dt
      ballPos.y += bv.y * dt
      ballPos.z += bv.z * dt
      ballRef.current.userData.vx = bv.x
      ballRef.current.userData.vz = bv.z

      bv.y -= 18 * dt
      if (ballPos.y < BALL.radius) {
        ballPos.y = BALL.radius
        if (bv.y < 0) bv.y = -bv.y * 0.35
        if (Math.abs(bv.y) < 0.3) bv.y = 0
        bv.x *= Math.pow(0.25, dt)
        bv.z *= Math.pow(0.25, dt)
      } else {
        bv.x *= Math.pow(0.7, dt)
        bv.z *= Math.pow(0.7, dt)
      }
      if (Math.hypot(bv.x, bv.z) < 0.05) { bv.x = 0; bv.z = 0 }

      const goalHalf = PITCH.goalWidth / 2
      const inGoalMouth = Math.abs(ballPos.x) < goalHalf

      if (ballPos.x < -PITCH.halfW + BALL.radius) { ballPos.x = -PITCH.halfW + BALL.radius; bv.x *= -0.6 }
      if (ballPos.x > PITCH.halfW - BALL.radius) { ballPos.x = PITCH.halfW - BALL.radius; bv.x *= -0.6 }

      if (ballPos.z < -PITCH.halfL + BALL.radius) {
        if (inGoalMouth && ballPos.y < PITCH.goalHeight) {
          if (goalCooldownRef.current <= 0) {
            goalCooldownRef.current = 5
            s.scoreGoal('red')
            goalShakeRef.current = 0.6
            if (fxRef.current) { fxRef.current.goalRing(0, -PITCH.halfL, '#ff6b5b'); fxRef.current.burst({ x: 0, y: 1, z: -PITCH.halfL + 1, count: 60, color: '#f5c518', speed: 5, up: 4, size: 0.18, life: 1.4 }) }
            if (audioRef.current) { audioRef.current.goal(); audioRef.current.crowd() }
          }
          bv.z *= -0.3
          ballPos.z = -PITCH.halfL + BALL.radius
        } else {
          ballPos.z = -PITCH.halfL + BALL.radius
          bv.z *= -0.6
        }
      }
      if (ballPos.z > PITCH.halfL - BALL.radius) {
        if (inGoalMouth && ballPos.y < PITCH.goalHeight) {
          if (goalCooldownRef.current <= 0) {
            goalCooldownRef.current = 5
            s.scoreGoal('blue')
            goalShakeRef.current = 0.6
            if (fxRef.current) { fxRef.current.goalRing(0, PITCH.halfL, '#f5c518'); fxRef.current.burst({ x: 0, y: 1, z: PITCH.halfL - 1, count: 60, color: '#f5c518', speed: 5, up: 4, size: 0.18, life: 1.4 }) }
            for (const p of players) if (p.team === 'blue') { p.action = 'celebrate'; p.actionTime = 1.8 }
            if (audioRef.current) { audioRef.current.goal(); audioRef.current.crowd() }
          }
          bv.z *= -0.3
          ballPos.z = PITCH.halfL - BALL.radius
        } else {
          ballPos.z = PITCH.halfL - BALL.radius
          bv.z *= -0.6
        }
      }

      const postX = goalHalf
      for (const sx of [-postX, postX]) {
        for (const gz of [-PITCH.halfL, PITCH.halfL]) {
          const dx = ballPos.x - sx
          const dz = ballPos.z - gz
          const d = Math.hypot(dx, dz)
          if (d < BALL.radius + 0.12 && d > 0.001) {
            const nx = dx / d
            const nz = dz / d
            ballPos.x = sx + nx * (BALL.radius + 0.12)
            ballPos.z = gz + nz * (BALL.radius + 0.12)
            const dot = bv.x * nx + bv.z * nz
            bv.x -= 1.8 * dot * nx
            bv.z -= 1.8 * dot * nz
          }
        }
      }

      aiSwitchTimer.current -= dt
      if (aiSwitchTimer.current <= 0) {
        aiSwitchTimer.current = 1.2
        const cur = players.find((p) => p.id === useGameStore.getState().controlledId)
        if (cur) {
          const best = nearestBlueToBall(ballPos)
          if (best && best.id !== cur.id && best.pos.distanceTo(ballPos) + 2.5 < cur.pos.distanceTo(ballPos)) {
            useGameStore.getState().setControlledId(best.id)
          }
        }
      }
    } else if (s.phase === 'goal') {
      ballVel.current.multiplyScalar(0.9)
      ballPos.x += ballVel.current.x * dt
      ballPos.z += ballVel.current.z * dt
    }

    if (fxRef.current) {
      trailTimer.current -= dt
      const bs = ballVel.current.length()
      if (s.phase === 'playing' && bs > 6 && trailTimer.current <= 0) {
        trailTimer.current = 0.025
        const col = bs > 12 ? '#f5c518' : '#7fd7ff'
        fxRef.current.trailPoint(ballPos.x, ballPos.y, ballPos.z, col)
      }
      if (s.phase === 'playing' && inp.sprint && controlledRef.current && Math.random() < 0.3) {
        const c = controlledRef.current
        fxRef.current.burst({ x: c.pos.x, y: 0.06, z: c.pos.z, count: 2, color: '#7dbf5c', speed: 0.8, up: 0.5, size: 0.09, life: 0.4 })
      }
    }

    const z = cameraZoom || 1
    goalShakeRef.current = Math.max(0, goalShakeRef.current - dt)
    const shake = goalShakeRef.current > 0 ? goalShakeRef.current * 0.35 : 0
    camTarget.current.x = lerp(camTarget.current.x, clamp(ballPos.x, -6, 6), 0.06)
    camTarget.current.z = lerp(camTarget.current.z, clamp(ballPos.z, -8, 8), 0.06)
    const desiredCam = new THREE.Vector3(
      camTarget.current.x + (Math.random() - 0.5) * shake,
      26 * z,
      camTarget.current.z + 22 * z
    )
    camera.position.lerp(desiredCam, 0.08)
    camera.lookAt(camTarget.current.x, 0, camTarget.current.z)
  })

  return (
    <>
      <color attach="background" args={[visualPreset === 'day' ? '#8ccbf5' : '#050e20']} />
      <fog attach="fog" args={[visualPreset === 'day' ? '#c5e6ff' : '#06142b', 40, 110]} />

      <ambientLight intensity={visualPreset === 'day' ? 1.25 : 0.7} color={visualPreset === 'day' ? '#ffffff' : '#5c82cf'} />
      <directionalLight
        position={[12, 32, 14]}
        intensity={visualPreset === 'day' ? 2.6 : 1.0}
        color={visualPreset === 'day' ? '#fff8e0' : '#8fb0ff'}
        castShadow
        shadow-mapSize-width={quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality === 'high' ? 2048 : 1024}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <hemisphereLight args={visualPreset === 'day' ? ['#e8f6ff', '#56b03f', 0.85] : ['#3a63b5', '#0d2b16', 0.55]} />

      <Stadium preset={visualPreset} />
      <Ball ballRef={ballRef} />
      <FXSystem fxRef={fxRef} ballRef={ballRef} />

      {initialPlayers.map((p) => (
        <Player
          key={p.id}
          playerId={p.id}
          team={p.team}
          role={p.role}
          playersRef={playersRef}
          isControlled={p.team === 'blue' && p.id === controlledId}
        />
      ))}
    </>
  )
}
