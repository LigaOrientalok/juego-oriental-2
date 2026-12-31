export const PITCH = {
  width: 26,
  length: 40,
  halfW: 13,
  halfL: 20,
  goalWidth: 6,
  goalHeight: 2.4,
  goalDepth: 2,
  wallHeight: 2.5,
}

export const MATCH_DURATION = 180 // seconds

export const TEAM_BLUE = {
  name: 'LIGA ORIENTAL',
  short: 'ORI',
  color: '#1e63d8',
  secondary: '#ffffff',
  kit: '#1e63d8',
}

export const TEAM_RED = {
  name: 'DEPORTIVO ROJO',
  short: 'ROJ',
  color: '#d63b2f',
  secondary: '#ffffff',
  kit: '#d63b2f',
}

export const PLAYER = {
  radius: 0.45,
  height: 1.2,
  speed: 5.2,
  sprintSpeed: 7.8,
  accel: 22,
  decel: 18,
  turnSpeed: 10,
}

export const BALL = {
  radius: 0.32,
  friction: 1.6,
  linearDamping: 0.6,
  angularDamping: 1.2,
  restitution: 0.7,
  maxSpeed: 18,
  kickPower: 10,
  shotPower: 15,
  passPower: 9,
}

// Formation positions (x, z) for blue team attacking +Z (top goal is +Z opponent defends)
// Blue defends -Z goal, attacks +Z goal
export const BLUE_FORMATION = [
  { id: 'b0', role: 'GK', x: 0, z: -16, label: 'POR' },
  { id: 'b1', role: 'DEF', x: -6, z: -9, label: 'DEF' },
  { id: 'b2', role: 'DEF', x: 6, z: -9, label: 'DEF' },
  { id: 'b3', role: 'MID', x: -4, z: -2, label: 'MED' },
  { id: 'b4', role: 'FWD', x: 4, z: -2, label: 'DEL' },
]

export const RED_FORMATION = [
  { id: 'r0', role: 'GK', x: 0, z: 16, label: 'POR' },
  { id: 'r1', role: 'DEF', x: 6, z: 9, label: 'DEF' },
  { id: 'r2', role: 'DEF', x: -6, z: 9, label: 'DEF' },
  { id: 'r3', role: 'MID', x: 4, z: 2, label: 'MED' },
  { id: 'r4', role: 'FWD', x: -4, z: 2, label: 'DEL' },
]
