'use strict';

/* =========================================================
   Breathe — guided breathing with sound
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('breathe.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('breathe.' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

const DEFAULT_SETTINGS = { chime: true, voice: true, breath: true, ticks: false, vibrate: true, ambient: 'off', volume: 0.8 };
const settings = Object.assign({}, DEFAULT_SETTINGS, store.get('settings', {}));
const saveSettings = () => store.set('settings', settings);

/* ---------- Techniques ---------- */
const SAY = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out', rest: 'Hold', hum: 'Hum' };
const SHORT = { in: 'In', hold: 'Hold', out: 'Out', rest: 'Hold', hum: 'Hum' };
const ph = (type, secs, label, hint, x = {}) => ({ type, secs, label, hint, say: x.say || SAY[type], side: x.side || null });

const TECHNIQUES = [
  {
    id: 'box', name: 'Box Breathing', tag: 'Calm & focus', color: '#5eead4', visual: 'box',
    best: 'Stress, anxiety, getting focused before a task',
    about: 'A simple four-part pacing method: inhale, hold, exhale and hold empty, each for the same count. It helps calm your nervous system and sharpen focus.',
    ready: 'Sit upright and let your shoulders drop.',
    steps: [
      'Sit upright with your feet flat and shoulders relaxed.',
      'Breathe in slowly through your nose for 4 counts.',
      'Hold with your lungs full for 4 counts.',
      'Breathe out slowly for 4 counts.',
      'Hold with your lungs empty for 4 counts, then repeat.',
    ],
    params: [{ key: 'count', label: 'Count per side', min: 3, max: 8, step: 1, def: 4, fmt: v => `${v} seconds` }],
    session: { unit: 'min', options: [1, 2, 3, 5, 10], def: 3 },
    build: p => [
      ph('in', p.count, 'Breathe in', 'Slowly through your nose'),
      ph('hold', p.count, 'Hold', 'Lungs full, keep your body soft'),
      ph('out', p.count, 'Breathe out', 'Slow and steady, empty fully'),
      ph('rest', p.count, 'Hold', 'Lungs empty, stay still and calm'),
    ],
  },
  {
    id: '478', name: '4-7-8 Breathing', tag: 'Wind down for sleep', color: '#a78bfa', visual: 'orb',
    best: 'Falling asleep, winding down, racing thoughts',
    about: 'Inhale quietly through your nose for 4, hold for 7, and exhale through your mouth for 8. Do up to 4 rounds to wind down before sleep.',
    ready: 'Rest the tip of your tongue just behind your upper front teeth.',
    steps: [
      'Breathe out completely through your mouth.',
      'Close your mouth and inhale quietly through your nose for 4 counts.',
      'Hold your breath for 7 counts.',
      'Exhale through your mouth with a soft "whoosh" for 8 counts.',
      'That is one round. Repeat for up to 4 rounds.',
    ],
    caution: 'New to this? Keep to 4 rounds. If you feel lightheaded, stop and breathe normally.',
    params: [{ key: 'speed', label: 'Count speed', min: 0.6, max: 1.2, step: 0.1, def: 1, fmt: v => `${(+v).toFixed(1)} s per count`, note: 'Faster counts make the long hold easier while you learn. The 4-7-8 ratio stays the same.' }],
    session: { unit: 'rounds', options: [2, 3, 4, 6, 8], def: 4 },
    build: p => [
      ph('in', 4 * p.speed, 'Breathe in', 'Quietly through your nose'),
      ph('hold', 7 * p.speed, 'Hold', 'Gently, without strain'),
      ph('out', 8 * p.speed, 'Breathe out', 'Through your mouth: "whoosh"'),
    ],
  },
  {
    id: 'belly', name: 'Belly Breathing', tag: 'Diaphragmatic', color: '#fbbf24', visual: 'orb',
    best: 'Everyday stress, tension, learning to breathe deeply',
    about: 'Place one hand on your chest and one on your belly. Breathe in through your nose so your belly rises while your chest stays fairly still, then exhale slowly.',
    ready: 'One hand on your chest, one hand on your belly.',
    steps: [
      'Sit or lie down comfortably.',
      'Place one hand on your chest and the other on your belly.',
      'Breathe in through your nose. Your belly pushes your hand out while your chest hand stays still.',
      'Breathe out slowly and feel your belly fall.',
    ],
    params: [
      { key: 'inh', label: 'Inhale', min: 3, max: 6, step: 1, def: 4, fmt: v => `${v} s` },
      { key: 'exh', label: 'Exhale', min: 4, max: 10, step: 1, def: 6, fmt: v => `${v} s` },
    ],
    session: { unit: 'min', options: [2, 3, 5, 10, 15], def: 5 },
    build: p => [
      ph('in', p.inh, 'Breathe in', 'Belly rises, chest stays still'),
      ph('out', p.exh, 'Breathe out', 'Slowly, let your belly fall'),
    ],
  },
  {
    id: 'pursed', name: 'Pursed-Lip Breathing', tag: 'Slow a fast breath', color: '#f472b6', visual: 'orb',
    best: 'Shortness of breath, slowing fast breathing',
    about: 'Inhale through your nose for about 2 counts, then exhale slowly through pursed lips for 4 or more counts to ease shortness of breath and slow fast breathing.',
    ready: 'Relax your neck and shoulders.',
    steps: [
      'Relax your neck and shoulders.',
      'Breathe in through your nose for about 2 counts, mouth closed.',
      'Purse your lips as if you were about to whistle or gently blow out a candle.',
      'Breathe out slowly through your lips for 4 counts or more.',
    ],
    caution: 'If breathlessness is severe, sudden or new, get medical help.',
    params: [
      { key: 'inh', label: 'Inhale', min: 2, max: 4, step: 1, def: 2, fmt: v => `${v} s` },
      { key: 'exh', label: 'Exhale', min: 4, max: 8, step: 1, def: 4, fmt: v => `${v} s` },
    ],
    session: { unit: 'min', options: [1, 2, 3, 5, 10], def: 3 },
    build: p => [
      ph('in', p.inh, 'Breathe in', 'Through your nose'),
      ph('out', p.exh, 'Breathe out', 'Slowly through pursed lips', { say: 'Out, slowly' }),
    ],
  },
  {
    id: 'nostril', name: 'Alternate Nostril', tag: 'Nadi Shodhana · Anulom Vilom', color: '#60a5fa', visual: 'nostril',
    best: 'Calm focus, balance, before meditation',
    about: 'Gently close one nostril at a time while you inhale and exhale through the other, in a steady cycle that supports calm focus. The sound moves to the side you breathe through.',
    ready: 'Right hand up: your thumb closes the right nostril, your ring finger the left.',
    steps: [
      'Sit tall and bring your right hand to your nose.',
      'Close your right nostril with your thumb. Breathe in through the left.',
      'Close the left with your ring finger, open the right, and breathe out through the right.',
      'Breathe in through the right.',
      'Close the right, open the left, and breathe out through the left. That is one round.',
    ],
    params: [
      { key: 'count', label: 'Count per breath', min: 3, max: 8, step: 1, def: 4, fmt: v => `${v} s` },
      { key: 'holds', label: 'Gentle hold after each inhale', type: 'toggle', def: false, note: 'For experienced practice. Close both nostrils for the hold.' },
    ],
    session: { unit: 'min', options: [2, 3, 5, 10], def: 5 },
    build: p => {
      const c = p.count, hold = () => ph('hold', c, 'Hold', 'Both nostrils gently closed');
      return [
        ph('in', c, 'Inhale left', 'Thumb closes the right nostril', { side: 'L', say: 'In, left' }),
        ...(p.holds ? [hold()] : []),
        ph('out', c, 'Exhale right', 'Open right, close left', { side: 'R', say: 'Out, right' }),
        ph('in', c, 'Inhale right', 'Keep the left closed', { side: 'R', say: 'In, right' }),
        ...(p.holds ? [hold()] : []),
        ph('out', c, 'Exhale left', 'Open left, close right', { side: 'L', say: 'Out, left' }),
      ];
    },
  },
  {
    id: 'bhramari', name: 'Humming Bee Breath', tag: 'Bhramari', color: '#fb923c', visual: 'hum',
    best: 'Quieting the mind, irritation, before sleep',
    about: 'Inhale softly, then exhale with a steady low hum to create a calming vibration. A soft hum tone plays so you can hum along.',
    ready: 'Close your eyes. You can gently cover your ears with your thumbs.',
    steps: [
      'Sit comfortably and close your eyes.',
      'If you like, gently press the cartilage of your ears closed with your thumbs or index fingers.',
      'Inhale softly through your nose.',
      'Exhale slowly while making a steady, low "mmm" hum with your lips closed.',
      'Feel the vibration in your face and head.',
    ],
    params: [
      { key: 'inh', label: 'Inhale', min: 3, max: 6, step: 1, def: 4, fmt: v => `${v} s` },
      { key: 'hum', label: 'Hum', min: 5, max: 12, step: 1, def: 8, fmt: v => `${v} s` },
    ],
    session: { unit: 'min', options: [1, 2, 3, 5, 10], def: 3 },
    build: p => [
      ph('in', p.inh, 'Breathe in', 'Softly through your nose'),
      ph('hum', p.hum, 'Hum', 'Lips closed, a steady low "mmm"'),
    ],
  },
  {
    id: 'resonant', name: 'Resonant Breathing', tag: 'Coherent breathing', color: '#34d399', visual: 'orb',
    best: 'Steadying your heart rate, daily practice',
    about: 'Breathe slowly in through your nose and out through your mouth at about 4.5 to 7 breaths per minute. This steadies your rhythm and supports heart rate variability.',
    ready: 'Let your breath be smooth and unforced.',
    steps: [
      'Sit or lie down and relax your jaw.',
      'Breathe in slowly through your nose, filling your belly then chest.',
      'Breathe out gently through your mouth for the same length.',
      'Keep the breath smooth, with no pauses at the top or bottom.',
    ],
    params: [{ key: 'bpm', label: 'Pace', min: 4.5, max: 7, step: 0.5, def: 5.5, fmt: v => `${v} breaths/min · ${(30 / v).toFixed(1)} s in / out` }],
    session: { unit: 'min', options: [3, 5, 10, 15, 20], def: 5 },
    build: p => [
      ph('in', 30 / p.bpm, 'Breathe in', 'Slowly through your nose'),
      ph('out', 30 / p.bpm, 'Breathe out', 'Gently through your mouth'),
    ],
  },
];
const byId = id => TECHNIQUES.find(t => t.id === id);

