# Liga Oriental Football Universe — Fase 1 (Prototipo 3D)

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
- Móvil: D-pad + botones en pantalla (Pase/Tiro/Cambio/Sprint)

## Qué incluye

- Cancha 3D (césped, líneas, arcos con redes, paredes, tribunas, focos, carteles "Liga Oriental")
- 5 vs 5: Equipo Azul (Liga Oriental, controlado) vs Equipo Rojo (IA)
- Jugadores 3D articulados (cuerpo, cabeza, brazos, piernas, kit) con animación procedural (idle/correr/patada)
- Pelota con física arcade (rodamiento, rebotes, fricción, colisiones con jugadores/postes/paredes)
- IA rival: persecución de pelota, formación básica por rol, pases, remates y arquero reactivo
- IA aliada de soporte + cambio automático/manual al jugador más cercano a la pelota
- Marcador, tiempo (3 min), goles, reinicio de saque, pantalla final y revancha
- Audio sintetizado (pase, gol, silbato, hinchada) activado al primer click/tecla

## Estructura

- `src/game/Match.jsx` — montaje de Canvas + input + audio
- `src/game/components/GameScene.jsx` — loop principal, reglas, física, IA, cámara
- `src/game/components/Stadium.jsx` — cancha/escenario
- `src/game/components/Player.jsx` — modelo y animación de jugador
- `src/game/components/Ball.jsx` — pelota
- `src/game/ui/GameHUD.jsx` — HUD/overlay/controles móviles
- `src/game/store.js` — estado de partido (zustand)
- `src/game/constants.js` — constantes de cancha/jugadores/pelota
- `src/game/audio/AudioManager.js` — SFX WebAudio
