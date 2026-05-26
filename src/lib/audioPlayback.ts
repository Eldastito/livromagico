export class AudioPlayback {
  private ctx: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private playbackRate: number = 1.0;

  private activeStartTime: number = 0;
  private activeDuration: number = 0;
  
  private offsetRatio: number = 0;
  private scaleRatio: number = 1;
  private lastProgress: number = 0;

  constructor() {}

  public setProgressScale(offset: number, scale: number) {
    this.offsetRatio = offset;
    this.scaleRatio = scale;
  }

  public forceProgress(val: number) {
    this.lastProgress = val;
  }

  public getProgress(): number {
    if (!this.ctx || !this.currentSource || this.activeDuration === 0) return this.lastProgress;
    const elapsed = this.ctx.currentTime - this.activeStartTime;
    const local = Math.min(1, Math.max(0, (elapsed * this.playbackRate) / this.activeDuration));
    this.lastProgress = this.offsetRatio + local * this.scaleRatio;
    return this.lastProgress;
  }

  public init() {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!this.ctx && AudioContextClass) {
      this.ctx = new AudioContextClass({ sampleRate: 24000 });
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public async playBase64Pcm(base64Str: string, sampleRate = 24000) {
    this.stop();

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioContextClass({ sampleRate });
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    const binaryString = atob(base64Str);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    // Convert to 16-bit signed PCM
    const buffer = new Int16Array(bytes.buffer);
    
    const audioBuffer = this.ctx.createBuffer(1, buffer.length, sampleRate);
    const channelData = audioBuffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      channelData[i] = buffer[i] / 32768.0;
    }
    
    this.currentSource = this.ctx.createBufferSource();
    this.currentSource.buffer = audioBuffer;
    this.currentSource.playbackRate.value = this.playbackRate;
    
    this.currentSource.connect(this.ctx.destination);
    
    this.activeStartTime = this.ctx.currentTime;
    this.activeDuration = audioBuffer.duration;
    
    this.currentSource.start();

    return new Promise((resolve) => {
      if (this.currentSource) {
        this.currentSource.onended = () => {
          resolve(true);
        };
      } else {
        resolve(false);
      }
    });
  }

  public stop() {
    this.offsetRatio = 0;
    this.scaleRatio = 1;
    this.lastProgress = 0;
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch (e) {
        // ignore if already stopped
      }
      this.currentSource.disconnect();
      this.currentSource = null;
    }
  }

  public setSpeed(speed: number) {
    this.playbackRate = speed;
    if (this.currentSource) {
      this.currentSource.playbackRate.value = speed;
    }
  }
}

export const ttsPlayer = new AudioPlayback();
