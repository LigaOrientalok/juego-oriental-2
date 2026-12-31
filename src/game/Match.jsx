import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { GameScene } from './components/GameScene'
import { GameHUD } from './ui/GameHUD'
import { useGameStore } from './store'
import { AudioManager } from './audio/AudioManager'

export function Match({ onExit, onRematch }) {
  const inputRef = useRef({
    up: false, down: false, left: false, right: false,
    sprint: false, shoot: false, pass: false, switch: false,
    shootHeld: false, passHeld: false,
    stick: { x: 0, y: 0 },
  })
  const audioRef = useRef(null)
  const [audioReady, setAudioReady] = useState(false)
  const paused = useGameStore((s) => s.paused)

  useEffect(() => {
    if (paused) {
      Object.assign(inputRef.current, {
        up: false, down: false, left: false, right: false,
        sprint: false, shoot: false, pass: false, switch: false,
        shootHeld: false, passHeld: false, switchHeld: false,
        stick: { x: 0, y: 0 },
      })
    }
  }, [paused])

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new AudioManager()
    }
    audioRef.current.resume()
    setAudioReady(true)
  }, [])

  useEffect(() => {
    const down = (e) => {
      ensureAudio()
      const k = e.key.toLowerCase()
      const inp = inputRef.current
      if (k === 'w' || k === 'arrowup') inp.up = true
      if (k === 's' || k === 'arrowdown') inp.down = true
      if (k === 'a' || k === 'arrowleft') inp.left = true
      if (k === 'd' || k === 'arrowright') inp.right = true
      if (k === 'shift') inp.sprint = true
      if (k === ' ' || k === 'x') { if (!inp.shootHeld) inp.shoot = true; inp.shootHeld = true }
      if (k === 'e' || k === 'q') { if (!inp.switchHeld) inp.switch = true; inp.switchHeld = true }
      if (k === 'z' || k === 'c') { if (!inp.passHeld) inp.pass = true; inp.passHeld = true }
      if (k === '+' || k === '=') {
        const s = useGameStore.getState()
        s.setCameraZoom(Math.min(1.4, +(s.cameraZoom + 0.1).toFixed(2)))
      }
      if (k === '-' || k === '_') {
        const s = useGameStore.getState()
        s.setCameraZoom(Math.max(0.75, +(s.cameraZoom - 0.1).toFixed(2)))
      }
      if (k === 'escape') {
        const s = useGameStore.getState()
        if (s.phase !== 'ended') {
          if (s.menuOpen) s.resumeMatch()
          else s.openMenu()
        }
      }
      if (k === 'p') {
        const s = useGameStore.getState()
        if (s.phase !== 'ended') s.togglePause()
      }
    }
    const up = (e) => {
      const k = e.key.toLowerCase()
      const inp = inputRef.current
      if (k === 'w' || k === 'arrowup') inp.up = false
      if (k === 's' || k === 'arrowdown') inp.down = false
      if (k === 'a' || k === 'arrowleft') inp.left = false
      if (k === 'd' || k === 'arrowright') inp.right = false
      if (k === 'shift') inp.sprint = false
      if (k === ' ' || k === 'x') inp.shootHeld = false
      if (k === 'e' || k === 'q') inp.switchHeld = false
      if (k === 'z' || k === 'c') inp.passHeld = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [ensureAudio])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#061225' }}
      onPointerDown={ensureAudio}>
      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 28, 28], fov: 38, near: 0.1, far: 200 }}>
        <Suspense fallback={null}>
          <GameScene inputRef={inputRef} audioRef={audioRef} />
        </Suspense>
      </Canvas>
      <GameHUD onExit={onExit} onRematch={onRematch} inputRef={inputRef} />
      {!audioReady && (
        <div style={{
          position: 'absolute', bottom: 90, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.55)', color: '#fff', padding: '8px 14px',
          borderRadius: 8, fontSize: 12, pointerEvents: 'none'
        }}>Tocá/click para activar sonido</div>
      )}
    </div>
  )
}
