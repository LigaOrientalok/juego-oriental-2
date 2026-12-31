const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)
const easeOut = (t) => 1 - Math.pow(1 - t, 3)

export const ANIMATION_STATES = [
  'idle', 'jog', 'run', 'sprint', 'dribble',
  'short_pass', 'long_pass', 'power_shot', 'curved_shot',
  'tackle', 'block', 'fall', 'celebrate',
]

const ACTION_DURATION = {
  short_pass: 0.28,
  long_pass: 0.36,
  power_shot: 0.48,
  curved_shot: 0.42,
  tackle: 0.55,
  block: 0.38,
  fall: 0.9,
  celebrate: 1.8,
}

export function createPose() {
  return {
    hipY: 0.86, hipX: 0, hipZ: 0,
    torsoX: 0, torsoY: 0, torsoZ: 0,
    headX: 0, headY: 0, headZ: 0,
    legLX: 0, legRX: 0, shinLX: 0, shinRX: 0,
    armLX: 0, armRX: 0, armLZ: 0.15, armRZ: -0.15,
    jersey: 0, hair: 0, bodyX: 0, bodyY: 0,
  }
}

function locomotionPose(t, speed, sprint, dribble, out) {
  const freq = sprint ? 13 : speed > 4.2 ? 10 : 7.5
  const amp = sprint ? 1.15 : speed > 4.2 ? 0.85 : 0.55
  const phase = t * freq
  const swing = Math.sin(phase) * amp
  const bounce = Math.abs(Math.sin(phase)) * (sprint ? 0.09 : speed > 4.2 ? 0.055 : 0.03)
  const twist = Math.sin(phase) * (sprint ? 0.16 : 0.1)

  out.hipY = 0.86 + bounce
  out.hipX = 0
  out.hipZ = Math.sin(phase) * (sprint ? 0.07 : 0.035)
  out.torsoX = sprint ? 0.24 : speed > 4.2 ? 0.13 : 0.07
  out.torsoY = twist
  out.torsoZ = -Math.sin(phase) * 0.055
  out.headX = sprint ? -0.12 : -0.04
  out.headY = -twist * 0.5
  out.headZ = Math.sin(t * 1.7) * 0.04
  out.legLX = swing * 0.95
  out.legRX = -swing * 0.95
  out.shinLX = Math.max(0, -swing * 0.7)
  out.shinRX = Math.max(0, swing * 0.7)
  out.armLX = -swing * (sprint ? 1.1 : 0.85)
  out.armRX = swing * (sprint ? 1.1 : 0.85)
  out.armLZ = sprint ? 0.34 : 0.18
  out.armRZ = sprint ? -0.34 : -0.18
  out.jersey = Math.sin(phase - 0.6) * (sprint ? 0.14 : 0.07)
  out.hair = Math.sin(phase - 0.9) * (sprint ? 0.16 : 0.08)
  out.bodyX = 0
  out.bodyY = bounce

  if (dribble) {
    const touch = Math.sin(phase * 0.5)
    out.legRX += touch * 0.22
    out.torsoY += touch * 0.12
    out.armLZ += 0.08
    out.armRZ -= 0.08
  }
}

