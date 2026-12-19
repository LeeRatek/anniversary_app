// 캐릭터 정보와 그림 (미르·승민이 직접 그린 캐릭터 디자인을 따름)
// 미르: 검은 긴 생머리 + 일자 앞머리, 포도색 저고리·치마
// 승민: 검은 짧은 머리 + 가운데 가르마, 완두콩색 저고리 + 연두 바지, 손 흔들 땐 브이
// 공통: 정수리 머리 한 가닥, 색동 소매, 분홍 고름, 흰 신발
App.characters = (function () {
  const INK = '#4A3B52';
  const SKIN = '#FFE1C7';
  const HAIR = '#343233';
  const HAIR_LINE = '#56505A';
  const BLUSH = '#FFA8B2';
  const RIBBON = '#FD6892';
  const BLINDFOLD = '#E2577F';
  const MOUTH = '#8A3346';

  const data = {
    mir: {
      id: 'mir',
      name: '미르', // 제목·전광판용 ("미르의 무대")
      call: '미르', // 문장 속 호칭 ("미르는", "미르가")
      color: '#7E57C2', // 화면 글씨·테두리용
      light: '#E4D9F5',
      outfit: '#8252CB', // 옷 색 (그림에서 뽑은 색)
      outfitDark: '#6A3DB0',
      hair: 'long',
      bottom: 'skirt',
      label: '포도색',
    },
    seungmin: {
      id: 'seungmin',
      name: '승민',
      call: '승민이',
      color: '#8BC34A', // 화면 글씨·테두리용
      light: '#E3F1CF',
      outfit: '#CBD970', // 옷 색 (그림에서 뽑은 색)
      pants: '#D8E6A9',
      hair: 'short',
      bottom: 'pants',
      waveHand: 'peace', // 손 흔드는 포즈에서 브이
      label: '완두콩색',
    },
  };

  // 가창 순서이자 화면에 보이는 순서
  const order = ['mir', 'seungmin'];

  // 팔 각도: 0 = 아래로 내림. 왼팔은 +면 바깥쪽, 오른팔은 -면 바깥쪽
  const POSES = {
    wave: { eyes: 'open', mouth: 'smile', left: 20, right: -150 },
    blindfold: { eyes: 'none', mouth: 'o', blindfold: true, left: 35, right: -35 },
    reach: { eyes: 'none', mouth: 'wavy', blindfold: true, left: 150, right: -150 },
    happy: { eyes: 'happy', mouth: 'open', left: 140, right: -140 },
    sing: { eyes: 'happy', mouth: 'open', left: 115, right: 90, rightFront: true, mic: true },
    // 엔딩: 둘이 손잡기 (holdL = 왼쪽에 선 사람, holdR = 오른쪽에 선 사람)
    holdL: { eyes: 'happy', mouth: 'open', left: 150, right: -60 },
    holdR: { eyes: 'happy', mouth: 'open', left: 60, right: -150 },
  };

  const SHOULDER = { left: [80, 184], right: [160, 184] };

  let uid = 0;

  function get(id) {
    return data[id];
  }

  function other(id) {
    return order.find((x) => x !== id);
  }

  // '미르는' / '승민이는'
  function topic(id) {
    return App.util.josa(data[id].call, '은', '는');
  }

  // '미르가' / '승민이가'
  function subject(id) {
    return App.util.josa(data[id].call, '이', '가');
  }

  // 색동 소매 + 손 (hand: 'peace' 면 브이)
  function arm(side, angle, c, hand) {
    const [sx, sy] = SHOULDER[side];
    const clip = `sleeve-${++uid}`;
    const stripes = App.art.SAEKDONG.map(
      (col, i) => `<rect x="-14" y="${6 + i * 6}" width="28" height="6" fill="${col}"/>`
    ).join('');
    const fingers =
      hand === 'peace'
        ? `<rect x="-11" y="42" width="10" height="32" rx="5" transform="rotate(16 -6 46)" fill="${SKIN}" stroke-width="3.5"/>` +
          `<rect x="1" y="42" width="10" height="32" rx="5" transform="rotate(-16 6 46)" fill="${SKIN}" stroke-width="3.5"/>`
        : '';
    return (
      `<g class="arm arm--${side}" transform="translate(${sx} ${sy}) rotate(${angle})">` +
      `<g class="arm__swing">` +
      `<clipPath id="${clip}"><rect x="-14" y="-8" width="28" height="44" rx="10"/></clipPath>` +
      `<rect x="-14" y="-8" width="28" height="44" rx="10" fill="${c.outfit}"/>` +
      `<g clip-path="url(#${clip})" stroke="none">${stripes}</g>` +
      `<rect x="-14" y="-8" width="28" height="44" rx="10" fill="none"/>` +
      fingers +
      `<circle cx="0" cy="46" r="12" fill="${SKIN}"/>` +
      `</g></g>`
    );
  }

  // 미르의 긴 머리: 머리·어깨 뒤로 내려오는 부분 (몸보다 먼저 그림)
  function backHair(c) {
    if (c.hair !== 'long') return '';
    return (
      `<path d="M38 112 C38 40 82 24 120 24 C158 24 202 40 202 112 L206 232 Q200 247 187 240 ` +
      `Q178 250 167 241 L73 241 Q62 250 53 240 Q40 247 34 232 Z" fill="${HAIR}"/>`
    );
  }

  // 앞머리 (긴 머리: 일자 앞머리 / 짧은 머리: 가운데 가르마)
  function frontHair(c) {
    if (c.hair === 'long') {
      return (
        `<path d="M48.4 114 A73 73 0 1 1 191.6 114 L190 100 C170 93 70 93 50 100 Z" fill="${HAIR}"/>` +
        `<path d="M84 95 L86 72 M120 94 L120 66 M156 95 L154 72" fill="none" stroke="${HAIR_LINE}" stroke-width="2.5"/>`
      );
    }
    return (
      `<path d="M48.4 114 A73 73 0 1 1 191.6 114 L190 106 C176 96 140 90 124 70 L120 62 L116 70 C100 90 64 96 50 106 Z" fill="${HAIR}"/>` +
      `<path d="M123 62 C134 76 158 84 178 92 M117 62 C106 76 82 84 62 92" fill="none" stroke="${HAIR_LINE}" stroke-width="2.5"/>`
    );
  }

  function body(c) {
    const collarAndRibbon =
      // 흰 깃
      `<path d="M100 166 L120 202 L140 166 L130 166 L120 186 L110 166 Z" fill="#fff" stroke-width="3.5"/>` +
      // 고름 (리본)
      `<path d="M125 205 L116 232 L124 231 L128 207 Z" fill="${RIBBON}" stroke-width="3.5"/>` +
      `<path d="M129 205 L140 230 L132 232 L127 207 Z" fill="${RIBBON}" stroke-width="3.5"/>` +
      `<path d="M127 204 C116 194 106 200 110 208 C113 214 122 210 127 204 Z" fill="${RIBBON}" stroke-width="3.5"/>` +
      `<path d="M127 204 C138 194 148 200 144 208 C141 214 132 210 127 204 Z" fill="${RIBBON}" stroke-width="3.5"/>` +
      `<circle cx="127" cy="204" r="4.5" fill="${RIBBON}" stroke-width="3"/>`;

    if (c.bottom === 'skirt') {
      return (
        // 신발 (치마 밑으로 살짝)
        `<ellipse cx="100" cy="272" rx="18" ry="9" fill="#fff"/>` +
        `<ellipse cx="140" cy="272" rx="18" ry="9" fill="#fff"/>` +
        // 치마 + 주름
        `<path d="M82 196 Q120 188 158 196 L184 262 Q120 280 56 262 Z" fill="${c.outfit}"/>` +
        `<path d="M102 214 L94 266 M120 212 L120 271 M138 214 L146 266" fill="none" stroke="${c.outfitDark}" stroke-width="3"/>` +
        // 짧은 저고리
        `<path d="M88 168 Q120 158 152 168 L162 210 Q120 220 78 210 Z" fill="${c.outfit}"/>` +
        collarAndRibbon
      );
    }
    return (
      // 바지 + 신발
      `<rect x="86" y="226" width="30" height="42" rx="13" fill="${c.pants}"/>` +
      `<rect x="124" y="226" width="30" height="42" rx="13" fill="${c.pants}"/>` +
      `<ellipse cx="99" cy="270" rx="19" ry="10" fill="#fff"/>` +
      `<ellipse cx="141" cy="270" rx="19" ry="10" fill="#fff"/>` +
      // 저고리
      `<path d="M88 168 Q120 158 152 168 L168 236 Q120 250 72 236 Z" fill="${c.outfit}"/>` +
      collarAndRibbon
    );
  }

  function face(p) {
    let eyes = '';
    if (p.eyes === 'open') {
      eyes =
        `<ellipse cx="94" cy="112" rx="8" ry="11" fill="${INK}" stroke="none"/>` +
        `<ellipse cx="146" cy="112" rx="8" ry="11" fill="${INK}" stroke="none"/>` +
        `<circle cx="96.5" cy="107.5" r="3" fill="#fff" stroke="none"/>` +
        `<circle cx="148.5" cy="107.5" r="3" fill="#fff" stroke="none"/>`;
    } else if (p.eyes === 'happy') {
      eyes = `<path d="M84 115 Q94 102 104 115 M136 115 Q146 102 156 115" fill="none" stroke-width="5"/>`;
    }

    const mouths = {
      smile: `<path d="M110 134 Q120 144 130 134" fill="none" stroke-width="4.5"/>`,
      open:
        `<path d="M108 131 Q120 154 132 131 Z" fill="${MOUTH}" stroke-width="4"/>` +
        `<ellipse cx="120" cy="139.5" rx="6" ry="3" fill="#FF8FA3" stroke="none"/>`,
      o: `<ellipse cx="120" cy="139" rx="6" ry="7.5" fill="${MOUTH}" stroke-width="4"/>`,
      wavy: `<path d="M108 139 q6 -6 12 0 q6 6 12 0" fill="none" stroke-width="4.5"/>`,
    };

    const blush =
      `<ellipse cx="74" cy="133" rx="12" ry="7" fill="${BLUSH}" opacity=".65" stroke="none"/>` +
      `<ellipse cx="166" cy="133" rx="12" ry="7" fill="${BLUSH}" opacity=".65" stroke="none"/>`;

    return eyes + blush + mouths[p.mouth];
  }

  function head(c, p) {
    return (
      // 귀
      `<circle cx="47" cy="112" r="12" fill="${SKIN}"/>` +
      `<circle cx="193" cy="112" r="12" fill="${SKIN}"/>` +
      // 얼굴
      `<circle cx="120" cy="100" r="72" fill="${SKIN}"/>` +
      frontHair(c) +
      // 정수리 한 가닥
      `<path d="M118 30 C110 12 128 4 136 12 C140 17 134 24 128 20" fill="none" stroke-width="10"/>` +
      `<path d="M118 30 C110 12 128 4 136 12 C140 17 134 24 128 20" fill="none" stroke="${HAIR}" stroke-width="4.5"/>` +
      face(p)
    );
  }

  function blindfold() {
    return (
      `<path d="M194 110 Q212 104 220 116 Q208 122 194 118 Z" fill="${BLINDFOLD}" stroke-width="3.5"/>` +
      `<path d="M194 118 Q210 126 210 142 Q200 138 192 122 Z" fill="${BLINDFOLD}" stroke-width="3.5"/>` +
      `<path d="M45 101 Q120 84 195 101 L194 129 Q120 113 46 129 Z" fill="${BLINDFOLD}"/>` +
      `<circle cx="195" cy="115" r="8" fill="#C94068" stroke-width="3.5"/>`
    );
  }

  function mic() {
    return (
      `<rect x="108" y="160" width="12" height="34" rx="5" fill="${INK}"/>` +
      `<circle cx="114" cy="153" r="12" fill="#C9CED6"/>` +
      `<path d="M106 149 H122 M105 156 H123" stroke="#8E96A3" stroke-width="2.5"/>`
    );
  }

  // pose: wave | blindfold | reach | happy | sing | holdL | holdR
  function render(id, pose) {
    pose = pose || 'wave';
    const c = data[id];
    const p = POSES[pose];
    // 승민의 브이 손은 얼굴 앞으로 (그림처럼)
    const peace = pose === 'wave' && c.waveHand === 'peace';
    const rightFront = p.rightFront || peace;
    const left = arm('left', p.left, c);
    const right = arm('right', p.right, c, peace ? 'peace' : undefined);

    const parts =
      backHair(c) +
      body(c) +
      left +
      (rightFront ? '' : right) +
      head(c, p) +
      (p.blindfold ? blindfold() : '') +
      (p.mic ? mic() : '') +
      (rightFront ? right : '');

    return (
      `<div class="char pose-${pose}" style="--c:${c.color};--c-light:${c.light}">` +
      App.art.svg('0 0 240 290', parts, 'char-svg') +
      `</div>`
    );
  }

  return { data, order, get, other, topic, subject, render };
})();
