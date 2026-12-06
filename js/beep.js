// Bip de fin de repos (Web Audio). Sur iPhone, le son doit être « débloqué »
// par un toucher : on appelle unlock() quand je valide une série.
// Remarque : en mode silencieux, l'iPhone coupe ce bip.

let ctx = null;

export function unlock() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    // Un son vide et très court suffit à autoriser les sons suivants.
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b; s.connect(ctx.destination); s.start(0);
  } catch { /* pas de son disponible */ }
}

export function beep() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + 0.02;
    [0, 0.22, 0.44].forEach((d, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = i === 2 ? 1320 : 880;
      g.gain.setValueAtTime(0.0001, t0 + d);
      g.gain.exponentialRampToValueAtTime(0.5, t0 + d + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + (i === 2 ? 0.35 : 0.15));
      o.connect(g); g.connect(ctx.destination);
      o.start(t0 + d); o.stop(t0 + d + 0.4);
    });
  } catch { /* pas de son disponible */ }
}
