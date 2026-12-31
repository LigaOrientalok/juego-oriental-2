import { useEffect, useState } from 'react'
import { useGameStore } from '../store'

function formatTime(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function DPad({ onChange }) {
  const [active, setActive] = useState(null)
  const press = (dir, x, y) => (e) => { e.preventDefault(); setActive(dir); onChange(x, y) }
  const release = (e) => { e.preventDefault(); setActive(null); onChange(0, 0) }
  const key = (dir, label, x, y) => (
    <button
      key={dir}
      onPointerDown={press(dir, x, y)}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      style={{
        width: 54, height: 54, borderRadius: 10, border: '1px solid rgba(255,255,255,0.25)',
        background: active === dir ? 'rgba(245,197,24,0.9)' : 'rgba(10,30,61,0.65)',
        color: active === dir ? '#0a1e3d' : '#fff', fontSize: 18, fontWeight: 800,
        touchAction: 'none', pointerEvents: 'auto',
      }}
    >{label}</button>
  )
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '54px 54px 54px', gridTemplateRows: '54px 54px 54px', gap: 5 }}>
      <div />
      {key('up', '▲', 0, -1)}
      <div />
      {key('left', '◀', -1, 0)}
      <div style={{ width: 54, height: 54, borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }} />
      {key('right', '▶', 1, 0)}
      <div />
      {key('down', '▼', 0, 1)}
      <div />
    </div>
  )
}