function paramsFor(t) {
  const saved = store.get('params.' + t.id, {});
  const p = {};
  t.params.forEach(d => { p[d.key] = saved[d.key] ?? d.def; });
  return p;
}
const lengthFor = t => store.get('len.' + t.id, t.session.def);
const cycleLen = phases => phases.reduce((a, p) => a + p.secs, 0);
const fmtS = s => (Math.abs(s - Math.round(s)) < 0.05 ? String(Math.round(s)) : s.toFixed(1));
const chipLabel = p => (p.side ? (p.side === 'L' ? 'Left ' : 'Right ') : '') + (p.side ? SHORT[p.type].toLowerCase() : SHORT[p.type]) + ' ' + fmtS(p.secs);
const chips = (phases, cls = '') => phases.map((p, i) => `<span class="chip t-${p.type} ${cls}" data-i="${i}">${chipLabel(p)}</span>`).join('');
const clock = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function cyclesFor(t, phases, len) {
  if (t.session.unit === 'rounds') return len;
  return Math.max(1, Math.round((len * 60) / cycleLen(phases)));
}

/* ---------- Icons ---------- */
const I = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.7L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  warn: '⚠️',
};

/* =========================================================
   Sound engine (Web Audio, no files needed)
   ========================================================= */
const Sound = (() => {
  let ctx = null, master, pink, brown, breath, hum, amb = null;

  function makeNoise(kind) {
    const len = ctx.sampleRate * 6, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'pink') {
        b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852;
        b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926;
      } else { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
    }
    return buf;
  }
  const loop = buf => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; return s; };

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = settings.volume;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
      master.connect(comp); comp.connect(ctx.destination);
      pink = makeNoise('pink'); brown = makeNoise('brown');

      // Breath "air" sound: pink noise -> bandpass -> gain -> pan
      const src = loop(pink), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = 'bandpass'; bp.Q.value = .7; bp.frequency.value = 700; g.gain.value = 0;
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      src.connect(bp); bp.connect(g);
      if (pan) { g.connect(pan); pan.connect(master); } else g.connect(master);
      src.start();
      breath = { bp, g, pan };

      // Hum drone for Bhramari
      const hg = ctx.createGain(), lp = ctx.createBiquadFilter();
      hg.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 480; lp.Q.value = 1.2;
      [[130.81, 'sawtooth', .5], [131.6, 'triangle', .6], [65.4, 'sine', .8]].forEach(([f, type, a]) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = type; o.frequency.value = f; og.gain.value = a; o.connect(og); og.connect(lp); o.start();
      });
      const trem = ctx.createOscillator(), tg = ctx.createGain(), hv = ctx.createGain();
      trem.frequency.value = 5.5; tg.gain.value = .12; hv.gain.value = 1;
      trem.connect(tg); tg.connect(hv.gain); trem.start();
      lp.connect(hv); hv.connect(hg); hg.connect(master);
      hum = { g: hg };
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Soft singing-bowl note
  function note(freq, when, amp, decay) {
    const partials = [[1, 1], [2.01, .32], [2.98, .12], [4.16, .05]];
    partials.forEach(([r, a], i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), d = decay / (1 + i * .9);
      o.type = 'sine'; o.frequency.value = freq * r;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(amp * a, when + .02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + d);
      o.connect(g); g.connect(master); o.start(when); o.stop(when + d + .05);
    });
  }

  function cue(type) {
    if (!ensure()) return;
    const t = ctx.currentTime + .01;
    switch (type) {
      case 'in': note(392, t, .2, 2.2); note(587.33, t + .16, .22, 2.8); break;        // rising: G4 -> D5
      case 'out': case 'hum': note(587.33, t, .18, 2.2); note(392, t + .16, .22, 3); break; // falling: D5 -> G4
      case 'hold': note(783.99, t, .09, 1.8); break;                                     // soft high ping
      case 'rest': note(523.25, t, .09, 1.8); break;                                     // soft mid ping
      case 'end': [392, 493.88, 587.33, 783.99].forEach((f, i) => note(f, t + i * .22, .16, 5)); break;
    }
  }

  function tick(strong) {
    if (!ensure()) return;
    const t = ctx.currentTime + .005, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = strong ? 1320 : 990;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(strong ? .07 : .045, t + .004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + .07);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + .1);
  }

  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function ramp(param, pts, now) {
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    pts.forEach(([dt, v]) => param.linearRampToValueAtTime(v, now + dt));
  }

  // Shape the breath/hum guide sound across a phase; frac = how far into the phase we already are
  function guide(phase, frac = 0) {
    if (!ensure()) return;
    const now = ctx.currentTime, remain = phase.secs * (1 - frac);
    if (breath.pan) breath.pan.pan.setTargetAtTime(phase.side === 'L' ? -.85 : phase.side === 'R' ? .85 : 0, now, .08);
    const N = 28, gPts = [], fPts = [], hPts = [];
    const active = settings.breath && remain > .05;
    for (let i = 1; i <= N; i++) {
      const x = frac + (1 - frac) * i / N, dt = remain * i / N;
      let g = 0, f = 700, h = 0;
      if (active && phase.type === 'in') { g = .22 * smooth(0, .22, x) * (1 - smooth(.8, 1, x)) * (.75 + .25 * x); f = 420 + 1100 * x; }
      if (active && phase.type === 'out') { g = .17 * smooth(0, .1, x) * (1 - smooth(.72, 1, x)) * (1 - .35 * x); f = 1250 - 850 * x; }
      if (active && phase.type === 'hum') { h = .2 * smooth(0, .1, x) * (1 - smooth(.85, 1, x)); g = 0; }
      gPts.push([dt, g]); fPts.push([dt, f]); hPts.push([dt, h]);
    }
    if (remain <= .05 || !active) { stopGuide(); return; }
    ramp(breath.g.gain, gPts, now); ramp(breath.bp.frequency, fPts, now); ramp(hum.g.gain, hPts, now);
  }
  function stopGuide() {
    if (!ctx) return;
    const now = ctx.currentTime;
    [breath.g.gain, hum.g.gain].forEach(p => { p.cancelScheduledValues(now); p.setValueAtTime(p.value, now); p.linearRampToValueAtTime(0, now + .25); });
  }

  function setAmbient(kind) {
    if (amb) {
      const old = amb; amb = null;
      if (ctx) { const now = ctx.currentTime; old.g.gain.cancelScheduledValues(now); old.g.gain.setValueAtTime(old.g.gain.value, now); old.g.gain.linearRampToValueAtTime(0, now + 1.5); }
      setTimeout(() => old.nodes.forEach(n => { try { n.stop(); } catch { } }), 1700);
    }
    if (!kind || kind === 'off' || !ensure()) return;
    const now = ctx.currentTime, g = ctx.createGain(), nodes = [];
    g.gain.setValueAtTime(0, now); g.connect(master);
    const lfo = (freq, depth, target) => { const o = ctx.createOscillator(), d = ctx.createGain(); o.frequency.value = freq; d.gain.value = depth; o.connect(d); d.connect(target); o.start(); nodes.push(o); };
    let level = .5;
    if (kind === 'drone') {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; lp.connect(g);
      [110, 164.81, 220.6, 329.2].forEach((f, i) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; og.gain.value = [.16, .08, .07, .03][i]; o.connect(og); og.connect(lp); o.start(); nodes.push(o); });
      lfo(.06, 220, lp.frequency); level = .55;
    } else if (kind === 'ocean') {
      const s = loop(brown), lp = ctx.createBiquadFilter(), sw = ctx.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 520; sw.gain.value = .55;
      s.connect(lp); lp.connect(sw); sw.connect(g); s.start(); nodes.push(s);
      lfo(.085, .4, sw.gain); lfo(.085, 260, lp.frequency); level = .5;
    } else if (kind === 'rain') {
      const s = loop(pink), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 900; lp.type = 'lowpass'; lp.frequency.value = 7500;
      s.connect(hp); hp.connect(lp); lp.connect(g); s.start(); nodes.push(s);
      const s2 = loop(brown), g2 = ctx.createGain(); g2.gain.value = .25; s2.connect(g2); g2.connect(g); s2.start(); nodes.push(s2);
      level = .32;
    }
    g.gain.linearRampToValueAtTime(level, now + 2.5);
    amb = { g, nodes };
  }

  function setVolume(v) { if (ctx) master.gain.setTargetAtTime(v, ctx.currentTime, .05); }

  return { ensure, cue, tick, guide, stopGuide, setAmbient, setVolume };
})();

