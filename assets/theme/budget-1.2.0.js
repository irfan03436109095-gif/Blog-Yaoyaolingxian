(() => {
  const box = document.querySelector('#plan-cost .yy-quote');
  if (!box) return;
  const months = box.querySelector('#yy-months');
  const usage = box.querySelector('#yy-gb');
  const lines = box.querySelectorAll('.yy-out p');
  const money = cents => '¥' + (cents / 100).toFixed(2).replace(/\.00$/, '');
  const render = () => {
    const n = Number(months.value);
    const gb = usage.valueAsNumber;
    const ok = usage.validity.valid && Number.isFinite(gb) && gb >= 0.1 && gb <= 9999;
    usage.setAttribute('aria-invalid', String(!ok));
    lines[1].hidden = lines[2].hidden = !ok;
    if (!ok) {
      lines[0].textContent = '请输入 0.1 到 9999 GB 的用量，最多保留一位小数。';
      return;
    }
    const bytes = Math.round(gb * 1e9);
    lines[0].textContent = n + ' 个月共用 ' + Number((n * gb).toFixed(1)) + ' GB，按每月相同用量估算。';
    function show(line, monthly, cap, pack, total) {
      const sum = n * monthly;
      let note;
      if (bytes > cap) {
        note = bytes * n > total ? '月付额度和单包总量都不够，请核对更大档位。' : '月付额度不足，一包 ' + money(pack) + ' 可覆盖。';
      } else if (bytes * n > total) {
        note = '月付共 ' + money(sum) + '，一包流量不够。';
      } else {
        note = '月付共 ' + money(sum) + '，一包 ' + money(pack) + '。' +
          (sum === pack ? '两者同价。' : (sum < pack ? '月付' : '流量包') + '省 ' + money(Math.abs(sum - pack)) + '。');
      }
      line.replaceChildren(line.querySelector('b'), ' ' + note);
    }
    show(lines[1], 1500, 128 * 2 ** 30, 3600, 128 * 2 ** 30);
    show(lines[2], 1299, 99e9, 3590, 111e9);
  };
  months.addEventListener('change', render);
  usage.addEventListener('input', render);
  render();
  box.querySelector('.yy-choices').hidden = false;
})();
