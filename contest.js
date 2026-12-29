// Pass the controller. A trace is sampled at 15 Hz, by active time per night.
// No clock, personal data or previous player's input affects the simulation.
let duel = null;
function contestant() {
  return { paths: [[], [], []], times: [], score: null, ending: null };
}
function recordRun(g) {
  if (!duel || auto || duel.finished || g.retry) return;
  const runner = duel.runs[duel.turn],
    index = g.n - 1;
  const t = g.total - (g.splits[index - 1] || 0);
  if (g.mode === 'play' && g.active && t % 4 === 0 && t < 60 * 240) {
    const y = g.n === 1 ? g.y : g.n === 2 ? 161 : g.dash ? g.y : 181;
    runner.paths[index][t / 4] = [Math.round(g.x), Math.round(y)];
  }
  if (g.splits[index]) runner.times[index] = t;
  if (endings.includes(g.mode) && !runner.score) {
    runner.ending = g.mode;
    runner.score = [g.bells.filter(Boolean).length, g.fails, g.total];
    duel.finished = true;
  }
}
function rank(a, b) {
  return b[0] - a[0] || a[1] - b[1] || a[2] - b[2];
}
function lineScore(s) {
  return s[0] + ' 铃 · ' + s[1] + ' 失手 · ' + (s[2] / 60).toFixed(2) + ' 秒';
}
function verdict() {
  const [a, b] = duel.runs.map((r) => r.score);
  if (!b) return '朱砂猫先行 · 交棒给青瓷猫';
  const v = rank(a, b);
  if (!v) return '平分秋色 · 双猫共月';
  const reason =
    a[0] !== b[0]
      ? '多拿 ' + abs(a[0] - b[0]) + ' 铃'
      : a[1] !== b[1]
        ? '少失手 ' + abs(a[1] - b[1]) + ' 次'
        : '快 ' + (abs(a[2] - b[2]) / 60).toFixed(2) + ' 秒';
  return (v < 0 ? '朱砂猫' : '青瓷猫') + '胜 · ' + reason;
}
function trail(g) {
  if (!duel || !duel.turn || g.mode !== 'play') return;
  const i = g.n - 1,
    path = duel.runs[0].paths[i],
    k = Math.floor((g.total - (g.splits[i - 1] || 0)) / 4);
  if (!path[k]) return;
  const [x, y] = path[k];
  ctx.save();
  for (let j = 8; j > 0; j--) {
    const p = path[k - j];
    if (!p) continue;
    ctx.globalAlpha = (9 - j) * 0.068;
    ell(p[0], p[1], 1 + (8 - j) * 0.28, 1.5, '#ff967c');
  }
  ctx.globalAlpha = 0.68;
  const cy = y - (g.n === 1 ? 22 : 47);
  glow(x, cy, 15, '#ff60468a');
  ell(x, cy, 5, 4, '#ff9171');
  poly([x - 5, cy, x - 5, cy - 7, x, cy - 3, x + 5, cy - 7, x + 5, cy], '#ff9874');
  box(x - 3, cy - 1, 1, 2, '#361830');
  box(x + 2, cy - 1, 1, 2, '#361830');
  line(x - 2, cy + 6, x, cy + 8, '#fff0ba');
  line(x, cy + 8, x + 2, cy + 6, '#fff0ba');
  ctx.restore();
}
function renderContest(g) {
  const end = endings.includes(g.mode);
  el('set').disabled = el('auto').disabled = el('code').disabled = !!duel;
  el('duel').setAttribute('aria-pressed', String(!!duel));
  say('duel', duel ? '退出双人赛' : '双人追影');
  el('match').hidden = !duel;
  el('handoff').hidden = !duel?.finished;
  el('card').hidden = !end || auto || g.retry || g.age < 1.2 || !!(duel && !duel.turn);
  el('reset').disabled = !!duel?.finished;
  if (!duel) return;
  say('best', '两人同码 · 先比铃数，再比失手，最后比用时。');
  const [a, b] = duel.runs;
  say(
    'racer',
    duel.finished
      ? verdict()
      : duel.turn
        ? '青瓷猫 · 追上朱砂猫的脚印'
        : '朱砂猫先跑 · 留下你的影子',
  );
  say('first', '朱砂猫　' + (a.score ? lineScore(a.score) : '第 ' + g.n + ' 夜'));
  say(
    'second',
    '青瓷猫　' + (b.score ? lineScore(b.score) : duel.turn ? '第 ' + g.n + ' 夜' : '等待接棒'),
  );
  say('handoff', duel.turn ? '再比一场' : '换人 · 青瓷猫出发');
  say('reset', '重跑本棒');
  el('replay').classList.remove('show');
  if (end)
    say(
      'guide',
      duel.turn
        ? '铃数优先，其次比较失手和有效用时。可以保存双人月帖。'
        : '把控制器交给第二位玩家，再按「换人」。下一棒将看见你每一夜的红猫影。',
    );
  if (end) say('status', verdict());
}
function race(turn = 0) {
  if (!turn) duel = { turn: 0, finished: false, runs: [contestant(), contestant()] };
  duel.turn = turn;
  duel.finished = false;
  start(false);
}
el('duel').onclick = () => {
  if (duel) {
    duel = null;
    start();
  } else race();
};
el('handoff').onclick = () => {
  if (duel?.finished) race(1 - duel.turn);
};
el('card').onclick = () => {
  if (mirror) return riverCard();
  if (relay) return relayCard();
  if (!endings.includes(game.mode) || auto || game.retry || game.age < 1.2) return;
  const postcard = document.createElement('canvas');
  postcard.width = 960;
  postcard.height = 1000;
  const a = postcard.getContext('2d');
  a.imageSmoothingEnabled = false;
  a.fillStyle = '#0c1626';
  a.fillRect(0, 0, 960, 1000);
  a.drawImage(canvas, 0, 0, 960, 720);
  a.fillStyle = '#ffb678';
  a.font = '24px monospace';
  a.fillText(
    '姑 苏 三 夜    /    ' +
      (duel ? '双 人 追 影' : '偷 月 猫') +
      '     ' +
      String(game.code).padStart(3, '0'),
    52,
    779,
  );
  a.fillStyle = '#ffecbd';
  a.font = 'bold 43px "Songti SC",serif';
  a.fillText(duel ? verdict() : title[game.mode], 50, 849);
  a.font = '25px sans-serif';
  a.fillStyle = '#bde9db';
  if (duel) {
    a.fillText(el('first').textContent, 52, 909);
    a.fillText(el('second').textContent, 52, 951);
  } else {
    a.fillText(lineScore([game.bells.filter(Boolean).length, game.fails, game.total]), 52, 910);
    a.fillText(
      '奇遇印   ' +
        ['月兔出逃', '锦鲤飞天', '守灯击掌']
          .map((s, i) => (game.tales[i] ? s : '····'))
          .join('   /   '),
      52,
      952,
    );
  }
  let link = document.createElement('a');
  link.href = postcard.toDataURL();
  link.download = 'mooncat-' + game.code + '-' + game.mode + '.png';
  link.click();
};
