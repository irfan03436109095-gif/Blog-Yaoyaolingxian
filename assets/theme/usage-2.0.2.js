(() => {
  'use strict';
  const box = document.getElementById('yy-usage');
  if (!box) return;
  const fields = box.querySelector('.yy-usage-fields');
  const error = box.querySelector('.yy-usage-error');
  const results = box.querySelector('.yy-usage-results');
  const link = box.querySelector('.yy-usage-link');
  const target = link.getAttribute('href');
  const note = box.querySelector('.yy-usage-note');
  const explain = '按服务商计费流量估算。额外用量只加一次，含预留量向上取整到 0.1 GB。';
  if (!fields || !error || !results) return;
  const inputs = Array.from(fields.querySelectorAll('input'));
  const outputs = results.querySelectorAll('strong');
  if (inputs.length !== 6 || outputs.length !== 3) return;
  function render() {
    const values = inputs.map(input => input.valueAsNumber);
    const bad = inputs.map(input => !input.validity.valid);
    const days = values[2] + values[3];
    if (days < 1 || days > 31) bad[2] = bad[3] = true;
    inputs.forEach((input, i) => input.setAttribute('aria-invalid', String(bad[i])));
    const first = bad.indexOf(true);
    results.hidden = first !== -1;
    link.hidden = first !== -1;
    note.textContent = explain;
    error.hidden = first === -1;
    if (first !== -1) {
      error.textContent = first === 2 || first === 3 ? '请填入非负整数天数，工作日和休息日合计为 1 到 31 天。'
        : first === 5 ? '预留比例请填 0 到 100 之间的整数。'
        : '用量请填 0 到 9999 GB，最多保留一位小数。';
      return;
    }
    error.textContent = '';
    const [work, rest, weekdays, offdays, extra, percent] = values;
    // 用 0.1 GB 为单位先做整数运算，避免 105.6 被误进位为 105.7。
    const base = Math.round(work * 10) * weekdays + Math.round(rest * 10) * offdays;
    const estimate = base + Math.round(extra * 10);
    const allowance = Math.ceil(estimate * (100 + percent) / 100);
    const gb = allowance / 10;
    if (gb > 0 && gb <= 9999) {
      link.href = target + '=' + gb;
      link.textContent = '用每月 ' + gb + ' GB 比较套餐费用 →';
    } else {
      link.href = target;
      link.textContent = '查看套餐价格表 →';
      note.textContent += ' 当前用量超出费用试算范围，支持每月 0.1 至 9999 GB。';
    }
    [base, estimate, allowance].forEach((v, i) => { outputs[i].textContent = v / 10 + ' GB'; });
  }
  fields.addEventListener('input', render);
  render();
  fields.hidden = false;
})();
