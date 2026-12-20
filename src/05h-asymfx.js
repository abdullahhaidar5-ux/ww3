/* ===== WW3 RTS — Asymmetric Visual FX & Pre-Allocated Object Pools (05h-asymfx.js) =====
   Zero per-frame material or geometry allocations; renders context-aware Living War Radio cues. */

const ASYM_FX = {
  radT: { whisper: 0, static: 0, cheer: 0 }
};

if (typeof FXH === 'object' && FXH) {
  FXH.asymrad = (a) => {
    const mode = a && a[0], tm = a && a[3];
    if (typeof ME !== 'undefined' && tm !== ME) return;
    if (typeof AU === 'undefined' || !AU || !AU.ctx || typeof auOn !== 'function' || !auOn()) return;
    const now = performance.now();
    if (now - (ASYM_FX.radT[mode] || 0) < 4200) return;
    ASYM_FX.radT[mode] = now;
    // Trigger subtle radio tone cue for whisper (lowpass hush) / static (bandpass burst) / cheer
    try {
      const c = AU.ctx, g = c.createGain(), f = c.createBiquadFilter(), o = c.createOscillator();
      if (mode === 'whisper') {
        f.type = 'lowpass'; f.frequency.value = 380; o.type = 'triangle'; o.frequency.value = 110; g.gain.value = 0.015;
      } else if (mode === 'static') {
        f.type = 'bandpass'; f.frequency.value = 1750; o.type = 'sawtooth'; o.frequency.value = 420; g.gain.value = 0.018;
      } else {
        f.type = 'highpass'; f.frequency.value = 600; o.type = 'sine'; o.frequency.value = 520; g.gain.value = 0.02;
      }
      o.connect(f); f.connect(g); g.connect(AU.vox || c.destination);
      const t0 = c.currentTime;
      g.gain.setValueAtTime(g.gain.value, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      o.start(t0); o.stop(t0 + 0.15);
    } catch (_) {}
  };
}