export function GameHUD({ onExit, onRematch, inputRef }) {
  const phase = useGameStore((s) => s.phase)
  const paused = useGameStore((s) => s.paused)
  const menuOpen = useGameStore((s) => s.menuOpen)
  const pauseMatch = useGameStore((s) => s.pauseMatch)
  const resumeMatch = useGameStore((s) => s.resumeMatch)
  const togglePause = useGameStore((s) => s.togglePause)
  const openMenu = useGameStore((s) => s.openMenu)
  const closeMenu = useGameStore((s) => s.closeMenu)
  const resetMatch = useGameStore((s) => s.resetMatch)
  const endMatch = useGameStore((s) => s.endMatch)
  const timeLeft = useGameStore((s) => s.timeLeft)
  const scoreBlue = useGameStore((s) => s.scoreBlue)
  const scoreRed = useGameStore((s) => s.scoreRed)
  const goalMessage = useGameStore((s) => s.goalMessage)
  const winner = useGameStore((s) => s.winner)
  const controlledId = useGameStore((s) => s.controlledId)
  const visualPreset = useGameStore((s) => s.visualPreset)
  const cameraZoom = useGameStore((s) => s.cameraZoom)
  const setVisualPreset = useGameStore((s) => s.setVisualPreset)

  const [showGoal, setShowGoal] = useState(false)
  useEffect(() => {
    if (phase === 'goal') {
      setShowGoal(true)
      const t = setTimeout(() => setShowGoal(false), 1800)
      return () => clearTimeout(t)
    }
  }, [phase, goalMessage])

  const isMobile = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

  const setStick = (x, y) => {
    if (inputRef.current) inputRef.current.stick = { x, y }
  }
  const trigger = (name) => {
    if (!inputRef.current) return
    inputRef.current[name] = true
    setTimeout(() => { if (inputRef.current) inputRef.current[name] = false }, 100)
  }
  const hold = (name, val) => {
    if (!inputRef.current) return
    inputRef.current[name] = val
  }

  return (
    <div style={hudStyle}>
      <div style={scoreboardStyle}>
        <div style={teamBadgeStyle('#1e63d8')}><span>ORI</span></div>
        <div style={scoreBoxStyle}>
          <span style={scoreNumStyle}>{scoreBlue}</span>
          <span style={scoreSepStyle}>-</span>
          <span style={scoreNumStyle}>{scoreRed}</span>
        </div>
        <div style={teamBadgeStyle('#d63b2f')}><span>ROJ</span></div>
        <div style={timerStyle}>{formatTime(timeLeft)}</div>
      </div>

      <div style={playerIndicatorStyle}>
        <span style={{ color: '#f5c518', fontWeight: 800 }}>●</span> CONTROL: {controlledId.toUpperCase()}
      </div>

      <div style={envBadgeStyle}>
        <button
          style={envToggle}
          onClick={(e) => { setVisualPreset(visualPreset === 'day' ? 'night' : 'day'); e.currentTarget.blur() }}
          title="Cambiar ambiente día/noche"
        >{visualPreset === 'day' ? '☀ DÍA' : '◐ NOCHE'}</button>
        <span style={zoomLabel}>ZOOM {cameraZoom.toFixed(1)}x</span>
      </div>

      <div style={matchMenuButtonsStyle}>
        <button
          style={menuBtnStyle(paused)}
          onClick={(e) => { togglePause(); e.currentTarget.blur() }}
          title="Pausar / reanudar (P)"
        >{paused ? '▶ REANUDAR' : '⏸ PAUSA'}</button>
        <button
          style={menuBtnStyle(false)}
          onClick={(e) => { openMenu(); e.currentTarget.blur() }}
          title="Menú del partido (ESC)"
        >☰ MENÚ</button>
      </div>

      {paused && !menuOpen && phase !== 'ended' && (
        <div style={pauseBadgeStyle}>PARTIDO EN PAUSA · PRESIONÁ P O ESC</div>
      )}

      {menuOpen && phase !== 'ended' && (
        <div style={overlayStyle}>
          <div style={panelStyle}>
            <div style={{ color: '#f5c518', fontWeight: 800, letterSpacing: 3, fontSize: 13, marginBottom: 8 }}>MENÚ DEL PARTIDO</div>
            <div style={{ fontSize: 13, color: '#9fb3d1', marginBottom: 24 }}>
              ESTADO: <span style={{ color: paused ? '#f5c518' : '#6ee7a0', fontWeight: 800 }}>{paused ? 'PAUSADO' : 'EN JUEGO'}</span>
              {' · '}{formatTime(timeLeft)}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 260 }}>
              <button style={btnPrimary} onClick={resumeMatch}>CONTINUAR PARTIDO</button>
              <button
                style={paused ? { ...btnSecondary, borderColor: '#f5c518', color: '#f5c518' } : btnSecondary}
                onClick={pauseMatch}
                disabled={paused}
              >{paused ? '✓ PARTIDO PAUSADO' : 'PAUSAR PARTIDO'}</button>
              <button style={btnSecondary} onClick={resetMatch}>REINICIAR PARTIDO</button>
              <button style={{ ...btnSecondary, borderColor: 'rgba(214,59,47,0.6)', color: '#ff9b92' }} onClick={endMatch}>TERMINAR PARTIDO</button>
              <button style={{ ...btnSecondary, border: 'none', color: '#8aa4c8', fontSize: 12, padding: '6px' }} onClick={closeMenu}>CERRAR MENÚ</button>
            </div>
          </div>
        </div>
      )}

      {!isMobile && (
        <div style={controlsStyle}>
          <span>WASD mover</span>
          <span>SHIFT sprint</span>
          <span>ESPACIO / X rematar</span>
          <span>Z / C pasar</span>
          <span>E / Q cambiar</span>
          <span>+ / - zoom</span>
          <span>P pausa</span>
          <span>ESC menú</span>
        </div>
      )}

      {showGoal && goalMessage && (
        <div style={goalBannerStyle}>
          <div style={goalTextStyle}>{goalMessage}</div>
        </div>
      )}

      {phase === 'ended' && (
        <div style={overlayStyle}>
          <div style={panelStyle}>
            <div style={{ color: '#f5c518', fontWeight: 800, letterSpacing: 3, fontSize: 13, marginBottom: 10 }}>FINAL DEL PARTIDO</div>
            <div style={{ fontSize: 52, fontWeight: 900, marginBottom: 8, lineHeight: 1 }}>
              <span style={{ color: '#5aa2ff' }}>{scoreBlue}</span>
              <span style={{ color: '#7f96b5', margin: '0 14px' }}>-</span>
              <span style={{ color: '#ff7a6e' }}>{scoreRed}</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 24, color: '#eaf2ff' }}>
              {winner === 'blue' ? '¡Ganaste! Victoria de Liga Oriental' : winner === 'red' ? 'Derrota. El rival se quedó con el partido' : 'Empate. Gran partido'}
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button style={btnPrimary} onClick={onRematch}>REVANCHA</button>
              <button style={btnSecondary} onClick={onExit}>MENÚ</button>
            </div>
          </div>
        </div>
      )}

      {isMobile && phase !== 'ended' && (
        <div style={mobileWrap}>
          <div style={{ pointerEvents: 'auto' }}>
            <DPad onChange={setStick} />
          </div>
          <div style={actionsWrap}>
            <button style={actionBtn('#2f7df6')} onPointerDown={() => trigger('pass')}>PASE</button>
            <button style={actionBtn('#f5c518', '#0a1e3d')} onPointerDown={() => trigger('shoot')}>TIRO</button>
            <button style={actionBtn('#2a3f5f')} onPointerDown={() => trigger('switch')}>CAMBIO</button>
            <button
              style={{ ...actionBtn('#1e7a46'), fontSize: 11 }}
              onPointerDown={() => hold('sprint', true)}
              onPointerUp={() => hold('sprint', false)}
              onPointerLeave={() => hold('sprint', false)}
            >SPRINT</button>
          </div>
        </div>
      )}
    </div>
  )
}

