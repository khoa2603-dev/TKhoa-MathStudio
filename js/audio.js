/**
 * UI Micro-sounds Manager for TKhoa's MathStudio
 * Synthesizes premium, Apple-like sounds using the Web Audio API.
 */
window.MathStudioAudio = (function() {
    let audioCtx = null;
    let enabled = localStorage.getItem('nt-audio-enabled') !== 'false';
    let lampAudioBuffer = null;
    let preloadedAudio = null;

    try {
        preloadedAudio = new Audio('./assets/audio/klik-lamp.mp3');
        preloadedAudio.preload = 'auto';
    } catch(e) {}

    function initCtx() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        if (!lampAudioBuffer && typeof fetch !== 'undefined') {
            fetch('./assets/audio/klik-lamp.mp3')
                .then(r => r.arrayBuffer())
                .then(buf => audioCtx.decodeAudioData(buf))
                .then(decoded => { lampAudioBuffer = decoded; })
                .catch(() => {});
        }
    }

    return {
        setEnabled: function(val) {
            enabled = val;
            localStorage.setItem('nt-audio-enabled', val);
        },
        isEnabled: function() {
            return enabled;
        },
        tick: function() {
            if (!enabled) return;
            initCtx();
            const bufferSize = audioCtx.sampleRate * 0.02; // 20ms
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.003));
            }
            const noiseSource = audioCtx.createBufferSource();
            noiseSource.buffer = buffer;
            
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 4000;
            filter.Q.value = 1.0;

            const gain = audioCtx.createGain();
            gain.gain.value = 0.4;

            noiseSource.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);
            noiseSource.start();
        },
        
        switchClick: function(isOn = true) {
            if (!enabled) return;
            initCtx();

            // Zero-latency instant playback via Web Audio API AudioBuffer
            if (audioCtx && lampAudioBuffer) {
                try {
                    const source = audioCtx.createBufferSource();
                    source.buffer = lampAudioBuffer;
                    const gain = audioCtx.createGain();
                    gain.gain.value = 0.9;
                    source.connect(gain);
                    gain.connect(audioCtx.destination);
                    source.start(0);
                    return;
                } catch(e) {}
            }

            // Fast fallback to preloaded HTML5 Audio Element
            try {
                if (preloadedAudio) {
                    const clone = preloadedAudio.cloneNode();
                    clone.volume = 0.85;
                    const p = clone.play();
                    if (p !== undefined) {
                        p.catch(() => triggerSynthesizedClick(isOn));
                    }
                    return;
                }
            } catch(e) {}

            triggerSynthesizedClick(isOn);

            function triggerSynthesizedClick(on) {
                try {
                    initCtx();
                    const now = audioCtx.currentTime;
                    function triggerSnap(time, freq, volume, decaySec) {
                        const sampleRate = audioCtx.sampleRate;
                        const bufferSize = Math.max(1, Math.floor(sampleRate * decaySec));
                        const buffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
                        const data = buffer.getChannelData(0);
                        for (let i = 0; i < bufferSize; i++) {
                            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.002));
                        }
                        const noiseSource = audioCtx.createBufferSource();
                        noiseSource.buffer = buffer;
                        const bandpass = audioCtx.createBiquadFilter();
                        bandpass.type = 'bandpass';
                        bandpass.frequency.setValueAtTime(freq, time);
                        bandpass.Q.setValueAtTime(3.2, time);
                        const gain = audioCtx.createGain();
                        gain.gain.setValueAtTime(volume, time);
                        gain.gain.exponentialRampToValueAtTime(0.0001, time + decaySec);
                        noiseSource.connect(bandpass);
                        bandpass.connect(gain);
                        gain.connect(audioCtx.destination);
                        noiseSource.start(time);
                        noiseSource.stop(time + decaySec);
                    }
                    triggerSnap(now, on ? 4600 : 3900, 0.3, 0.015);
                    triggerSnap(now + 0.015, on ? 3500 : 2800, 0.48, 0.025);
                } catch(err) {}
            }
        },
        
        success: function() {
            if (!enabled) return;
            initCtx();
            
            // Premium double-chime (A5 then C#6)
            function playChime(freq, delay) {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
                
                // Soft attack, long release
                gain.gain.setValueAtTime(0, audioCtx.currentTime + delay);
                gain.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + delay + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + 0.8);
                
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(audioCtx.currentTime + delay);
                osc.stop(audioCtx.currentTime + delay + 1.0);
            }
            
            playChime(880, 0);
            playChime(1108.73, 0.12);
        },
        
        error: function() {
            if (!enabled) return;
            initCtx();
            
            // Soft double buzz
            function playBuzz(freq, delay) {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sawtooth';
                
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
                
                gain.gain.setValueAtTime(0, audioCtx.currentTime + delay);
                gain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + delay + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + 0.2);
                
                // Add a lowpass filter to make it soft and not harsh
                const filter = audioCtx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 600;
                
                osc.connect(filter);
                filter.connect(gain);
                gain.connect(audioCtx.destination);
                
                osc.start(audioCtx.currentTime + delay);
                osc.stop(audioCtx.currentTime + delay + 0.25);
            }
            
            playBuzz(200, 0);
            playBuzz(150, 0.15);
        },
        
        toggle: function() {
            enabled = !enabled;
            return enabled;
        },
        
        attachToDOM: function() {
            // Attach tick sound to interactive elements globally
            document.addEventListener('mousedown', function(e) {
                // Find nearest interactive ancestor
                const target = e.target.closest('button, a, .nt-btn, .nt-nav-item, .auth-switch-btn, select, input[type="radio"], input[type="checkbox"], .toggle-btn');
                if (target) {
                    window.MathStudioAudio.tick();
                }
            });
        }
    };
})();

// Initialize globally
document.addEventListener('DOMContentLoaded', () => {
    // AudioContext needs a user gesture to unlock on many modern browsers.
    // The attachToDOM covers mousedown, so it implicitly unlocks it on first click!
    window.MathStudioAudio.attachToDOM();
});
