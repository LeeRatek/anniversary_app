// 앱 시작점: 진행 상태, 화면 전환, 1·2·4번 화면, 의미 카드, 키보드
(function () {
  const { $, wait, josa } = App.util;
  const C = App.characters;

  // ---------------------------------------------------------------
  // 진행 상태: 누가 어떤 아이템을 뽑았는지
  // ---------------------------------------------------------------
  App.state = { picks: {}, order: [] };

  App.resetState = function () {
    App.state.picks = {};
    App.state.order = [];
  };

  // 두 사람이 모두 뽑았고, 같은 아이템인지
  App.isSamePick = function () {
    const [a, b] = C.order.map((id) => App.state.picks[id]);
    return Boolean(a && b && a === b);
  };

  // ---------------------------------------------------------------
  // 화면 크기 맞추기: 1920×1080 기준으로 그리고 창 크기에 맞춰 확대·축소
  // ---------------------------------------------------------------
  const BASE_W = 1920;
  const BASE_H = 1080;

  function fit() {
    const scale = Math.min(window.innerWidth / BASE_W, window.innerHeight / BASE_H);
    $('#app').style.transform = `translate(-50%, -50%) scale(${scale})`;
    // 폰처럼 작은 화면: 버튼·글씨를 키움 (style.css 의 body.is-small)
    document.body.classList.toggle('is-small', scale < 0.6);
  }

  // ---------------------------------------------------------------
  // 화면 전환
  // ---------------------------------------------------------------
  const screens = {};
  let currentScreen = null;

  App.go = function (id, params) {
    const prev = $('.screen.is-active');
    if (prev) prev.classList.remove('is-active');
    $('#screen-' + id).classList.add('is-active');
    document.body.dataset.screen = id;
    currentScreen = id;
    closeMeaning();
    closeItemBook();
    if (screens[id] && screens[id].enter) screens[id].enter(params);
  };

  // 화면이 어두워졌다가 문구가 차례로 떠오르고 다시 밝아지는 연출
  // lines: [{ html, hold }], swap: 어두운 동안 실행할 화면 전환
  App.transition = async function (lines, swap) {
    const layer = $('#transition');
    const text = $('#transition-text');
    layer.classList.add('is-on');
    $('#letterbox-fade').classList.add('is-on');
    await wait(900);
    if (swap) swap();
    for (const line of lines) {
      text.innerHTML = line.html;
      text.classList.add('is-on');
      await wait(line.hold || 2500);
      text.classList.remove('is-on');
      await wait(800);
    }
    layer.classList.remove('is-on');
    $('#letterbox-fade').classList.remove('is-on');
    await wait(900);
  };

  // ---------------------------------------------------------------
  // 의미 카드 (돌잡이 화면, 결과 화면에서 함께 사용)
  // ---------------------------------------------------------------
  let meaningNext = null;

  App.showMeaning = function ({ charId, itemId, bonus, next }) {
    const item = App.items.get(itemId);
    $('#meaning-icon').innerHTML = App.items.icon(itemId);
    $('#meaning-who').textContent = charId
      ? `${C.subject(charId)} 잡은 아이템`
      : `돌잡이 아이템${item.ours ? ' · 미르와 승민이의 아이디어' : ''}`;
    $('#meaning-name').textContent = item.name;
    $('#meaning-title').textContent = `“${item.title}”`;
    $('#meaning-body').innerHTML = App.items
      .meaningLines(itemId, charId)
      .map((line) => `<p>${line}</p>`)
      .join('');

    const bonusBox = $('#meaning-bonus');
    bonusBox.classList.toggle('hidden', !bonus);
    if (bonus) {
      bonusBox.innerHTML =
        `<b>✨ 천생연분 보너스!</b> 두 사람이 똑같은 ${josa(item.name, '을', '를')} 잡았어요.<br>` +
        '생각도 마음도 닮아 가는, 하늘이 맺어 준 짝꿍이라는 뜻이에요!';
    }

    const card = $('#meaning .modal__card');
    card.style.setProperty('--c', charId ? C.get(charId).color : '#FF7FA3');
    card.style.setProperty('--c-light', charId ? C.get(charId).light : '#FFE1E9');

    meaningNext = next || null;
    const nextBtn = $('#meaning-next');
    nextBtn.classList.toggle('hidden', !next);
    if (next) nextBtn.textContent = next.label;

    $('#meaning').classList.add('is-open');
  };

  function closeMeaning() {
    $('#meaning').classList.remove('is-open');
  }

  // ---------------------------------------------------------------
  // 돌잡이 아이템 도감 (시작 화면): 어떤 아이템이 있고 무슨 뜻인지
  // ---------------------------------------------------------------
  function buildItemBook() {
    const grid = $('#item-book-grid');
    grid.innerHTML = App.items.list
      .map(
        (item) =>
          `<button type="button" class="item-tile" data-item="${item.id}">` +
          (item.ours ? '<span class="item-tile__ours">우리 아이디어 💕</span>' : '') +
          App.items.icon(item.id) +
          `<b class="item-tile__name">${item.name}</b>` +
          `<span class="item-tile__title">${item.title}</span></button>`
      )
      .join('');
    grid.addEventListener('click', (e) => {
      const tile = e.target.closest('.item-tile');
      if (!tile) return;
      App.audio.play('click');
      App.showMeaning({ itemId: tile.dataset.item, next: { label: '← 목록으로', onClick: closeMeaning } });
    });
  }

  function openItemBook() {
    App.audio.play('click');
    $('#item-book').classList.add('is-open');
  }

  function closeItemBook() {
    $('#item-book').classList.remove('is-open');
  }

  // ---------------------------------------------------------------
  // 1. 타이틀
  // ---------------------------------------------------------------
  screens.title = {
    enter() {
      $('#title-chars').innerHTML = C.order.map((id) => C.render(id, 'wave')).join('');
    },
  };

  // ---------------------------------------------------------------
  // 2. 캐릭터 고르기
  // ---------------------------------------------------------------
  screens.select = {
    enter() {
      const first = App.state.order.length === 0;
      $('#select-title').textContent = first
        ? '누가 먼저 돌잡이를 할까요?'
        : '이제 다음 사람 차례예요!';

      const wrap = $('#select-cards');
      wrap.innerHTML = '';
      C.order.forEach((id) => {
        const c = C.get(id);
        const pickedId = App.state.picks[id];
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'char-card' + (pickedId ? ' is-done' : '');
        card.disabled = Boolean(pickedId);
        card.style.setProperty('--c', c.color);
        card.style.setProperty('--c-light', c.light);
        card.innerHTML =
          `<div class="char-card__figure">${C.render(id, 'wave')}</div>` +
          `<div class="char-card__name">${c.name}</div>` +
          `<div class="char-card__label">${c.label}</div>` +
          (pickedId
            ? `<div class="char-card__done">완료 ✔ ${App.items.icon(pickedId)}</div>`
            : '');
        card.addEventListener('click', () => {
          App.audio.play('click');
          App.go('dol', id);
        });
        wrap.appendChild(card);
      });
    },
  };

  // ---------------------------------------------------------------
  // 3. 돌잡이 (dol.js)
  // ---------------------------------------------------------------
  screens.dol = { enter: (id) => App.dol.enter(id) };

  // ---------------------------------------------------------------
  // 4. 돌잡이 결과
  // ---------------------------------------------------------------
  screens.result = {
    enter() {
      const same = App.isSamePick();
      const wrap = $('#result-cards');
      wrap.innerHTML = '';
      C.order.forEach((id) => {
        const c = C.get(id);
        const item = App.items.get(App.state.picks[id]);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'result-card';
        card.style.setProperty('--c', c.color);
        card.style.setProperty('--c-light', c.light);
        card.innerHTML =
          `<div class="result-card__figure">${C.render(id, 'happy')}` +
          `<span class="result-card__held">${App.items.icon(item.id)}</span></div>` +
          `<div class="result-card__name">${c.name}</div>` +
          `<div class="result-card__item">${App.items.icon(item.id)}` +
          `<div><b>${item.name}</b><span>${item.title}</span></div></div>` +
          `<div class="result-card__more">의미 다시 보기</div>`;
        card.addEventListener('click', () => {
          App.audio.play('click');
          App.showMeaning({ charId: id, itemId: item.id, bonus: same });
        });
        wrap.appendChild(card);
      });

      $('#result-bonus').classList.toggle('hidden', !same);

      const [idA, idB] = C.order;
      const [itemA, itemB] = C.order.map((id) => App.items.get(App.state.picks[id]).name);
      const picked = same
        ? `${josa(C.get(idA).call, '과', '와')} ${C.topic(idB)} 둘 다 ${josa(itemA, '을', '를')} 잡았어요.`
        : `${C.topic(idA)} ${josa(itemA, '을', '를')}, ${C.topic(idB)} ${josa(itemB, '을', '를')} 잡았어요.`;
      $('#result-message').innerHTML =
        '<p>태어난 지 100일 된 우리 사랑, 돌잡이 대성공!</p>' +
        `<p>${picked}</p>` +
        '<p>이 사랑이 200일, 1000일, 그리고 평생 무럭무럭 자라길 모두가 축복합니다 💜💚</p>';

      App.audio.play('fanfare');
      App.effects.confetti($('#screen-result'));
    },
  };

  // ---------------------------------------------------------------
  // 5·6. 가창 무대, 7. 엔딩 (concert.js)
  // ---------------------------------------------------------------
  screens.stage = { enter: (index) => App.concert.enterStage(index) };
  screens.ending = { enter: () => App.concert.enterEnding() };

  // ---------------------------------------------------------------
  // 버튼·키보드
  // ---------------------------------------------------------------
  // 전체화면. 크롬·엣지에서는 Esc를 앱이 받도록 해서
  // Esc를 짧게 누르면 의미 카드만 닫히고, 길게 누르면 전체화면이 풀림
  function enterFullscreen() {
    const root = document.documentElement;
    if (document.fullscreenElement || !root.requestFullscreen) return;
    root
      .requestFullscreen()
      .then(() => {
        if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => {});
        // 폰(안드로이드)은 가로로 고정
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
      })
      .catch(() => {});
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else enterFullscreen();
  }

  // 화면 꺼짐 방지 (크롬·엣지). 창을 다시 보면 다시 요청
  let wakeLock = null;
  let wantAwake = false;
  function keepAwake() {
    wantAwake = true;
    if (wakeLock || !('wakeLock' in navigator)) return;
    navigator.wakeLock
      .request('screen')
      .then((lock) => {
        wakeLock = lock;
        lock.addEventListener('release', () => (wakeLock = null));
      })
      .catch(() => {});
  }
  document.addEventListener('visibilitychange', () => {
    if (wantAwake && document.visibilityState === 'visible') keepAwake();
  });

  // 마우스를 3초 동안 움직이지 않으면 커서 숨김 (노래할 때 화면이 깔끔하게)
  let cursorTimer = null;
  function wakeCursor() {
    document.body.classList.remove('hide-cursor');
    clearTimeout(cursorTimer);
    cursorTimer = setTimeout(() => document.body.classList.add('hide-cursor'), 3000);
  }
  ['mousemove', 'mousedown', 'touchstart'].forEach((type) => document.addEventListener(type, wakeCursor, { passive: true }));

  // 돌잔치 도중 실수로 창을 닫거나 새로고침하려 하면 한 번 물어봄
  window.addEventListener('beforeunload', (e) => {
    if (App.state.order.length > 0 && currentScreen !== 'ending' && currentScreen !== 'title') {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  function bindControls() {
    $('#btn-start').addEventListener('click', () => {
      App.audio.play('click');
      App.audio.startBgm();
      enterFullscreen(); // 시작하면 바로 전체화면 (F 키로 끄고 켤 수 있음)
      keepAwake(); // 잔치 동안 화면이 꺼지지 않게
      App.go('select');
    });

    $('#btn-sing').addEventListener('click', () => App.concert.begin());

    $('#btn-items').addEventListener('click', openItemBook);
    $('#item-book-close').addEventListener('click', () => {
      App.audio.play('click');
      closeItemBook();
    });
    $('#item-book').addEventListener('click', (e) => {
      if (e.target.id === 'item-book') closeItemBook(); // 카드 바깥 클릭
    });

    $('#meaning-close').addEventListener('click', () => {
      App.audio.play('click');
      closeMeaning();
    });
    $('#meaning').addEventListener('click', (e) => {
      if (e.target.id === 'meaning') closeMeaning(); // 카드 바깥 클릭
    });
    $('#meaning-next').addEventListener('click', () => {
      App.audio.play('click');
      if (meaningNext) meaningNext.onClick();
    });

    const toggleSound = () => {
      const muted = App.audio.toggleMute();
      $('#btn-sound').textContent = muted ? '🔇' : '🔊';
    };
    $('#btn-sound').addEventListener('click', toggleSound);

    document.addEventListener('keydown', (e) => {
      // 가창 무대: 스페이스바, → 키, 발표용 리모컨(PageDown)으로 다음
      if (currentScreen === 'stage' && ['Space', 'ArrowRight', 'PageDown'].includes(e.code)) {
        e.preventDefault();
        App.concert.next();
        return;
      }
      // Esc: 의미 카드 → 아이템 도감 순서로 닫기
      if (e.code === 'Escape') {
        if ($('#meaning').classList.contains('is-open')) closeMeaning();
        else closeItemBook();
      }
      // M 키: 소리 켜기/끄기
      if (e.code === 'KeyM') toggleSound();
      // F 키: 전체화면 켜기/끄기
      if (e.code === 'KeyF') toggleFullscreen();
    });
  }

  // ---------------------------------------------------------------
  // 개발·확인용 바로가기: index.html#result, #stage, #stage2, #ending
  // (뽑기 결과가 없으면 무작위로 채움)
  // ---------------------------------------------------------------
  function devJump() {
    const target = location.hash.slice(1);
    if (!target) return false;
    const fillPicks = () => {
      C.order.forEach((id) => {
        if (!App.state.picks[id]) {
          const list = App.items.list;
          App.state.picks[id] = list[Math.floor(Math.random() * list.length)].id;
          App.state.order.push(id);
        }
      });
    };
    if (target === 'select') App.go('select');
    else if (target === 'dol' || target === 'dol-mir') App.go('dol', 'mir');
    else if (target === 'dol-seungmin') App.go('dol', 'seungmin');
    else if (target === 'result') { fillPicks(); App.go('result'); }
    else if (target === 'same') {
      App.state.picks = { mir: 'ring', seungmin: 'ring' };
      App.state.order = ['mir', 'seungmin'];
      App.go('result');
    }
    else if (target === 'stage') { fillPicks(); App.go('stage', 0); }
    else if (target === 'stage2') { fillPicks(); App.go('stage', 1); }
    else if (target === 'ending') { fillPicks(); App.go('ending'); }
    else return false;
    return true;
  }

  // ---------------------------------------------------------------
  // 장식: 가랜드, 타이틀 풍선·하트
  // ---------------------------------------------------------------
  function decorate() {
    const bunting = App.art.bunting();
    document.querySelectorAll('[data-bunting]').forEach((screen) => {
      screen.insertAdjacentHTML('afterbegin', `<div class="bunting" aria-hidden="true">${bunting}</div>`);
    });

    const A = App.art;
    const balloons = [
      { x: 120, y: 250, color: '#8E63CE', size: 150, delay: 0 },
      { x: 250, y: 330, color: '#FF8FAB', size: 120, delay: -1.2 },
      { x: 1650, y: 250, color: '#8BC34A', size: 150, delay: -0.6 },
      { x: 1540, y: 340, color: '#FFD166', size: 120, delay: -1.8 },
    ];
    const hearts = [
      { x: 330, y: 160, color: '#FF8FAB', size: 56, delay: -0.5 },
      { x: 440, y: 760, color: '#8E63CE', size: 48, delay: -2 },
      { x: 180, y: 640, color: '#8BC34A', size: 64, delay: -1 },
      { x: 1520, y: 160, color: '#8E63CE', size: 52, delay: -3 },
      { x: 1440, y: 760, color: '#8BC34A', size: 48, delay: -1.5 },
      { x: 1700, y: 640, color: '#FF8FAB', size: 64, delay: -2.5 },
    ];
    $('#title-deco').innerHTML =
      balloons
        .map(
          (b) =>
            `<div class="float balloon" style="left:${b.x}px;top:${b.y}px;width:${b.size}px;animation-delay:${b.delay}s">${A.balloon(b.color)}</div>`
        )
        .join('') +
      hearts
        .map(
          (h) =>
            `<div class="float" style="left:${h.x}px;top:${h.y}px;width:${h.size}px;height:${h.size}px;animation-delay:${h.delay}s">${A.heart(h.color)}</div>`
        )
        .join('');
  }

  // ---------------------------------------------------------------
  // 폰: 홈 화면 앱(PWA) + 세로 화면 안내
  // ---------------------------------------------------------------
  function setupPhone() {
    // 인터넷 주소(GitHub Pages 등)로 열었을 때만: 홈 화면에 추가 + 인터넷 없이도 실행되게 저장
    if (/^https?:$/.test(location.protocol)) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = 'manifest.webmanifest';
      document.head.appendChild(link);
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    $('#rotate-hint-skip').addEventListener('click', () => document.body.classList.add('rotate-skipped'));
  }

  // ---------------------------------------------------------------
  // 시작
  // ---------------------------------------------------------------
  function start() {
    // 확인용 캡처: index.html?still → 움직임을 모두 멈춘 상태로 표시
    if (new URLSearchParams(location.search).has('still')) document.body.classList.add('still');
    fit();
    window.addEventListener('resize', fit);
    decorate();
    buildItemBook();
    setupPhone();
    bindControls();
    App.dol.init();
    App.concert.init();
    if (!devJump()) App.go('title');
  }

  start();
})();
