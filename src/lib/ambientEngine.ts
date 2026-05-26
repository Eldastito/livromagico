export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private birdInterval: number | null = null;
  private currentTheme: 'birds' | 'robot' | 'magic' | 'night' | 'none' = 'none';

  public init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.ctx.destination);
  }

  public resumeContext() {
    if (!this.ctx) this.init();
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private createPinkNoise() {
    if (!this.ctx) return null;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      let white = Math.random() * 2 - 1;
      output[i] = (white + lastOut * 0.9) / 1.9;
      lastOut = output[i];
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    return source;
  }

  public setTheme(theme: 'birds' | 'robot' | 'magic' | 'night' | 'none', volume: number = 0.15) {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    
    this.resumeContext();
    
    if (this.currentTheme === theme) return;
    this.currentTheme = theme;

    const now = this.ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.5);
    }

    setTimeout(() => {
      this.stopSounds();
      if (theme !== 'none') {
        this.applyTheme(theme);
        if (this.masterGain && this.ctx) {
          const startNow = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(startNow);
          this.masterGain.gain.setValueAtTime(0, startNow);
          this.masterGain.gain.linearRampToValueAtTime(volume, startNow + 1.0);
        }
      }
    }, 600);
  }

  private applyTheme(theme: 'birds' | 'robot' | 'magic' | 'night') {
    if (!this.ctx || !this.masterGain) return;

    if (theme === 'birds') {
      this.birdInterval = window.setInterval(() => this.playBird(), 4000);
      setTimeout(() => this.playBird(), 1000);
    } else if (theme === 'robot') {
      this.birdInterval = window.setInterval(() => this.playRustlingLeaves(), 5000);
      setTimeout(() => {
        this.playRustlingLeaves();
        this.playRobotBeep();
      }, 1000);
    } else if (theme === 'magic') {
      setTimeout(() => this.playMagicChime(), 1000);
      this.birdInterval = window.setInterval(() => this.playMagicChime(), 6000);
    } else if (theme === 'night') {
      this.birdInterval = window.setInterval(() => this.playCricket(), 3000);
    }
  }

  public playMagicChime() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    
    [0, 4, 7, 11, 14].forEach((note, index) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = 440 * Math.pow(2, note / 12) * 2; // High pitched
      
      const startTime = now + (index * 0.1);
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.1, startTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.5);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(startTime);
      osc.stop(startTime + 1.5);
    });
  }

  public playRustlingLeaves() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    
    // Create white noise for leaves
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.5;

    const gain = this.ctx.createGain();
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + 1.6);
  }

  public playRobotBeep() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.setValueAtTime(300, now + 0.1);
    osc.frequency.setValueAtTime(150, now + 0.2);
    osc.frequency.setValueAtTime(400, now + 0.3);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.05);
    gain.gain.setValueAtTime(0.05, now + 0.4);
    gain.gain.linearRampToValueAtTime(0, now + 0.5);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(now);
    osc.stop(now + 0.5);
  }

  private playBird() {
    if (!this.ctx || !this.masterGain) return;
    if (Math.random() > 0.6) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    
    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(2000 + Math.random() * 1000, now);
    osc.frequency.exponentialRampToValueAtTime(3000 + Math.random() * 1000, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(2000 + Math.random() * 500, now + 0.3);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.1);
    gain.gain.linearRampToValueAtTime(0, now + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  private playCricket() {
    if (!this.ctx || !this.masterGain) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'square';
    osc.frequency.value = 4000 + Math.random() * 200;
    
    const now = this.ctx.currentTime;
    
    gain.gain.setValueAtTime(0, now);
    for (let i = 0; i < 3; i++) {
      gain.gain.setValueAtTime(0.02, now + i * 0.1);
      gain.gain.setValueAtTime(0, now + i * 0.1 + 0.05);
    }

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  public stop() {
    this.setTheme('none');
  }

  private stopSounds() {
    if (this.noiseSource) {
      try { this.noiseSource.stop(); } catch (e) {}
      this.noiseSource.disconnect();
      this.noiseSource = null;
    }
    if (this.noiseFilter) {
      this.noiseFilter.disconnect();
      this.noiseFilter = null;
    }
    if (this.birdInterval) {
      clearInterval(this.birdInterval);
      this.birdInterval = null;
    }
  }
}

export const ambientEngine = new AmbientEngine();
