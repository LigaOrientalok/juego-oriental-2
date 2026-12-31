import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve('public/assets')
const dirs = ['characters', 'animations', 'football', 'stadium', 'textures', 'effects', 'audio']
const expected = {
  characters: ['player_blue.glb', 'player_red.glb', 'goalkeeper_blue.glb', 'goalkeeper_red.glb'],
  animations: ['idle.glb', 'jog.glb', 'run.glb', 'sprint.glb', 'dribble.glb', 'short_pass.glb', 'long_pass.glb', 'power_shot.glb', 'curved_shot.glb', 'tackle.glb', 'block.glb', 'fall.glb', 'celebrate.glb'],
  football: ['ball_hd.glb'],
  stadium: ['stadium_day.glb', 'stadium_night.glb'],
  textures: ['grass_albedo.jpg', 'grass_normal.jpg'],
  effects: ['fx_spark.png', 'fx_dust.png'],
  audio: ['kick.wav', 'whistle.wav', 'goal_fanfare.wav'],
}

const requiredAnimations = expected.animations
let errors = 0
let ready = 0
let pending = 0

console.log('=== Validación de assets (Visual Identity 2.1) ===')
for (const dir of dirs) {
  const full = path.join(root, dir)
  if (!fs.existsSync(full)) {
    console.log(`[MISSING DIR] public/assets/${dir}`)
    errors++
    continue
  }
  const files = fs.readdirSync(full)
  for (const f of expected[dir]) {
    if (files.includes(f)) {
      const size = fs.statSync(path.join(full, f)).size
      if (size < 100) {
        console.log(`[INVALID] ${dir}/${f} (${size} bytes)`)
        errors++
      } else {
        console.log(`[OK] ${dir}/${f}`)
        ready++
      }
    } else {
      console.log(`[PENDING] ${dir}/${f} -> placeholder procedural activo`)
      pending++
    }
  }
}

// Validate GLB animation clips if present in characters
for (const f of expected.characters) {
  const p = path.join(root, 'characters', f)
  if (!fs.existsSync(p)) continue
  const buf = fs.readFileSync(p)
  if (buf.toString('ascii', 0, 4) !== 'glTF') {
    console.log(`[INVALID GLB] characters/${f}`)
    errors++
    continue
  }
  const jsonLen = buf.readUInt32LE(12)
  const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen))
  const anims = (json.animations || []).map((a) => a.name)
  const missing = requiredAnimations.filter((a) => !anims.includes(a))
  if (missing.length) {
    console.log(`[WARN] characters/${f} faltan animaciones: ${missing.join(', ')}`)
  } else {
    console.log(`[OK] characters/${f} contiene las ${requiredAnimations.length} animaciones requeridas`)
  }
}

console.log(`\nResumen: ${ready} listos, ${pending} pendientes (placeholders), ${errors} errores`)
process.exit(errors > 0 ? 1 : 0)
