// 3번 화면: 돌잡이
// 돌 떨어짐 → 섞기 → 고르기(클릭 또는 운명에 맡기기) → 더듬더듬 걸어가 잡기
// → 가운데로 날아가 커짐 → 두구두구 금이 감 → 쩍! → 아이템 두둥 → 의미 보기
App.dol = (function () {
  const { $, shuffle, wait, josa, rectIn, done, clamp } = App.util;

  // 돌 자리: 5칸 × 2줄 (돌 200×150, 간격 64·36)
  const COLS = 5;
  const SLOT_W = 264;
  const SLOT_H = 186;
  // 돌이 깨지고 아이템이 나오는 자리 (화면 좌표)
  const CENTER = { x: 960, y: 330 };
  const BIG = 2.2; // 가운데로 날아온 돌의 크기 배율
  // 캐릭터 가운데 x: 평소 / 아이템이 나온 뒤
  const PLAYER_HOME = 960;
  const PLAYER_REVEAL = 200;
  // 섞기: 한 판마다 3쌍씩 자리 바꿈, 판마다 걸리는 시간(ms)
  const SHUFFLE_ROUNDS = [420, 380, 340, 310, 280, 260, 250, 260, 300];

  let charId = null;
  let stones = []; // { el, itemId, slot }
  let phase = 'idle'; // idle | shuffling | ready | roulette | picking | revealed
  let token = 0; // 화면에 다시 들어오면 이전 연출을 멈추기 위한 번호

  function init() {
    $('#btn-fate').addEventListener('click', pickByFate);
    $('#btn-meaning').addEventListener('click', openMeaning);
    $('#btn-dol-next').addEventListener('click', () => {
      App.audio.play('click');
      nextStep().go();
    });
  }

  // ---------------------------------------------------------------
  // 화면 들어오기
  // ---------------------------------------------------------------
  function enter(id) {
    token++;
    const t = token;
    charId = id;
    const c = App.characters.get(id);
    const screen = $('#screen-dol');
    screen.style.setProperty('--c', c.color);
    screen.style.setProperty('--c-light', c.light);
    $('#dol-title').textContent = `${c.name}의 돌잡이`;

    resetScene();
    setCharacter('blindfold', '앗, 아무것도 안 보여요!');
    buildStones();
    intro(t);
  }

  function resetScene() {
    $('#dol-reveal').className = 'reveal hidden';
    $('#reveal-bonus').classList.add('hidden');
    $('#btn-dol-next').classList.add('hidden');
    $('#crack-stage').innerHTML = '';
    $('#btn-fate').classList.remove('is-away');
    $('#btn-fate').disabled = true;
    $('#dol-bubble').classList.remove('hidden');
    movePlayer(PLAYER_HOME, false);
  }

  function setCharacter(pose, bubble) {
    $('#dol-character').innerHTML = App.characters.render(charId, pose);
    if (bubble !== undefined) setBubble(bubble);
  }

  function setBubble(text) {
    $('#dol-bubble').textContent = text;
  }

  function setHint(text) {
    $('#dol-hint').textContent = text;
  }

  // 캐릭터를 가로로 이동 (centerX = 캐릭터 가운데)
  function movePlayer(centerX, animate) {
    const player = $('#dol-player');
    player.style.transition = animate ? 'transform 0.9s ease-in-out' : 'none';
    player.style.transform = `translateX(${centerX - 120}px)`;
    // 오른쪽 끝으로 가면 말풍선을 왼쪽에 띄움
    $('#dol-bubble').classList.toggle('bubble--left', centerX > 1150);
  }

  // ---------------------------------------------------------------
  // 돌 놓기·섞기
  // ---------------------------------------------------------------
  function slotPos(slot) {
    return { x: (slot % COLS) * SLOT_W, y: Math.floor(slot / COLS) * SLOT_H };
  }

  function tr(p, extra) {
    return `translate(${p.x}px, ${p.y}px)` + (extra || '');
  }

  function place(stone) {
    stone.el.style.transform = tr(slotPos(stone.slot));
  }

  function buildStones() {
    const wrap = $('#stones');
    wrap.innerHTML = '';
    const ids = shuffle(App.items.list.map((item) => item.id));
    stones = ids.map((itemId, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'stone';
      el.disabled = true;
      el.setAttribute('aria-label', '돌');
      el.innerHTML = `<span class="stone__shape">${App.art.stone()}</span>`;
      const stone = { el, itemId, slot: i };
      el.addEventListener('click', () => {
        if (phase !== 'ready') return;
        App.audio.play('click');
        pick(stone);
      });
      place(stone);
      wrap.appendChild(el);
      return stone;
    });
  }

  async function intro(t) {
    phase = 'shuffling';
    setHint('돌을 올려놓고 있어요…');

    // 돌이 하나씩 위에서 떨어져 상에 놓임
    App.audio.play('drop');
    await Promise.all(
      stones.map((s, i) => {
        const p = slotPos(s.slot);
        return done(
          s.el.animate(
            [
              { transform: tr({ x: p.x, y: p.y - 240 }), opacity: 0 },
              { transform: tr({ x: p.x, y: p.y + 10 }), opacity: 1, offset: 0.75 },
              { transform: tr(p), opacity: 1 },
            ],
            { duration: 420, delay: i * 55, easing: 'ease-in', fill: 'backwards' }
          )
        );
      })
    );
    if (t !== token) return;

    setHint('돌을 섞고 있어요…');
    await shuffleStones(t);
    if (t !== token) return;

    phase = 'ready';
    stones.forEach((s) => (s.el.disabled = false));
    $('#btn-fate').disabled = false;
    setHint('돌 하나를 골라 주세요!');
  }

  async function shuffleStones(t) {
    for (const duration of SHUFFLE_ROUNDS) {
      const order = shuffle(stones.map((_, i) => i));
      const moves = [];
      for (let k = 0; k < 6; k += 2) {
        const a = stones[order[k]];
        const b = stones[order[k + 1]];
        const slotA = a.slot;
        const slotB = b.slot;
        moves.push(moveTo(a, slotB, duration, 1), moveTo(b, slotA, duration, -1));
      }
      App.audio.play('shuffle');
      await Promise.all(moves);
      if (t !== token) return;
    }
  }

  // 돌 하나를 다른 자리로 (짝꿍 돌과 반대쪽으로 둥글게 돌아감)
  function moveTo(stone, slot, duration, side) {
    const from = slotPos(stone.slot);
    const to = slotPos(slot);
    stone.slot = slot;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const lift = 70 * side;
    const mid = {
      x: (from.x + to.x) / 2 - (dy / len) * lift,
      y: (from.y + to.y) / 2 + (dx / len) * lift,
    };
    stone.el.style.zIndex = 2;
    place(stone);
    return done(
      stone.el.animate([{ transform: tr(from) }, { transform: tr(mid, ' scale(1.08)') }, { transform: tr(to) }], {
        duration,
        easing: 'ease-in-out',
      })
    ).then(() => {
      stone.el.style.zIndex = '';
    });
  }

  function lockStones() {
    stones.forEach((s) => (s.el.disabled = true));
    $('#btn-fate').disabled = true;
    $('#btn-fate').classList.add('is-away');
  }

  // ---------------------------------------------------------------
  // 운명에 맡기기: 불빛이 돌을 건너뛰다 점점 느려지며 멈춤
  // ---------------------------------------------------------------
  async function pickByFate() {
    if (phase !== 'ready') return;
    const t = token;
    phase = 'roulette';
    App.audio.play('click');
    lockStones();
    setHint('운명의 돌을 찾는 중…');

    const bySlot = stones.slice().sort((a, b) => a.slot - b.slot);
    const total = 16 + Math.floor(Math.random() * 10);
    const start = Math.floor(Math.random() * bySlot.length);
    let lit = null;
    for (let i = 0; i < total; i++) {
      if (lit) lit.el.classList.remove('is-lit');
      lit = bySlot[(start + i) % bySlot.length];
      lit.el.classList.add('is-lit');
      App.audio.play('tick');
      const p = i / total;
      await wait(60 + 260 * p * p);
      if (t !== token) return;
    }
    lit.el.classList.remove('is-lit');
    pick(lit);
  }

  // ---------------------------------------------------------------
  // 고르기 → 걸어가서 잡기 → 가운데로 → 금 → 쩍!
  // ---------------------------------------------------------------
  async function pick(stone) {
    if (phase !== 'ready' && phase !== 'roulette') return;
    phase = 'picking';
    const t = token;
    lockStones();
    stones.forEach((s) => s.el.classList.add(s === stone ? 'is-picked' : 'is-dim'));
    setHint('');

    // 1. 눈 가린 채 더듬더듬 그 돌 쪽으로
    const screen = $('#screen-dol');
    const from = rectIn(stone.el, screen);
    setCharacter('reach', '더듬더듬…');
    movePlayer(clamp(from.x + from.w / 2, 200, 1720), true);
    await wait(1000);
    if (t !== token) return;

    // 2. 잡았다!
    setBubble('이거다!');
    App.audio.play('pick');
    await done(
      stone.el.querySelector('.stone__shape').animate(
        [
          { transform: 'none' },
          { transform: 'translateY(-24px) rotate(-6deg)' },
          { transform: 'translateY(-24px) rotate(6deg)' },
          { transform: 'translateY(-30px) rotate(0)' },
        ],
        { duration: 500, easing: 'ease-out', fill: 'forwards' }
      )
    );
    if (t !== token) return;

    // 3. 돌이 가운데로 날아가며 커짐 (뒤는 흐리게)
    const crack = buildCrack(from);
    stone.el.style.visibility = 'hidden';
    showBackdrop();
    setBubble('두구두구두구…');
    await flyToCenter(crack, from);
    if (t !== token) return;

    // 4. 두구두구 흔들리며 금이 점점 커짐
    App.audio.play('drumroll');
    const whole = crack.querySelector('.crack__whole');
    const steps = [
      [3, 700],
      [5, 500],
      [8, 400],
    ];
    for (let i = 0; i < steps.length; i++) {
      await shake(whole, steps[i][0], steps[i][1]);
      if (t !== token) return;
      crack.dataset.stage = String(i + 1);
      App.audio.play('crackle');
    }
    await shake(whole, 10, 260);
    if (t !== token) return;

    // 5. 쩍!
    App.state.picks[charId] = stone.itemId;
    App.state.order.push(charId);
    breakStone(crack);
    await wait(120);
    if (t !== token) return;

    // 6. 두둥!
    revealItem(stone.itemId, t);
  }

  // 가운데로 날아갈 큰 돌 (통째 + 금 따라 갈라질 두 조각)
  function buildCrack(from) {
    const stage = $('#crack-stage');
    stage.innerHTML =
      `<div class="crack" data-stage="0">` +
      `<div class="crack__whole">${App.art.stone({ crack: true })}</div>` +
      `<div class="crack__half crack__half--l">${App.art.stone({ crack: true })}</div>` +
      `<div class="crack__half crack__half--r">${App.art.stone({ crack: true })}</div>` +
      `</div>`;
    const crack = stage.firstChild;
    crack.style.transform = tr(from);
    return crack;
  }

  function showBackdrop() {
    const reveal = $('#dol-reveal');
    reveal.classList.remove('hidden');
    void reveal.offsetWidth; // 다음 클래스가 전환 효과로 적용되도록
    reveal.classList.add('is-on');
  }

  function flyToCenter(crack, from) {
    const to = { x: CENTER.x - 100, y: CENTER.y - 75 };
    const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 80 };
    crack.style.transform = tr(to, ` scale(${BIG})`);
    return done(
      crack.animate(
        [
          { transform: tr(from, ' scale(1)') },
          { transform: tr(mid, ' scale(1.6) rotate(-8deg)') },
          { transform: tr(to, ` scale(${BIG})`) },
        ],
        { duration: 900, easing: 'ease-in-out' }
      )
    );
  }

  function shake(el, amp, duration) {
    const frames = [];
    for (let i = 0; i < 8; i++) {
      const x = (Math.random() * 2 - 1) * amp;
      const y = (Math.random() * 2 - 1) * amp * 0.5;
      const r = (Math.random() * 2 - 1) * amp * 0.6;
      frames.push({ transform: `translate(${x}px, ${y}px) rotate(${r}deg)` });
    }
    frames.push({ transform: 'none' });
    return done(el.animate(frames, { duration, easing: 'linear' }));
  }

  function breakStone(crack) {
    App.audio.play('crack');
    crack.classList.add('is-broken');
    const [left, right] = crack.querySelectorAll('.crack__half');
    [
      [left, -1],
      [right, 1],
    ].forEach(([half, dir]) => {
      half.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${70 * dir}px, 20px) rotate(${28 * dir}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${100 * dir}px, 110px) rotate(${50 * dir}deg)`, opacity: 0 },
        ],
        { duration: 850, easing: 'ease-out', fill: 'forwards' }
      );
    });
    burst();
  }

  // 번쩍 + 돌 파편 + 먼지
  function burst() {
    const stage = $('#crack-stage');
    const add = (cls, x, y, size) => {
      const el = document.createElement('div');
      el.className = cls;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      if (size) {
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
      }
      stage.appendChild(el);
      return el;
    };

    add('burst-flash', CENTER.x, CENTER.y).animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.2)', opacity: 1 },
        { transform: 'translate(-50%, -50%) scale(3)', opacity: 0 },
      ],
      { duration: 650, easing: 'ease-out', fill: 'forwards' }
    );

    for (let i = 0; i < 14; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 180 + Math.random() * 240;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist * 0.7;
      add('pebble', CENTER.x, CENTER.y, 14 + Math.random() * 24).animate(
        [
          { transform: 'translate(-50%, -50%)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx * 0.7}px), calc(-50% + ${dy * 0.7 - 40}px)) rotate(120deg)`, opacity: 1, offset: 0.5 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 180}px)) rotate(260deg)`, opacity: 0 },
        ],
        { duration: 750 + Math.random() * 350, easing: 'ease-out', fill: 'forwards' }
      );
    }

    for (let i = 0; i < 7; i++) {
      const dx = (Math.random() * 2 - 1) * 170;
      const dy = 40 + Math.random() * 80;
      add('dust', CENTER.x + dx, CENTER.y + dy, 80 + Math.random() * 70).animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.3)', opacity: 0.85 },
          { transform: `translate(-50%, calc(-50% - 40px)) scale(1.7)`, opacity: 0 },
        ],
        { duration: 900 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }
      );
    }
  }

  // 아이템 주변으로 반짝이가 퍼짐
  function sparkleBurst() {
    const stage = $('#crack-stage');
    for (let i = 0; i < 14; i++) {
      const el = document.createElement('div');
      el.className = 'spark';
      const size = 26 + Math.random() * 30;
      el.style.left = `${CENTER.x}px`;
      el.style.top = `${CENTER.y}px`;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.innerHTML = App.art.sparkleSvg(App.art.PARTY[i % App.art.PARTY.length]);
      stage.appendChild(el);
      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
      const dist = 200 + Math.random() * 160;
      el.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.2)', opacity: 1 },
          {
            transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px)) scale(1) rotate(180deg)`,
            opacity: 0,
          },
        ],
        { duration: 1000 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }
      );
    }
  }

  // ---------------------------------------------------------------
  // 아이템 두둥!
  // ---------------------------------------------------------------
  async function revealItem(itemId, t) {
    phase = 'revealed';
    const item = App.items.get(itemId);
    const reveal = $('#dol-reveal');
    $('#reveal-icon').innerHTML = App.items.icon(itemId);
    $('#reveal-name').textContent = item.name;
    $('#reveal-title').textContent = `“${item.title}”`;
    $('#reveal-bonus').classList.toggle('hidden', !App.isSamePick());

    reveal.classList.add('show-item');
    App.audio.play('reveal');
    $('#reveal-icon').animate(
      [
        { transform: 'translateY(80px) scale(0.2) rotate(-20deg)', opacity: 0 },
        { transform: 'translateY(-20px) scale(1.25) rotate(6deg)', opacity: 1, offset: 0.55 },
        { transform: 'translateY(0) scale(0.95) rotate(0)', opacity: 1, offset: 0.8 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 800, easing: 'cubic-bezier(.2,.8,.3,1)' }
    );
    sparkleBurst();

    // 눈가리개 벗고 만세! (아이템이 잘 보이게 왼쪽으로 비켜 줌)
    setCharacter('happy', `${josa(item.name, '이다', '다')}!`);
    movePlayer(PLAYER_REVEAL, true);

    await wait(500);
    if (t !== token) return;
    reveal.classList.add('show-text');
    await wait(600);
    if (t !== token) return;
    reveal.classList.add('show-actions');
  }

  // 두 명 모두 끝났으면 결과로, 아니면 캐릭터 선택으로
  function nextStep() {
    const allDone = App.characters.order.every((id) => App.state.picks[id]);
    return allDone
      ? { label: '결과 보러 가기 ▶', go: () => App.go('result') }
      : { label: '다음 사람 차례 ▶', go: () => App.go('select') };
  }

  function openMeaning() {
    if (phase !== 'revealed') return;
    App.audio.play('click');
    const itemId = App.state.picks[charId];
    const next = nextStep();
    App.showMeaning({
      charId,
      itemId,
      bonus: App.isSamePick(),
      next: { label: next.label, onClick: next.go },
    });
    // 의미 카드를 닫아도 다음으로 넘어갈 수 있게
    const nextBtn = $('#btn-dol-next');
    nextBtn.textContent = next.label;
    nextBtn.classList.remove('hidden');
  }

  return { init, enter };
})();
