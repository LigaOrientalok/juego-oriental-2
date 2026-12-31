import { useState } from 'react'
import { Match } from './game/Match'
import { useGameStore } from './game/store'
import './App.css'

export default function App() {
  const [screen, setScreen] = useState('menu')
  const [matchKey, setMatchKey] = useState(0)
  const visualPreset = useGameStore((s) => s.visualPreset)
  const setVisualPreset = useGameStore((s) => s.setVisualPreset)
  const quality = useGameStore((s) => s.quality)
  const setQuality = useGameStore((s) => s.setQuality)
  const kitPreset = useGameStore((s) => s.kitPreset)
  const setKitPreset = useGameStore((s) => s.setKitPreset)

  const startMatch = () => {
    useGameStore.getState().resetMatch()
    setMatchKey((k) => k + 1)
    setScreen('match')
  }

  if (screen === 'match') {
    return <Match key={matchKey} onExit={() => setScreen('menu')} onRematch={startMatch} />
  }

  return (
    <div className="menu">
      <div className="menu-bg" />
      <div className="menu-card">
        <div className="menu-badge">LIGA ORIENTAL</div>
        <h1 className="menu-title">
          <span className="title-white">FOOTBALL</span>
          <span className="title-yellow">UNIVERSE</span>
        </h1>
        <p className="menu-sub">Fútbol arcade 3D · 5 vs 5 · Visual Identity 2.1</p>
        <div className="selector-block">
          <div className="selector-label">AMBIENTE DEL ESTADIO</div>
          <div className="selector-row">
            <button className={`sel-btn ${visualPreset === 'day' ? 'active' : ''}`} onClick={() => setVisualPreset('day')}>☀ DÍA</button>
            <button className={`sel-btn ${visualPreset === 'night' ? 'active' : ''}`} onClick={() => setVisualPreset('night')}>◐ NOCHE</button>
          </div>
          <div className="selector-label" style={{ marginTop: 14 }}>CALIDAD / RENDIMIENTO</div>
          <div className="selector-row">
            <button className={`sel-btn ${quality === 'high' ? 'active' : ''}`} onClick={() => setQuality('high')}>ALTA</button>
            <button className={`sel-btn ${quality === 'medium' ? 'active' : ''}`} onClick={() => setQuality('medium')}>MÓVIL</button>
          </div>
          <div className="selector-label" style={{ marginTop: 14 }}>INDUMENTARIA (INTERCAMBIABLE)</div>
          <div className="selector-row">
            <button className={`sel-btn ${kitPreset === 'clasico' ? 'active' : ''}`} onClick={() => setKitPreset('clasico')}>CLÁSICO</button>
            <button className={`sel-btn ${kitPreset === 'dorado' ? 'active' : ''}`} onClick={() => setKitPreset('dorado')}>DORADO</button>
            <button className={`sel-btn ${kitPreset === 'noche' ? 'active' : ''}`} onClick={() => setKitPreset('noche')}>NOCHE</button>
          </div>
        </div>
        <div className="menu-features">
          <div className="feature"><span className="dot dot-blue" />Equipo Azul (vos)</div>
          <div className="feature"><span className="dot dot-red" />Equipo Rojo (CPU)</div>
          <div className="feature"><span className="dot dot-yellow" />Partido 3 minutos</div>
        </div>
        <button className="btn-primary" onClick={startMatch}>JUGAR PARTIDO</button>
        <p className="menu-controls">
          WASD mover · Shift sprint · Espacio/X remate · Z/C pase · E/Q cambiar · +/- zoom
        </p>
      </div>
      <div className="menu-footer">Azul · Blanco · Amarillo — La pasión del barrio en 3D</div>
    </div>
  )
}
