// 記録・日付・成長の計算(画面には触れない部分)
(function () {
  'use strict';

  // 段階: 0 種 / 1 芽 / 2 つぼみ / 3 開花 / 4 大満開 / 5 特別なお祝い
  const SEED = 0, SPROUT = 1, BUD = 2, BLOOM = 3, FULL = 4, SPECIAL = 5;
  const FLOWER_CYCLE = 7; // 草花: 7回で開花

  const pad = n => String(n).padStart(2, '0');
  const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  // 日付の計算は正午を基準にする(夏時間などのずれを避ける)
  const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
  const diffDays = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);

  // 1日の区切りは午前3時
  function dayKey(now) {
    const key = keyOf(now);
    return now.getHours() < 3 ? addDays(key, -1) : key;
  }
  const weekStart = k => addDays(k, -((parseKey(k).getDay() + 6) % 7)); // 月曜始まり
  const monthOf = k => k.slice(0, 7);

  // 頻度: daily 毎日 / weekly 週の習慣 / course 月の回数制コース / monthly 月の習慣
  const KINDS = {
    daily:   { category: 'flower', goal: 1, min: 1, max: 1 },
    weekly:  { category: 'shrub',  goal: 2, min: 1, max: 6 },
    course:  { category: 'shrub',  goal: 8, min: 1, max: 31 },
    monthly: { category: 'tree',   goal: 2, min: 1, max: 15 },
  };
  const CATEGORY_PLANTS = {
    flower: ['ranunculus', 'iris', 'lavender', 'tulip', 'cosmos', 'nemophila', 'suzuran', 'margaret', 'poppy', 'calendula'],
    shrub: ['rose', 'hydrangea', 'camellia'],
    tree: ['sakura'],
  };
  const HUES = [0, 45, -45, 90, 180, -100]; // 同じ植物を使うときの色ちがい

  const DEFAULT_HABITS = [
    ['face', '顔トレ', 'daily', 'ranunculus'],
    ['sphenoid', '蝶形骨体操', 'daily', 'iris'],
    ['skull', '頭蓋骨調整', 'daily', 'lavender'],
    ['corehip', 'SixPad コアヒップ', 'daily', 'tulip'],
    ['corebelt', 'SixPad コアベルト', 'daily', 'cosmos'],
    ['p90', 'P-90', 'daily', 'nemophila'],
    ['shake', 'シェイクンマッサージャー', 'daily', 'suzuran'],
    ['gone', 'Galaxy G-one', 'daily', 'margaret'],
    ['otus', 'OTUS', 'daily', 'poppy'],
    ['koken', 'コウケントー', 'daily', 'calendula'],
    ['pilates', 'ピラティス', 'course', 'rose'],
    ['trunk', '体幹リセット', 'weekly', 'hydrangea'],
    ['trunkpart', '体幹リセット(部分痩せ)', 'weekly', 'camellia'],
    ['yoga', 'ヨガ', 'monthly', 'sakura'],
  ];

  const makeHabit = (id, name, kind, plant, hue = 0) =>
    ({ id, name, kind, plant, hue, goal: KINDS[kind].goal, paused: false, since: null, kept: [] });

  function newState() {
    return {
      version: 1,
      habits: DEFAULT_HABITS.map(h => makeHabit(...h)),
      records: {}, memos: {}, settings: { sound: false }, lastOpen: null, welcomeDay: null,
    };
  }

  // ---- 記録 ----
  const isDone = (state, id, key) => !!(state.records[key] && state.records[key][id]);

  // 1日1回まで。もう一度押すと取り消し
  function toggle(state, id, key) {
    const day = state.records[key] || {};
    if (day[id]) delete day[id]; else day[id] = true;
    if (Object.keys(day).length) state.records[key] = day; else delete state.records[key];
    return !!day[id];
  }

  function setMemo(state, key, text) {
    if (text.trim()) state.memos[key] = text.slice(0, 500); else delete state.memos[key];
  }

  const datesOf = (state, id, today) =>
    Object.keys(state.records).filter(k => k <= today && state.records[k][id]).sort();
  const weekCount = (state, id, today) =>
    datesOf(state, id, today).filter(k => weekStart(k) === weekStart(today)).length;
  const monthCount = (state, id, today) =>
    datesOf(state, id, today).filter(k => monthOf(k) === monthOf(today)).length;
  const totalDays = (state, today) =>
    Object.keys(state.records).filter(k => k <= today && Object.keys(state.records[k]).length).length;
  const dayTotal = (state, key) => Object.keys(state.records[key] || {}).length;
  const dailyCount = (state, key) =>
    state.habits.filter(h => h.kind === 'daily' && isDone(state, h.id, key)).length;

  // ---- 成長 ----
  // 草花と木: 回数を重ねて育つ
  function cycleGrowth(dates, cycle) {
    const total = dates.length;
    const pos = total === 0 ? 0 : ((total - 1) % cycle) + 1;
    const stage = pos === 0 ? SEED : pos === cycle ? BLOOM : pos >= Math.ceil(cycle / 2) ? BUD : SPROUT;
    return {
      stage, blooms: Math.floor(total / cycle), bloomDates: dates.filter((_, i) => i % cycle === cycle - 1),
      fullCount: 0, toBloom: pos === cycle ? cycle : cycle - pos,
    };
  }

  // 低木: 週ごとに咲く
  function shrubStage(kind, count, carried, goal) {
    if (kind === 'course') return count >= 3 ? SPECIAL : count === 2 ? FULL : count === 1 ? BLOOM : SEED;
    if (count > goal) return FULL;
    if (count === goal) return BLOOM;
    if (count > 0) return carried ? BLOOM : BUD; // 前からのつぼみは次の1回で咲く
    return carried ? BUD : SEED;
  }

  function shrubGrowth(dates, habit, today) {
    const weeks = {};
    for (const k of dates) (weeks[weekStart(k)] ||= []).push(k);
    weeks[weekStart(today)] ||= [];
    let carried = false, stage = SEED, fullCount = 0;
    const bloomDates = [];
    for (const w of Object.keys(weeks).sort()) {
      const list = weeks[w];
      stage = shrubStage(habit.kind, list.length, carried, habit.goal);
      if (stage >= BLOOM) bloomDates.push(list[habit.kind === 'course' || carried ? 0 : habit.goal - 1]);
      if (stage >= FULL) fullCount++;
      carried = stage === BUD;
    }
    return { stage, blooms: bloomDates.length, bloomDates, fullCount };
  }

  function growth(state, habit, today) {
    const dates = datesOf(state, habit.id, today).filter(k => !habit.since || k >= habit.since);
    let g;
    if (habit.kind === 'daily') g = cycleGrowth(dates, FLOWER_CYCLE);
    else if (habit.kind === 'monthly') g = cycleGrowth(dates, Math.max(2, habit.goal * 2));
    else g = shrubGrowth(dates, habit, today);
    return { ...g, total: dates.length };
  }

  // ---- 習慣の追加と変更 ----
  function choosePlant(state, category, exceptId) {
    const used = state.habits.filter(h => h.id !== exceptId);
    const count = p => used.filter(h => h.plant === p).length;
    const list = CATEGORY_PLANTS[category];
    const plant = list.reduce((best, p) => count(p) < count(best) ? p : best, list[0]);
    return { plant, hue: HUES[count(plant) % HUES.length] };
  }

  const cleanName = name => String(name).trim().slice(0, 30);
  const clampGoal = (kind, goal) =>
    Math.min(KINDS[kind].max, Math.max(KINDS[kind].min, Math.round(Number(goal)) || KINDS[kind].goal));

  function addHabit(state, name, kind, goal) {
    const { plant, hue } = choosePlant(state, KINDS[kind].category);
    let n = Date.now();
    while (state.habits.some(h => h.id === 'h' + n.toString(36))) n++;
    const habit = makeHabit('h' + n.toString(36), cleanName(name), kind, plant, hue);
    habit.goal = clampGoal(kind, goal);
    state.habits.push(habit);
    return habit;
  }

  function changeFrequency(state, id, kind, goal, today) {
    const habit = state.habits.find(h => h.id === id);
    const next = clampGoal(kind, goal);
    if (habit.kind === kind && habit.goal === next) return;
    // これまでに咲いた花は、そのまま図鑑に残す
    const past = growth(state, habit, addDays(today, -1)).bloomDates;
    if (past.length) habit.kept.push({ plant: habit.plant, hue: habit.hue, dates: past });
    habit.since = today;
    if (KINDS[habit.kind].category !== KINDS[kind].category) Object.assign(habit, choosePlant(state, KINDS[kind].category, id));
    habit.kind = kind;
    habit.goal = next;
  }

  // 同じ組(毎日 / 週・月)の中で上下に移動
  function moveHabit(state, id, step) {
    const habit = state.habits.find(h => h.id === id);
    const same = state.habits.filter(h => !h.paused && (h.kind === 'daily') === (habit.kind === 'daily'));
    const other = same[same.indexOf(habit) + step];
    if (!other) return;
    const a = state.habits.indexOf(habit), b = state.habits.indexOf(other);
    [state.habits[a], state.habits[b]] = [other, habit];
  }

  // おまかせ: まだ記録していない習慣。コースは週の目安か月の目標に届いたら出さない
  function suggestions(state, today) {
    return state.habits.filter(h => {
      if (h.paused || isDone(state, h.id, today)) return false;
      if (h.kind === 'course') return weekCount(state, h.id, today) < 2 && monthCount(state, h.id, today) < h.goal;
      return true;
    });
  }

  // ---- 保存データの確認とバックアップ ----
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  const ID = /^[a-z0-9][a-z0-9_-]{0,39}$/i;
  const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const dateOrNull = v => (typeof v === 'string' && DATE.test(v) ? v : null);
  const ALL_PLANTS = Object.values(CATEGORY_PLANTS).flat();

  // 読み込んだデータを確かめて整える。おかしければエラー
  function normalize(data) {
    const fail = () => { throw new Error('invalid data'); };
    if (!isObject(data) || data.version !== 1 || !Array.isArray(data.habits) || !isObject(data.records)) fail();
    const ids = new Set();
    const habits = data.habits.map(h => {
      if (!isObject(h) || !ID.test(h.id) || ids.has(h.id) || !Object.hasOwn(KINDS, h.kind) ||
          !CATEGORY_PLANTS[KINDS[h.kind].category].includes(h.plant) || typeof h.name !== 'string') fail();
      ids.add(h.id);
      const habit = makeHabit(h.id, cleanName(h.name), h.kind, h.plant, Number(h.hue) || 0);
      habit.goal = clampGoal(h.kind, h.goal);
      habit.paused = !!h.paused;
      habit.since = dateOrNull(h.since);
      habit.kept = (Array.isArray(h.kept) ? h.kept : [])
        .filter(k => isObject(k) && ALL_PLANTS.includes(k.plant) && Array.isArray(k.dates))
        .map(k => ({ plant: k.plant, hue: Number(k.hue) || 0, dates: k.dates.filter(dateOrNull) }));
      return habit;
    });
    const records = {};
    for (const [key, day] of Object.entries(data.records)) {
      if (!DATE.test(key) || !isObject(day)) fail();
      const kept = Object.keys(day).filter(id => ids.has(id) && day[id]);
      if (kept.length) records[key] = Object.fromEntries(kept.map(id => [id, true]));
    }
    const memos = {};
    for (const [key, text] of Object.entries(isObject(data.memos) ? data.memos : {}))
      if (DATE.test(key) && typeof text === 'string' && text.trim()) memos[key] = text.slice(0, 500);
    return {
      version: 1, habits, records, memos, settings: { sound: !!(data.settings && data.settings.sound) },
      lastOpen: dateOrNull(data.lastOpen), welcomeDay: dateOrNull(data.welcomeDay),
    };
  }

  const exportText = state => JSON.stringify({ app: 'watashi-no-niwa', ...state }, null, 1);
  function importText(text) {
    const data = JSON.parse(text);
    if (!data || data.app !== 'watashi-no-niwa') throw new Error('not a backup');
    return normalize(data);
  }

  window.GardenLogic = {
    SEED, SPROUT, BUD, BLOOM, FULL, SPECIAL, KINDS,
    dayKey, keyOf, parseKey, addDays, diffDays, weekStart, monthOf,
    newState, isDone, toggle, setMemo, datesOf, weekCount, monthCount, totalDays, dayTotal, dailyCount, growth,
    addHabit, changeFrequency, moveHabit, cleanName, suggestions, normalize, exportText, importText,
  };
})();
