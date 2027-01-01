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

export const KIT_PRESETS = {
  clasico: {
    label: 'CLÁSICO',
    blue: { kit: '#1e63d8', kitDark: '#124aab', shorts: '#f4f7ff', socks: '#1e63d8', trim: '#f5c518', accent: '#ffffff', boots: '#141414', number: '#ffffff', skin: '#f1c27d', hair: '#2a1a0a', crest: 'LO' },
    red: { kit: '#d63b2f', kitDark: '#ad2a20', shorts: '#ffffff', socks: '#d63b2f', trim: '#ffffff', accent: '#ffffff', boots: '#141414', number: '#ffffff', skin: '#e8b27c', hair: '#3a2512', crest: 'DR' },
    gkBlue: { kit: '#17181d', kitDark: '#050608', shorts: '#1f222a', socks: '#17181d', trim: '#f5c518', accent: '#7cff6b', boots: '#111111', number: '#f5c518', skin: '#d9a36a', hair: '#1b1b1b', crest: 'LO', gloves: '#7cff6b' },
    gkRed: { kit: '#2a2d35', kitDark: '#14161c', shorts: '#17181d', socks: '#2a2d35', trim: '#ffffff', accent: '#ff8a3d', boots: '#111111', number: '#ffffff', skin: '#c98d5b', hair: '#1b1b1b', crest: 'DR', gloves: '#ff8a3d' },
  },
  dorado: {
    label: 'DORADO',
    blue: { kit: '#f5c518', kitDark: '#c99b0c', shorts: '#0f2e63', socks: '#f5c518', trim: '#ffffff', accent: '#0f2e63', boots: '#101820', number: '#0f2e63', skin: '#f1c27d', hair: '#2a1a0a', crest: 'LO' },
    red: { kit: '#f2f6ff', kitDark: '#c6d2e6', shorts: '#ad2a20', socks: '#f2f6ff', trim: '#d63b2f', accent: '#d63b2f', boots: '#141414', number: '#d63b2f', skin: '#e8b27c', hair: '#3a2512', crest: 'DR' },
    gkBlue: { kit: '#0f2e63', kitDark: '#081d40', shorts: '#f5c518', socks: '#0f2e63', trim: '#f5c518', accent: '#7cff6b', boots: '#111111', number: '#f5c518', skin: '#d9a36a', hair: '#1b1b1b', crest: 'LO', gloves: '#7cff6b' },
    gkRed: { kit: '#7d3fd6', kitDark: '#5a25a8', shorts: '#1b0d33', socks: '#7d3fd6', trim: '#f5c518', accent: '#ff8a3d', boots: '#111111', number: '#ffffff', skin: '#c98d5b', hair: '#1b1b1b', crest: 'DR', gloves: '#ff8a3d' },
  },
  noche: {
    label: 'NOCHE',
    blue: { kit: '#0f2e63', kitDark: '#091d40', shorts: '#1e63d8', socks: '#0f2e63', trim: '#f5c518', accent: '#ffffff', boots: '#0b0f16', number: '#f5c518', skin: '#f1c27d', hair: '#2a1a0a', crest: 'LO' },
    red: { kit: '#8f1f1c', kitDark: '#651412', shorts: '#2a0d0c', socks: '#8f1f1c', trim: '#f5c518', accent: '#ffffff', boots: '#0b0f16', number: '#ffffff', skin: '#e8b27c', hair: '#3a2512', crest: 'DR' },
    gkBlue: { kit: '#1a1d24', kitDark: '#090b10', shorts: '#0f2e63', socks: '#1a1d24', trim: '#f5c518', accent: '#7cff6b', boots: '#111111', number: '#f5c518', skin: '#d9a36a', hair: '#1b1b1b', crest: 'LO', gloves: '#7cff6b' },
    gkRed: { kit: '#23262f', kitDark: '#111318', shorts: '#3a1c08', socks: '#23262f', trim: '#ffffff', accent: '#ff8a3d', boots: '#111111', number: '#ffffff', skin: '#c98d5b', hair: '#1b1b1b', crest: 'DR', gloves: '#ff8a3d' },
  },
}

export function getKit(team, role, preset = 'clasico') {
  const p = KIT_PRESETS[preset] || KIT_PRESETS.clasico
  if (role === 'GK') return team === 'blue' ? p.gkBlue : p.gkRed
  return team === 'blue' ? p.blue : p.red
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
