# Liga Oriental Football Universe — Fase 1 + Visual Identity 2.1

Prototipo jugable de fútbol 5v5 arcade 3D (React + Three.js / React Three Fiber).

## Ejecutar

```bash
npm install
npm run dev
```

Abrir la URL que muestra Vite (normalmente `http://localhost:5173`) en Chrome.

Build de producción:

```bash
npm run build
npm run preview
```

## Controles

- `WASD` / flechas: mover jugador
- `Shift`: sprint
- `Espacio` o `X`: rematar (con pelota)
- `Z` o `C`: pase (con pelota)
- `E` o `Q`: cambiar jugador controlado
- `+` / `-`: zoom de cámara isométrica
- Móvil: D-pad + botones en pantalla (Pase/Tiro/Cambio/Sprint)

## Visual Identity 2.1 (HD Arcade Art Direction)

- **Ambiente DAY / NIGHT**: selector en el menú (y botón de cambio en el HUD). Día = sol, sombras naturales, césped brillante y cielo diurno; Noche = reflectores, ambiente azul deportivo, cartelería iluminada y bloom/emisivos moderados. Las reglas físicas no cambian.
- **Calidad**: `ALTA` (sombras 2048) / `MÓVIL` (sombras 1024) + DPR limitado a 1.5.
- **Cámara isométrica**: seguimiento suave del balón, zoom configurable, reacción a goles.
- **Personajes**: rig procedural estilizado articulado (cadera, torso, cabeza, brazos, piernas, gemelos, manos, botines, rostro con ojos/cejas/nariz/boca, pelo, dorsal y franja amarilla), materiales PBR arcade, indumentaria por equipo/rol.
- **Animaciones procedurales** sincronizadas al motor: idle, jog, run, sprint, dribble, pass/shoot, tackle/fall, celebrate + transiciones por `p.action` y movimiento secundario de brazos, cabeza, torso y piernas.
- **Efectos especiales** activados por eventos reales (`FXSystem`): estela luminosa de pelota, partículas de césped/polvo en sprint y remate, destello de impacto, anillo y lluvia de partículas en gol, celebración de equipo.
- **Césped/Pelota**: textura procedural HD de césped con franjas y variación de color, líneas reglamentarias, arcos con redes; balón con paneles PBR y textura generada.

### Asset pipeline y validación

Estructura en `public/assets/`: `characters`, `animations`, `football`, `stadium`, `textures`, `effects`, `audio`.
No se referencia ningún archivo inexistente: los `.glb` pendientes usan placeholders procedurales documentados en `public/assets/README.md`.

```bash
node scripts/validate-assets.mjs
node scripts/validate-runtime.mjs   # requiere servidor en http://127.0.0.1:4174 y playwright-core
```

## Estructura del código

- `src/game/Match.jsx` — Canvas + input + audio
- `src/game/components/GameScene.jsx` — loop, reglas, física, IA, cámara, presets de luz y eventos FX
- `src/game/components/Stadium.jsx` — cancha/escenario
- `src/game/components/Player.jsx` — rig y animación de futbolista
- `src/game/components/Ball.jsx` — balón PBR
- `src/game/components/FXSystem.jsx` — partículas/estelas/anillos
- `src/game/ui/GameHUD.jsx` — HUD, animación de gol, overlay final y controles móviles
- `src/game/store.js` — estado de partido + ajustes visuales (zustand)
- `src/game/constants.js` — constantes de cancha/jugadores/pelota
- `src/game/audio/AudioManager.js` — SFX WebAudio
