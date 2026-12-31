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
- `P`: pausar/reanudar · `ESC`: menú del partido
- Móvil: D-pad + botones en pantalla (Pase/Tiro/Cambio/Sprint)

## Visual Identity 2.1 (HD Arcade Art Direction)

- **Ambiente DAY / NIGHT**: selector en el menú (y botón de cambio en el HUD). Día = sol, sombras naturales, césped brillante y cielo diurno; Noche = reflectores, ambiente azul deportivo, cartelería iluminada y bloom/emisivos moderados. Las reglas físicas no cambian.
- **Calidad**: `ALTA` (sombras 1024, gradas 18 asientos/fila) / `MÓVIL` (sombras 512, gradas 14 asientos/fila) + DPR limitado a 1.5.
- **Indumentaria intercambiable**: presets `CLÁSICO`, `DORADO`, `NOCHE` (`KIT_PRESETS` / `getKit` en `constants.js`), con variante distinta para porteros y selección en el menú previo al partido.
- **Cámara isométrica**: seguimiento suave del balón y jugador controlado, zoom configurable, reacción y aproximación en goles.
- **Personajes**: rig procedural estilizado articulado con geometrías esculpidas en caché (`characterGeometry.js`): torso, cuello, cadera, pantalones, muslos, gemelos, mangas, antebrazos, manos con dedos, botines con tacos, rostro (ojos/iris/pupila/cejas/nariz/boca/orejas), pelo con mechones, dorsal numérico y franja amarilla; materiales PBR arcade.
- **Animaciones procedurales** (`animation/characterAnimator.js`) sincronizadas al motor: 13 estados (`idle`, `jog`, `run`, `sprint`, `dribble`, `short_pass`, `long_pass`, `power_shot`, `curved_shot`, `tackle`, `block`, `fall`, `celebrate`) con transiciones amortiguadas y movimiento secundario de camiseta, pelo, torso, cabeza, brazos y piernas.
- **Efectos especiales** activados por eventos reales (`FXSystem.jsx`): estela luminosa en cinta con curvatura, partículas de césped en sprint, impacto de entradas, anillo de carga de tiro, destello de remate, indicador de pase preciso, anillo y celebración en gol.
- **Estadio/Césped/Pelota**: césped con textura albedo + bump procedural (`stadiumTextures.js`), líneas reglamentarias y banderines de córner, arcos con redes, gradas con asientos instanciados, cartelería `LIGA ORIENTAL` / `FOOTBALL UNIVERSE`, reflectores con halos en NOCHE y balón con textura de franjas amarillas + escudo `LO` y rotación por spin.
- **Menú de partido**: pausa/reanudación, reinicio, finalización y continuación sin perder estado ni congelar el reloj.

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
