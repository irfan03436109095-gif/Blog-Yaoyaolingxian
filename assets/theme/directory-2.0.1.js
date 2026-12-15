(() => {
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