function actionPose(action, u, out) {
  const strike = Math.sin(Math.PI * clamp(u / 0.55, 0, 1))
  const recover = easeOut(clamp((u - 0.3) / 0.7, 0, 1))

  out.hipY = 0.86
  out.hipX = 0
  out.hipZ = 0
  out.torsoX = 0
  out.torsoY = 0
  out.torsoZ = 0
  out.headX = 0
  out.headY = 0
  out.headZ = 0
  out.legLX = 0
  out.legRX = 0
  out.shinLX = 0
  out.shinRX = 0
  out.armLX = 0
  out.armRX = 0
  out.armLZ = 0.18
  out.armRZ = -0.18
  out.jersey = 0
  out.hair = 0
  out.bodyX = 0
  out.bodyY = 0

  switch (action) {
    case 'short_pass': {
      out.torsoX = -0.06 * strike
      out.legRX = -1.05 * strike
      out.shinRX = 0.26 * strike
      out.armLX = 0.45 * strike
      out.armRZ = -0.35 * strike
      out.jersey = 0.1 * strike
      break
    }
    case 'long_pass': {
      out.torsoX = -0.14 * strike + 0.08 * recover
      out.torsoY = 0.24 * strike
      out.legRX = -1.45 * strike
      out.shinRX = 0.35 * strike
      out.legLX = 0.3 * strike
      out.armLX = 0.75 * strike
      out.armRX = -0.55 * strike
      out.hair = 0.14 * strike
      break
    }
    case 'power_shot': {
      const windup = Math.sin(Math.PI * clamp(u / 0.3, 0, 1))
      out.hipY = 0.86 - 0.08 * strike
      out.torsoX = -0.28 * windup + 0.18 * strike
      out.torsoY = -0.35 * windup + 0.3 * strike
      out.torsoZ = 0.14 * strike
      out.headX = -0.16 * windup
      out.legLX = 0.45 * windup - 0.35 * strike
      out.legRX = 0.65 * windup - 1.75 * strike
      out.shinRX = 0.5 * windup + 0.2 * strike
      out.armLX = 0.95 * strike
      out.armRX = -0.85 * strike
      out.armLZ = 0.55 * strike
      out.armRZ = -0.55 * strike
      out.jersey = 0.2 * strike
      out.hair = 0.2 * strike
      break
    }
    case 'curved_shot': {
      out.hipZ = -0.12 * strike
      out.torsoX = -0.1 * strike
      out.torsoY = 0.42 * strike
      out.torsoZ = -0.18 * strike
      out.legRX = -1.2 * strike
      out.shinRX = 0.3 * strike
      out.armLX = 0.6 * strike
      out.armRX = -0.35 * strike
      out.armLZ = 0.38 * strike
      out.jersey = 0.16 * strike
      out.hair = 0.16 * strike
      break
    }
    case 'tackle': {
      const slide = Math.sin(Math.PI * clamp(u * 1.1, 0, 1))
      out.hipY = 0.86 - 0.38 * slide
      out.bodyX = -0.65 * slide
      out.bodyY = -0.25 * slide
      out.torsoX = -0.2 * slide
      out.headX = 0.18 * slide
      out.legLX = -0.8 * slide
      out.legRX = 0.65 * slide
      out.shinLX = 0.55 * slide
      out.armLX = -0.9 * slide
      out.armRX = 0.7 * slide
      out.armLZ = 0.5 * slide
      out.armRZ = -0.5 * slide
      out.jersey = -0.18 * slide
      break
    }
    case 'block': {
      const guard = strike
      out.hipY = 0.86 - 0.08 * guard
      out.torsoX = 0.1 * guard
      out.armLX = -1.7 * guard
      out.armRX = -1.7 * guard
      out.armLZ = 0.32 * guard
      out.armRZ = -0.32 * guard
      out.headX = -0.12 * guard
      out.jersey = 0.08 * guard
      break
    }
    case 'fall': {
      const down = smooth(clamp(u / 0.45, 0, 1))
      const up = smooth(clamp((u - 0.65) / 0.35, 0, 1))
      const k = down * (1 - up)
      out.bodyX = -1.1 * k
      out.bodyY = 0.18 * k
      out.hipY = 0.86 - 0.18 * k
      out.legLX = -0.5 * k
      out.legRX = 0.35 * k
      out.armLX = -1.2 * k
      out.armRX = -1.0 * k
      out.headX = 0.25 * k
      break
    }
    case 'celebrate': {
      const wave = Math.sin(u * Math.PI * 6)
      const jump = Math.abs(Math.sin(u * Math.PI * 4))
      out.hipY = 0.86 + jump * 0.22
      out.bodyY = jump * 0.22
      out.torsoX = -0.12
      out.headX = -0.2
      out.armLX = -2.45 + wave * 0.2
      out.armRX = -2.45 - wave * 0.2
      out.armLZ = 0.55
      out.armRZ = -0.55
      out.legLX = -0.18 * jump
      out.legRX = 0.18 * jump
      out.jersey = 0.14 * wave
      out.hair = 0.18 * wave
      break
    }
    default:
      break
  }
}

function idlePose(t, out) {
  const breath = Math.sin(t * 2.1)
  out.hipY = 0.86 + breath * 0.014
  out.torsoX = 0.02 + breath * 0.015
  out.torsoZ = Math.sin(t * 1.3) * 0.018
  out.headY = Math.sin(t * 0.9) * 0.09
  out.headX = Math.sin(t * 1.7) * 0.025
  out.armLZ = 0.15 + breath * 0.02
  out.armRZ = -0.15 - breath * 0.02
  out.jersey = breath * 0.015
  out.hair = Math.sin(t * 1.1) * 0.02
}

const target = createPose()

export function updatePose(pose, { action, actionTime = 0, actionDuration, speed = 0, sprint = false, dribble = false, t = 0, phase = 'playing' }, dt) {
  const isAction = ANIMATION_STATES.includes(action) && ACTION_DURATION[action] !== undefined
  if (isAction) {
    const dur = actionDuration || ACTION_DURATION[action]
    const u = clamp(1 - actionTime / dur, 0, 1)
    actionPose(action, u, target)
  } else if (phase === 'goal') {
    actionPose('celebrate', (t * 0.6) % 1, target)
  } else if (speed > 0.35) {
    locomotionPose(t, speed, sprint || speed > 6.2, dribble, target)
  } else {
    idlePose(t, target)
  }

  const blend = 1 - Math.exp(-(isAction ? 16 : 9) * Math.min(dt, 0.05))
  for (const key in pose) {
    pose[key] = lerp(pose[key], target[key], blend)
  }
  return pose
}

export function getActionDuration(action) {
  return ACTION_DURATION[action] || 0.3
}
