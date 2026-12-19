// 축하 효과: 꽃가루(색종이·하트) 팡!
App.effects = (function () {
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function piece(layer) {
    const el = document.createElement('div');
    el.className = 'confetto';
    const color = pick(App.art.PARTY.concat(['#ffffff']));
    const kind = Math.random();
    if (kind < 0.22) {
      // 하트
      const size = rand(22, 34);
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.innerHTML = `<svg viewBox="0 0 100 100"><path d="${App.art.heartPath(50, 52, 34)}" fill="${color}"/></svg>`;
    } else {
      // 색종이 (네모·동그라미)
      const round = kind > 0.8;
      el.style.width = `${round ? rand(10, 14) : rand(12, 20)}px`;
      el.style.height = `${round ? rand(10, 14) : rand(7, 11)}px`;
      el.style.borderRadius = round ? '50%' : '2px';
      el.style.background = color;
    }
    layer.appendChild(el);
    return el;
  }

  // 양쪽 아래에서 위로 쏘아 올리고 + 위에서 비처럼 내림
  function confetti(container) {
    const old = container.querySelector('.confetti-layer');
    if (old) old.remove();
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    container.appendChild(layer);

    [
      [100, 1],
      [1820, -1],
    ].forEach(([x0, dir]) => {
      for (let i = 0; i < 45; i++) {
        const el = piece(layer);
        el.style.left = `${x0}px`;
        el.style.top = '1080px';
        const dx = dir * rand(250, 950);
        const peak = rand(550, 980);
        const spin = rand(360, 1080) * (Math.random() < 0.5 ? -1 : 1);
        el.animate(
          [
            { transform: 'translate(0, 0) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(.2,.8,.4,1)' },
            { transform: `translate(${dx * 0.65}px, ${-peak}px) rotate(${spin * 0.4}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
            { transform: `translate(${dx}px, ${rand(150, 400)}px) rotate(${spin}deg)`, opacity: 0.9 },
          ],
          { duration: rand(2600, 3800), delay: rand(0, 250), fill: 'both' }
        );
      }
    });

    for (let i = 0; i < 60; i++) {
      const el = piece(layer);
      el.style.left = `${rand(0, 1920)}px`;
      el.style.top = '-40px';
      const sway = rand(40, 120) * (Math.random() < 0.5 ? -1 : 1);
      el.animate(
        [
          { transform: 'translate(0, 0) rotate(0deg)' },
          { transform: `translate(${sway}px, 380px) rotate(${rand(90, 270)}deg)` },
          { transform: `translate(${-sway}px, 760px) rotate(${rand(270, 450)}deg)` },
          { transform: `translate(${sway * 0.5}px, 1160px) rotate(${rand(450, 720)}deg)` },
        ],
        { duration: rand(3200, 5200), delay: rand(200, 1600), easing: 'linear', fill: 'both' }
      );
    }

    setTimeout(() => layer.remove(), 7500);
  }

  return { confetti };
})();
