import { create } from 'zustand'
import { MATCH_DURATION } from './constants'

export const useGameStore = create((set) => ({
  phase: 'kickoff', // kickoff | playing | goal | ended
  timeLeft: MATCH_DURATION,
  scoreBlue: 0,
  scoreRed: 0,
  controlledId: 'b3',
  goalMessage: null,
  winner: null,
  kickTick: 0,
  paused: false,
  menuOpen: false,
  // Visual identity 2.1
  visualPreset: 'night', // day | night
  cameraZoom: 1,
  quality: 'high', // high | medium
  kitPreset: 'clasico', // clasico | dorado | noche

  setKitPreset: (kitPreset) => set({ kitPreset }),
  setPhase: (phase) => set({ phase }),
  setTimeLeft: (timeLeft) => set({ timeLeft }),
  setControlledId: (controlledId) => set({ controlledId }),
  setVisualPreset: (visualPreset) => set({ visualPreset }),
  setCameraZoom: (cameraZoom) => set({ cameraZoom }),
  setQuality: (quality) => set({ quality }),
  pauseMatch: () => set({ paused: true }),
  resumeMatch: () => set({ paused: false, menuOpen: false }),
  togglePause: () => set((s) => ({ paused: !s.paused })),
  openMenu: () => set({ menuOpen: true }),
  closeMenu: () => set({ menuOpen: false }),
  scoreGoal: (team) =>
    set((s) => ({
      scoreBlue: s.scoreBlue + (team === 'blue' ? 1 : 0),
      scoreRed: s.scoreRed + (team === 'red' ? 1 : 0),
      goalMessage: team === 'blue' ? '¡GOL DE LIGA ORIENTAL!' : '¡GOL DEL RIVAL!',
      phase: 'goal',
    })),
  endMatch: () =>
    set((s) => {
      let winner = 'draw'
      if (s.scoreBlue > s.scoreRed) winner = 'blue'
      if (s.scoreRed > s.scoreBlue) winner = 'red'
      return { phase: 'ended', winner, paused: false, menuOpen: false }
    }),
  resetAfterGoal: () =>
    set((s) => ({
      phase: 'kickoff',
      goalMessage: null,
      kickTick: s.kickTick + 1,
    })),
  resetMatch: () =>
    set((s) => ({
      phase: 'kickoff',
      timeLeft: MATCH_DURATION,
      scoreBlue: 0,
      scoreRed: 0,
      controlledId: 'b3',
      goalMessage: null,
      winner: null,
      kickTick: s.kickTick + 1,
      paused: false,
      menuOpen: false,
    })),
}))
