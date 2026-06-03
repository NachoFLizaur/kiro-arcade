export class AudioManager {
  private ctx: AudioContext | null = null
  private thrusterGain: GainNode | null = null
  private thrusterOsc: OscillatorNode | null = null

  init(): void {
    if (this.ctx) return
    this.ctx = new AudioContext()
  }

  private get ac(): AudioContext {
    if (!this.ctx) this.init()
    return this.ctx!
  }

  startThrust(): void {
    if (this.thrusterOsc) return
    const ac = this.ac
    if (ac.state === 'suspended') ac.resume()
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = 'sawtooth'
    osc.frequency.value = 80
    gain.gain.setValueAtTime(0, ac.currentTime)
    gain.gain.linearRampToValueAtTime(0.15, ac.currentTime + 0.05)
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.start()
    this.thrusterOsc = osc
    this.thrusterGain = gain
  }

  stopThrust(): void {
    if (!this.thrusterOsc || !this.thrusterGain) return
    const ac = this.ac
    const gain = this.thrusterGain
    gain.gain.setValueAtTime(gain.gain.value, ac.currentTime)
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.1)
    const osc = this.thrusterOsc
    setTimeout(() => { try { osc.stop() } catch {} }, 150)
    this.thrusterOsc = null
    this.thrusterGain = null
  }

  playShoot(): void {
    const ac = this.ac
    if (ac.state === 'suspended') ac.resume()
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(880, ac.currentTime)
    osc.frequency.linearRampToValueAtTime(220, ac.currentTime + 0.1)
    gain.gain.setValueAtTime(0.25, ac.currentTime)
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.1)
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.start()
    osc.stop(ac.currentTime + 0.1)
  }

  playExplosion(size: 'large' | 'medium' | 'small'): void {
    const ac = this.ac
    if (ac.state === 'suspended') ac.resume()
    const duration = size === 'large' ? 0.4 : 0.3
    const startFreq = size === 'large' ? 3000 : 4000
    const vol = size === 'large' ? 0.3 : size === 'medium' ? 0.2 : 0.15

    const bufLen = ac.sampleRate * duration
    const buf = ac.createBuffer(1, bufLen, ac.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1

    const src = ac.createBufferSource()
    src.buffer = buf

    const filter = ac.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(startFreq, ac.currentTime)
    filter.frequency.linearRampToValueAtTime(200, ac.currentTime + duration)

    const gain = ac.createGain()
    gain.gain.setValueAtTime(vol, ac.currentTime)
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + duration)

    src.connect(filter)
    filter.connect(gain)
    gain.connect(ac.destination)
    src.start()
  }

  playWaveClear(): void {
    const ac = this.ac
    if (ac.state === 'suspended') ac.resume()
    const notes = [523, 659, 784, 1047]
    notes.forEach((freq, i) => {
      const osc = ac.createOscillator()
      const gain = ac.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = ac.currentTime + i * 0.1
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.2, t + 0.01)
      gain.gain.linearRampToValueAtTime(0, t + 0.12)
      osc.connect(gain)
      gain.connect(ac.destination)
      osc.start(t)
      osc.stop(t + 0.12)
    })
  }

  playPowerUp(): void {
    const ac = this.ac
    if (ac.state === 'suspended') ac.resume()
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(440, ac.currentTime)
    osc.frequency.linearRampToValueAtTime(1760, ac.currentTime + 0.15)
    gain.gain.setValueAtTime(0.25, ac.currentTime)
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.15)
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.start()
    osc.stop(ac.currentTime + 0.15)
  }

  playShieldBreak(): void {
    const ac = this.ac
    if (ac.state === 'suspended') ac.resume()

    // Noise burst
    const bufLen = ac.sampleRate * 0.1
    const buf = ac.createBuffer(1, bufLen, ac.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1
    const src = ac.createBufferSource()
    src.buffer = buf
    const ng = ac.createGain()
    ng.gain.setValueAtTime(0.2, ac.currentTime)
    ng.gain.linearRampToValueAtTime(0, ac.currentTime + 0.1)
    src.connect(ng)
    ng.connect(ac.destination)
    src.start()

    // Descending sine sweep
    const osc = ac.createOscillator()
    const og = ac.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1200, ac.currentTime)
    osc.frequency.linearRampToValueAtTime(200, ac.currentTime + 0.2)
    og.gain.setValueAtTime(0.2, ac.currentTime)
    og.gain.linearRampToValueAtTime(0, ac.currentTime + 0.2)
    osc.connect(og)
    og.connect(ac.destination)
    osc.start()
    osc.stop(ac.currentTime + 0.2)
  }
}
