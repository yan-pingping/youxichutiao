// 音频管理类 - 劫难重生风格
class AudioManager {
    constructor() {
        this.sounds = {};
        this.muted = false;
        this.volume = 0.5;
        this.audioContext = null;
    }
    
    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }
    
    // 生成音效 - 劫难重生风格
    generateSound(type) {
        if (!this.audioContext) return null;
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        switch(type) {
            case 'shoot':
                // 充满力量的射击声
                this.playResonantSound(400, 200, 0.08, 'sawtooth', 0.08);
                break;
                
            case 'enemyShoot':
                // 低沉的敌人射击声
                this.playResonantSound(150, 80, 0.12, 'sawtooth', 0.06);
                break;
                
            case 'explosion':
                // 混乱的爆炸声
                this.playExplosionSound(300, 0.4);
                break;
                
            case 'bossExplosion':
                // 震撼的BOSS爆炸 - 重获新生的感觉
                this.playRebirthSound(600, 0.8);
                break;
                
            case 'powerUp':
                // 收获道具的喜悦声
                this.playAscendingSound([523, 659, 784, 1047], 0.1, 'sine', 0.12);
                break;
                
            case 'damage':
                // 受伤的痛苦声
                this.playResonantSound(200, 60, 0.15, 'square', 0.1);
                break;
                
            case 'bossPhase':
                // BOSS阶段变化 - 神秘的觉醒声
                this.playMysteriousSound(300, 800, 0.5);
                break;
                
            case 'bossAttack':
                // BOSS攻击警告声
                this.playDissonantSound(100, 0.15);
                break;
                
            case 'gameStart':
                // 游戏开始 - 重生的黎明
                this.playRebirthSound(200, 1.2);
                break;
                
            case 'gameOver':
                // 游戏结束 - 悲壮的终章
                this.playTragicSound([440, 392, 349, 294], 0.4);
                break;
                
            case 'ultimate':
                // 必杀技 - 毁灭与重生
                this.playUltimateSound(500, 1.0);
                break;
        }
    }
    
    // 共鸣音效
    playResonantSound(startFreq, endFreq, duration, type, volume) {
        const ctx = this.audioContext;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
        
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration);
    }
    
    // 爆炸音效
    playExplosionSound(volume, duration) {
        const ctx = this.audioContext;
        
        // 白噪声
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
        }
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(volume, ctx.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + duration);
        
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        
        noise.start(ctx.currentTime);
        noise.stop(ctx.currentTime + duration);
    }
    
    // 重生音效 - 从低沉到高亢
    playRebirthSound(startFreq, duration) {
        const ctx = this.audioContext;
        
        // 第一阶段：低沉的呻吟
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(startFreq * 0.3, ctx.currentTime);
        osc1.frequency.linearRampToValueAtTime(startFreq, ctx.currentTime + duration * 0.3);
        osc1.frequency.exponentialRampToValueAtTime(startFreq * 2, ctx.currentTime + duration * 0.8);
        osc1.frequency.exponentialRampToValueAtTime(startFreq * 3, ctx.currentTime + duration);
        
        gain1.gain.setValueAtTime(0.2, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        
        osc1.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + duration);
        
        // 第二阶段：明亮的泛音
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(startFreq * 2, ctx.currentTime + duration * 0.5);
        osc2.frequency.linearRampToValueAtTime(startFreq * 4, ctx.currentTime + duration);
        
        gain2.gain.setValueAtTime(0, ctx.currentTime + duration * 0.5);
        gain2.gain.linearRampToValueAtTime(0.15, ctx.currentTime + duration * 0.7);
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        
        osc2.start(ctx.currentTime + duration * 0.5);
        osc2.stop(ctx.currentTime + duration);
    }
    
    // 上行音阶
    playAscendingSound(freqs, noteDuration, type, volume) {
        const ctx = this.audioContext;
        
        freqs.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * noteDuration);
            
            gain.gain.setValueAtTime(0, ctx.currentTime + i * noteDuration);
            gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + i * noteDuration + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (i + 1) * noteDuration);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start(ctx.currentTime + i * noteDuration);
            osc.stop(ctx.currentTime + (i + 1) * noteDuration);
        });
    }
    
    // 神秘音效
    playMysteriousSound(startFreq, endFreq, duration) {
        const ctx = this.audioContext;
        
        // 两个振荡器产生拍频
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc1.type = 'sine';
        osc2.type = 'sine';
        
        osc1.frequency.setValueAtTime(startFreq, ctx.currentTime);
        osc2.frequency.setValueAtTime(startFreq * 1.05, ctx.currentTime);
        
        osc1.frequency.linearRampToValueAtTime(endFreq, ctx.currentTime + duration);
        osc2.frequency.linearRampToValueAtTime(endFreq * 1.05, ctx.currentTime + duration);
        
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + duration * 0.3);
        gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + duration * 0.7);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        
        osc1.start(ctx.currentTime);
        osc2.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + duration);
        osc2.stop(ctx.currentTime + duration);
    }
    
    // 不和谐音效
    playDissonantSound(freq, duration) {
        const ctx = this.audioContext;
        
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc1.type = 'square';
        osc2.type = 'square';
        
        osc1.frequency.setValueAtTime(freq, ctx.currentTime);
        osc2.frequency.setValueAtTime(freq * 1.5, ctx.currentTime);
        
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        
        osc1.start(ctx.currentTime);
        osc2.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + duration);
        osc2.stop(ctx.currentTime + duration);
    }
    
    // 悲壮音效
    playTragicSound(freqs, noteDuration) {
        const ctx = this.audioContext;
        
        freqs.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * noteDuration);
            
            gain.gain.setValueAtTime(0, ctx.currentTime + i * noteDuration);
            gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * noteDuration + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (i + 1) * noteDuration);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start(ctx.currentTime + i * noteDuration);
            osc.stop(ctx.currentTime + (i + 1) * noteDuration);
        });
    }
    
    // 必杀技音效
    playUltimateSound(maxFreq, duration) {
        const ctx = this.audioContext;
        
        // 上升的觉醒音效
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(50, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(maxFreq, ctx.currentTime + duration * 0.6);
        osc.frequency.linearRampToValueAtTime(maxFreq * 2, ctx.currentTime + duration);
        
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration);
        
        // 泛音
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(maxFreq, ctx.currentTime + duration * 0.7);
        osc2.frequency.linearRampToValueAtTime(maxFreq * 2, ctx.currentTime + duration);
        
        gain2.gain.setValueAtTime(0, ctx.currentTime + duration * 0.7);
        gain2.gain.linearRampToValueAtTime(0.15, ctx.currentTime + duration * 0.85);
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        
        osc2.start(ctx.currentTime + duration * 0.7);
        osc2.stop(ctx.currentTime + duration);
    }
    
    // 播放音效
    play(name) {
        if (this.muted) return;
        
        if (!this.audioContext) {
            this.init();
        }
        
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        this.generateSound(name);
    }
    
    setVolume(value) {
        this.volume = Math.max(0, Math.min(1, value));
    }
    
    toggleMute() {
        this.muted = !this.muted;
    }
}

const audio = new AudioManager();