/* ---------- Voice ---------- */
const Voice = (() => {
  let voice = null;
  const pick = () => {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    const en = vs.filter(v => /^en/i.test(v.lang));
    const pref = ['Samantha', 'Google UK English Female', 'Microsoft Aria', 'Microsoft Jenny', 'Serena', 'Karen', 'Moira', 'Google US English', 'Female'];
    voice = pref.map(n => en.find(v => v.name.includes(n))).find(Boolean) || en[0] || vs[0] || null;
  };
  if (window.speechSynthesis) { pick(); speechSynthesis.onvoiceschanged = pick; }
  return {
    say(text, force) {
      if (!window.speechSynthesis || (!settings.voice && !force)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.rate = .88; u.pitch = 1; u.volume = Math.min(1, settings.volume + .1);
      speechSynthesis.speak(u);
    },
    stop() { if (window.speechSynthesis) speechSynthesis.cancel(); },
  };
})();

const buzz = type => {
  if (!settings.vibrate || !navigator.vibrate) return;
  navigator.vibrate(type === 'in' ? [70] : type === 'out' || type === 'hum' ? [40, 70, 40] : [25]);
};

/* ---------- Wake lock ---------- */
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { /* not allowed */ }
}

/* =========================================================
   History & stats
   ========================================================= */
