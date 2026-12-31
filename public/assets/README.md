# Asset Pipeline — Liga Oriental Football Universe (Visual Identity 2.1)

Estructura oficial de recursos (`public/assets/`):

| Carpeta | Contenido esperado | Estado actual |
|---|---|---|
| `characters/` | `player_blue.glb`, `player_red.glb`, `goalkeeper_blue.glb`, `goalkeeper_red.glb` (rigged, skeleton + skins) | **Pendiente** — se usa rig procedural estilizado en `src/game/components/Player.jsx` |
| `animations/` | `idle.glb`, `jog.glb`, `run.glb`, `sprint.glb`, `dribble.glb`, `short_pass.glb`, `long_pass.glb`, `power_shot.glb`, `curved_shot.glb`, `tackle.glb`, `block.glb`, `fall.glb`, `celebrate.glb` | **Pendiente** — se usan animaciones procedurales en `Player.jsx` sincronizadas con el estado del motor |
| `football/` | `ball_hd.glb` + texturas PBR del balón | **Pendiente** — balón procedural con textura PBR generada en `Ball.jsx` |
| `stadium/` | `stadium_day.glb`, `stadium_night.glb`, `goals.glb`, `stands.glb` | **Pendiente** — estadio procedural en `Stadium.jsx` |
| `textures/` | `grass_albedo.jpg`, `grass_normal.jpg`, `grass_roughness.jpg`, `pitch_lines.png`, `ad_liga_oriental.png` | **Pendiente** — texturas procedurales en `stadiumTextures.js` (`grassTexture`, `grassBumpTexture`, `netTexture`, `adTexture`, `glowTexture`) y `Ball.jsx` |
| `effects/` | `fx_trail.png`, `fx_spark.png`, `fx_dust.png`, `fx_goal.png` | **Pendiente** — FX procedural en `FXSystem.jsx` |
| `audio/` | `kick.wav`, `whistle.wav`, `goal_fanfare.wav`, `crowd_ambience.wav` | **Pendiente** — audio sintetizado en `AudioManager.js` |

## Regla de validación

El juego **no referencia archivos inexistentes**: mientras no existan los `.glb`, el motor usa placeholders procedurales claramente identificados arriba y en el código.

## Checklist para incorporar assets reales

1. Exportar modelos GLB con skeleton (mixamo / Blender) y escala 1 unidad = 1 metro, altura ~1.8 m.
2. Nombres de clips de animación exactos: `idle`, `jog`, `run`, `sprint`, `dribble`, `short_pass`, `long_pass`, `power_shot`, `curved_shot`, `tackle`, `block`, `fall`, `celebrate`.
3. Validar con `node scripts/validate-assets.mjs`.
4. Reemplazar el rig procedural en `Player.jsx` por `useGLTF` + `useAnimations` manteniendo el mismo mapa de estados (`p.action`).
5. Usar `KTX2` / `basis` para texturas en móvil y `Draco` para comprimir GLB.

## Indumentaria intercambiable

El sistema actual resuelve colores de kit por equipo (`team: blue/red`), rol (`GK`) y preset (`clasico`, `dorado`, `noche`) desde `constants.js` (`KIT_PRESETS`, `getKit`) y `store.js` (`kitPreset`, `setKitPreset`). Al incorporar GLB, se aplicarán materiales por slot (`kit`, `shorts`, `socks`, `boots`, `skin`, `hair`) para mantener intercambio de indumentaria.
