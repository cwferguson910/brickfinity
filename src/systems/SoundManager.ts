import Phaser from 'phaser';

/**
 * SoundManager
 * Centralized audio management with volume control
 */
export default class SoundManager {
  private scene: Phaser.Scene;
  private sfxVolume: number = 0.7;
  private musicVolume: number = 0.5;
  private musicEnabled: boolean = true;
  private sfxEnabled: boolean = true;

  // Sound keys
  private static readonly SOUNDS = {
    // UI
    UI_CLICK: 'ui_click',
    UI_SELECT: 'ui_select',

    // Gameplay
    BALL_LAUNCH: 'ball_launch',
    BALL_BOUNCE: 'ball_bounce',
    BRICK_HIT: 'brick_hit',
    BRICK_DESTROY: 'brick_destroy',
    PICKUP_COLLECT: 'pickup_collect',
    EXPLOSION: 'explosion',

    // Special
    UPGRADE_SELECT: 'upgrade_select',
    CHECKPOINT_PASS: 'checkpoint_pass',
    CHECKPOINT_FAIL: 'checkpoint_fail',
    BOSS_HIT: 'boss_hit',
    BOSS_DESTROY: 'boss_destroy',

    // Music
    MUSIC_MENU: 'music_menu',
    MUSIC_BIOME_1: 'music_biome_1',
    MUSIC_BIOME_2: 'music_biome_2',
    MUSIC_BIOME_3: 'music_biome_3',
    MUSIC_BOSS: 'music_boss',
  };

  private currentMusic: Phaser.Sound.BaseSound | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // Load volume settings from localStorage
    const savedSfxVolume = localStorage.getItem('sfx_volume');
    const savedMusicVolume = localStorage.getItem('music_volume');

    if (savedSfxVolume) this.sfxVolume = parseFloat(savedSfxVolume);
    if (savedMusicVolume) this.musicVolume = parseFloat(savedMusicVolume);
  }

  /**
   * Create simple sound effects using Web Audio API oscillators
   * This allows us to have sounds without external files
   */
  static createPlaceholderSounds(scene: Phaser.Scene): void {
    // For now, we'll use Phaser's ability to play sounds
    // In production, you'd load actual audio files here
    // scene.load.audio('sound_key', 'path/to/sound.mp3');
  }

  /**
   * Play a sound effect
   */
  playSfx(soundKey: string, volume: number = 1.0): void {
    if (!this.sfxEnabled) return;

    try {
      // Check if sound exists
      if (this.scene.sound.get(soundKey)) {
        this.scene.sound.play(soundKey, {
          volume: this.sfxVolume * volume,
        });
      } else {
        // Create a simple beep as placeholder
        this.playPlaceholderSound(soundKey);
      }
    } catch (error) {
      console.warn(`Failed to play sound: ${soundKey}`, error);
    }
  }

  /**
   * Create placeholder sounds using oscillators
   */
  private playPlaceholderSound(soundKey: string): void {
    if (typeof AudioContext === 'undefined' && typeof (window as any).webkitAudioContext === 'undefined') {
      return; // No audio support
    }

    const audioContext = new (AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Different frequencies for different sounds
    const soundMap: Record<string, { freq: number; type: OscillatorType; duration: number }> = {
      [SoundManager.SOUNDS.BALL_LAUNCH]: { freq: 440, type: 'sine', duration: 0.1 },
      [SoundManager.SOUNDS.BALL_BOUNCE]: { freq: 220, type: 'sine', duration: 0.05 },
      [SoundManager.SOUNDS.BRICK_HIT]: { freq: 330, type: 'square', duration: 0.08 },
      [SoundManager.SOUNDS.BRICK_DESTROY]: { freq: 880, type: 'sawtooth', duration: 0.15 },
      [SoundManager.SOUNDS.PICKUP_COLLECT]: { freq: 660, type: 'sine', duration: 0.12 },
      [SoundManager.SOUNDS.EXPLOSION]: { freq: 110, type: 'sawtooth', duration: 0.2 },
      [SoundManager.SOUNDS.UI_CLICK]: { freq: 550, type: 'sine', duration: 0.05 },
      [SoundManager.SOUNDS.UI_SELECT]: { freq: 660, type: 'sine', duration: 0.08 },
      [SoundManager.SOUNDS.UPGRADE_SELECT]: { freq: 770, type: 'triangle', duration: 0.15 },
      [SoundManager.SOUNDS.CHECKPOINT_PASS]: { freq: 880, type: 'sine', duration: 0.3 },
      [SoundManager.SOUNDS.CHECKPOINT_FAIL]: { freq: 220, type: 'sawtooth', duration: 0.4 },
      [SoundManager.SOUNDS.BOSS_HIT]: { freq: 440, type: 'square', duration: 0.12 },
      [SoundManager.SOUNDS.BOSS_DESTROY]: { freq: 990, type: 'sawtooth', duration: 0.4 },
    };

    const soundConfig = soundMap[soundKey] || { freq: 440, type: 'sine' as OscillatorType, duration: 0.1 };

    oscillator.frequency.value = soundConfig.freq;
    oscillator.type = soundConfig.type;

    // Envelope
    gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + soundConfig.duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + soundConfig.duration);
  }

  /**
   * Play music
   */
  playMusic(musicKey: string, loop: boolean = true): void {
    if (!this.musicEnabled) return;

    // Stop current music
    if (this.currentMusic) {
      this.currentMusic.stop();
    }

    try {
      if (this.scene.sound.get(musicKey)) {
        this.currentMusic = this.scene.sound.play(musicKey, {
          volume: this.musicVolume,
          loop,
        });
      }
    } catch (error) {
      console.warn(`Failed to play music: ${musicKey}`, error);
    }
  }

  /**
   * Stop current music
   */
  stopMusic(): void {
    if (this.currentMusic) {
      this.currentMusic.stop();
      this.currentMusic = null;
    }
  }

  /**
   * Fade music in
   */
  fadeMusicIn(musicKey: string, duration: number = 1000): void {
    if (!this.musicEnabled) return;

    if (this.currentMusic) {
      this.currentMusic.stop();
    }

    try {
      if (this.scene.sound.get(musicKey)) {
        this.currentMusic = this.scene.sound.play(musicKey, {
          volume: 0,
          loop: true,
        });

        this.scene.tweens.add({
          targets: this.currentMusic,
          volume: this.musicVolume,
          duration,
          ease: 'Linear',
        });
      }
    } catch (error) {
      console.warn(`Failed to fade in music: ${musicKey}`, error);
    }
  }

  /**
   * Set SFX volume
   */
  setSfxVolume(volume: number): void {
    this.sfxVolume = Phaser.Math.Clamp(volume, 0, 1);
    localStorage.setItem('sfx_volume', String(this.sfxVolume));
  }

  /**
   * Set music volume
   */
  setMusicVolume(volume: number): void {
    this.musicVolume = Phaser.Math.Clamp(volume, 0, 1);
    localStorage.setItem('music_volume', String(this.musicVolume));

    if (this.currentMusic) {
      this.currentMusic.setVolume(this.musicVolume);
    }
  }

  /**
   * Toggle SFX
   */
  toggleSfx(): boolean {
    this.sfxEnabled = !this.sfxEnabled;
    return this.sfxEnabled;
  }

  /**
   * Toggle music
   */
  toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;

    if (!this.musicEnabled && this.currentMusic) {
      this.currentMusic.stop();
    }

    return this.musicEnabled;
  }

  /**
   * Get sound keys
   */
  static getSoundKeys() {
    return SoundManager.SOUNDS;
  }
}
