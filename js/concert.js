// 5·6번 화면: 서로를 위한 가창 / 7번 화면: 엔딩
// 결과 → (어두워짐 + 문구) → 닫힌 커튼 + 안내판 → 커튼 열림 → 미르 무대
// → 박수 + 커튼 닫힘 → 승민 무대 → 박수 + 조명 하나씩 꺼짐 → 노을 엔딩
App.concert = (function () {
  const { $, wait } = App.util;
  const C = App.characters;
  const ORDER_LABEL = ['첫 번째 무대', '두 번째 무대', '세 번째 무대'];
  const FANS = 24;

  let stageIndex = 0;
  let busy = false;

  const rand = (a, b) => a + Math.random() * (b - a);

  function init() {
    $('#btn-stage-next').addEventListener('click', next);
    $('#btn-restart').addEventListener('click', restart);
    buildStage();
    buildEnding();
  }

  // ---------------------------------------------------------------
  // 무대 꾸미기 (한 번만)
  // ---------------------------------------------------------------
  function buildStage() {
    const A = App.art;

    // 반짝이는 별
    $('#stage-stars').innerHTML = Array.from(
      { length: 46 },
      () =>
        `<span class="star" style="left:${rand(1, 99)}%;top:${rand(1, 55)}%;` +
        `--s:${rand(2, 5).toFixed(1)}px;--t:${rand(1.6, 4).toFixed(1)}s;--delay:${-rand(0, 4).toFixed(1)}s"></span>`
    ).join('');

    // 가수 뒤 네온 하트
    $('#stage-neon').innerHTML = `<svg viewBox="0 0 100 100"><path d="${A.heartPath(50, 54, 30)}"/></svg>`;

    // 떠오르는 음표·하트 (가수 양옆)
    const floaties = [];
    for (let i = 0; i < 10; i++) {
      const left = i % 2 === 0 ? rand(560, 780) : rand(1140, 1360);
      const art =
        i % 3 === 0
          ? A.heart(['#FF8FAB', '#FFD6E4', '#FFF3B0'][i % 3])
          : A.svg('0 0 60 70', A.note(22, 56, ['#FFFFFF', '#FFD6E4', '#FFF3B0'][i % 3]), 'note-svg');
      floaties.push(
        `<span class="floaty" style="left:${left}px;--dur:${rand(6, 9).toFixed(1)}s;--delay:${-rand(0, 9).toFixed(1)}s">${art}</span>`
      );
    }
    $('#stage-floaties').innerHTML = floaties.join('');

    // 관객 + 하트 응원봉 (가운데부터 바깥쪽으로 순서 --d, 바깥부터 꺼지게 --off)
    const mid = (FANS - 1) / 2;
    const heart = `<svg class="fan__heart" viewBox="0 0 100 100"><path d="${A.heartPath(50, 54, 34)}"/></svg>`;
    $('#stage-crowd').innerHTML = Array.from({ length: FANS }, (_, i) => {
      const left = ((i + 0.5) / FANS) * 100 + rand(-1, 1);
      const d = Math.abs(i - mid);
      return (
        `<span class="fan" style="left:${left.toFixed(2)}%;--i:${i};--off:${(mid - d).toFixed(1)};` +
        `--b:${rand(0, 22).toFixed(0)}px;--sc:${rand(0.88, 1.1).toFixed(2)}">` +
        `<span class="fan__stick">${heart}</span><span class="fan__head"></span></span>`
      );
    }).join('');

    $('#stage-valance').innerHTML = A.valance();
  }

  function buildEnding() {
    $('#ending-hills').innerHTML = App.art.hills();
    const colors = ['#FF8FAB', '#FFFFFF', '#FFD6E4', '#E4D9F5', '#E3F1CF'];
    $('#ending-hearts').innerHTML = Array.from({ length: 16 }, (_, i) => {
      const size = rand(28, 60).toFixed(0);
      return (
        `<span class="rise" style="left:${rand(2, 98).toFixed(1)}%;width:${size}px;height:${size}px;` +
        `--dur:${rand(9, 15).toFixed(1)}s;--delay:${-rand(0, 15).toFixed(1)}s">${App.art.heart(colors[i % colors.length])}</span>`
      );
    }).join('');
  }

  // ---------------------------------------------------------------
  // 커튼
  // ---------------------------------------------------------------
  function setSign(index) {
    const c = C.get(C.order[index]);
    $('#curtain-sign-order').textContent = ORDER_LABEL[index];
    $('#curtain-sign-name').textContent = c.name;
    $('#curtain-sign').style.setProperty('--c', c.color);
  }

  function setCurtain(closed, instant) {
    const screen = $('#screen-stage');
    if (instant) screen.classList.add('no-anim');
    screen.classList.toggle('is-curtain-closed', closed);
    if (instant) {
      void screen.offsetWidth; // 전환 효과 없이 바로 적용
      screen.classList.remove('no-anim');
    }
  }

  async function openCurtain() {
    App.audio.play('curtain');
    setCurtain(false);
    await wait(1700);
  }

  async function closeCurtain() {
    App.audio.play('curtain');
    setCurtain(true);
    await wait(1700);
  }

  // ---------------------------------------------------------------
  // 흐름
  // ---------------------------------------------------------------
  // 결과 화면의 [서로를 위한 가창의 시간] 버튼
  async function begin() {
    if (busy) return;
    busy = true;
    App.audio.play('click');
    App.audio.fadeOutBgm(2500);
    await App.transition([{ html: '그리고 오늘의 마지막 선물,<br><b>서로를 위한 노래</b>', hold: 3200 }], () => {
      setSign(0);
      setCurtain(true, true);
      App.go('stage', 0);
    });
    await wait(1400);
    await openCurtain();
    busy = false;
  }

  function enterStage(index) {
    stageIndex = index;
    const id = C.order[index];
    const c = C.get(id);
    const screen = $('#screen-stage');
    screen.style.setProperty('--c', c.color);
    screen.style.setProperty('--c-light', c.light);
    screen.classList.remove('off-1', 'off-2', 'off-3');

    $('#stage-banner').textContent = `${c.name}의 무대`;
    $('#stage-singer').innerHTML = C.render(id, 'sing');

    const isLast = index === C.order.length - 1;
    $('#btn-stage-next').textContent = isLast
      ? '돌잔치 끝내기'
      : `다음 무대: ${C.get(C.order[index + 1]).name} ▶`;
  }

  // 다음 무대로, 마지막 무대면 엔딩으로 (버튼·스페이스바·→ 키)
  async function next() {
    if (busy) return;
    busy = true;
    App.audio.play('applause');
    const isLast = stageIndex === C.order.length - 1;
    if (isLast) {
      await endConcert();
    } else {
      const nextIndex = stageIndex + 1;
      await wait(400);
      setSign(nextIndex);
      await closeCurtain();
      App.go('stage', nextIndex);
      await wait(1200);
      await openCurtain();
    }
    busy = false;
  }

  // 조명이 하나씩 꺼지고 → 어두워졌다가 → 노을 엔딩
  async function endConcert() {
    const screen = $('#screen-stage');
    for (const cls of ['off-1', 'off-2', 'off-3']) {
      await wait(550);
      screen.classList.add(cls);
      App.audio.play('switch');
    }
    await wait(1100);
    await App.transition([], () => {
      App.go('ending');
      App.audio.startEnding();
    });
  }

  function enterEnding() {
    const [left, right] = C.order;
    $('#ending-chars').innerHTML = C.render(left, 'holdL') + C.render(right, 'holdR');
  }

  function restart() {
    App.audio.play('click');
    App.audio.stopAll();
    App.resetState();
    App.go('title');
  }

  return { init, begin, enterStage, next, enterEnding };
})();
