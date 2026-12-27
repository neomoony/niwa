// 今日の画面と、全体の動き
(function () {
  'use strict';
  const L = window.GardenLogic, P = window.GardenPlants;
  const STORE = 'watashi-no-niwa.v1';
  const $ = id => document.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);

  let demo = null;          // お試し表示中のデータ(保存しない)
  let view = 'today';
  let shownDay = null;
  let loadProblem = false;
  let real = load();
  const current = () => demo || real;
  const today = () => L.dayKey(new Date());
  const views = {};         // ほかの画面は screens.js が登録する

  function load() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORE);
      if (raw) return L.normalize(JSON.parse(raw));
    } catch (e) {
      loadProblem = true;
      // 読めないデータは消さずに別の場所へ残す
      try { if (raw) localStorage.setItem(STORE + '.broken-' + Date.now(), raw); } catch (_) { /* 容量不足など */ }
    }
    return L.newState();
  }

  function save() {
    if (demo) return;
    try { localStorage.setItem(STORE, JSON.stringify(real)); }
    catch (e) { toast('保存できませんでした。スマホの空き容量をご確認ください'); }
  }

  const dateLabel = key => {
    const d = L.parseKey(key);
    return `${d.getMonth() + 1}月${d.getDate()}日(${'日月火水木金土'[d.getDay()]})`;
  };

  // ---- 庭 ----
  const ROWS = [[44, 122, 200, 278, 356]];
  const SHRUB_X = [72, 328, 252, 148];
  const TREE_SPOTS = [[200, 170, .98], [66, 150, .55], [334, 150, .55], [128, 144, .45], [272, 144, .45]];

  // 植物の数に合わせて庭の高さを変える
  function layout(state) {
    const list = state.habits.filter(h => !h.paused);
    const flowers = list.filter(h => h.kind === 'daily');
    const shrubs = list.filter(h => h.kind === 'weekly' || h.kind === 'course');
    const trees = list.filter(h => h.kind === 'monthly');
    const shrubRows = Math.max(1, Math.ceil(shrubs.length / 4));
    const flowerRows = Math.max(1, Math.ceil(flowers.length / 5));
    const flowerTop = 266 + (shrubRows - 1) * 62;
    const plants = [
      ...trees.map((h, i) => { const [x, y, s] = TREE_SPOTS[i % TREE_SPOTS.length]; return { h, x, y, scale: s }; }),
      ...shrubs.map((h, i) => ({ h, x: SHRUB_X[i % 4], y: (i % 4 < 2 ? 196 : 188) + Math.floor(i / 4) * 62, scale: 1.02 })),
      ...flowers.map((h, i) => ({ h, x: ROWS[0][i % 5], y: flowerTop + Math.floor(i / 5) * 70 + [2, -4, 4, -4, 2][i % 5], scale: 1 })),
    ].sort((a, b) => a.y - b.y); // 奥から順に描く
    return { plants, height: flowerTop + (flowerRows - 1) * 70 + 20 };
  }

  // 春の飾り: 小さな野の花と花びら(動かさず静かに置く)
  function spring(height) {
    const extra = height - 356;
    const tiny = [[18, 222], [96, 214], [164, 232], [240, 226], [318, 214], [384, 232], [80, 300], [160, 296], [236, 304], [314, 298], [12, 318], [390, 306], [120, 350], [276, 350]]
      .map(([x, y], i) => {
        const c = ['#ffffff', '#ffd94f', '#ffb7c8'][i % 3];
        const yy = y > 280 ? y + extra : y;
        return [[0, 0], [7, 3], [3, -5]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${yy + dy}" r="2.4" fill="${c}"/>`).join('');
      }).join('');
    const petal = [[36, 40, 20], [74, 92, -35], [108, 30, 60], [132, 108, 10], [268, 40, -50], [292, 100, 30], [372, 96, -15], [318, 138, 55], [52, 140, -65], [240, 20, 25]]
      .map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 5C-6 1 -5 -5 -1.5 -5L0 -3L1.5 -5C5 -5 6 1 0 5Z" fill="#ffadc0" opacity=".85"/>`).join('');
    return tiny + petal;
  }

  function renderGarden(wateredId) {
    const state = current(), day = today();
    const { plants, height } = layout(state);
    const art = plants.map(({ h, x, y, scale }, i) => {
      const g = L.growth(state, h, day);
      const soil = h.kind === 'monthly' ? '' : `<ellipse cx="0" cy="2" rx="${h.kind === 'daily' ? 24 : 36}" ry="6" fill="#bd9160" opacity=".3"/>`;
      return `<g transform="translate(${x} ${y}) scale(${scale})">${soil}
        <g class="plant${h.id === wateredId ? ' watered' : ''}" data-id="${h.id}">
          <g class="sway" style="animation-delay:-${(i * 1.3).toFixed(1)}s">${P.draw(h, g)}</g>
          <rect x="-30" y="-58" width="60" height="64" fill="transparent"/>
        </g></g>`;
    }).join('');

    $('garden').innerHTML = `<svg viewBox="0 0 400 ${height}" role="img" aria-label="わたしの庭">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#cfecfb"/><stop offset=".55" stop-color="#f5fbff"/></linearGradient></defs>
      <rect width="400" height="${height}" fill="url(#sky)"/>
      <circle cx="342" cy="44" r="19" fill="#ffd98a" opacity=".9"/>
      <path d="M0 150Q70 108 150 140T300 132Q360 118 400 138V${height}H0Z" fill="#e3eeb4"/>
      <path d="M0 176Q100 148 200 166T400 162V${height}H0Z" fill="#d3e79c"/>
      <path d="M0 216Q120 196 220 212T400 206V${height}H0Z" fill="#e6eeac"/>
      <path d="M0 ${height - 60}Q110 ${height - 74} 210 ${height - 62}T400 ${height - 68}V${height}H0Z" fill="#d8e798"/>
      ${spring(height)}
      ${art}
    </svg>`;
  }

  // ---- 習慣のボタン ----
  function metaOf(h, state, day) {
    if (h.kind === 'daily') return '';
    const m = L.monthCount(state, h.id, day), w = L.weekCount(state, h.id, day);
    let main, sub, reached;
    if (h.kind === 'course') {
      reached = m >= h.goal;
      main = `今月 ${m}／${h.goal}回`;
      sub = reached ? '今月のコース達成' : w >= 3 ? '今週3回以上・お祝い' : w === 2 ? '今週は大満開' : w === 1 ? '今週あと1回で大満開' : '今週あと2回が目安';
    } else if (h.kind === 'weekly') {
      reached = w >= h.goal;
      main = w < h.goal ? `今週あと${h.goal - w}回` : w === h.goal ? '今週達成' : '今週は大満開';
      sub = `今週 ${w}回${w === h.goal ? '・あと1回で大満開' : ''}`;
    } else {
      reached = m >= h.goal;
      main = reached ? '今月達成' : `今月あと${h.goal - m}回`;
      sub = `今月 ${m}回`;
    }
    return `<span class="meta"><b class="${reached ? 'reached' : ''}">${main}</b><small>${sub}</small></span>`;
  }

  function habitButton(h, state, key, withMeta = true) {
    const done = L.isDone(state, h.id, key);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'habit' + (done ? ' done' : '');
    b.dataset.id = h.id;
    b.setAttribute('aria-pressed', done);
    b.innerHTML = P.icon(h) + '<span class="name"></span>' + (withMeta ? metaOf(h, state, key) : '');
    b.querySelector('.name').textContent = h.name.replace('(', '\u200b('); // かっこの前で折り返せるように
    // 今日の画面では、押した瞬間の日付に記録する(3時をまたいでも大丈夫なように)
    b.addEventListener('click', () => record(h.id, view === 'calendar' ? key : today()));
    return b;
  }

  function greeting(state, day) {
    if (!demo && state.welcomeDay === day) return 'おかえりなさい';
    const hour = new Date().getHours();
    return hour >= 3 && hour < 11 ? 'おはようございます' : hour >= 11 && hour < 18 ? 'こんにちは' : 'こんばんは';
  }

  function statusText(state, day) {
    const n = L.dailyCount(state, day);
    if (!L.dayTotal(state, day)) return state.welcomeDay === day ? 'また会えてうれしいです。庭は待っていました' : 'ひとつ選ぶと、水やりができます';
    if (n === 0) return '今日の庭も、うれしそうです';
    if (n >= 10) return `水やり${n}つ。庭じゅうが花びらでいっぱいです`;
    if (n >= 5) return `水やり${n}つ。蝶が遊びに来そうです`;
    if (n >= 3) return `水やり${n}つ。庭がきらめいています`;
    return `今日の水やり成功です(${n}つ)`;
  }

  function renderToday(wateredId) {
    const state = current(), day = today();
    $('date').textContent = dateLabel(day);
    $('greeting').textContent = greeting(state, day);
    $('total').textContent = L.totalDays(state, day);
    $('status').textContent = statusText(state, day);
    const active = state.habits.filter(h => !h.paused);
    $('daily').replaceChildren(...active.filter(h => h.kind === 'daily').map(h => habitButton(h, state, day)));
    $('others').replaceChildren(...active.filter(h => h.kind !== 'daily').map(h => habitButton(h, state, day)));
    const memo = $('memo');
    if (memo.dataset.day !== day || document.activeElement !== memo) memo.value = state.memos[day] || '';
    memo.dataset.day = day;
    $('demoBar').hidden = !demo;
    $('demoStart').hidden = !!demo;
    renderGarden(wateredId);
  }

  function render(wateredId) {
    shownDay = today();
    for (const el of document.querySelectorAll('.view')) el.hidden = el.id !== 'view-' + view;
    for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-current', b.dataset.view === view ? 'page' : 'false');
    if (view === 'today') renderToday(wateredId); else views[view]();
  }

  function show(name) {
    view = name;
    if (name !== 'today') demo = null;
    $('demoBar').hidden = !demo;
    render();
    scrollTo(0, 0);
  }

  // ---- 記録 ----
  function record(id, key = today()) {
    const state = current(), day = today();
    if (key > day) return;
    const habit = state.habits.find(h => h.id === id);
    const before = L.growth(state, habit, day);
    const monthBefore = L.monthCount(state, id, day);
    const added = L.toggle(state, id, key);
    save();
    render(added ? id : null);
    const button = document.querySelector(`#view-${view} .habit[data-id="${id}"]`);
    if (button) button.focus({ preventScroll: true });
    if (!added) { toast('記録を取り消しました'); return; }
    chime();
    if (key !== day) { toast(`${dateLabel(key)}に記録しました`); return; }

    const rect = (button || $('garden')).getBoundingClientRect();
    if (button) button.classList.add('pop');
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    drops(x, y);

    const after = L.growth(state, habit, day);
    const plant = P.PLANTS[habit.plant].label;
    let message = `${plant}に水をあげました`;
    if (after.blooms > before.blooms) message = `${plant}が咲きました。図鑑に残ります`;
    else if (after.stage > before.stage) message = ['', `${plant}の芽が出ました`, `${plant}につぼみがつきました`, `${plant}が咲きました`, `${plant}が大満開です`, `${plant}が大満開です`][after.stage];
    toast(message);

    if (habit.kind === 'daily') {
      const n = L.dailyCount(state, day);
      if (n >= 3) sparks(x, y, n >= 5 ? 24 : 12);
      if (n === 5 || (n > 5 && Math.random() < .2)) butterfly();
      if (n === 10) petals(60);
    } else {
      sparks(x, y, 14);
    }

    if (habit.kind === 'course') {
      const week = L.weekCount(state, id, day), month = L.monthCount(state, id, day);
      const monthDone = month === habit.goal && monthBefore === habit.goal - 1;
      if (monthDone) celebrate(habit, '今月のコース達成', `今月${month}回。ていねいに通いましたね。` + (week === 3 ? '今週3回のお祝いも一緒に。' : ''));
      else if (week === 3) celebrate(habit, '今週3回、おめでとうございます', `${plant}が特別に咲き誇っています。`);
      if (monthDone || week === 3) petals(70);
    }
  }

  // ---- 演出 ----
  let audio;
  function chime() {
    if (!current().settings.sound) return;
    try {
      audio ||= new AudioContext();
      audio.resume();
      [659, 988].forEach((freq, i) => {
        const osc = audio.createOscillator(), gain = audio.createGain();
        const t = audio.currentTime + i * .11;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(.12, t + .02);
        gain.gain.exponentialRampToValueAtTime(.001, t + .7);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t + .75);
      });
    } catch (_) { /* 音が出せない端末では静かに続ける */ }
  }

  let toastTimer;
  function toast(text) {
    const t = $('toast');
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function particle(className, style, life) {
    const el = document.createElement('i');
    el.className = className;
    for (const [k, v] of Object.entries(style)) el.style.setProperty(k, v);
    $('fx').append(el);
    setTimeout(() => el.remove(), life);
  }
  const drops = (x, y) => [0, 1, 2].forEach(i =>
    particle('drop', { left: `${x - 34 + i * 16}px`, top: `${y - 52 - (i % 2) * 12}px`, 'animation-delay': `${i * .12}s` }, 1500));
  const sparks = (x, y, count) => Array.from({ length: count }, () =>
    particle('spark', { left: `${x}px`, top: `${y}px`, '--dx': `${rand(-110, 110)}px`, '--dy': `${rand(-130, 40)}px` }, 1600));
  const petals = count => Array.from({ length: count }, () => {
    const colors = ['#f1c6cf', '#e8a9b6', '#f6dfc0', '#c9b8dc', '#fbeaea'];
    const dur = rand(2.6, 4.6);
    particle('fall', {
      left: `${rand(0, 100)}%`, background: colors[Math.floor(rand(0, colors.length))], '--dx': `${rand(-80, 80)}px`,
      'animation-duration': `${dur}s`, 'animation-delay': `${rand(0, 1.2)}s`,
    }, 6500);
  });

  function visitor(svg) {
    const el = document.createElement('div');
    el.className = 'flyer';
    el.innerHTML = svg;
    const box = $('garden').getBoundingClientRect();
    el.style.top = `${Math.max(60, Math.min(innerHeight - 160, box.top + box.height * .35))}px`;
    $('fx').append(el);
    setTimeout(() => el.remove(), 6200);
  }
  const butterfly = () => visitor(`<svg viewBox="-20 -16 40 32"><g class="wing">
    <path d="M0 0C-6 -18 -22 -14 -17 -3C-14 3 -6 2 0 0ZM0 0C6 -18 22 -14 17 -3C14 3 6 2 0 0Z" fill="#b9a7d3" stroke="#7d6c9c"/>
    <path d="M0 0C-12 0 -14 13 -6 12C-2 11 0 5 0 0ZM0 0C12 0 14 13 6 12C2 11 0 5 0 0Z" fill="#e3b7c4" stroke="#9c6c7c"/></g>
    <path d="M0 -6V9M0 -6L-4 -13M0 -6L4 -13" stroke="#5a4c48" stroke-width="1.4" fill="none"/></svg>`);
  const bird = () => visitor(`<svg viewBox="-24 -16 48 32">
    <path d="M-12 2C-10 -10 8 -12 13 -3L20 -1L13 2C10 11 -6 12 -12 2L-22 -4L-20 7Z" fill="#8ea3b5" stroke="#5f7486"/>
    <path class="wing" d="M-6 -2C-2 -16 10 -12 6 0Z" fill="#b7c7d3" stroke="#5f7486"/><circle cx="9" cy="-4" r="1.6" fill="#333"/></svg>`);

  function celebrate(habit, title, text) {
    $('celebrateIcon').innerHTML = P.icon(habit);
    $('celebrateTitle').textContent = title;
    $('celebrateText').textContent = text;
    $('celebrate').hidden = false;
    $('celebrateClose').focus();
  }

  // ---- 下から出る小さな画面 ----
  function openSheet(...nodes) {
    $('sheetBody').replaceChildren(...nodes);
    $('sheet').hidden = false;
  }
  const closeSheet = () => { $('sheet').hidden = true; };
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const button = (label, className, onClick) => el('button', { type: 'button', className, textContent: label, onclick: onClick });

  // ---- おまかせ ----
  function suggest(previousId) {
    const state = current(), day = today();
    let list = L.suggestions(state, day);
    if (!list.length) {
      openSheet(el('h3', { textContent: '今日は、もう十分です' }),
        el('p', { textContent: 'おすすめできる習慣はすべて記録できました。ゆっくり過ごしてくださいね。' }),
        button('とじる', 'primary', closeSheet));
      return;
    }
    if (list.length > 1) list = list.filter(h => h.id !== previousId);
    const h = list[Math.floor(Math.random() * list.length)];
    const icon = el('div', { className: 'bigicon' });
    icon.innerHTML = P.icon(h);
    openSheet(icon, el('p', { textContent: 'こちらはいかがですか' }), el('h3', { textContent: h.name }),
      button('できた(記録する)', 'primary', () => { closeSheet(); record(h.id); }),
      button('ほかのを見る', 'secondary', () => suggest(h.id)),
      button('とじる', 'plain', closeSheet));
  }

  // ---- 庭の植物を押すと名前と様子を表示 ----
  $('garden').addEventListener('click', e => {
    const node = e.target.closest('.plant');
    if (!node) return;
    const state = current(), day = today();
    const h = state.habits.find(x => x.id === node.dataset.id);
    const g = L.growth(state, h, day);
    const stage = ['種', '芽', 'つぼみ', '開花', '大満開', '大満開'][g.stage];
    const label = (h.kind === 'course' || h.kind === 'weekly') && g.total && g.stage === 0 ? '今週はこれから' : stage;
    const rest = g.toBloom && g.stage < L.BLOOM ? `・あと${g.toBloom}回で開花` : '';
    toast(`${P.PLANTS[h.plant].label}(${h.name}) ${label}${rest}`);
  });

  // ---- お試し表示 ----
  function demoState() {
    const s = L.newState(), day = today();
    const counts = { face: 7, sphenoid: 5, skull: 14, corehip: 7, corebelt: 4, p90: 7, shake: 7, gone: 2, otus: 7, koken: 6 };
    for (const [id, n] of Object.entries(counts))
      for (let i = 1; i <= n; i++) L.toggle(s, id, L.addDays(day, -i));
    const monday = L.weekStart(day);
    for (const [id, offsets] of Object.entries({ pilates: [0, -7], trunk: [-7, -5], trunkpart: [-7, -6] }))
      offsets.forEach(o => L.toggle(s, id, L.addDays(monday, o)));
    [-40, -26, -12, -3].forEach(o => L.toggle(s, 'yoga', L.addDays(day, o)));
    // 今週の分は今日より前に収まるようにする
    [0, 1].forEach(o => { const k = L.addDays(monday, o); if (k < day) { L.toggle(s, 'trunk', k); L.toggle(s, 'trunkpart', k); } });
    return s;
  }

  $('demoStart').addEventListener('click', () => { demo = demoState(); render(); scrollTo(0, 0); butterfly(); });
  $('demoEnd').addEventListener('click', () => { demo = null; render(); scrollTo(0, 0); });
  $('celebrateClose').addEventListener('click', () => { $('celebrate').hidden = true; });
  $('suggest').addEventListener('click', () => suggest());
  $('sheet').addEventListener('click', e => { if (e.target === $('sheet')) closeSheet(); });
  $('memo').addEventListener('input', e => { L.setMemo(current(), e.target.dataset.day, e.target.value); save(); });
  for (const b of document.querySelectorAll('nav button')) b.addEventListener('click', () => show(b.dataset.view));

  // ---- 開いたとき・日付が変わったとき ----
  function greetOnOpen() {
    const day = today();
    if (real.lastOpen && L.diffDays(real.lastOpen, day) >= 3) real.welcomeDay = day;
    if (real.lastOpen !== day) { real.lastOpen = day; if (!loadProblem) save(); }
  }
  function refresh() {
    if (today() === shownDay) return;
    greetOnOpen();
    render();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(refresh, 30000);
  // 別の画面(タブ)で記録した内容を取り込む
  addEventListener('storage', e => { if (e.key === STORE) { real = load(); render(); } });

  window.App = {
    STORE, views, el, button, toast, save, render, today, dateLabel, habitButton, openSheet, closeSheet,
    state: current,
    replaceState(next) { demo = null; real = next; loadProblem = false; save(); },
    start() {
      greetOnOpen();
      render();
      if (loadProblem) toast('以前のデータを読み込めませんでした。データは消さずに残しています');
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      if (Math.random() < .25) setTimeout(bird, 1500); // ときどき小鳥が来る
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    },
  };
})();
