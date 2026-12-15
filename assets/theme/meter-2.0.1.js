(() => {
  'use strict';
  const root = document.getElementById('plan-cost');
  if (!root) return;
  const find = selector => root.querySelector(selector);
  const usage = find('#yy-gb');
  const duration = find('#yy-months');
  const total = find('#yy-total');
  const results = find('#yy-results');
  const error = find('#yy-error');
  if (!usage || !duration || !total || !results || !error) return;

  // 每行含额度和各期总价（分）。null 表示未列出该付款周期。
  const months = [1, 3, 6, 12];
  const terms = ['月付', '季付', '半年付', '年付'];
  const plans = {
    fly: { // 2026-12-05
      unit: 'GiB', scale: 2 ** 30,
      regular: [
        [128, 1500, 4200, 7500, 14800],
        [192, 2200, 6200, 11000, 21600],
        [256, 2800, 8000, 14000, 26800],
        [512, 5200, 14800, 26000, 49800]
      ],
      packs: [[128, 3600], [256, 6800], [512, 12800], [1024, 23800]]
    },
    ba: { // 2026-11-29
      unit: 'GB', scale: 1e9,
      regular: [
        [66, null, null, null, 9999],
        [99, 1299, 3699, 7299, 13999],
        [199, 2499, 7299, 13999, 27499],
        [299, 3699, 10899, 21299, 41999]
      ],
      packs: [[111, 3590], [222, 6990], [555, 13999], [1111, 25999]]
    }
  };
  const cards = Object.keys(plans).map(key => {
    const card = find('[data-service="' + key + '"]');
    if (!card) return null;
    const fields = {};
    for (const name of ['price', 'plan', 'other', 'monthly']) {
      fields[name] = card.querySelector('[data-field="' + name + '"]');
      if (!fields[name]) return null;
    }
    return { service: plans[key], fields };
  });
  if (cards.some(card => !card)) return;

  const yuan = cents => '¥' + (cents / 100).toFixed(2).replace(/\.00$/, '');
  function cheapest(rows, index, scale, needed) {
    let best = null;
    for (const row of rows) {
      const cost = row[index];
      if (row[0] * scale < needed || cost == null) continue;
      if (!best || cost < best.cost) best = { capacity: row[0], cost };
    }
    return best;
  }
  function quote(service, bytes, count) {
    const { regular, packs, unit, scale } = service;
    const index = months.indexOf(count);
    const term = terms[index];
    const period = cheapest(regular, index + 1, scale, bytes);
    const pack = cheapest(packs, 1, scale, bytes * count);
    const monthly = cheapest(regular, 1, scale, bytes);
    if (!period && !pack) {
      return { price: '—', plan: '暂无足量档位', other: '所列套餐和单个流量包均不足。', monthly: '' };
    }
    const usePack = !period || (pack && pack.cost < period.cost);
    const winner = usePack ? pack : period;
    const other = usePack ? period : pack;
    const label = usePack ? '不限时包' : term;
    const alternative = usePack ? term : '不限时包';
    const limit = (row, isPack) => (isPack ? '共 ' : '每月 ') + row.capacity + ' ' + unit;
    let comparison = usePack ? term + '额度不足' : '单个流量包总量不足';
    if (other) {
      comparison = alternative + (other.cost === winner.cost ? '同价' : ' ' + yuan(other.cost)) +
        ' · ' + limit(other, !usePack);
    }
    let baseline = '';
    if (count > 1 && monthly) {
      const sum = monthly.cost * count;
      const difference = sum - winner.cost;
      baseline = '逐月付共 ' + yuan(sum) + (difference > 0 ? '，可省 ' + yuan(difference) : '，两者同价');
    } else if (count > 1) {
      baseline = '月付额度不足';
    }
    return {
      price: yuan(winner.cost),
      plan: label + ' · ' + limit(winner, usePack),
      other: comparison, monthly: baseline
    };
  }

  const presets = Array.from(root.querySelectorAll('[data-preset]'), button => {
    const values = button.dataset.preset.split(',').map(Number);
    return { button, gb: values[0], count: values[1], valid: values.length === 2 };
  });
  const validGB = gb => Number.isFinite(gb) && gb >= 0.1 && gb <= 9999 &&
    Number.isInteger(gb * 10);
  function render() {
    const gb = Number(usage.value);
    const count = Number(duration.value);
    const goodUsage = validGB(gb);
    const goodDuration = months.includes(count);
    const ok = goodUsage && goodDuration;
    usage.setAttribute('aria-invalid', String(!goodUsage));
    duration.setAttribute('aria-invalid', String(!goodDuration));
    results.hidden = !ok;
    error.hidden = ok;
    error.textContent = ok ? '' : !goodUsage ?
      '请输入 0.1 到 9999 GB 的月用量，最多保留一位小数。' : '请选择 1、3、6 或 12 个月。';
    for (const preset of presets) {
      preset.button.setAttribute('aria-pressed', String(ok && preset.valid && preset.gb === gb && preset.count === count));
    }
    // 先以 0.1 GB 为单位取整，再换算字节，避免浮点误差把恰好足量的档位排除。
    const tenths = gb * 10;
    total.textContent = ok ? (tenths * count / 10) + ' GB' : '—';
    if (!ok) return;
    for (const { service, fields } of cards) {
      const answer = quote(service, tenths * 1e8, count);
      for (const [field, node] of Object.entries(fields)) {
        node.textContent = answer[field];
        node.hidden = !answer[field];
      }
    }
  }
  for (const { button, gb, count, valid } of presets) {
    if (!valid || !validGB(gb) || !months.includes(count)) continue;
    button.addEventListener('click', event => {
      event.preventDefault();
      usage.value = String(gb);
      duration.value = String(count);
      render();
    });
  }
  usage.addEventListener('input', render);
  duration.addEventListener('change', render);
  // 只接收估算器生成的数值片段，不把账单和输入明细传给服务器。
  function fromEstimate() {
    const match = /^#plan-cost=(\d{1,4}(?:\.\d)?)$/.exec(window.location.hash);
    if (!match || !validGB(Number(match[1]))) return;
    usage.value = match[1];
    duration.value = '1';
    render();
    root.scrollIntoView({block: 'start'});
  }
  render();
  root.querySelectorAll('[data-meter-controls]').forEach(node => { node.hidden = false; });
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', fromEstimate);
    fromEstimate();
  }
})();