const hudStyle = {
  position: 'absolute', inset: 0, pointerEvents: 'none',
  fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif', color: '#fff',
  animation: 'vignettePulse 0.4s ease-out',
}
const scoreboardStyle = {
  position: 'absolute', top: 14, left: '50%', transform: 'translateX(-50%)',
  display: 'flex', alignItems: 'center',
  background: 'linear-gradient(180deg, rgba(10,30,61,0.95), rgba(7,20,39,0.95))',
  border: '1px solid rgba(245,197,24,0.5)', borderRadius: 12, padding: '8px 14px',
  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
}
const teamBadgeStyle = (color) => ({
  width: 54, height: 40, background: color, borderRadius: 6,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontWeight: 900, fontSize: 16, letterSpacing: 1,
  boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.25)',
  color: '#fff',
})
const scoreBoxStyle = {
  display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px',
  fontWeight: 900, fontSize: 30, minWidth: 110, justifyContent: 'center',
}
const scoreNumStyle = { minWidth: 20, textAlign: 'center' }
const scoreSepStyle = { color: '#f5c518', fontSize: 24 }
const timerStyle = {
  marginLeft: 10, padding: '6px 12px', background: 'rgba(245,197,24,0.15)',
  border: '1px solid rgba(245,197,24,0.4)', borderRadius: 6,
  color: '#f5c518', fontWeight: 800, fontSize: 16, minWidth: 58, textAlign: 'center',
}
const playerIndicatorStyle = {
  position: 'absolute', top: 76, left: '50%', transform: 'translateX(-50%)',
  background: 'rgba(0,0,0,0.4)', padding: '6px 14px', borderRadius: 20,
  fontSize: 12, letterSpacing: 1, color: '#d8e6fb',
}
const controlsStyle = {
  position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
  display: 'flex', gap: 16, fontSize: 11, color: '#9fb3d1',
  background: 'rgba(0,0,0,0.35)', padding: '8px 16px', borderRadius: 20, flexWrap: 'wrap', justifyContent: 'center',
}
const envBadgeStyle = {
  position: 'absolute', top: 16, left: 16,
  display: 'flex', alignItems: 'center', gap: 8,
  background: 'rgba(10,30,61,0.75)', border: '1px solid rgba(245,197,24,0.35)',
  borderRadius: 10, padding: '6px 10px', pointerEvents: 'auto',
}
const envToggle = {
  background: 'transparent', border: 'none', color: '#f5c518',
  fontWeight: 800, fontSize: 12, letterSpacing: 1, cursor: 'pointer',
}
const zoomLabel = { color: '#a9c2e6', fontSize: 11, fontWeight: 700 }
const matchMenuButtonsStyle = {
  position: 'absolute', top: 16, right: 16,
  display: 'flex', gap: 8, pointerEvents: 'auto',
}
const menuBtnStyle = (active) => ({
  background: active ? 'rgba(245,197,24,0.9)' : 'rgba(10,30,61,0.8)',
  color: active ? '#0a1e3d' : '#f5c518',
  border: '1px solid rgba(245,197,24,0.5)', borderRadius: 10,
  padding: '9px 12px', fontSize: 12, fontWeight: 800, letterSpacing: 0.5,
  cursor: 'pointer',
})
const pauseBadgeStyle = {
  position: 'absolute', top: '34%', left: '50%', transform: 'translateX(-50%)',
  background: 'rgba(10,30,61,0.92)', border: '2px solid #f5c518',
  color: '#f5c518', fontWeight: 900, fontSize: 'clamp(16px, 3vw, 28px)',
  letterSpacing: 3, padding: '14px 30px', borderRadius: 12,
}
const goalBannerStyle = {
  position: 'absolute', top: '38%', left: 0, right: 0, display: 'flex', justifyContent: 'center',
  animation: 'goalPop 0.45s cubic-bezier(0.2,1.4,0.4,1)',
}
const goalTextStyle = {
  background: 'linear-gradient(90deg, transparent, rgba(10,30,61,0.9) 15%, rgba(10,30,61,0.95) 50%, rgba(10,30,61,0.9) 85%, transparent)',
  color: '#f5c518', fontSize: 'clamp(28px, 6vw, 64px)', fontWeight: 900,
  padding: '20px 60px', letterSpacing: 4, textShadow: '0 4px 20px rgba(0,0,0,0.6)',
  borderTop: '2px solid #f5c518', borderBottom: '2px solid #f5c518',
  textAlign: 'center',
}
const overlayStyle = {
  position: 'absolute', inset: 0, background: 'rgba(3,10,20,0.72)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'auto',
}
const panelStyle = {
  background: 'linear-gradient(180deg, rgba(16, 42, 82, 0.98), rgba(7, 20, 39, 0.98))',
  border: '1px solid rgba(245, 197, 24, 0.5)', borderRadius: 18, padding: '36px 40px',
  textAlign: 'center', minWidth: 320, maxWidth: 'calc(100% - 40px)',
  boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
}
const btnPrimary = {
  background: 'linear-gradient(180deg, #f9d84a, #f5c518)', color: '#0a1e3d', border: 'none',
  padding: '14px 28px', fontSize: 15, fontWeight: 900, borderRadius: 10, letterSpacing: 1,
  cursor: 'pointer',
}
const btnSecondary = {
  background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.4)',
  padding: '14px 28px', fontSize: 15, fontWeight: 700, borderRadius: 10, letterSpacing: 1,
  cursor: 'pointer',
}
const mobileWrap = {
  position: 'absolute', bottom: 16, left: 16, right: 16,
  display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', pointerEvents: 'none',
}
const actionsWrap = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, pointerEvents: 'auto' }
const actionBtn = (bg, fg = '#fff') => ({
  width: 74, height: 54, borderRadius: 12, border: '1px solid rgba(255,255,255,0.25)',
  background: bg, color: fg, fontWeight: 900, fontSize: 12, letterSpacing: 0.5,
  touchAction: 'none', pointerEvents: 'auto',
})
