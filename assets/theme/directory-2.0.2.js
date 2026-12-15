(() => {
  // 后台修订正文后同样区分注册推广与普通资料链接。
  for (const a of document.querySelectorAll('article[data-pagefind-body] .prose a[href]')) {
    if (['goflybit.com', '99ba.net'].includes(a.hostname) &&
        /[?&]code=[^&]+/.test(a.search + a.hash)) {
      a.relList.add('sponsored','noopener','noreferrer');
    }
  }
  const toc = document.getElementById('yy-contents');
  const headings = document.querySelectorAll('article[data-pagefind-body] .prose h2');
  if (!toc || headings.length < 3) return;
  const nav = toc.querySelector('nav');
  headings.forEach((h, i) => {
    let id = 'yy-part-' + (i + 1);
    if (!h.id) {
      while (document.getElementById(id)) id += '-a';
      h.id = id;
    }
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(h.id);
    link.textContent = h.textContent.trim();
    nav.appendChild(link);
  });
  toc.querySelector('summary').textContent = '本文目录 · ' + headings.length + ' 节';
  toc.hidden = false;
})();
