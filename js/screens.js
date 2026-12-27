// カレンダー・ふりかえり・図鑑・設定の画面
(function () {
  'use strict';
  const L = window.GardenLogic, P = window.GardenPlants, A = window.App;
  const { el, button } = A;
  const $ = id => document.getElementById(id);
  const icon = habit => { const n = el('span', { className: 'icon' }); n.innerHTML = P.icon(habit); return n; };

  // ---- カレンダー ----
  let month = null, selected = null, lastToday = null;

  A.views.calendar = () => {
    const state = A.state(), today = A.today();
    if (today !== lastToday) { lastToday = today; month = L.monthOf(today); selected = today; }
    const first = `${month}-01`;
    const start = L.parseKey(first);
    const length = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const blank = (start.getDay() + 6) % 7;

    const move = step => {
      const d = new Date(start.getFullYear(), start.getMonth() + step, 1, 12);
      month = L.monthOf(L.keyOf(d));
      selected = month === L.monthOf(today) ? today : `${month}-01`;
      A.render();
    };
    const next = button('›', 'arrow', () => move(1));
    next.disabled = month >= L.monthOf(today);
    next.setAttribute('aria-label', '次の月');
    const prev = button('‹', 'arrow', () => move(-1));
    prev.setAttribute('aria-label', '前の月');

    const grid = el('div', { className: 'cal' });
    for (const w of '月火水木金土日') grid.append(el('span', { className: 'weekday', textContent: w }));
    for (let i = 0; i < blank; i++) grid.append(el('span'));
    for (let day = 1; day <= length; day++) {
      const key = L.addDays(first, day - 1);
      const n = L.dayTotal(state, key);
      const level = n === 0 ? 0 : n <= 2 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4;
      const cell = button(String(day), `day l${level}` + (key === selected ? ' selected' : '') + (key === today ? ' today' : '') + (state.memos[key] ? ' memo' : ''), () => { selected = key; A.render(); });
      cell.disabled = key > today;
      cell.setAttribute('aria-label', `${A.dateLabel(key)} ${n}つ記録`);
      grid.append(cell);
    }

    const detail = [];
    if (selected <= today) {
      const list = state.habits.filter(h => !h.paused || L.isDone(state, h.id, selected));
      const memo = el('textarea', { rows: 3, maxLength: 500, value: state.memos[selected] || '', placeholder: '体調や気づきをひとこと(任意)' });
      memo.setAttribute('aria-label', 'ひとことメモ');
      const key = selected;
      memo.addEventListener('input', () => { L.setMemo(A.state(), key, memo.value); A.save(); });
      detail.push(
        el('h2', { textContent: `${A.dateLabel(selected)}の記録(${L.dayTotal(state, selected)}つ)` }),
        el('p', { className: 'hint', textContent: '押すと記録・取り消しができます' }),
        el('div', { className: 'grid' }, ...list.map(h => A.habitButton(h, state, selected, false))),
        el('h2', { textContent: 'ひとことメモ' }), memo);
    }

    $('view-calendar').replaceChildren(
      el('div', { className: 'monthbar' }, prev, el('h1', { textContent: `${start.getFullYear()}年${start.getMonth() + 1}月` }), next),
      grid,
      el('p', { className: 'hint', textContent: '色が濃い日ほど、たくさんできた日です。点はメモのある日です。' }),
      ...detail);
  };

  // ---- ふりかえり ----
  const bar = (value, goal) => {
    const fill = el('i');
    fill.style.width = `${Math.min(100, value / goal * 100)}%`;
    return el('div', { className: 'bar' }, fill);
  };
  const stat = (label, value, unit) =>
    el('div', { className: 'stat' }, el('small', { textContent: label }), el('strong', { textContent: value }), el('small', { textContent: unit }));

  A.views.review = () => {
    const state = A.state(), today = A.today();
    const days = Object.keys(state.records).filter(k => k <= today);
    const week = days.filter(k => L.weekStart(k) === L.weekStart(today)).length;
    const inMonth = days.filter(k => L.monthOf(k) === L.monthOf(today)).length;

    const cards = state.habits.map(h => {
      const total = L.datesOf(state, h.id, today).length;
      const w = L.weekCount(state, h.id, today), m = L.monthCount(state, h.id, today);
      let lines;
      if (h.kind === 'daily') {
        const passed = L.diffDays(L.weekStart(today), today) + 1;
        lines = [`今週 ${w}日／${passed}日`, `今月 ${m}日`, bar(w, 7)];
      } else if (h.kind === 'weekly') {
        lines = [`今週 ${w}／${h.goal}回${w >= h.goal ? '・達成' : ''}`, `今月 ${m}回`, bar(w, h.goal)];
      } else if (h.kind === 'course') {
        lines = [`今週 ${w}回(目安2回)`, `今月 ${m}／${h.goal}回${m >= h.goal ? '・達成' : ''}`, bar(m, h.goal)];
      } else {
        lines = [`今週 ${w}回`, `今月 ${m}／${h.goal}回${m >= h.goal ? '・達成' : ''}`, bar(m, h.goal)];
      }
      return el('div', { className: 'card' },
        el('div', { className: 'cardhead' }, icon(h), el('span', { className: 'name', textContent: h.name + (h.paused ? '(お休み中)' : '') }), el('b', { textContent: `累計 ${total}回` })),
        el('div', { className: 'cardlines' }, el('span', { textContent: lines[0] }), el('span', { textContent: lines[1] })), lines[2]);
    });

    $('view-review').replaceChildren(
      el('h1', { textContent: 'ふりかえり' }),
      el('div', { className: 'stats' }, stat('累計', L.totalDays(state, today), '日'), stat('今週', week, '日'), stat('今月', inMonth, '日')),
      el('div', { className: 'list' }, ...cards));
  };

  // ---- 図鑑 ----
  const shortDate = key => { const [y, m, d] = key.split('-').map(Number); return `${y}年${m}月${d}日`; };

  A.views.zukan = () => {
    const state = A.state(), today = A.today();
    let sum = 0;
    const cards = [];
    const addCard = (habit, plant, hue, dates, fullCount) => {
      sum += dates.length;
      const card = el('div', { className: 'flowercard' + (dates.length ? '' : ' not-yet') },
        icon({ plant, hue }),
        el('b', { textContent: P.PLANTS[plant].label }),
        el('small', { textContent: habit.name }),
        el('span', { textContent: dates.length ? `${dates.length}輪` : 'まだつぼみの夢の中' }));
      if (dates.length) card.append(el('small', { textContent: `はじめて ${shortDate(dates[0])}` }));
      if (fullCount) card.append(el('small', { textContent: `大満開 ${fullCount}回` }));
      cards.push(card);
    };
    for (const h of state.habits) {
      const g = L.growth(state, h, today);
      const same = h.kept.filter(k => k.plant === h.plant && k.hue === h.hue).flatMap(k => k.dates);
      addCard(h, h.plant, h.hue, [...same, ...g.bloomDates].sort(), g.fullCount);
      for (const k of h.kept.filter(k => k.plant !== h.plant || k.hue !== h.hue)) addCard(h, k.plant, k.hue, k.dates, 0);
    }
    $('view-zukan').replaceChildren(
      el('h1', { textContent: '図鑑' }),
      el('p', { className: 'hint', textContent: `これまでに咲いた花は ${sum}輪です。` }),
      el('div', { className: 'flowers' }, ...cards));
  };

  // ---- 設定 ----
  const KIND_LABEL = { daily: '毎日', weekly: '週の習慣', course: '月の回数コース', monthly: '月の習慣' };
  const frequency = h => h.kind === 'daily' ? '毎日' : h.kind === 'weekly' ? `週${h.goal}回` : h.kind === 'course' ? `月${h.goal}回のコース` : `月${h.goal}回`;

  function editor(habit) {
    const name = el('input', { type: 'text', maxLength: 30, value: habit ? habit.name : '', placeholder: '例: ストレッチ' });
    const kind = el('select', {}, ...Object.entries(KIND_LABEL).map(([value, textContent]) => el('option', { value, textContent })));
    kind.value = habit ? habit.kind : 'daily';
    const goal = el('select');
    const goalRow = el('label', {}, '目標の回数', goal);
    const fill = keep => {
      const k = L.KINDS[kind.value];
      goal.replaceChildren(...Array.from({ length: k.max - k.min + 1 }, (_, i) =>
        el('option', { value: k.min + i, textContent: `${kind.value === 'weekly' ? '週' : '月'}${k.min + i}回` })));
      goal.value = keep || k.goal;
      goalRow.hidden = kind.value === 'daily';
    };
    fill(habit && habit.goal);
    kind.addEventListener('change', () => fill());

    const submit = () => {
      const state = A.state(), value = L.cleanName(name.value);
      if (!value) { A.toast('名前を入れてください'); name.focus(); return; }
      if (habit) {
        habit.name = value;
        L.changeFrequency(state, habit.id, kind.value, goal.value, A.today());
      } else {
        const added = L.addHabit(state, value, kind.value, goal.value);
        A.toast(`${P.PLANTS[added.plant].label}の種をまきました`);
      }
      A.save(); A.closeSheet(); A.render();
    };

    const extra = [];
    if (habit) extra.push(button(habit.paused ? 'お休みから戻す' : 'お休みする(記録は残ります)', 'secondary', () => {
      habit.paused = !habit.paused;
      A.save(); A.closeSheet(); A.render();
    }));
    A.openSheet(
      el('h3', { textContent: habit ? '習慣を変える' : '習慣を追加する' }),
      el('label', {}, '名前', name),
      el('label', {}, '頻度', kind),
      goalRow,
      ...(habit ? [el('p', { className: 'hint', textContent: '頻度を変えると、花は今日から新しく育ちます。これまでの記録と図鑑の花は残ります。' })] : []),
      button(habit ? '保存する' : '追加する', 'primary', submit),
      ...extra,
      button('やめる', 'plain', A.closeSheet));
  }

  function habitRow(h, movable, index, length) {
    const move = (step, label, text) => {
      const b = button(text, 'arrow', () => { L.moveHabit(A.state(), h.id, step); A.save(); A.render(); });
      b.setAttribute('aria-label', `${h.name}を${label}へ`);
      b.disabled = step < 0 ? index === 0 : index === length - 1;
      return b;
    };
    return el('div', { className: 'row' }, icon(h),
      el('span', { className: 'name' }, h.name, el('small', { textContent: frequency(h) })),
      ...(movable ? [move(-1, '上', '↑'), move(1, '下', '↓')] : []),
      button('変える', 'small', () => editor(h)));
  }

  // ---- バックアップ ----
  const BEFORE = () => A.STORE + '.before-import';

  function download() {
    const blob = new Blob([L.exportText(A.state())], { type: 'application/json' });
    const link = el('a', { href: URL.createObjectURL(blob), download: `niwa-backup-${A.today()}.json` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    A.toast('ダウンロードに書き出しました');
  }

  function restore(next) {
    try { localStorage.setItem(BEFORE(), L.exportText(A.state())); } catch (_) { /* 控えが作れなくても続ける */ }
    A.replaceState(next);
    A.closeSheet(); A.render();
  }

  function confirmImport(text) {
    let next;
    try { next = L.importText(text); }
    catch (_) { A.toast('このファイルは読み込めませんでした。今のデータはそのままです'); return; }
    A.openSheet(
      el('h3', { textContent: 'バックアップを読み込みますか' }),
      el('p', { textContent: `ファイルの中身: 習慣${next.habits.length}個、記録${Object.keys(next.records).length}日分。今のデータ(${Object.keys(A.state().records).length}日分)と入れ替わります。` }),
      button('読み込む', 'primary', () => { restore(next); A.toast('読み込みました'); }),
      button('やめる', 'plain', A.closeSheet));
  }

  A.views.settings = () => {
    const state = A.state();
    const active = state.habits.filter(h => !h.paused);
    const groups = [['毎日の習慣', active.filter(h => h.kind === 'daily'), true], ['週・月の習慣', active.filter(h => h.kind !== 'daily'), true], ['お休み中', state.habits.filter(h => h.paused), false]];

    const sound = el('input', { type: 'checkbox', checked: state.settings.sound });
    sound.addEventListener('change', () => { state.settings.sound = sound.checked; A.save(); });
    const file = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
    file.addEventListener('change', async () => {
      if (file.files[0]) confirmImport(await file.files[0].text());
      file.value = '';
    });
    let before = null;
    try { before = localStorage.getItem(BEFORE()); } catch (_) { /* 使えない場合は表示しない */ }

    $('view-settings').replaceChildren(
      el('h1', { textContent: '設定' }),
      ...groups.filter(([, list]) => list.length).flatMap(([title, list, movable]) =>
        [el('h2', { textContent: title }), el('div', { className: 'list' }, ...list.map((h, i) => habitRow(h, movable, i, list.length)))]),
      button('+ 習慣を追加する', 'primary', () => editor(null)),
      el('h2', { textContent: '音' }),
      el('label', { className: 'check' }, sound, '記録したときに音を鳴らす'),
      el('h2', { textContent: 'バックアップ' }),
      el('p', { className: 'hint', textContent: '記録はこのスマホの中だけにあります。ときどき書き出して、大切に保管してください。' }),
      button('ファイルに書き出す', 'secondary', download),
      button('ファイルから読み込む', 'secondary', () => file.click()),
      file,
      ...(before ? [button('読み込む前のデータに戻す', 'plain', () => {
        try { restore(L.importText(before)); A.toast('読み込む前に戻しました'); }
        catch (_) { A.toast('戻せませんでした'); }
      })] : []));
  };

  A.start();
})();
