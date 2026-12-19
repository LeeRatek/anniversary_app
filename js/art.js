// 공통 그림: 하트, 반짝이, 음표, 빗방울, 돌, 풍선, 가랜드
// 모든 그림은 SVG로 그려서 큰 TV에서도 깨지지 않음
App.art = (function () {
  const INK = '#4A3B52';
  // 색동 (돌복 소매 줄무늬)
  const SAEKDONG = ['#F2545B', '#FFC94D', '#6CC08B', '#5AA9E6', '#FF8FB1'];
  const PARTY = ['#FF8FAB', '#FFD166', '#8E63CE', '#7FD1AE', '#8BC34A', '#7CC3F0', '#F2545B'];

  const r1 = (n) => Math.round(n * 10) / 10;

  // 하트 path: 가운데 (cx, cy), 크기 s (가로 약 1.8s, 세로 약 1.65s)
  function heartPath(cx, cy, s) {
    return (
      `M${r1(cx)} ${r1(cy + s * 0.9)} ` +
      `C${r1(cx - s * 1.6)} ${r1(cy - s * 0.1)} ${r1(cx - s * 0.7)} ${r1(cy - s * 1.25)} ${r1(cx)} ${r1(cy - s * 0.45)} ` +
      `C${r1(cx + s * 0.7)} ${r1(cy - s * 1.25)} ${r1(cx + s * 1.6)} ${r1(cy - s * 0.1)} ${r1(cx)} ${r1(cy + s * 0.9)} Z`
    );
  }

  // 네 갈래 반짝이 path
  function sparklePath(cx, cy, r) {
    return (
      `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} ` +
      `Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`
    );
  }

  function sparkle(cx, cy, r, color) {
    return `<path d="${sparklePath(cx, cy, r)}" fill="${color || '#FFD54F'}" stroke="none"/>`;
  }

  function drop(x, y, color) {
    return (
      `<path d="M${x} ${y - 10} C${x + 3} ${y - 4} ${x + 8} ${y + 1} ${x + 8} ${y + 5} ` +
      `A8 8 0 0 1 ${x - 8} ${y + 5} C${x - 8} ${y + 1} ${x - 3} ${y - 4} ${x} ${y - 10} Z" ` +
      `fill="${color || '#7CC3F0'}" stroke="none"/>`
    );
  }

  // 음표 하나 (x, y = 머리 위치)
  function note(x, y, color) {
    const c = color || INK;
    return (
      `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" transform="rotate(-20 ${x} ${y})" fill="${c}" stroke="none"/>` +
      `<path d="M${x + 8} ${y - 2} L${x + 8} ${y - 34} Q${x + 20} ${y - 30} ${x + 22} ${y - 18}" fill="none" stroke="${c}" stroke-width="4.5"/>`
    );
  }

  // 외곽선 스타일을 한 번에 입히는 SVG 껍데기
  function svg(viewBox, body, cls) {
    return (
      `<svg class="${cls || ''}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
      `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`
    );
  }

  function heart(color, extra) {
    return svg('0 0 100 100', `<path d="${heartPath(50, 52, 30)}" fill="${color}" stroke-width="4"/>` + (extra || ''), 'heart-svg');
  }

  // 돌이 갈라지는 금 (좌표는 css의 .crack__half clip-path와 맞춰 둠)
  const CRACK_MAIN = 'M104 20 L96 44 L112 68 L94 92 L108 116 L100 140';
  const CRACK_BRANCH = 'M112 68 L128 60 L138 66 M94 92 L78 98 L70 92 M108 116 L122 122';

  // 돌잡이 돌 (10개 모두 똑같이 생김). opts.crack: 금 선을 함께 그림
  function stone(opts) {
    const crack = opts && opts.crack
      ? `<path class="stone-crack stone-crack--main" pathLength="100" d="${CRACK_MAIN}" fill="none" stroke-width="5"/>` +
        `<path class="stone-crack stone-crack--branch" pathLength="100" d="${CRACK_BRANCH}" fill="none" stroke-width="4"/>`
      : '';
    return svg(
      '0 0 200 150',
      '<ellipse class="stone-shadow" cx="100" cy="140" rx="80" ry="8" fill="rgba(74,59,82,.16)" stroke="none"/>' +
        '<path d="M22 108 C12 62 58 20 104 20 C152 20 190 58 182 106 C178 132 142 140 100 140 C58 140 26 134 22 108 Z" fill="#CFC9C1"/>' +
        '<path d="M30 112 C42 128 70 132 100 132 C134 132 162 128 174 110 C168 128 140 135 100 135 C62 135 38 130 30 112 Z" fill="#B3ACA3" stroke="none"/>' +
        '<ellipse cx="70" cy="54" rx="22" ry="11" transform="rotate(-24 70 54)" fill="#fff" opacity=".6" stroke="none"/>' +
        '<circle cx="48" cy="76" r="4" fill="#fff" opacity=".5" stroke="none"/>' +
        '<circle cx="134" cy="72" r="5" fill="#B3ACA3" stroke="none"/>' +
        '<circle cx="150" cy="94" r="3.5" fill="#B3ACA3" stroke="none"/>' +
        '<circle cx="66" cy="102" r="4" fill="#B3ACA3" stroke="none"/>' +
        '<circle cx="112" cy="108" r="3" fill="#B3ACA3" stroke="none"/>' +
        crack,
      'stone-svg'
    );
  }

  function balloon(color) {
    return svg(
      '0 0 100 170',
      `<path d="M50 104 Q38 124 52 140 Q64 154 50 168" fill="none" stroke-width="2.5"/>` +
        `<path d="M43 100 L57 100 L50 108 Z" fill="${color}" stroke-width="3.5"/>` +
        `<ellipse cx="50" cy="52" rx="38" ry="47" fill="${color}" stroke-width="4"/>` +
        `<ellipse cx="35" cy="34" rx="8" ry="14" transform="rotate(20 35 34)" fill="#fff" opacity=".5" stroke="none"/>`,
      'balloon-svg'
    );
  }

  // 화면 위 양쪽 모서리에 걸리는 돌잔치 가랜드 (가운데 제목 자리는 비워 둠)
  function bunting() {
    const W = 1920;
    const top = 4;
    const sag = 66;
    const count = 8;
    const garlands = [
      [-10, 620],
      [W - 620, W + 10],
    ];
    let body = '';
    let k = 0;
    garlands.forEach(([x0, x2]) => {
      body += `<path d="M${x0} ${top} Q${(x0 + x2) / 2} ${2 * sag - top} ${x2} ${top}" fill="none" stroke-width="3"/>`;
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const x = x0 + (x2 - x0) * t;
        // 끈(2차 곡선) 위의 점과 기울기: 가운데가 sag까지 처짐
        const y = top + 4 * t * (1 - t) * (sag - top);
        const slope = (4 * (1 - 2 * t) * (sag - top)) / (x2 - x0);
        const angle = (Math.atan(slope) * 180) / Math.PI;
        const color = PARTY[k++ % PARTY.length];
        body +=
          `<path d="M${r1(x - 24)} ${r1(y)} L${r1(x + 24)} ${r1(y)} L${r1(x)} ${r1(y + 44)} Z" ` +
          `transform="rotate(${r1(angle)} ${r1(x)} ${r1(y)})" fill="${color}" stroke-width="3"/>`;
      }
    });
    return svg(`0 0 ${W} 120`, body, 'bunting-svg');
  }

  // 무대 위쪽 커튼 장식 (물결 모양 + 금색 테두리)
  function valance() {
    const W = 1920;
    const top = 46;
    const drop = 44;
    const n = 12;
    const w = W / n;
    let d = `M0 0 H${W} V${top}`;
    for (let i = n - 1; i >= 0; i--) {
      d += ` Q${r1(i * w + w / 2)} ${top + drop * 2} ${r1(i * w)} ${top}`;
    }
    d += ' Z';
    return svg(
      `0 0 ${W} 140`,
      `<path d="${d}" fill="#9c1535" stroke="#F4C25B" stroke-width="6"/>` +
        `<path d="M0 26 H${W}" fill="none" stroke="#F4C25B" stroke-width="4"/>` +
        `<path d="M0 12 H${W}" fill="none" stroke="#6e0c20" stroke-width="8"/>`,
      'valance-svg'
    );
  }

  // 엔딩 언덕 (뒤 언덕 + 앞 언덕)
  function hills() {
    return svg(
      '0 0 1920 520',
      '<path d="M0 110 C250 10 520 20 760 120 L1160 120 C1400 20 1670 10 1920 110 V520 H0 Z" fill="#c6a0e0" stroke="none"/>' +
        '<path d="M0 200 C500 100 800 68 960 70 C1150 72 1450 110 1920 180 V520 H0 Z" fill="#9a78cc" stroke="none"/>',
      'hills-svg'
    );
  }

  // 아이템이 나올 때 튀는 반짝이 하나
  function sparkleSvg(color) {
    return svg('0 0 40 40', `<path d="${sparklePath(20, 20, 18)}" fill="${color}" stroke-width="2.5"/>`, 'spark-svg');
  }

  return {
    INK, SAEKDONG, PARTY,
    heartPath, sparklePath, sparkle, sparkleSvg, drop, note, svg, heart, stone, balloon, bunting, valance, hills,
  };
})();
