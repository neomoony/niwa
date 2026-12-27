// 植物画(すべて自作のSVG)。原点(0,0)が根元、上がマイナス方向
(function () {
  'use strict';

  const f = n => Math.round(n * 10) / 10;
  const LEAF = '#8fa283', LEAF_D = '#6f8567', LEAF_L = '#a9b896', STEM = '#7c9070';

  const PLANTS = {
    ranunculus: { label: 'ラナンキュラス', color: '#eab08a' },
    iris:       { label: 'アイリス',       color: '#7f7bb8' },
    lavender:   { label: 'ラベンダー',     color: '#ab93c4' },
    tulip:      { label: 'チューリップ',   color: '#d9919f' },
    cosmos:     { label: 'コスモス',       color: '#c9678c' },
    nemophila:  { label: 'ネモフィラ',     color: '#8db6da' },
    suzuran:    { label: 'スズラン',       color: '#fbf9f1' },
    margaret:   { label: 'マーガレット',   color: '#fffdf6' },
    poppy:      { label: 'ポピー',         color: '#d9694f' },
    calendula:  { label: 'カレンデュラ',   color: '#e6a43c' },
    rose:       { label: 'バラ',           color: '#c97585' },
    hydrangea:  { label: 'アジサイ',       color: '#8c9fd0' },
    camellia:   { label: '椿',             color: '#b2414f' },
    sakura:     { label: '桜',             color: '#f1c6cf' },
  };

  const line = (d, color = STEM, w = 1.8) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  const circle = (x, y, r, fill, extra = '') =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}" ${extra}/>`;
  // 葉や花びら: (x,y)から angle 度の向き(0=真上)へ伸びる
  const petal = (x, y, angle, len, wid, fill, stroke = 'none', sw = 0.6) =>
    `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})" d="M0 0C${f(wid)} ${f(-len * .25)} ${f(wid * .8)} ${f(-len * .85)} 0 ${f(-len)}C${f(-wid * .8)} ${f(-len * .85)} ${f(-wid)} ${f(-len * .25)} 0 0Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const leaf = (x, y, angle, len, wid, fill = LEAF) =>
    petal(x, y, angle, len, wid, fill) +
    `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})" d="M0 0L0 ${f(-len * .75)}" stroke="#ffffff" stroke-opacity=".35" stroke-width=".6"/>`;
  const ring = (n, fn, offset = 0) => Array.from({ length: n }, (_, i) => fn(offset + i * 360 / n, i)).join('');

  const bud = (x, y, color, s = 1, angle = 0) =>
    petal(x, y + 2, angle, 11 * s, 6 * s, color, '#00000022') +
    petal(x, y + 3, angle - 24, 8 * s, 2.6 * s, LEAF_D) +
    petal(x, y + 3, angle + 24, 8 * s, 2.6 * s, LEAF_D);

  // 草花の「花の頭」
  const HEADS = {
    ranunculus: (x, y, s) =>
      ring(8, a => petal(x, y, a, 12 * s, 8 * s, '#efbd97', '#c98a66')) +
      ring(7, a => petal(x, y, a, 8.5 * s, 6 * s, '#f3c9a6', '#c98a66'), 25) +
      ring(5, a => petal(x, y, a, 5.5 * s, 4 * s, '#eab08a', '#c98a66'), 10) +
      circle(x, y, 1.8 * s, '#b9835a'),
    iris: (x, y, s) =>
      petal(x, y, 0, 17 * s, 7 * s, '#9a97cc', '#5f5a96') +
      petal(x, y, -32, 13 * s, 5 * s, '#8682bd', '#5f5a96') +
      petal(x, y, 32, 13 * s, 5 * s, '#8682bd', '#5f5a96') +
      petal(x, y, -112, 15 * s, 7 * s, '#6c67a8', '#524d88') +
      petal(x, y, 112, 15 * s, 7 * s, '#6c67a8', '#524d88') +
      petal(x, y, 180, 12 * s, 6 * s, '#7671b0', '#524d88') +
      petal(x, y, 180, 7 * s, 1.6 * s, '#e8c860'),
    tulip: (x, y, s) =>
      petal(x, y + 6 * s, -20, 19 * s, 8 * s, '#cf8290', '#a85f70') +
      petal(x, y + 6 * s, 20, 19 * s, 8 * s, '#cf8290', '#a85f70') +
      petal(x, y + 7 * s, 0, 19 * s, 9 * s, '#e0a0ac', '#a85f70'),
    cosmos: (x, y, s) =>
      ring(8, a => petal(x, y, a, 13 * s, 6 * s, '#cf749a', '#a04f74')) +
      circle(x, y, 3.2 * s, '#e3bd52') + circle(x, y, 1.4 * s, '#a8792f'),
    margaret: (x, y, s) =>
      ring(15, a => petal(x, y, a, 11.5 * s, 2.6 * s, '#fffdf6', '#b9b4a0', .5)) +
      circle(x, y, 3.6 * s, '#e6bd4a', 'stroke="#b78f2e" stroke-width=".6"'),
    poppy: (x, y, s) =>
      ring(4, (a, i) => petal(x, y, a, 13 * s, 11 * s, i % 2 ? '#d9694f' : '#e07f60', '#ad4a36'), 40) +
      circle(x, y, 3.4 * s, '#4d3f43') + ring(7, a => circle(x + 4.6 * s * Math.sin(a * Math.PI / 180), y - 4.6 * s * Math.cos(a * Math.PI / 180), .8 * s, '#4d3f43')),
    calendula: (x, y, s) =>
      ring(18, a => petal(x, y, a, 12 * s, 2.8 * s, '#e19a34', '#b4761f', .4)) +
      ring(14, a => petal(x, y, a, 8.5 * s, 2.6 * s, '#edb24a', '#b4761f', .4), 12) +
      circle(x, y, 3.2 * s, '#8a5a30'),
    nemophila: (x, y, s) =>
      ring(5, a => petal(x, y, a, 7.5 * s, 5.5 * s, '#93badd', '#5f8ab5', .5)) +
      circle(x, y, 2.8 * s, '#fbfdff') + circle(x, y, 1 * s, '#5b5470'),
  };

  const stems = pts => pts.map(([x, y]) => line(`M0 0Q${f(x * .15)} ${f(y * .55)} ${x} ${y}`)).join('');

  // 草花: stage 2(つぼみ) / 3(開花)
  function flower(type, stage) {
    const open = stage >= 3;
    const color = PLANTS[type].color;
    const head = (x, y, s) => open ? HEADS[type](x, y, s) : bud(x, y, color, s * 1.05);

    switch (type) {
      case 'ranunculus':
        return leaf(0, 0, -62, 24, 8) + leaf(0, 0, 58, 22, 8, LEAF_L) + stems([[-9, -36], [9, -48]]) +
          leaf(-3, -14, -45, 13, 5) + head(-10, -38, .9) + head(9, -50, 1.15);
      case 'iris':
        return leaf(-2, 0, -20, 40, 4, LEAF_D) + leaf(2, 0, 18, 36, 4) + leaf(0, 0, -4, 30, 3.5, LEAF_L) +
          stems([[0, -48]]) + head(0, -50, 1.1);
      case 'lavender': {
        const spike = (x, y) => open
          ? Array.from({ length: 6 }, (_, i) =>
              petal(x, y + i * 3.8, -38, 6.5, 3, i % 2 ? '#ab93c4' : '#9a80b6') +
              petal(x, y + i * 3.8, 38, 6.5, 3, i % 2 ? '#bca7d2' : '#ab93c4')).join('') + petal(x, y, 0, 6, 2.6, '#bca7d2')
          : Array.from({ length: 4 }, (_, i) =>
              petal(x, y + i * 3.4 + 3, -22, 5, 2.2, '#b3a5bd') + petal(x, y + i * 3.4 + 3, 22, 5, 2.2, '#a99ab5')).join('');
        return ring(1, () => '') + leaf(0, 0, -50, 24, 2.6, LEAF_L) + leaf(0, 0, 48, 22, 2.6, LEAF_L) +
          leaf(0, 0, -22, 26, 2.4) + leaf(0, 0, 26, 24, 2.4) +
          stems([[-13, -40], [1, -50], [13, -37]]) + spike(-13, -52) + spike(1, -62) + spike(13, -49);
      }
      case 'tulip':
        return leaf(-1, 0, -30, 34, 8, LEAF_L) + leaf(1, 0, 32, 30, 8) + stems([[-10, -35], [9, -45]]) +
          head(-10, -40, .85) + head(9, -50, 1);
      case 'cosmos':
        return [-58, -30, 32, 60].map(a => leaf(0, -4, a, 22, 1.6, LEAF_D)).join('') +
          stems([[-12, -36], [8, -52]]) + leaf(2, -24, 62, 13, 1.4) + leaf(1, -20, -58, 12, 1.4) +
          head(-13, -38, .85) + head(8, -54, 1.05);
      case 'margaret':
        return leaf(0, 0, -65, 22, 5, LEAF_D) + leaf(0, 0, 62, 22, 5) + leaf(0, 0, -30, 18, 4) +
          stems([[-15, -32], [1, -48], [15, -28]]) + head(-15, -33, .8) + head(15, -29, .75) + head(1, -49, 1);
      case 'poppy':
        return [-55, -25, 40].map(a => leaf(0, 0, a, 22, 4, LEAF_L)).join('') +
          line('M0 0Q-13 -24 -10 -42') + line('M0 0Q12 -26 9 -52') +
          head(-11, -43, .85) + head(9, -53, 1.1);
      case 'calendula':
        return leaf(0, 0, -68, 25, 7) + leaf(0, 0, 66, 25, 7, LEAF_L) + leaf(0, 0, -25, 20, 6, LEAF_D) +
          stems([[-12, -30], [8, -41]]) + head(-12, -31, .9) + head(8, -43, 1.15);
      case 'nemophila': {
        const pts = [[-18, -14], [-9, -27], [3, -18], [13, -30], [19, -13], [-2, -35]];
        return [-75, -45, -15, 20, 50, 75].map(a => leaf(0, 0, a, 20, 4.5, a % 2 ? LEAF_L : LEAF)).join('') +
          pts.map(([x, y]) => line(`M0 0Q${x * .4} ${y * .6} ${x} ${y}`, STEM, 1) + head(x, y, open ? 1 : .6)).join('');
      }
      case 'suzuran': {
        const bells = [[-3, -45], [6, -46], [14, -40], [19, -31]];
        const bell = ([x, y], i) => line(`M${x} ${y}q1 2 1 5`, STEM, .9) + (open
          ? `<path transform="translate(${x + 1} ${y + 4})" d="M-4.8 7Q-5 0 0 0Q5 0 4.8 7L2.4 5.6L0 7.6L-2.4 5.6Z" fill="#fdfbf4" stroke="#a9a58e" stroke-width=".7"/>`
          : circle(x + 1, y + 7, 3.2 - i * .3, '#dfe5c8', 'stroke="#a9a58e" stroke-width=".6"'));
        return leaf(-1, 0, -28, 42, 10, LEAF_D) + leaf(1, 0, 40, 32, 9) +
          line('M0 0C-6 -28 -6 -52 6 -46Q18 -42 20 -30') + bells.map(bell).join('');
      }
    }
    return '';
  }

  // 種と芽。色の小さな札でどの植物か分かるようにする
  function seedOrSprout(type, stage) {
    const tag = line('M15 3L15 -9', '#b59c80', 1.6) + circle(15, -12, 4.2, PLANTS[type].color, 'stroke="#8d7a66" stroke-width=".9"');
    if (stage === 0) return tag + '<ellipse cx="0" cy="-3" rx="4.5" ry="3.2" fill="#8a6a50" transform="rotate(-20 0 -3)"/>';
    const thin = ['iris', 'lavender', 'cosmos', 'suzuran'].includes(type);
    const w = thin ? 3.4 : 7;
    return tag + line('M0 0Q-2 -8 0 -15') + leaf(0, -14, -55, 13, w, LEAF_L) + leaf(0, -15, 50, 14, w, LEAF);
  }

  // ---- 低木 ----
  const bushBody = (dark, light) => {
    const spots = [
      [-26, -8, -70], [-20, -24, -55], [-28, -30, -80], [-10, -40, -25], [4, -46, 5], [17, -37, 35],
      [28, -26, 70], [25, -9, 80], [-12, -14, -40], [11, -18, 40], [0, -30, -8], [-18, -38, -40],
      [22, -45, 40], [-2, -12, 15],
    ];
    return line('M0 0Q-8 -14 -18 -28M0 0Q2 -20 0 -40M0 0Q10 -14 20 -30', '#8d7860', 2) +
      spots.map(([x, y, a], i) => leaf(x, y, a, 16, 7, i % 3 === 0 ? dark : i % 3 === 1 ? light : LEAF)).join('');
  };

  const roseHead = (x, y, s) =>
    ring(5, a => petal(x, y, a, 10 * s, 8.5 * s, '#d68997', '#a65668')) +
    circle(x, y, 6 * s, '#cc7686') +
    line(`M${x - 3.6 * s} ${y}a${3.6 * s} ${3.6 * s} 0 0 1 ${7.2 * s} 0M${x + 2.4 * s} ${y + .5}a${2.4 * s} ${2.4 * s} 0 0 1 ${-4.8 * s} 0M${x - s} ${y}h${2 * s}`, '#9c4a5d', .9);
  const hydrangeaHead = (x, y, s) => {
    const florets = [[0, 0], [-8, -3], [8, -2], [-4, -9], [5, -8], [-6, 6], [6, 6], [0, 9]];
    const tints = ['#8c9fd0', '#a3a9d8', '#97b3d8'];
    return florets.map(([dx, dy], i) => {
      const cx = x + dx * s, cy = y + dy * s;
      return ring(4, a => petal(cx, cy, a, 5 * s, 3.8 * s, tints[i % 3], '#6d7cae', .4), 45) + circle(cx, cy, .9 * s, '#f4f1e4');
    }).join('');
  };
  const camelliaHead = (x, y, s) =>
    ring(5, a => petal(x, y, a, 10.5 * s, 9 * s, '#b2414f', '#86293a')) +
    circle(x, y, 4.2 * s, '#f0d878') +
    ring(6, a => circle(x + 2.6 * s * Math.sin(a * Math.PI / 180), y - 2.6 * s * Math.cos(a * Math.PI / 180), .9 * s, '#c99a2e'));

  function shrub(type, stage) {
    const [dark, light] = type === 'camellia' ? ['#4f6b4d', '#6d8a66'] : type === 'hydrangea' ? ['#6f8b6a', '#9db38b'] : [LEAF_D, LEAF_L];
    let out = bushBody(dark, light);
    const head = { rose: roseHead, hydrangea: hydrangeaHead, camellia: camelliaHead }[type];
    const color = PLANTS[type].color;
    if (stage === 2) out += [[-18, -36], [3, -50], [19, -30]].map(([x, y]) => bud(x, y, color, 1.1)).join('');
    if (stage >= 3) out += [[-18, -32], [5, -47], [18, -24]].map(([x, y]) => head(x, y, 1)).join('');
    if (stage >= 4) out += [[-28, -14], [-3, -20], [27, -42], [-9, -52]].map(([x, y]) => head(x, y, .8)).join('');
    if (stage >= 5) out += [[-34, -46], [34, -52], [8, -68], [-22, -64], [36, -14]]
      .map(([x, y]) => `<path class="twinkle" transform="translate(${x} ${y})" d="M0 -6L1.5 -1.5L6 0L1.5 1.5L0 6L-1.5 1.5L-6 0L-1.5 -1.5Z" fill="#e8c465"/>`).join('');
    return out;
  }

  // ---- 桜の木 ----  grown: 一度でも咲いた木は小さくならない
  function tree(stage, grown) {
    if (!grown && stage === 0) return seedOrSprout('sakura', 0);
    if (!grown && stage === 1) {
      return line('M0 0Q-4 -26 1 -52M-1 -28Q-12 -36 -20 -38M0 -38Q10 -46 18 -52', '#8a6d5a', 3.5) +
        [[-21, -38, -60], [-19, -39, -10], [18, -52, 60], [17, -53, 5], [1, -52, -35], [2, -53, 35]]
          .map(([x, y, a]) => leaf(x, y, a, 17, 8, LEAF_L)).join('');
    }
    const trunk = '<path d="M-13 2Q-4 -14 -6 -44Q-8 -66 -30 -84L-24 -88Q-8 -76 -3 -66Q-3 -90 -10 -106L-3 -108Q6 -92 4 -70Q14 -86 34 -92L37 -86Q14 -76 8 -52Q5 -20 15 2Z" fill="#8f7260"/>';
    const crown = [[-52, -96, 30], [-24, -122, 36], [16, -126, 38], [50, -102, 32], [0, -98, 40], [-36, -82, 24], [36, -80, 24]];
    const green = stage < 2 ? ['#a9b896', '#94a787'] : stage === 2 ? ['#d8c9c0', '#b7bfa3'] : ['#f3cdd5', '#f7dde1'];
    let out = trunk + crown.map(([x, y, r], i) => circle(x, y, r, green[i % 2], 'opacity=".82"')).join('');
    const spots = [[-58, -96], [-42, -118], [-26, -138], [-4, -132], [18, -142], [38, -124], [58, -104], [46, -84],
      [22, -102], [-2, -110], [-24, -96], [-44, -80], [4, -88], [30, -76], [-12, -76], [50, -120]];
    if (stage === 2) out += spots.map(([x, y]) => bud(x, y, '#e39bab', .8)).join('');
    else if (stage >= 3) out += spots.map(([x, y], i) =>
      ring(5, a => petal(x, y, a, 7, 5, i % 3 ? '#fbe9ec' : '#efb9c5', '#cf8897', .5), i * 17) + circle(x, y, 1.6, '#c9697d')).join('');
    else out += spots.map(([x, y], i) => leaf(x, y, i * 47, 11, 5, i % 2 ? LEAF : LEAF_D)).join('');
    return out;
  }

  function draw(habit, g) {
    const type = habit.plant;
    if (habit.kind === 'monthly') return tree(g.stage, g.blooms > 0);
    if (habit.kind === 'course' || habit.kind === 'weekly') return g.total === 0 ? seedOrSprout(type, 0) : shrub(type, g.stage);
    return g.stage < 2 ? seedOrSprout(type, g.stage) : flower(type, g.stage);
  }

  // ボタンに添える小さな花
  function icon(habit) {
    const t = habit.plant;
    let art;
    if (t === 'sakura') art = ring(5, a => petal(0, 0, a, 14, 11, '#f5cfd7', '#cf8897')) + circle(0, 0, 3, '#c9697d');
    else if (t === 'rose') art = roseHead(0, 0, 1.45);
    else if (t === 'hydrangea') art = hydrangeaHead(0, 0, 1.05);
    else if (t === 'camellia') art = camelliaHead(0, 0, 1.35);
    else if (t === 'lavender') art = [-6, 0, 6].map((x, i) => line(`M0 14L${x} -4`) +
      [0, 1, 2, 3].map(j => circle(x, -13 + j * 4 + (i === 1 ? -2 : 2), 2.6, j % 2 ? '#ab93c4' : '#9a80b6')).join('')).join('');
    else if (t === 'suzuran') art = leaf(-4, 15, -15, 28, 8, LEAF_D) + line('M-2 14C-4 -6 0 -16 10 -8') +
      [[-2, -9], [6, -10], [11, -1]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M-4.5 7Q-4.5 0 0 0Q4.5 0 4.5 7L2 5.5L0 7.5L-2 5.5Z" fill="#fdfbf4" stroke="#8f8b74" stroke-width=".9"/>`).join('');
    else if (t === 'tulip') art = HEADS.tulip(0, 1, 1.25);
    else if (t === 'iris') art = HEADS.iris(0, 0, 1);
    else if (t === 'nemophila') art = HEADS.nemophila(0, 0, 1.9);
    else art = HEADS[t](0, 0, 1.25);
    return `<svg viewBox="-18 -18 36 36" aria-hidden="true">${art}</svg>`;
  }

  // 花の色の鮮やかさ(1 が元の色)。葉や茎の緑はそのまま
  const VIVID = 1.22;
  function vivid(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (max === min) return hex;
    // 葉と茎の緑は、少し深い色にする(数字が小さいほど濃い)
    if (g === max && g - Math.max(r, b) > 8)
      return '#' + [r * .8, g * .85, b * .8].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    // 明るさと色味を変えずに、鮮やかさだけを上げる
    const mid = (max + min) / 2;
    const k = Math.min(VIVID, Math.min(mid, 255 - mid) / ((max - min) / 2));
    return '#' + [r, g, b].map(v => Math.round(mid + (v - mid) * k).toString(16).padStart(2, '0')).join('');
  }
  const brighten = svg => svg.replace(/#[0-9a-f]{6}\b/gi, vivid);
  // 追加した習慣は、花の色味を回して色ちがいにする(緑はそのまま)
  function shift(hex, deg) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (!d || (g === max && g - Math.max(r, b) > 8)) return hex;
    let h = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + deg + 720) % 360;
    const channel = n => {
      const k = (n + h / 60) % 6;
      return Math.round(max - d * Math.max(0, Math.min(k, 4 - k, 1))).toString(16).padStart(2, '0');
    };
    return '#' + channel(5) + channel(3) + channel(1);
  }
  const paint = (svg, habit) => brighten(habit.hue ? svg.replace(/#[0-9a-f]{6}\b/gi, c => shift(c, habit.hue)) : svg);

  window.GardenPlants = { PLANTS, draw: (habit, g) => paint(draw(habit, g), habit), icon: habit => paint(icon(habit), habit) };
})();
