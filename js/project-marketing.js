/* 운영 · 마케팅 디자인: 3열 배치, 종류 버튼, 크게 보기
   작업 내용은 project-marketing.html 맨 아래 mk-data에 있어요. */
(function () {
  var works = JSON.parse(document.getElementById('mk-data').textContent);
  var grid = document.querySelector('.mk-grid');
  var items = Array.prototype.slice.call(grid.children);
  var filters = Array.prototype.slice.call(document.querySelectorAll('.mk-filter'));
  var status = document.getElementById('mk-status');

  /* ---------- 배치: 카드 높이만큼 줄 수를 정해요 ---------- */
  var ROW = 4, GAP = 40;
  function arrange() {
    grid.classList.remove('is-ready');
    var heights = items.map(function (item) { item.style.gridRowEnd = ''; return item.offsetHeight; });
    grid.classList.add('is-ready');
    items.forEach(function (item, i) { item.style.gridRowEnd = 'span ' + Math.ceil((heights[i] + GAP) / ROW); });
  }
  arrange();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(arrange);
  var width = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth !== width) { width = window.innerWidth; arrange(); } });

  /* ---------- 종류 버튼 ---------- */
  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      var cat = button.dataset.filter, count = 0;
      filters.forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
      items.forEach(function (item) { item.hidden = !!cat && item.dataset.cat !== cat; if (!item.hidden) count++; });
      status.textContent = '작업 ' + count + '개';
      arrange();
    });
  });

  /* ---------- 크게 보기 ---------- */
  if (!window.HTMLDialogElement) return;   /* 지원하지 않는 브라우저는 이미지 링크로 열려요 */
  function icon(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var dialog = document.createElement('dialog');
  dialog.className = 'mk-viewer';
  dialog.setAttribute('aria-labelledby', 'mk-viewer-title');
  dialog.innerHTML =
    '<div class="mk-viewer__bar"><div style="min-width:0"><p class="mk-viewer__title" id="mk-viewer-title"></p><p class="mk-viewer__meta"></p></div>' +
    '<div class="mk-viewer__tabs" role="group" aria-label="기기 선택"></div>' +
    '<button type="button" class="mk-viewer__icon mk-viewer__close" aria-label="닫기">' + icon('M6 6l12 12M18 6L6 18') + '</button></div>' +
    '<div class="mk-viewer__stage" tabindex="0" role="group" aria-label="작업 이미지"><div class="mk-viewer__shots"></div></div>' +
    '<button type="button" class="mk-viewer__icon mk-viewer__prev" aria-label="이전 작업">' + icon('M15 5l-7 7 7 7') + '</button>' +
    '<button type="button" class="mk-viewer__icon mk-viewer__next" aria-label="다음 작업">' + icon('M9 5l7 7-7 7') + '</button>';
  document.body.appendChild(dialog);
  function el(name) { return dialog.querySelector('.mk-viewer__' + name); }
  var tabs = el('tabs'), stage = el('stage'), shots = el('shots');
  var order = [], at = 0;

  function show(view) {
    var work = works[order[at]], now = work.v[view];
    el('title').textContent = work.t;
    el('meta').textContent = (at + 1) + ' / ' + order.length + ' · ' + work.m;
    if (work.u) {
      var live = document.createElement('a');
      live.className = 'mk-viewer__live';
      live.href = work.u;
      live.target = '_blank';
      live.rel = 'noopener noreferrer';
      live.textContent = '실제 페이지 ↗';
      el('meta').append(' · ', live);
    }
    tabs.hidden = work.v.length < 2;
    tabs.innerHTML = '';
    if (!tabs.hidden) work.v.forEach(function (v, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = v.l;
      b.setAttribute('aria-pressed', String(i === view));
      b.addEventListener('click', function () { show(i); tabs.children[i].focus(); });
      tabs.appendChild(b);
    });
    shots.className = 'mk-viewer__shots' + (now.l === '모바일' ? ' is-mobile' : '') + (now.i.length > 1 ? ' is-set' : '');
    shots.innerHTML = '';
    now.i.forEach(function (file, i) {
      var img = new Image(file[1], file[2]);
      img.alt = work.t + ' ' + now.l + (now.i.length > 1 ? ' ' + (i + 1) : '') + ': ' + work.d;
      img.src = file[0];
      shots.appendChild(img);
    });
    stage.scrollTop = 0;
  }
  function move(step) { at = (at + step + order.length) % order.length; show(0); }

  Array.prototype.forEach.call(document.querySelectorAll('[data-work]'), function (link) {
    link.addEventListener('click', function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      /* 모음에서 열면 지금 고른 종류 안에서, 목록에서 열면 전체에서 넘겨요 */
      var scope = link.closest('.mk-grid') ? '.mk-item:not([hidden]) [data-work]' : '.mk-list [data-work]';
      order = Array.prototype.map.call(document.querySelectorAll(scope), function (a) { return Number(a.dataset.work); });
      at = order.indexOf(Number(link.dataset.work));
      document.documentElement.classList.add('is-zoom-open');
      dialog.showModal();
      show(0);
      stage.focus({ preventScroll: true });
    });
  });
  el('close').addEventListener('click', function () { dialog.close(); });
  el('prev').addEventListener('click', function () { move(-1); });
  el('next').addEventListener('click', function () { move(1); });
  dialog.addEventListener('click', function (event) { if (event.target === stage || event.target === shots) dialog.close(); });
  dialog.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') move(-1);
    else if (event.key === 'ArrowRight') move(1);
  });
  dialog.addEventListener('close', function () { shots.innerHTML = ''; document.documentElement.classList.remove('is-zoom-open'); });
})();
