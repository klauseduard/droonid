// Synthesised sound of what a listener on the ground would hear. Nothing here is a recording: a piston drone is a
// stack of sawtooth and square oscillators, a jet or a fighter is filtered noise. Loudness falls with distance as
// 1/r, the pitch follows the Doppler shift, and distant sound is duller. Off until the reader turns it on.
//
// The same two voices also play the short samples of the mode «Mootor». A sample shares the audio context with the
// listener on the map but leaves `on` alone, which belongs to that listener.

const C = 343;                      // speed of sound, m/s
const MAX_VOICES = 5;
const F0 = { piston: 100, small: 128 };   // firing frequency in Hz; assumptions, chosen by ear
/** The samples: how long they play, in seconds, and for each engine the level and the cutoff of a drone close by. The
 * levels give both the same A-weighted level after the compressor, measured on 23.12.2026. */
const SAMPLE = { s: 4, piston: [0.3, 2500], jet: [0.67, 2800] };

export function createSound() {
  let ctx = null, out = null, noise = null, meter = null, on = false;
  let endSample = null, rest = 0;   // the sample that plays, and the timer that suspends the context after it
  const voices = new Map();

  function open() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    out = ctx.createGain(); out.gain.value = 0.7;
    out.connect(comp); comp.connect(ctx.destination);
    meter = ctx.createAnalyser(); meter.fftSize = 2048; comp.connect(meter);
    // two seconds of brown noise, looped
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    let v = 0;
    for (let i = 0; i < d.length; i++) { v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.5; }
    return true;
  }

  function piston(f0) {
    const gain = ctx.createGain(); gain.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200;
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(257);
    for (let i = 0; i < 257; i++) curve[i] = Math.tanh(3 * (i / 128 - 1));
    shaper.curve = curve;
    const mix = ctx.createGain(); mix.gain.value = 0.8;
    // the engine's firing frequency, a slightly detuned copy that beats against it, a half-frequency square for the
    // uneven running of a two-stroke, and a weak octave
    const oscs = [['sawtooth', 1, 0.5], ['sawtooth', 1.013, 0.3], ['square', 0.5, 0.35], ['sawtooth', 2.03, 0.1]].map(([type, mult, g]) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f0 * mult;
      const og = ctx.createGain(); og.gain.value = g;
      o.connect(og); og.connect(mix); o.start();
      return { o, mult };
    });
    const lfo = ctx.createOscillator(); lfo.frequency.value = 9;
    const depth = ctx.createGain(); depth.gain.value = 0.1;
    lfo.connect(depth); depth.connect(mix.gain); lfo.start();
    mix.connect(shaper); shaper.connect(lp); lp.connect(gain); gain.connect(out);
    return {
      set(g, shift, cutoff) {
        const now = ctx.currentTime;
        gain.gain.setTargetAtTime(g, now, 0.08);
        lp.frequency.setTargetAtTime(cutoff, now, 0.1);
        for (const x of oscs) x.o.frequency.setTargetAtTime(f0 * x.mult * shift, now, 0.08);
      },
      stop() {
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        setTimeout(() => { for (const x of oscs) x.o.stop(); lfo.stop(); gain.disconnect(); }, 400);
      }
    };
  }

  function roar(base) {
    const gain = ctx.createGain(); gain.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = base;
    const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true;
    src.connect(lp); lp.connect(gain); gain.connect(out); src.start();
    return {
      set(g, shift, cutoff) {
        const now = ctx.currentTime;
        gain.gain.setTargetAtTime(g, now, 0.1);
        lp.frequency.setTargetAtTime(Math.min(4000, cutoff * shift), now, 0.1);
      },
      stop() { gain.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => { src.stop(); gain.disconnect(); }, 400); }
    };
  }

  function silence() { for (const v of voices.values()) v.stop(); voices.clear(); }

  return {
    get on() { return on; },
    /** For checks: the current output level (root mean square, 0 to 1) and the number of sounding sources. */
    level() {
      if (!meter) return { rms: 0, voices: 0, state: 'none' };
      const a = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(a);
      let sum = 0; for (const x of a) sum += x * x;
      return { rms: Math.sqrt(sum / a.length), voices: voices.size, state: ctx.state };
    },
    /** Must be called from a click: browsers start audio only on a user's action. Returns false if audio is unavailable. */
    start() { if (!ctx && !open()) return false; ctx.resume(); on = true; return true; },
    stop() { on = false; silence(); if (endSample) endSample(); if (ctx) ctx.suspend(); },
    /**
     * Play one engine, 'piston' or 'jet', for a few seconds; a sample that still plays ends first. Must be called from a
     * click. done() is called once, however the sample ends. Returns the function that ends it, or null without audio.
     */
    sample(kind, done) {
      if (endSample) endSample();
      if (!ctx && !open()) return null;
      clearTimeout(rest);
      ctx.resume();
      const [level, cutoff] = SAMPLE[kind], v = kind === 'jet' ? roar(900) : piston(F0.piston);
      v.set(level, 1, cutoff);
      const end = () => {
        if (endSample !== end) return;
        endSample = null;
        clearTimeout(timer);
        v.stop();
        // the voice fades for 400 ms; then the context rests, unless the map's listener or the next sample needs it
        rest = setTimeout(() => { if (!on && !endSample) ctx.suspend(); }, 500);
        done();
      };
      const timer = setTimeout(end, SAMPLE.s * 1000);
      endSample = end;
      return end;
    },
    /** sources: the result of heardAt(). playing: false while the run is paused, which is silence. P: the run's parameters. */
    update(sources, playing, P) {
      if (!on || !ctx) return;
      if (!playing) { silence(); return; }
      const live = new Set();
      for (const s of sources.slice(0, MAX_VOICES)) {
        const loud = s.kind === 'fighter', limit = loud ? P.fighterAudibleKm : P.audibleKm;
        const fade = Math.max(0, Math.min(1, (limit - s.km) / (limit * 0.3)));
        const g = (loud ? 1 / (1 + s.km / 2) : 0.9 / (1 + s.km / 0.4)) * fade;
        if (g < 0.002) continue;
        live.add(s.id);
        let v = voices.get(s.id);
        if (!v) { v = s.kind === 'fighter' || s.kind === 'jet' ? roar(900) : piston(F0[s.kind]); voices.set(s.id, v); }
        const shift = Math.max(0.6, Math.min(1.6, C / (C - Math.max(-300, Math.min(300, s.closingMs)))));
        const cutoff = s.kind === 'fighter' ? 250 + 1400 / (1 + s.km / 4) : s.kind === 'jet' ? 400 + 2400 / (1 + s.km / 2) : 300 + 2200 / (1 + s.km / 1.2);
        v.set(g, shift, cutoff);
      }
      for (const [id, v] of voices) if (!live.has(id)) { v.stop(); voices.delete(id); }
    }
  };
}
