(() => {
  const section = document.querySelector('#publications');
  const isZh = document.documentElement.lang === 'zh-CN';
  const langLink = document.querySelector('.lang');
  if (!section) return;
  const input = section.querySelector('input');
  const buttons = [...section.querySelectorAll('button')];
  const notice = section.querySelector('#found');
  const groups = [...section.querySelectorAll('.papers')];
  const clean = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
  let current = 'featured';
  function update() {
    const q = clean(input.value);
    let count = 0;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(!q && b.getAttribute('aria-controls') === current)));
    section.classList.toggle('filtered', !q);
    groups.forEach(g => {
      let hits = 0;
      g.querySelectorAll('article').forEach(row => {
        row.hidden = q ? !clean(row.textContent).includes(q) : false;
        if (!row.hidden) hits++;
      });
      g.hidden = !hits || (!q && g.id !== current);
      count += hits;
    });
    notice.hidden = !q;
    notice.textContent = isZh ? '找到 ' + count + ' 条结果' : count + (count === 1 ? ' result' : ' results');
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    current = b.getAttribute('aria-controls');
    input.value = '';
    update();
  }));
  input.addEventListener('input', update);
  const route = () => {
    const id = location.hash.slice(1);
    if (groups.some(g => g.id === id)) {
      current = id;
      input.value = '';
      update();
      section.scrollIntoView();
    }
    if (langLink) langLink.hash = document.getElementById(id) ? id : '';
  };
  route();
  update();
  window.addEventListener('hashchange', route);
  section.querySelector('.controls').hidden = false;
})();
