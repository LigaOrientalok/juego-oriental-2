import { useState } from 'react'
import { Match } from './game/Match'
import './App.css'

export default function App() {
  const [screen, setScreen] = useState('menu')
  const [matchKey, setMatchKey] = useState(0)

  const startMatch = () => {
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
        <p className="menu-sub">Fútbol arcade 3D · 5 vs 5 · Prototipo jugable</p>
        <div className="menu-features">
          <div className="feature"><span className="dot dot-blue" />Equipo Azul (vos)</div>
          <div className="feature"><span className="dot dot-red" />Equipo Rojo (CPU)</div>
          <div className="feature"><span className="dot dot-yellow" />Partido 3 minutos</div>
        </div>
        <button className="btn-primary" onClick={startMatch}>JUGAR PARTIDO</button>
        <p className="menu-controls">
          WASD mover · Shift sprint · Espacio pasar / rematar · E cambiar jugador
        </p>
      </div>
      <div className="menu-footer">Azul · Blanco · Amarillo — La pasión del barrio en 3D</div>
    </div>
  )
}
