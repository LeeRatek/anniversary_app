// 돌잡이 아이템 10종: 이름, 한 줄 의미, 세부 의미
// {who} 자리는 뽑은 사람으로 바뀜 → "미르는" / "승민이는"
// 그림은 아래 ART (SVG, 200×200 기준)
App.items = (function () {
  const list = [
    {
      id: 'thread',
      ours: true, // 미르·승민 아이디어
      name: '실타래',
      title: '끊어지지 않는 인연',
      lines: [
        "돌잡이에서 실타래는 '오래오래 건강하게'라는 뜻이에요. 사랑에서 실은 두 사람을 잇는 '붉은 실'이죠.",
        '실타래를 잡은 {who} 두 사람의 인연을 길고 단단하게 감아 갈 사람!',
        '가끔 엉키는 날이 와도 서두르지 않고 함께 풀어내며, 100일을 넘어 1000일, 10000일까지 끊어지지 않는 사랑을 이어 가게 될 거예요.',
      ],
    },
    {
      id: 'photo',
      ours: true, // 미르·승민 아이디어
      name: '사진',
      title: '함께 쌓아 갈 추억',
      lines: [
        "사진을 잡은 {who} 두 사람의 순간을 소중히 담아 두는 '추억 수집가'예요.",
        '평범한 하루도 함께라면 특별한 기념일로 만드는 능력을 가졌죠.',
        '앞으로 두 사람의 앨범은 웃는 얼굴로 빼곡히 채워지고, 먼 훗날 함께 꺼내 보며 "우리 이때 정말 좋았지" 하고 웃게 될 거예요.',
      ],
    },
    {
      id: 'ring',
      name: '반지',
      title: '변치 않는 약속',
      lines: [
        '돌반지는 아이가 귀하게, 복 받으며 자라길 바라는 마음이에요. 그리고 반지는 시작도 끝도 없는 동그라미, 끝나지 않는 사랑을 뜻하죠.',
        '반지를 잡은 {who} 한 번 한 약속은 끝까지 지키는 믿음직한 사람!',
        '작은 약속부터 하나씩 지켜 가는 두 사람의 사랑은 금처럼, 시간이 지날수록 더 빛날 거예요.',
      ],
    },
    {
      id: 'umbrella',
      name: '우산',
      title: '언제나 서로의 편',
      lines: [
        '우산을 잡은 {who} 비 오는 날 기꺼이 한쪽 어깨를 내어 주는 사람이에요.',
        '늘 맑은 날만 있진 않겠지만, 어떤 비바람이 와도 두 사람은 한 우산 아래서 나란히 걸어갈 거예요.',
        '힘든 날엔 서로의 쉼터가, 좋은 날엔 서로의 햇살이 되어 주는 든든한 운명이랍니다.',
      ],
    },
    {
      id: 'key',
      name: '열쇠',
      title: '마음을 여는 단 하나의 열쇠',
      lines: [
        '열쇠를 잡은 {who} 상대의 마음을 여는 세상에 단 하나뿐인 열쇠를 가진 사람이에요.',
        '마음이 굳게 닫힌 날에도 다정한 말 한마디로 서로의 마음을 활짝 열어 줄 거예요.',
        '앞으로 두 사람이 함께 열어 갈 문 너머에는 설레는 날들이 줄줄이 기다리고 있답니다.',
      ],
    },
    {
      id: 'spoon',
      name: '숟가락',
      title: '평생 같은 식탁',
      lines: [
        "'식구'는 한 식탁에서 밥을 함께 먹는 사람이라는 뜻이에요.",
        '숟가락을 잡은 {who} 맛있는 걸 보면 제일 먼저 상대를 떠올리는 사람!',
        '두 사람은 앞으로도 마주 앉아 "이거 먹어 봐" 하며 웃는, 밥맛 나는 사랑을 오래오래 이어 갈 거예요.',
      ],
    },
    {
      id: 'letter',
      name: '편지',
      title: '아끼지 않는 고백',
      lines: [
        '편지를 잡은 {who} 마음을 아끼지 않고 표현하는 다정한 사람이에요.',
        '"고마워", "사랑해" 같은 말을 쑥스러워하지 않고 자주 건네서, 상대가 늘 사랑받고 있다고 느끼게 해 줄 거예요.',
        '두 사람 사이엔 서운함이 쌓일 틈 없이, 고마움과 설렘만 차곡차곡 쌓일 운명이에요.',
      ],
    },
    {
      id: 'rice',
      name: '쌀',
      title: '넉넉하고 든든한 사랑',
      lines: [
        '돌잡이에서 쌀은 평생 먹을 걱정 없는 넉넉한 복을 뜻해요.',
        '쌀을 잡은 {who} 두 사람의 하루하루를 든든하게 채워 줄 사람!',
        '쌀 한 톨 한 톨이 모여 가마니가 되듯, 작은 행복이 모여 부족함 없이 풍요로운 사랑이 될 거예요.',
      ],
    },
    {
      id: 'mic',
      name: '마이크',
      title: '서로를 위한 노래',
      lines: [
        '요즘 돌잡이에서 마이크는 끼 많고 모두에게 사랑받는 사람을 뜻해요.',
        '마이크를 잡은 {who} 상대에게 가장 큰 응원과 사랑을 노래해 줄 사람!',
        '두 사람의 일상엔 늘 웃음과 노랫소리가 끊이지 않을 거예요. 마침 오늘은 가창의 시간도 있으니, 기대해도 좋겠죠? 🎶',
      ],
    },
    {
      id: 'stethoscope',
      name: '청진기',
      title: '마음 소리를 듣는 사람',
      lines: [
        '요즘 돌잡이에서 청진기는 사람을 따뜻하게 돌보고 살피는 사람을 뜻해요.',
        '청진기를 잡은 {who} 말하지 않아도 상대의 마음 소리를 먼저 알아채는 사람!',
        '힘든 날엔 가장 먼저 다가가 토닥여 주고, 두 사람은 오래오래 서로의 몸과 마음을 건강하게 지켜 줄 거예요.',
      ],
    },
  ];

  const byId = {};
  list.forEach((item) => (byId[item.id] = item));

  function get(id) {
    return byId[id];
  }

  // 세부 의미 문장들 (뽑은 사람 이름을 넣어서. 아무도 안 뽑았으면 "사람은")
  function meaningLines(itemId, charId) {
    const who = charId ? App.characters.topic(charId) : '사람은';
    return byId[itemId].lines.map((line) => line.replace('{who}', who));
  }

  // ---------------------------------------------------------------
  // 아이템 그림 (SVG, 200×200). 아이템마다 하트를 하나씩 숨겨 둠
  // ---------------------------------------------------------------
  const A = App.art;
  const H = A.heartPath;
  const INK = A.INK;
  const GOLD = '#F6C445';
  const GOLD_DARK = '#E0A82E';
  const SILVER = '#D9DFE7';
  const RED = '#EF5A6F';
  const PINK = '#FF7FA3';
  const GRAPE = '#8E63CE';
  const PEA = '#8BC34A';

  const ART = {
    // 붉은 실타래 + 실 끝이 하트
    thread: () =>
      `<ellipse cx="96" cy="160" rx="52" ry="15" fill="#E7B37A"/>` +
      `<rect x="56" y="58" width="80" height="100" fill="${RED}" stroke="none"/>` +
      `<path d="M56 58 V160 M136 58 V160" fill="none"/>` +
      `<path d="M56 78 Q96 90 136 78 M56 98 Q96 110 136 98 M56 118 Q96 130 136 118 M56 138 Q96 150 136 138" fill="none" stroke="#C23A52" stroke-width="4"/>` +
      `<ellipse cx="96" cy="58" rx="52" ry="15" fill="#F3CB97"/>` +
      `<ellipse cx="96" cy="58" rx="12" ry="4.5" fill="#B27A44" stroke-width="3"/>` +
      `<path d="M136 112 C166 110 172 82 160 64" fill="none" stroke="${RED}" stroke-width="5"/>` +
      `<path d="${H(160, 50, 16)}" fill="none" stroke="${RED}" stroke-width="5"/>` +
      A.sparkle(36, 40, 11) +
      A.sparkle(176, 112, 7),

    // 폴라로이드 사진: 포도색·완두콩색 하트 두 개 + D+100
    photo: () =>
      `<g transform="rotate(-7 100 104)">` +
      `<rect x="40" y="32" width="120" height="146" rx="8" fill="#fff"/>` +
      `<rect x="52" y="44" width="96" height="92" rx="3" fill="#BFE6FA" stroke="none"/>` +
      `<path d="M52 118 Q78 102 100 114 Q124 126 148 108 V136 H52 Z" fill="#A8DA8C" stroke="none"/>` +
      `<circle cx="128" cy="62" r="9" fill="#FFD54F" stroke="none"/>` +
      `<path d="${H(84, 90, 13)}" fill="${GRAPE}" stroke-width="4"/>` +
      `<path d="${H(114, 94, 13)}" fill="${PEA}" stroke-width="4"/>` +
      `<rect x="52" y="44" width="96" height="92" rx="3" fill="none" stroke-width="4"/>` +
      `<text x="100" y="166" text-anchor="middle" font-family="Jua, sans-serif" font-size="21" fill="${INK}" stroke="none">D+100</text>` +
      `</g>` +
      `<rect x="80" y="18" width="44" height="22" rx="3" transform="rotate(-10 102 29)" fill="#FFE08A" opacity=".9" stroke="none"/>` +
      A.sparkle(170, 40, 11) +
      A.sparkle(30, 150, 8),

    // 금반지 + 하트 보석
    ring: () =>
      `<path d="M42 124 A58 50 0 1 0 158 124 A58 50 0 1 0 42 124 Z M58 124 A42 34 0 1 1 142 124 A42 34 0 1 1 58 124 Z" fill="${GOLD}" fill-rule="evenodd"/>` +
      `<path d="M51 116 A50 42 0 0 1 80 86" fill="none" stroke="#FFF1B8" stroke-width="6"/>` +
      `<path d="M86 78 L92 66 H108 L114 78 Z" fill="${GOLD_DARK}"/>` +
      `<path d="${H(100, 46, 24)}" fill="${PINK}"/>` +
      `<ellipse cx="89" cy="38" rx="6" ry="4" transform="rotate(-30 89 38)" fill="#fff" opacity=".8" stroke="none"/>` +
      A.sparkle(36, 52, 12) +
      A.sparkle(166, 42, 14) +
      A.sparkle(172, 100, 8),

    // 우산
    umbrella: () =>
      `<path d="M100 104 V158 Q100 174 86 174 Q74 174 74 162" fill="none" stroke-width="13"/>` +
      `<path d="M100 104 V158 Q100 174 86 174 Q74 174 74 162" fill="none" stroke="#B07A50" stroke-width="6"/>` +
      `<path d="M30 104 A70 70 0 0 1 170 104 Q152.5 92 135 104 Q117.5 92 100 104 Q82.5 92 65 104 Q47.5 92 30 104 Z" fill="#FF8FAB"/>` +
      `<path d="M100 34 Q72 58 65 104 Q82.5 92 100 104 Z" fill="#FFE1E9" stroke="none"/>` +
      `<path d="M100 34 A70 70 0 0 1 170 104 Q152.5 92 135 104 Q128 58 100 34 Z" fill="#FFE1E9" stroke="none"/>` +
      `<path d="M100 34 Q72 58 65 104 M100 34 V104 M100 34 Q128 58 135 104" fill="none" stroke-width="4"/>` +
      `<path d="M30 104 A70 70 0 0 1 170 104 Q152.5 92 135 104 Q117.5 92 100 104 Q82.5 92 65 104 Q47.5 92 30 104 Z" fill="none"/>` +
      `<path d="M100 34 V24" fill="none"/>` +
      `<circle cx="100" cy="20" r="5" fill="#FF8FAB" stroke-width="4"/>` +
      `<path d="${H(150, 150, 11)}" fill="${PINK}" stroke-width="4"/>` +
      A.drop(36, 140) +
      A.drop(170, 30) +
      A.drop(52, 28),

    // 하트 모양 손잡이 열쇠
    key: () =>
      `<g transform="rotate(-28 100 100)">` +
      `<path d="M109 140 H127 V152 H109 Z M109 160 H121 V172 H109 Z" fill="${GOLD}"/>` +
      `<rect x="91" y="80" width="18" height="98" rx="7" fill="${GOLD}"/>` +
      `<path d="${H(100, 56, 34)} ${H(100, 54, 11)}" fill="${GOLD}" fill-rule="evenodd"/>` +
      `<ellipse cx="82" cy="42" rx="7" ry="4.5" transform="rotate(-35 82 42)" fill="#fff" opacity=".7" stroke="none"/>` +
      `<rect x="84" y="86" width="32" height="12" rx="5" fill="${GOLD_DARK}"/>` +
      `</g>` +
      A.sparkle(156, 52, 12) +
      A.sparkle(40, 150, 9),

    // 수저: 숟가락 + 젓가락 (손잡이에 하트)
    spoon: () =>
      `<g transform="rotate(20 100 100)">` +
      `<path d="M106 22 H116 L114 182 H109 Z" fill="#E2B07A"/>` +
      `<path d="M124 22 H134 L132 182 H127 Z" fill="#E2B07A"/>` +
      `</g>` +
      `<g transform="rotate(-20 100 100)">` +
      `<rect x="94" y="88" width="12" height="100" rx="6" fill="${SILVER}"/>` +
      `<ellipse cx="100" cy="56" rx="27" ry="38" fill="${SILVER}"/>` +
      `<ellipse cx="91" cy="47" rx="7" ry="14" fill="#fff" opacity=".85" stroke="none"/>` +
      `<path d="${H(100, 170, 6)}" fill="${PINK}" stroke="none"/>` +
      `</g>` +
      `<path d="${H(160, 150, 11)}" fill="${PINK}" stroke-width="4"/>` +
      A.sparkle(36, 120, 9) +
      A.sparkle(150, 30, 10),

    // 하트 봉인 편지
    letter: () =>
      `<rect x="28" y="58" width="144" height="98" rx="10" fill="#FFF4DE"/>` +
      `<path d="M31 151 L84 108 M169 151 L116 108" fill="none" stroke-width="4"/>` +
      `<path d="M31 63 L100 114 L169 63" fill="#FFE7C2"/>` +
      `<path d="${H(100, 112, 17)}" fill="#FF6F91"/>` +
      `<path d="${H(152, 32, 9)}" fill="${GRAPE}" stroke-width="4"/>` +
      `<path d="${H(56, 30, 7)}" fill="${PEA}" stroke-width="4"/>` +
      A.sparkle(178, 64, 8),

    // 쌀밥 한 그릇
    rice: () =>
      `<rect x="74" y="162" width="52" height="14" rx="5" fill="#E9E1D6"/>` +
      `<path d="M40 104 Q44 62 100 58 Q156 62 160 104 Z" fill="#fff"/>` +
      `<path d="M68 82 q4 -3 8 0 M92 70 q4 -3 8 0 M118 76 q4 -3 8 0 M80 96 q4 -3 8 0 M108 92 q4 -3 8 0 M132 94 q4 -3 8 0 M56 98 q4 -3 8 0" fill="none" stroke="#D9D1C3" stroke-width="3"/>` +
      `<path d="M34 102 H166 Q160 166 100 168 Q40 166 34 102 Z" fill="#F7F3EE"/>` +
      `<path d="M46 124 Q100 138 154 124" fill="none" stroke="#8FB8E8" stroke-width="6"/>` +
      `<path d="${H(100, 148, 11)}" fill="#FF8FAB" stroke-width="4"/>` +
      A.sparkle(40, 50, 10) +
      A.sparkle(166, 44, 12),

    // 마이크: 포도색 띠 + 완두콩색 손잡이
    mic: () =>
      `<g transform="rotate(28 100 100)">` +
      `<path d="M84 98 L92 178 Q100 186 108 178 L116 98 Z" fill="${PEA}"/>` +
      `<rect x="78" y="86" width="44" height="16" rx="6" fill="${GRAPE}"/>` +
      `<circle cx="100" cy="54" r="36" fill="#D7DCE3"/>` +
      `<path d="M70 40 H130 M67 54 H133 M70 68 H130 M86 24 V84 M100 21 V87 M114 24 V84" fill="none" stroke="#9AA3AE" stroke-width="3.5"/>` +
      `<circle cx="100" cy="54" r="36" fill="none"/>` +
      `<path d="M76 38 A28 28 0 0 1 94 24" fill="none" stroke="#fff" stroke-width="6"/>` +
      `</g>` +
      A.note(34, 92) +
      A.note(160, 160, GRAPE) +
      `<path d="${H(170, 70, 9)}" fill="${PINK}" stroke-width="4"/>`,

    // 줄이 하트 모양인 청진기
    stethoscope: () =>
      `<path d="M66 34 C34 64 44 112 100 140 C156 112 166 64 134 34" fill="none" stroke-width="14"/>` +
      `<path d="M66 34 C34 64 44 112 100 140 C156 112 166 64 134 34" fill="none" stroke="#FF6F91" stroke-width="7"/>` +
      `<path d="M100 140 Q100 166 116 170" fill="none" stroke-width="14"/>` +
      `<path d="M100 140 Q100 166 116 170" fill="none" stroke="#FF6F91" stroke-width="7"/>` +
      `<circle cx="66" cy="30" r="9" fill="#D7DCE3"/>` +
      `<circle cx="134" cy="30" r="9" fill="#D7DCE3"/>` +
      `<circle cx="134" cy="168" r="22" fill="#D7DCE3"/>` +
      `<circle cx="134" cy="168" r="12" fill="#B8C0CB" stroke-width="4"/>` +
      `<path d="${H(134, 168, 6)}" fill="#FF6F91" stroke="none"/>` +
      A.sparkle(100, 30, 10) +
      A.sparkle(40, 160, 8),
  };

  function icon(id) {
    return `<span class="item-icon" data-item="${id}">${A.svg('0 0 200 200', ART[id](), 'item-svg')}</span>`;
  }

  return { list, get, meaningLines, icon };
})();
