export class AudioManager {
  constructor() {
    this.ctx = null
    this.enabled = true
    this.master = null
  }

  ensure() {
    if (this.ctx) return
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    this.ctx = new Ctx()
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.35
    this.master.connect(this.ctx.destination)
  }

  resume() {
    this.ensure()
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
  }

  tone({ freq = 440, duration = 0.1, type = 'sine', volume = 0.3, slide = 0 }) {
    if (!this.ctx || !this.master) return
    const t = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + duration)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(gain)
    gain.connect(this.master)
    osc.start(t)
    osc.stop(t + duration + 0.02)
  }

  kick() {
    this.tone({ freq: 180, duration: 0.08, type: 'square', volume: 0.15, slide: -80 })
    this.tone({ freq: 90, duration: 0.12, type: 'sine', volume: 0.25, slide: -30 })
  }

  goal() {
    if (!this.ctx || !this.master) return
    const notes = [523, 659, 784, 1046]
    notes.forEach((f, i) => {
      setTimeout(() => this.tone({ freq: f, duration: 0.18, type: 'triangle', volume: 0.25 }), i * 110)
    })
  }

  whistle() {
    this.tone({ freq: 1800, duration: 0.25, type: 'square', volume: 0.08 })
    setTimeout(() => this.tone({ freq: 1600, duration: 0.35, type: 'square', volume: 0.08 }), 120)
  }

  crowd() {
    if (!this.ctx || !this.master) return
    const t = this.ctx.currentTime
    const bufferSize = this.ctx.sampleRate * 0.6
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
    const noise = this.ctx.createBufferSource()
    noise.buffer = buffer
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 900
    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.05)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7)
    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.master)
    noise.start(t)
    noise.stop(t + 0.75)
  }
}
