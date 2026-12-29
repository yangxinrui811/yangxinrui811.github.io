(() => {
  const zh = document.documentElement.lang === 'zh-CN';
  const lang = document.querySelector('.lang');
  const modal = document.querySelector('dialog');
  if (modal && modal.showModal) {
    for (const fig of document.querySelectorAll('[data-caption]')) {
      fig.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        modal.querySelector('img').src = fig.href;
        modal.querySelector('p').textContent = fig.dataset.caption;
        modal.showModal();
      });
    }
    modal.addEventListener('click', e => {
      if (e.target === modal) modal.close();
    });
  }
  const views = ['featured','collabs','preprints'];
  const controls = document.querySelector('.controls');
  if (!controls) {
    function anchors() {
      const id = location.hash.slice(1);
      if (views.includes(id) && document.body.classList.contains('index')) {
        location.replace((zh ? 'publications-zh.html' : 'publications.html') + location.hash);
        return;
      }
      lang.hash = document.getElementById(id) ? id : '';
    }
    anchors();
    window.addEventListener('hashchange', anchors);
    return;
  }
  const input = controls.querySelector('input');
  const filters = [...controls.querySelectorAll('button')];
  const found = document.getElementById('found');
  const groups = [...document.querySelectorAll('.year')];
  const clean = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
  const records = [...document.querySelectorAll('.paper')].map(row => {
    const year = row.closest('section').querySelector('h2').textContent;
    return { row, value:clean(year+' '+row.innerText+' '+row.querySelector('a').href) };
  });
  let current = 'all';
  function render() {
    const words = input.value.trim().split(/\s+/).map(clean).filter(Boolean);
    let count = 0;
    for (const {row,value} of records) {
      row.hidden = (current !== 'all' && row.dataset.type !== current) || !words.every(w => value.includes(w));
      if (!row.hidden) count++;
    }
    groups.forEach(group => group.hidden = !group.querySelector('article:not([hidden])'));
    filters.forEach(b => b.setAttribute('aria-pressed', String(current === b.dataset.view)));
    found.hidden = words.length === 0;
    found.textContent = count === 0 ? (zh ? '没有匹配的论文，请调整检索词或分类。' : 'No matches. Try another search or category.') :
      (zh ? '找到 '+count+' 条记录' : count + (count === 1 ? ' result' : ' results'));
    lang.hash = current === 'all' ? '' : current;
  }
  function route() {
    const requested = location.hash.slice(1);
    current = views.includes(requested) ? requested : 'all';
    render();
  }
  filters.forEach(b => b.addEventListener('click', () => {
    current = b.dataset.view;
    const hash = current === 'all' ? '' : '#' + current;
    if (location.hash !== hash) history.pushState(null,'',location.href.split('#')[0]+hash);
    render();
  }));
  input.addEventListener('input', render);
  window.addEventListener('hashchange', route);
  window.addEventListener('pageshow',route);
  controls.hidden = false;
  route();
})();