const dayKey = d => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`; };
function stats() {
  const h = store.get('history', []);
  const days = new Set(h.map(s => dayKey(s.t)));
  let streak = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
  const today = h.filter(s => dayKey(s.t) === dayKey(Date.now())).reduce((a, s) => a + s.secs, 0);
  const total = h.reduce((a, s) => a + s.secs, 0);
  return { streak, today: Math.round(today / 60), total: Math.round(total / 60), count: h.length };
}
function saveSession(rec) {
  const h = store.get('history', []); h.push(rec); store.set('history', h.slice(-1000));
}

/* =========================================================
   Views
   ========================================================= */
const view = $('#view');
const setAccent = c => document.documentElement.style.setProperty('--accent', c);

function renderHome() {
  setAccent('#5eead4');
  const st = stats(), box = byId('box'), bp = box.build(paramsFor(box));
  view.innerHTML = `
    <header class="hero">
      <div class="brand"><img src="icon.svg" alt=""><div><h1>Breathe</h1><p>Guided breathing for calm, focus and sleep</p></div></div>
      <button class="icon-btn" data-act="sound" aria-label="Sound settings">${I.sound}</button>
    </header>
    <section class="stats" aria-label="Your practice">
      <div class="stat"><b>${st.streak}</b><span>day streak</span></div>
      <div class="stat"><b>${st.today}<small style="font-size:.6em;color:var(--muted)"> min</small></b><span>today</span></div>
      <div class="stat"><b>${st.total}<small style="font-size:.6em;color:var(--muted)"> min</small></b><span>all time · ${st.count} sessions</span></div>
    </section>
    <section class="featured" style="--c:${box.color}">
      <div class="mini-box" aria-hidden="true"><div class="core"></div><svg viewBox="0 0 170 170"><rect x="15" y="15" width="140" height="140" rx="6"/><circle r="7" cx="0" cy="0"/></svg></div>
      <div>
        <span class="eyebrow">Start here</span>
        <h2>${box.name}</h2>
        <p>${box.about}</p>
        <div class="pattern">${chips(bp)}</div>
        <div class="row">
          <button class="btn primary big" data-quick="box">${I.play} Start · ${lengthFor(box)} min</button>
          <button class="btn" data-open="box">Customize</button>
        </div>
      </div>
    </section>
    <h3 class="section-title">More techniques</h3>
    <section class="grid">
      ${TECHNIQUES.filter(t => t.id !== 'box').map(t => `
        <button class="tcard" data-open="${t.id}" style="--c:${t.color}">
          <span class="mini-orb" style="animation-duration:${Math.max(5, cycleLen(t.build(paramsFor(t))))}s"></span>
          <span class="tname">${t.name}</span>
          <span class="ttag">${t.tag}</span>
          <span class="pattern">${chips(t.build(paramsFor(t)))}</span>
          <span class="tbest">Good for: ${t.best}</span>
        </button>`).join('')}
    </section>
    <p class="safety">Breathe gently and never force it. If you feel dizzy, lightheaded or uncomfortable, stop and return to normal breathing. This app does not replace medical care.</p>`;
}

function soundPanelHTML() {
  const row = (key, title, desc) => `
    <label class="toggle"><div><b>${title}</b><small>${desc}</small></div>
      <span class="switch"><input type="checkbox" data-setting="${key}" ${settings[key] ? 'checked' : ''}><span></span></span></label>`;
  return `
    ${row('chime', 'Bell cues', 'A bell marks every change of phase')}
    ${row('voice', 'Voice guide', 'Spoken cues: "Breathe in", "Hold", "Breathe out"')}
    ${row('breath', 'Breath sound', 'Soft airflow that swells and fades with each breath (a hum for Humming Bee)')}
    ${row('ticks', 'Count ticks', 'A quiet tick for every second')}
    ${navigator.vibrate ? row('vibrate', 'Vibration', 'Buzz at each phase change (phones)') : ''}
    <div class="sound-extra">
      <div class="param-top"><span>Background</span></div>
      <div class="seg" role="group" aria-label="Background sound">
        ${['off', 'drone', 'ocean', 'rain'].map(k => `<button data-ambient="${k}" aria-pressed="${settings.ambient === k}">${{ off: 'Off', drone: 'Soft drone', ocean: 'Ocean', rain: 'Rain' }[k]}</button>`).join('')}
      </div>
      <label class="param" style="margin-top:16px"><div class="param-top"><span>Volume</span><b data-volv>${Math.round(settings.volume * 100)}%</b></div>
        <input type="range" min="0" max="1" step="0.05" value="${settings.volume}" data-volume aria-label="Volume"></label>
      <div class="legend">
        <span><i>↗</i> Rising bell: breathe in</span>
        <span><i>↘</i> Falling bell: breathe out</span>
        <span><i>•</i> Soft single ping: hold</span>
      </div>
      <button class="btn" data-act="test" style="margin-top:14px;width:100%">${I.sound} Test sound</button>
    </div>`;
}

function renderDetail(t) {
  setAccent(t.color);
  const p = paramsFor(t), len = lengthFor(t);
  view.innerHTML = `
    <nav class="topnav"><button class="icon-btn" data-act="home" aria-label="Back">${I.back}</button></nav>
    <div class="detail">
      <div>
        <section class="panel d-head">
          <span class="ttag" style="--c:${t.color};color:${t.color}">${t.tag}</span>
          <h2>${t.name}</h2>
          <p>${t.about}</p>
          <div class="pattern" id="d-pattern" style="--c:${t.color}"></div>
          ${t.caution ? `<div class="caution"><span>${I.warn}</span><span>${t.caution}</span></div>` : ''}
        </section>
        <section class="panel"><h3>How to do it</h3><ol class="steps-list">${t.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol></section>
      </div>
      <div>
        <section class="panel">
          <h3>Pace</h3>
          ${t.params.map(d => d.type === 'toggle' ? `
            <label class="toggle" style="padding-top:0;border-top:0"><div><b>${d.label}</b>${d.note ? `<small>${d.note}</small>` : ''}</div>
              <span class="switch"><input type="checkbox" data-param="${d.key}" ${p[d.key] ? 'checked' : ''}><span></span></span></label>` : `
            <label class="param"><div class="param-top"><span>${d.label}</span><b data-pv="${d.key}">${d.fmt(p[d.key])}</b></div>
              <input type="range" min="${d.min}" max="${d.max}" step="${d.step}" value="${p[d.key]}" data-param="${d.key}" aria-label="${d.label}">
              ${d.note ? `<small>${d.note}</small>` : ''}</label>`).join('')}
          <button class="btn" data-act="reset" style="padding:8px 16px;font-size:.9rem">Reset to default</button>
        </section>
        <section class="panel">
          <h3>Session length</h3>
          <div class="seg" role="group" aria-label="Session length">
            ${t.session.options.map(v => `<button data-len="${v}" aria-pressed="${v === len}">${v} ${t.session.unit === 'min' ? 'min' : 'rounds'}</button>`).join('')}
          </div>
          <p class="est" id="d-est"></p>
        </section>
        <section class="panel"><h3>Sound & guidance</h3>${soundPanelHTML()}</section>
      </div>
    </div>
    <div class="start-bar"><button class="btn primary big" data-act="start">${I.play} Begin</button></div>`;
  updateDetail(t);
}

function updateDetail(t) {
  const p = paramsFor(t), phases = t.build(p), len = lengthFor(t), cyc = cyclesFor(t, phases, len);
  $('#d-pattern').innerHTML = chips(phases);
  const total = cyc * cycleLen(phases);
  let est = `${cyc} ${cyc === 1 ? 'round' : 'rounds'} of ${fmtS(cycleLen(phases))} s · about ${clock(total)} total`;
  if (t.id === '478' && len > 4) est += ' · more than 4 rounds is for experienced practice';
  $('#d-est').textContent = est;
}

/* =========================================================
   Session engine
   ========================================================= */
let S = null; // active session
const READY = 5;

function renderSession() {
  const t = S.tech;
  setAccent(t.color);
  view.innerHTML = `
    <div class="session" data-visual="${t.visual}">
      <header class="s-top">
        <button class="icon-btn" data-act="stop" aria-label="End session">${I.close}</button>
        <div class="s-title">${t.name}<small id="s-sub">Get ready</small></div>
        <button class="icon-btn" data-act="sound" aria-label="Sound settings">${I.sound}</button>
      </header>
      <div class="s-center">
        <div class="stage" id="stage">
          <svg class="ring" viewBox="0 0 200 200" aria-hidden="true"><circle class="bgc" cx="100" cy="100" r="96"/><circle class="fgc" id="ring" cx="100" cy="100" r="96" stroke-dasharray="603.19" stroke-dashoffset="603.19"/></svg>
          <svg class="boxsvg" viewBox="0 0 200 200" aria-hidden="true">
            <rect x="12" y="12" width="176" height="176" rx="4"/>
            <line class="seg-line" id="bline" x1="12" y1="188" x2="12" y2="188"/>
            <text x="100" y="6" text-anchor="middle" data-side="1">Hold</text>
            <text x="100" y="200" text-anchor="middle" dominant-baseline="hanging" data-side="3">Hold</text>
            <text transform="translate(4 100) rotate(-90)" text-anchor="middle" data-side="0">Breathe in</text>
            <text transform="translate(196 100) rotate(90)" text-anchor="middle" data-side="2">Breathe out</text>
            <circle class="dot" id="bdot" r="7" cx="12" cy="188"/>
          </svg>
          <div class="guide"></div>
          <div class="ripples"><i></i><i></i><i></i></div>
          <div class="orb" id="orb"></div>
          <div class="count" id="count">${READY}</div>
        </div>
        <div class="nostrils" aria-hidden="true">
          <div class="nos" id="nosL"><b>Left</b><span>closed</span></div>
          <div class="nos" id="nosR"><b>Right</b><span>closed</span></div>
        </div>
        <div class="phase" id="phase"><div class="phase-label" id="ph-label">Get ready</div><div class="phase-hint" id="ph-hint">${t.ready}</div></div>
        <div class="steps" id="steps">${chips(S.phases)}</div>
      </div>
      <footer class="s-bottom">
        <div class="progress"><i id="prog"></i></div>
        <div class="s-meta"><span id="t-el">0:00</span><span id="t-left">${clock(S.total)} left</span></div>
        <div class="controls"><button class="play" data-act="toggle" id="btn-toggle" aria-label="Pause">${I.pause}</button></div>
        <div class="paused-note" id="paused-note"></div>
      </footer>
    </div>`;
  S.el = {
    orb: $('#orb'), count: $('#count'), ring: $('#ring'), label: $('#ph-label'), hint: $('#ph-hint'), phase: $('#phase'),
    sub: $('#s-sub'), prog: $('#prog'), tel: $('#t-el'), tleft: $('#t-left'), stage: $('#stage'),
    bdot: $('#bdot'), bline: $('#bline'), sides: $$('.boxsvg text'), steps: $$('#steps .chip'),
    nosL: $('#nosL'), nosR: $('#nosR'), toggle: $('#btn-toggle'), note: $('#paused-note'),
  };
}

function startSession(t) {
  stopSession();
  const phases = t.build(paramsFor(t)), len = lengthFor(t), cycles = cyclesFor(t, phases, len), cl = cycleLen(phases);
  S = { tech: t, phases, cl, cycles, total: cycles * cl, stage: 'ready', acc: 0, resumedAt: performance.now(), running: true, key: null, lastSec: null, el: null };
  Sound.ensure();
  Sound.setAmbient(settings.ambient);
  Voice.say('Get ready. ' + t.ready, false);
  keepAwake(true);
  location.hash = '#/session';
  renderSession();
  S.raf = requestAnimationFrame(frame);
  S.timer = setInterval(() => { if (document.hidden) update(performance.now()); }, 200);
}

function elapsed(now) { return S.acc + (S.running ? (now - S.resumedAt) / 1000 : 0); }

const easeIO = x => -(Math.cos(Math.PI * x) - 1) / 2;

// Works out where we are; fires cues on phase change. Returns render info.
function update(now) {
  if (!S) return null;
  const el = elapsed(now);
  if (S.stage === 'ready') {
    const left = READY - el, sec = Math.ceil(left);
    if (sec !== S.lastSec && sec > 0) { S.lastSec = sec; if (settings.ticks || settings.chime) Sound.tick(false); }
    if (left <= 0) { S.stage = 'breath'; S.acc = 0; S.resumedAt = now; S.lastSec = null; return update(now); }
    return { ready: true, left };
  }
  if (el >= S.total) { finishSession(true); return null; }
  const cyc = Math.floor(el / S.cl);
  let t = el - cyc * S.cl, idx = 0;
  while (idx < S.phases.length - 1 && t >= S.phases[idx].secs) { t -= S.phases[idx].secs; idx++; }
  const p = S.phases[idx], frac = Math.min(1, t / p.secs), remain = p.secs - t;
  const key = cyc + ':' + idx;
  if (key !== S.key) { S.key = key; S.lastSec = Math.ceil(remain - 1e-6); onPhase(p, idx, cyc, frac); }
  else {
    const sec = Math.ceil(remain - 1e-6);
    if (sec !== S.lastSec) { S.lastSec = sec; if (settings.ticks) Sound.tick(false); }
  }
  // breath fullness 0..1 through the cycle
  let fill = 0;
  for (let i = 0; i < idx; i++) { const q = S.phases[i]; if (q.type === 'in') fill = 1; else if (q.type === 'out' || q.type === 'hum') fill = 0; }
  if (p.type === 'in') fill = fill + (1 - fill) * easeIO(frac);
  else if (p.type === 'out' || p.type === 'hum') fill = fill * (1 - easeIO(frac));
  return { p, idx, cyc, frac, remain, el, fill };
}

function onPhase(p, idx, cyc, frac) {
  if (settings.chime) Sound.cue(p.type);
  Sound.guide(p, frac);
  if (settings.voice) setTimeout(() => S && S.running && S.key === cyc + ':' + idx && Voice.say(p.say), settings.chime ? 180 : 0);
  buzz(p.type);
  $('#sr').textContent = p.label;
  const e = S.el; if (!e) return;
  e.label.textContent = p.label; e.hint.textContent = p.hint;
  e.phase.classList.remove('swap'); void e.phase.offsetWidth; e.phase.classList.add('swap');
  e.sub.textContent = `Round ${cyc + 1} of ${S.cycles}`;
  e.steps.forEach((c, i) => c.classList.toggle('on', i === idx));
  e.stage.classList.toggle('humming', p.type === 'hum');
  if (S.tech.visual === 'box') e.sides.forEach(s => s.classList.toggle('on', +s.dataset.side === idx));
  if (S.tech.visual === 'nostril') {
    const set = (n, on, txt) => { n.classList.toggle('on', on); n.querySelector('span').textContent = txt; };
    const word = p.type === 'in' ? 'breathe in' : p.type === 'out' ? 'breathe out' : 'closed';
    set(e.nosL, p.side === 'L', p.side === 'L' ? word : 'closed');
    set(e.nosR, p.side === 'R', p.side === 'R' ? word : 'closed');
  }
}

const CORNERS = [[12, 188], [12, 12], [188, 12], [188, 188]];
function render(info) {
  const e = S.el; if (!e) return;
  if (info.ready) {
    e.orb.style.transform = 'scale(.42)'; e.orb.style.setProperty('--fill', 0);
    e.count.textContent = Math.max(1, Math.ceil(info.left));
    return;
  }
  const { p, idx, frac, remain, el, fill } = info;
  const sc = .42 + .58 * fill;
  e.orb.style.transform = `scale(${sc.toFixed(4)})`;
  e.orb.style.setProperty('--fill', fill.toFixed(3));
  const n = String(Math.max(1, Math.ceil(remain - 1e-6)));
  if (e.count.textContent !== n) e.count.textContent = n;
  e.ring.setAttribute('stroke-dashoffset', (603.19 * (1 - frac)).toFixed(1));
  e.prog.style.width = (100 * el / S.total).toFixed(2) + '%';
  e.tel.textContent = clock(el); e.tleft.textContent = clock(S.total - el) + ' left';
  if (S.tech.visual === 'box') {
    const a = CORNERS[idx % 4], b = CORNERS[(idx + 1) % 4];
    const x = a[0] + (b[0] - a[0]) * frac, y = a[1] + (b[1] - a[1]) * frac;
    e.bdot.setAttribute('cx', x.toFixed(1)); e.bdot.setAttribute('cy', y.toFixed(1));
    e.bline.setAttribute('x1', a[0]); e.bline.setAttribute('y1', a[1]); e.bline.setAttribute('x2', x.toFixed(1)); e.bline.setAttribute('y2', y.toFixed(1));
  }
}

function frame(now) {
  if (!S) return;
  if (S.running) { const info = update(now); if (!S) return; if (info) render(info); }
  S.raf = requestAnimationFrame(frame);
}

function togglePause() {
  if (!S) return;
  const now = performance.now();
  if (S.running) {
    S.acc = elapsed(now); S.running = false;
    Sound.stopGuide(); Voice.stop();
    S.el.toggle.innerHTML = I.play; S.el.toggle.setAttribute('aria-label', 'Resume');
    S.el.note.textContent = 'Paused · breathe normally';
  } else {
    Sound.ensure();
    S.resumedAt = now; S.running = true;
    S.el.toggle.innerHTML = I.pause; S.el.toggle.setAttribute('aria-label', 'Pause');
    S.el.note.textContent = '';
    if (S.stage === 'breath') { const info = update(now); if (info && info.p) Sound.guide(info.p, info.frac); }
  }
}

function stopSession() {
  if (!S) return;
  cancelAnimationFrame(S.raf); clearInterval(S.timer);
  Sound.stopGuide(); Sound.setAmbient('off'); Voice.stop(); keepAwake(false);
  S = null;
}

let lastDone = null;
function finishSession(complete) {
  if (!S) return;
  const t = S.tech, secs = S.stage === 'breath' ? Math.min(S.total, elapsed(performance.now())) : 0;
  const rounds = complete ? S.cycles : Math.floor(secs / S.cl);
  stopSession();
  if (complete) { if (settings.chime) Sound.cue('end'); Voice.say('Well done. Take a moment to notice how you feel.'); }
  if (secs >= 20) { saveSession({ t: Date.now(), id: t.id, secs: Math.round(secs), rounds }); }
  if (secs < 20 && !complete) { location.hash = '#/t/' + t.id; return; }
  lastDone = { t, secs, rounds, complete };
  location.hash = '#/done';
}

function renderDone() {
  if (!lastDone) { location.hash = '#/'; return; }
  const { t, secs, rounds, complete } = lastDone, st = stats();
  setAccent(t.color);
  view.innerHTML = `
    <section class="done"><div class="done-inner">
      <div class="done-orb">${I.check}</div>
      <h2>${complete ? 'Well done' : 'Nice pause'}</h2>
      <p>${complete ? 'You finished' : 'You practised'} ${t.name}. Take a moment to notice how your body feels now.</p>
      <div class="done-stats">
        <div class="stat"><b>${clock(secs)}</b><span>time</span></div>
        <div class="stat"><b>${rounds}</b><span>rounds</span></div>
        <div class="stat"><b>${st.streak}</b><span>day streak</span></div>
      </div>
      <p style="font-size:.9rem">How do you feel?</p>
      <div class="mood" role="group" aria-label="How do you feel">
        ${['😣', '😕', '😐', '🙂', '😌'].map((m, i) => `<button data-mood="${i + 1}" aria-pressed="false" aria-label="Mood ${i + 1} of 5">${m}</button>`).join('')}
      </div>
      <div class="row">
        <button class="btn primary big" data-act="again">${I.play} Go again</button>
        <button class="btn big" data-act="home">Home</button>
      </div>
    </div></section>`;
}

/* ---------- Sound sheet ---------- */
const sheet = $('#sheet');
function openSoundSheet() {
  sheet.innerHTML = `<div class="sheet-card" role="dialog" aria-modal="true" aria-label="Sound settings">
    <div class="sheet-head"><h3>Sound & guidance</h3><button class="icon-btn" data-act="close-sheet" aria-label="Close">${I.close}</button></div>
    ${soundPanelHTML()}</div>`;
  sheet.hidden = false;
}
const closeSheet = () => { sheet.hidden = true; sheet.innerHTML = ''; };
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

/* =========================================================
   Routing & events
   ========================================================= */
function route() {
  const h = location.hash || '#/';
  closeSheet();
  if (h !== '#/session' && S) stopSession();
  if (h === '#/session') { if (!S) location.hash = '#/'; return; }
  if (h === '#/done') return renderDone();
  const m = h.match(/^#\/t\/(\w+)/);
  if (m && byId(m[1])) { renderDetail(byId(m[1])); window.scrollTo(0, 0); return; }
  renderHome();
}
window.addEventListener('hashchange', route);

const currentTech = () => { const m = (location.hash || '').match(/^#\/t\/(\w+)/); return m ? byId(m[1]) : null; };

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.open) { location.hash = '#/t/' + b.dataset.open; return; }
  if (b.dataset.quick) { startSession(byId(b.dataset.quick)); return; }
  if (b.dataset.len) {
    const t = currentTech(); if (!t) return;
    store.set('len.' + t.id, +b.dataset.len);
    $$('[data-len]').forEach(x => x.setAttribute('aria-pressed', x === b)); updateDetail(t); return;
  }
  if (b.dataset.ambient) {
    settings.ambient = b.dataset.ambient; saveSettings();
    $$('[data-ambient]').forEach(x => x.setAttribute('aria-pressed', x.dataset.ambient === settings.ambient));
    if (S) Sound.setAmbient(settings.ambient);
    else { Sound.setAmbient(settings.ambient); clearTimeout(window._ambPreview); if (settings.ambient !== 'off') window._ambPreview = setTimeout(() => { if (!S) Sound.setAmbient('off'); }, 4000); }
    return;
  }
  if (b.dataset.mood) { $$('[data-mood]').forEach(x => x.setAttribute('aria-pressed', x === b)); const h = store.get('history', []); if (h.length) { h[h.length - 1].mood = +b.dataset.mood; store.set('history', h); } return; }
  switch (b.dataset.act) {
    case 'home': location.hash = '#/'; break;
    case 'start': { const t = currentTech(); if (t) startSession(t); break; }
    case 'again': if (lastDone) startSession(lastDone.t); break;
    case 'toggle': togglePause(); break;
    case 'stop': finishSession(false); break;
    case 'sound': openSoundSheet(); break;
    case 'close-sheet': closeSheet(); break;
    case 'reset': { const t = currentTech(); if (t) { store.set('params.' + t.id, {}); renderDetail(t); } break; }
    case 'test':
      Sound.ensure(); Sound.cue('in'); Voice.say('Breathe in', true);
      setTimeout(() => { Sound.cue('out'); Voice.say('Breathe out', true); }, 1800);
      break;
  }
});

document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.param) {
    const t = currentTech(); if (!t) return;
    const p = store.get('params.' + t.id, {});
    p[el.dataset.param] = el.type === 'checkbox' ? el.checked : +el.value;
    store.set('params.' + t.id, p);
    const d = t.params.find(x => x.key === el.dataset.param), out = $(`[data-pv="${d.key}"]`);
    if (out) out.textContent = d.fmt(+el.value);
    updateDetail(t);
  } else if (el.dataset.setting) {
    settings[el.dataset.setting] = el.checked; saveSettings();
    if (el.dataset.setting === 'voice' && !el.checked) Voice.stop();
    if (S && S.running && el.dataset.setting === 'breath') { const info = update(performance.now()); if (info && info.p) Sound.guide(info.p, info.frac); }
  } else if ('volume' in el.dataset) {
    settings.volume = +el.value; saveSettings(); Sound.setVolume(settings.volume);
    const v = $('[data-volv]', el.closest('.sound-extra')); if (v) v.textContent = Math.round(settings.volume * 100) + '%';
  }
});

document.addEventListener('keydown', e => {
  if (!sheet.hidden && e.key === 'Escape') { closeSheet(); return; }
  if (!S) return;
  if (e.code === 'Space' && !e.target.closest('button,input')) { e.preventDefault(); togglePause(); }
  if (e.key === 'Escape') finishSession(false);
});

document.addEventListener('visibilitychange', () => { if (!document.hidden && S) keepAwake(true); });

if (location.hash === '#/session' || location.hash === '#/done') history.replaceState(null, '', '#/');
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
