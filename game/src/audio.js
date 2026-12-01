// Synthesized sound for the garden: every effect is a few WebAudio
// oscillators, so the game ships no audio files and makes no network request.
// The context starts on the first user gesture; before that every call is a
// silent no-op, and M toggles mute.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (ctx) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.25;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, start, duration, type, volume) {
    if (muted || !ensure()) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + duration + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    plant() {
      tone(220, 0, 0.12, 'sine', 0.5);
      tone(330, 0.06, 0.14, 'sine', 0.4);
    },
    water() {
      tone(520, 0, 0.1, 'sine', 0.25);
      tone(440, 0.08, 0.1, 'sine', 0.25);
      tone(360, 0.16, 0.16, 'sine', 0.25);
    },
    harvest() {
      tone(523, 0, 0.1, 'triangle', 0.5);
      tone(659, 0.08, 0.1, 'triangle', 0.5);
      tone(784, 0.16, 0.18, 'triangle', 0.5);
    },
    coin() {
      tone(988, 0, 0.12, 'sine', 0.35);
      tone(1319, 0.07, 0.16, 'sine', 0.3);
    },
    error() {
      tone(140, 0, 0.16, 'square', 0.2);
    },
    dayEnd() {
      tone(392, 0, 0.12, 'triangle', 0.4);
      tone(494, 0.1, 0.12, 'triangle', 0.4);
      tone(587, 0.2, 0.2, 'triangle', 0.4);
    },
    shoo() {
      tone(700, 0, 0.07, 'square', 0.2);
      tone(900, 0.06, 0.07, 'square', 0.2);
    },
  };
}
