export class AudioSystem {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;

  private powerPelletOscillator: OscillatorNode | null = null;
  private powerPelletGain: GainNode | null = null;

  public unlock() {
    if (!this.context) {
      this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.context.createGain();
      this.masterGain.connect(this.context.destination);
      this.updateMuteState();
    }
    
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    this.updateMuteState();
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    this.updateMuteState();
    return this.isMuted;
  }

  private updateMuteState() {
    if (this.masterGain) {
      this.masterGain.gain.value = this.isMuted ? 0 : 0.3; // Default 30% volume
    }
  }

  public playWaka() {
    if (!this.context || !this.masterGain || this.isMuted) return;

    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'triangle';
    osc.connect(gain);
    gain.connect(this.masterGain);

    const now = this.context.currentTime;
    
    // Quick pitch sweep
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
    
    // Quick envelope
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.05);
    gain.gain.linearRampToValueAtTime(0, now + 0.1);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playEatGhost() {
    if (!this.context || !this.masterGain || this.isMuted) return;

    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'square';
    osc.connect(gain);
    gain.connect(this.masterGain);

    const now = this.context.currentTime;
    
    // Arpeggio up
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.setValueAtTime(400, now + 0.05);
    osc.frequency.setValueAtTime(500, now + 0.1);
    osc.frequency.setValueAtTime(600, now + 0.15);
    osc.frequency.setValueAtTime(800, now + 0.2);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.05);
    gain.gain.setValueAtTime(1, now + 0.2);
    gain.gain.linearRampToValueAtTime(0, now + 0.3);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  public startPowerPellet() {
    if (!this.context || !this.masterGain || this.powerPelletOscillator || this.isMuted) return;

    this.powerPelletOscillator = this.context.createOscillator();
    this.powerPelletGain = this.context.createGain();

    this.powerPelletOscillator.type = 'triangle';
    this.powerPelletOscillator.connect(this.powerPelletGain);
    this.powerPelletGain.connect(this.masterGain);

    const now = this.context.currentTime;
    
    // Oscillating frequency using LFO
    const lfo = this.context.createOscillator();
    const lfoGain = this.context.createGain();
    
    lfo.type = 'sine';
    lfo.frequency.value = 5; // 5 sweeps per second
    lfoGain.gain.value = 50; // Pitch range
    
    lfo.connect(lfoGain);
    lfoGain.connect(this.powerPelletOscillator.frequency);

    this.powerPelletOscillator.frequency.value = 250;
    
    this.powerPelletGain.gain.setValueAtTime(0, now);
    this.powerPelletGain.gain.linearRampToValueAtTime(0.5, now + 0.1);

    this.powerPelletOscillator.start(now);
    lfo.start(now);
    
    // Attach LFO to oscillator to stop it later
    (this.powerPelletOscillator as any).lfo = lfo;
  }

  public stopPowerPellet() {
    if (!this.powerPelletOscillator || !this.powerPelletGain || !this.context) return;
    
    const now = this.context.currentTime;
    this.powerPelletGain.gain.linearRampToValueAtTime(0, now + 0.1);
    
    this.powerPelletOscillator.stop(now + 0.1);
    if ((this.powerPelletOscillator as any).lfo) {
      (this.powerPelletOscillator as any).lfo.stop(now + 0.1);
    }

    this.powerPelletOscillator = null;
    this.powerPelletGain = null;
  }

  public playGameOver() {
    this.stopPowerPellet();
    if (!this.context || !this.masterGain || this.isMuted) return;

    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'sawtooth';
    osc.connect(gain);
    gain.connect(this.masterGain);

    const now = this.context.currentTime;
    
    // Descending dissonant tone
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 1.5);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.5);

    osc.start(now);
    osc.stop(now + 1.5);
  }

  public playWin() {
    this.stopPowerPellet();
    if (!this.context || !this.masterGain || this.isMuted) return;

    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'square';
    osc.connect(gain);
    gain.connect(this.masterGain);

    const now = this.context.currentTime;
    
    // Triumphant arpeggio
    osc.frequency.setValueAtTime(261.63, now);       // C4
    osc.frequency.setValueAtTime(329.63, now + 0.2); // E4
    osc.frequency.setValueAtTime(392.00, now + 0.4); // G4
    osc.frequency.setValueAtTime(523.25, now + 0.6); // C5
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.8, now + 0.05);
    gain.gain.setValueAtTime(0.8, now + 0.8);
    gain.gain.linearRampToValueAtTime(0, now + 1.2);

    osc.start(now);
    osc.stop(now + 1.2);
  }
}
