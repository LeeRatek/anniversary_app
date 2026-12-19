// 배경음악과 효과음
// 음원 파일 없이 브라우저의 소리 합성(Web Audio)으로 직접 만든 소리라 저작권 걱정이 없고 인터넷도 필요 없음
// assets/bgm.mp3 (돌잔치 배경음악), assets/ending.mp3 (엔딩 음악)를 넣으면 그 파일이 대신 재생됨
//
// 효과음 이름: click, drop, shuffle, tick, pick, drumroll, crackle, crack, reveal, fanfare, curtain, switch, applause
App.audio = (function () {
  let ctx = null;
  let live = null; // { ctx, bus, noise }: 효과음이 나가는 곳
  let master = null;
  let muted = false;
  let current = null; // 지금 재생 중인 곡 { stop(sec), duck(sec, level) }

  // ---------------------------------------------------------------
  // 준비: 브라우저는 첫 클릭 전에는 소리를 낼 수 없어서, 클릭할 때 깨움
  // ---------------------------------------------------------------
  function ensure() {
    if (!ctx) {
      // 아이폰: 무음 모드에서도 소리가 나게 (지원하는 iOS에서만)
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
      } catch (e) {}
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.connect(ctx.destination);
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(comp);
      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.8;
      sfxBus.connect(master);
      live = { ctx, bus: sfxBus, noise: makeNoise(ctx) };
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  ['pointerdown', 'keydown'].forEach((type) => document.addEventListener(type, ensure, true));

  function makeNoise(c) {
    const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  // ---------------------------------------------------------------
  // 소리 재료: 음 하나, 잡음 한 번
  // o = { ctx, bus, noise }, t = 시작 시각(초)
  // ---------------------------------------------------------------
  function tone(o, { freq, start, dur, vol, type = 'sine', attack = 0.005, slideTo }) {
    const c = o.ctx;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g).connect(o.bus);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  function noise(o, { start, dur, vol, filter = 'bandpass', freq = 2000, freqTo, q = 1, attack = 0.002 }) {
    const c = o.ctx;
    const src = c.createBufferSource();
    src.buffer = o.noise;
    const f = c.createBiquadFilter();
    f.type = filter;
    f.frequency.setValueAtTime(freq, start);
    if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, start + dur);
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f).connect(g).connect(o.bus);
    src.start(start, Math.random() * 1.4);
    src.stop(start + dur + 0.05);
  }

  // 실로폰 느낌 (배경음악 멜로디)
  function bell(o, f, t, dur, vol) {
    tone(o, { freq: f, start: t, dur: Math.max(dur, 0.35) * 1.5, vol, attack: 0.004 });
    tone(o, { freq: f * 2, start: t, dur: 0.4, vol: vol * 0.25, attack: 0.002 });
    tone(o, { freq: f * 4.01, start: t, dur: 0.15, vol: vol * 0.08, attack: 0.001 });
  }

  // 오르골 느낌 (엔딩) : 길게 울림
  function musicbox(o, f, t, vol) {
    tone(o, { freq: f, start: t, dur: 1.8, vol, attack: 0.003 });
    tone(o, { freq: f * 3, start: t, dur: 0.6, vol: vol * 0.18, attack: 0.002 });
    tone(o, { freq: f * 5.02, start: t, dur: 0.25, vol: vol * 0.06, attack: 0.001 });
  }

  function pluck(o, f, t, vol) {
    tone(o, { freq: f, type: 'triangle', start: t, dur: 0.22, vol, attack: 0.003 });
  }

  function bass(o, f, t, dur, vol) {
    tone(o, { freq: f, type: 'triangle', start: t, dur, vol, attack: 0.006 });
    tone(o, { freq: f, start: t, dur, vol: vol * 0.6, attack: 0.006 });
  }

  function shaker(o, t, vol) {
    noise(o, { start: t, dur: 0.05, vol, filter: 'highpass', freq: 6500, attack: 0.004 });
  }

  function brass(o, f, t, dur, vol) {
    const c = o.ctx;
    const osc = c.createOscillator();
    const lp = c.createBiquadFilter();
    const g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
    g.gain.setValueAtTime(vol, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(lp).connect(g).connect(o.bus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // ---------------------------------------------------------------
  // 음 이름 → 주파수 ('C4' = 도, 'A4' = 440Hz)
  // ---------------------------------------------------------------
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hz(name) {
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    const semi = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const midi = 12 * (Number(m[3]) + 1) + semi;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // ---------------------------------------------------------------
  // 효과음
  // ---------------------------------------------------------------
  const SFX = {
    // 뽁
    click(o, t) {
      tone(o, { freq: 520, slideTo: 1150, start: t, dur: 0.09, vol: 0.28, attack: 0.003 });
    },

    // 돌 10개가 하나씩 상에 떨어지는 소리 (dol.js의 떨어지는 시간과 맞춤)
    drop(o, t) {
      for (let i = 0; i < 10; i++) {
        const s = t + 0.315 + i * 0.055;
        tone(o, { freq: 170, slideTo: 60, start: s, dur: 0.14, vol: 0.32 });
        noise(o, { start: s, dur: 0.05, vol: 0.1, filter: 'lowpass', freq: 900 });
      }
    },

    // 샤라락 (섞기 한 판)
    shuffle(o, t) {
      noise(o, { start: t, dur: 0.3, vol: 0.45, freq: 600, freqTo: 2600, q: 0.8, attack: 0.09 });
    },

    // 룰렛 똑딱
    tick(o, t) {
      tone(o, { freq: 1800, type: 'triangle', start: t, dur: 0.05, vol: 0.14 });
      tone(o, { freq: 900, start: t, dur: 0.05, vol: 0.08 });
    },

    // "이거다!" 반짝
    pick(o, t) {
      bell(o, hz('C6'), t, 0.2, 0.18);
      bell(o, hz('G6'), t + 0.08, 0.3, 0.18);
    },

    // 두구두구 (점점 커짐, 약 1.9초)
    drumroll(o, t) {
      const total = 1.86;
      const step = 0.042;
      for (let s = 0; s < total; s += step) {
        const p = s / total;
        noise(o, { start: t + s, dur: 0.05, vol: 0.06 + 0.45 * p, freq: 1800, q: 0.7 });
      }
      tone(o, { freq: 82, start: t, dur: total, vol: 0.12, attack: 1.2 });
    },

    // 금 가는 소리 (딱)
    crackle(o, t) {
      noise(o, { start: t, dur: 0.07, vol: 0.4, filter: 'highpass', freq: 2500 });
      tone(o, { freq: 2200, slideTo: 700, type: 'square', start: t, dur: 0.03, vol: 0.05 });
    },

    // 쩍!
    crack(o, t) {
      noise(o, { start: t, dur: 0.35, vol: 0.55, freq: 1300, q: 0.6, attack: 0.001 });
      noise(o, { start: t, dur: 0.25, vol: 0.4, filter: 'lowpass', freq: 450, attack: 0.001 });
      tone(o, { freq: 130, slideTo: 40, start: t, dur: 0.32, vol: 0.5, attack: 0.002 });
      for (let i = 0; i < 7; i++) {
        noise(o, { start: t + 0.06 + Math.random() * 0.4, dur: 0.03, vol: 0.12, filter: 'highpass', freq: 3000 });
      }
    },

    // 두둥! + 반짝
    reveal(o, t) {
      tone(o, { freq: 98, slideTo: 90, start: t, dur: 0.5, vol: 0.55, attack: 0.003 });
      noise(o, { start: t, dur: 0.08, vol: 0.2, filter: 'lowpass', freq: 300 });
      tone(o, { freq: 65.4, slideTo: 62, start: t + 0.2, dur: 1.1, vol: 0.7, attack: 0.003 });
      tone(o, { freq: 131, type: 'triangle', start: t + 0.2, dur: 0.8, vol: 0.22 });
      noise(o, { start: t + 0.2, dur: 0.1, vol: 0.22, filter: 'lowpass', freq: 300 });
      ['C6', 'E6', 'G6', 'C7', 'E7'].forEach((n, i) => bell(o, hz(n), t + 0.3 + i * 0.07, 0.4, 0.15));
      noise(o, { start: t + 0.3, dur: 0.9, vol: 0.05, filter: 'highpass', freq: 7000, attack: 0.1 });
    },

    // 결과 화면: 빠바밤~
    fanfare(o, t) {
      brass(o, hz('G4'), t, 0.13, 0.12);
      brass(o, hz('G4'), t + 0.16, 0.13, 0.12);
      brass(o, hz('G4'), t + 0.32, 0.13, 0.12);
      ['C5', 'E5', 'G5'].forEach((n) => brass(o, hz(n), t + 0.48, 1.1, 0.1));
      ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => bell(o, hz(n), t + 0.5 + i * 0.06, 0.4, 0.1));
    },

    // 커튼이 스르륵 (약 1.5초)
    curtain(o, t) {
      noise(o, { start: t, dur: 1.5, vol: 0.22, filter: 'lowpass', freq: 1400, freqTo: 350, q: 0.7, attack: 0.35 });
      noise(o, { start: t + 0.1, dur: 1.2, vol: 0.06, filter: 'highpass', freq: 3500, attack: 0.4 });
    },

    // 조명 철컥
    switch(o, t) {
      tone(o, { freq: 75, start: t, dur: 0.16, vol: 0.35, attack: 0.002 });
      noise(o, { start: t, dur: 0.04, vol: 0.35, freq: 3000, q: 1, attack: 0.001 });
      tone(o, { freq: 140, type: 'square', start: t, dur: 0.05, vol: 0.06, attack: 0.001 });
    },

    // 무대가 끝날 때 박수 (약 2.6초)
    applause(o, t) {
      const total = 2.6;
      let s = 0;
      while (s < total) {
        const env = s < 0.3 ? s / 0.3 : s < 1.5 ? 1 : Math.max(0, 1 - (s - 1.5) / (total - 1.5));
        if (env > 0.02) {
          noise(o, { start: t + s, dur: 0.035, vol: 0.2 + 0.55 * env * Math.random(), freq: 900 + Math.random() * 1500, q: 1.2, attack: 0.001 });
        }
        s += 0.008 + Math.random() * 0.022;
      }
    },
  };

  // 큰 효과음이 나올 때 배경음악을 잠깐 줄임: [초, 줄이는 정도]
  const DUCK = { drumroll: [2.1, 0.35], reveal: [1.8, 0.3], fanfare: [1.9, 0.3] };

  function play(name) {
    const c = ensure();
    const f = SFX[name];
    if (!c || !f) return;
    f(live, c.currentTime + 0.01);
    if (DUCK[name] && current) current.duck(...DUCK[name]);
  }

  // ---------------------------------------------------------------
  // 배경음악 (직접 작곡한 곡)
  // melody: 마디마다 '음:길이' (길이 1 = 8분음표), chords: 마디마다 화음 (두 개면 반 마디씩)
  // ---------------------------------------------------------------
  const CHORD_TONES = {
    C: ['C3', 'E3', 'G3', 'C4'],
    Am: ['A2', 'C3', 'E3', 'A3'],
    F: ['F2', 'A2', 'C3', 'F3'],
    G: ['G2', 'B2', 'D3', 'G3'],
    Em: ['E2', 'G2', 'B2', 'E3'],
  };

  const THEME_A = [
    'E5:2 G5:2 E5:1 D5:1 C5:2',
    'A4:2 C5:2 E5:4',
    'F5:2 E5:1 D5:1 C5:2 A4:2',
    'G4:2 B4:2 D5:3 r:1',
    'E5:2 G5:2 A5:1 G5:1 E5:2',
    'A5:2 G5:2 E5:2 C5:2',
    'F5:2 A5:2 G5:2 B4:2',
    'C5:6 r:2',
  ];
  const THEME_B = [
    'A5:1 A5:1 A5:2 G5:2 F5:2',
    'G5:2 D5:2 B4:2 D5:2',
    'E5:1 E5:1 G5:2 B5:2 G5:2',
    'A5:4 E5:2 C5:2',
    'F5:2 A5:2 C6:2 A5:2',
    'B5:2 A5:1 G5:1 D5:2 G5:2',
    'E5:2 D5:1 C5:1 D5:2 E5:2',
    'D5:4 G4:2 r:2',
  ];
  const CHORDS_A = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F G', 'C'];
  const CHORDS_B = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'G'];

  const SONGS = {
    // 돌잔치: 경쾌한 실로폰 + 쿵짝 반주 (112 BPM, 16마디 ≈ 34초 반복)
    party: { bpm: 112, vol: 0.32, style: 'party', melody: THEME_A.concat(THEME_B), chords: CHORDS_A.concat(CHORDS_B) },
    // 엔딩: 같은 멜로디를 느린 오르골로 (66 BPM, 8마디 ≈ 29초 반복)
    ending: { bpm: 66, vol: 0.3, style: 'lullaby', melody: THEME_A, chords: CHORDS_A },
  };

  function buildEvents(song) {
    const events = [];
    const lullaby = song.style === 'lullaby';

    song.melody.forEach((bar, b) => {
      let pos = 0;
      bar.split(/\s+/).forEach((token) => {
        const [name, len] = token.split(':');
        const eighths = Number(len);
        if (name !== 'r') {
          const f = hz(name) * (lullaby ? 2 : 1);
          events.push({
            beat: b * 4 + pos * 0.5,
            play: (o, t, spb) => (lullaby ? musicbox(o, f, t, 0.16) : bell(o, f, t, eighths * 0.5 * spb, 0.2)),
          });
        }
        pos += eighths;
      });
    });

    song.chords.forEach((bar, b) => {
      const names = bar.split(' ');
      const span = 4 / names.length;
      names.forEach((name, half) => {
        const tones = CHORD_TONES[name].map(hz);
        const at = b * 4 + half * span;
        if (lullaby) {
          // 펼친 화음 (8분음표)
          const pattern = [0, 1, 2, 3, 2, 1, 2, 1];
          for (let e = 0; e < span * 2; e++) {
            const f = tones[pattern[e % 8]] * 2;
            events.push({ beat: at + e * 0.5, play: (o, t) => musicbox(o, f, t, 0.05) });
          }
          events.push({ beat: at, play: (o, t, spb) => bass(o, tones[0], t, span * spb, 0.1) });
        } else {
          // 쿵(베이스) - 짝(화음) - 쿵 - 짝, 사이사이 셰이커
          for (let k = 0; k < span; k++) {
            if (k % 2 === 0) {
              const f = k === 0 ? tones[0] : tones[2] / 2;
              events.push({ beat: at + k, play: (o, t, spb) => bass(o, f, t, spb * 0.9, 0.2) });
            } else {
              events.push({ beat: at + k, play: (o, t) => tones.slice(1).forEach((f) => pluck(o, f * 2, t, 0.06)) });
            }
            events.push({ beat: at + k + 0.5, play: (o, t) => shaker(o, t, 0.03) });
          }
        }
      });
    });

    return events.sort((a, b) => a.beat - b.beat);
  }

  // 합성한 곡을 반복 재생 (조금씩 미리 예약해 두는 방식)
  function startSynth(song) {
    const events = song.events || (song.events = buildEvents(song));
    const loopBeats = song.melody.length * 4;
    const spb = 60 / song.bpm;
    const bus = ctx.createGain();
    bus.gain.value = 0.0001;
    bus.connect(master);
    bus.gain.setTargetAtTime(song.vol, ctx.currentTime, 0.4);
    const out = { ctx, bus, noise: live.noise };

    let loopStart = ctx.currentTime + 0.15;
    let i = 0;
    const timer = setInterval(() => {
      const horizon = ctx.currentTime + 0.3;
      for (;;) {
        const t = loopStart + events[i].beat * spb;
        if (t > horizon) break;
        if (t >= ctx.currentTime - 0.02) events[i].play(out, t, spb);
        i++;
        if (i >= events.length) {
          i = 0;
          loopStart += loopBeats * spb;
        }
      }
    }, 50);

    return {
      stop(sec) {
        clearInterval(timer);
        const now = ctx.currentTime;
        bus.gain.cancelScheduledValues(now);
        bus.gain.setTargetAtTime(0.0001, now, Math.max(sec, 0.05) / 4);
        setTimeout(() => bus.disconnect(), sec * 1000 + 600);
      },
      duck(sec, level) {
        const now = ctx.currentTime;
        bus.gain.cancelScheduledValues(now);
        bus.gain.setTargetAtTime(song.vol * level, now, 0.08);
        bus.gain.setTargetAtTime(song.vol, now + sec, 0.4);
      },
    };
  }

  // ---------------------------------------------------------------
  // 직접 넣은 노래 파일 (assets/bgm.mp3, assets/ending.mp3)
  // ---------------------------------------------------------------
  function probe(src) {
    const state = { el: new Audio(), ok: false };
    state.el.preload = 'auto';
    state.el.loop = true;
    state.el.addEventListener('loadedmetadata', () => (state.ok = true), { once: true });
    state.el.src = src;
    return state;
  }
  const FILES = { party: probe('assets/bgm.mp3'), ending: probe('assets/ending.mp3') };

  function fadeEl(el, to, ms, then) {
    clearInterval(el._fade);
    const from = el.volume;
    const t0 = performance.now();
    el._fade = setInterval(() => {
      const p = Math.min(1, (performance.now() - t0) / Math.max(ms, 1));
      el.volume = from + (to - from) * p;
      if (p >= 1) {
        clearInterval(el._fade);
        if (then) then();
      }
    }, 30);
  }

  function startFile(el, vol) {
    el.currentTime = 0;
    el.volume = 0;
    el.muted = muted;
    el.play().catch(() => {});
    fadeEl(el, vol, 1200);
    return {
      stop(sec) {
        fadeEl(el, 0, sec * 1000, () => el.pause());
      },
      duck(sec, level) {
        fadeEl(el, vol * level, 150);
        setTimeout(() => fadeEl(el, vol, 500), sec * 1000);
      },
    };
  }

  function startSong(key) {
    if (!ensure()) return;
    if (current) current.stop(0.3);
    const file = FILES[key];
    current = file.ok ? startFile(file.el, 0.7) : startSynth(SONGS[key]);
  }

  // 돌잔치 배경음악 시작 (시작하기 버튼)
  function startBgm() {
    startSong('party');
  }

  // 가창 시간: 배경음악을 서서히 끔
  function fadeOutBgm(ms) {
    if (current) current.stop(ms / 1000);
    current = null;
  }

  // 엔딩: 잔잔한 오르골
  function startEnding() {
    startSong('ending');
  }

  // 처음으로 돌아갈 때: 모든 음악 정지
  function stopAll() {
    if (current) current.stop(0.3);
    current = null;
  }

  function toggleMute() {
    muted = !muted;
    if (ctx) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.05);
    Object.values(FILES).forEach((f) => (f.el.muted = muted));
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return {
    play, startBgm, fadeOutBgm, startEnding, stopAll, toggleMute, isMuted,
    // 소리 점검용 (테스트에서 사용)
    lab: {
      SFX, SONGS, buildEvents, makeNoise, hz,
      state: () => ({
        ctx: ctx ? ctx.state : 'none',
        playing: Boolean(current),
        muted,
        files: { party: FILES.party.ok, ending: FILES.ending.ok },
        filePlaying: { party: !FILES.party.el.paused, ending: !FILES.ending.el.paused },
      }),
    },
  };
})();
