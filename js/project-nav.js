/* 프로젝트 이동 메뉴
   - 상세 페이지: GNB의 "프로젝트"에 드롭다운(PC), Bottom Sheet(모바일)
   - 목록 페이지: 모바일 하단 버튼 + 같은 Bottom Sheet
   프로젝트를 추가하거나 상세 페이지가 생기면 아래 LIST만 고쳐 주세요. */
(function () {
  var LIST = [
    { id: 'sugarmobile', name: '슈가모바일 자사몰 리뉴얼', page: 'project-sugar-mobile.html' },
    { id: 'shoppingplus', name: '쇼핑플러스', page: 'project-shoppingplus.html' },
    { id: 'offerwall', name: '게임 적립 오퍼월, 멀티미션', page: 'project-offerwall.html' },
    { id: 'chzzk-hangame', name: '치지직 · 한게임 오퍼월', page: 'project-chzzk-hangame.html' },
    { id: 'nhpay', name: 'NHpay 할인쿠폰', page: 'project-nhpay.html' },
    { id: 'marketing', name: '운영 · 마케팅 디자인', page: 'project-marketing.html' }
  ];
  var mobile = window.matchMedia('(max-width: 720px)');
  var file = location.pathname.split('/').pop();
  var detail = document.body.classList.contains('detail-page');
  var indexLinks = document.querySelectorAll('.index__link');   /* 목록 페이지의 왼쪽 목차 */

  function itemsHtml(note) {
    return '<ul class="pnav">' + LIST.map(function (p) {
      return '<li><a class="pnav__link" href="' + (p.page || 'projects.html#' + p.id) + '"' +
        (p.page === file ? ' aria-current="page"' : '') + '>' +
        '<span class="pnav__icon" aria-hidden="true"></span>' +
        '<span class="pnav__name">' + p.name + '</span>' +
        (note && !p.page ? '<span class="pnav__note">상세 준비 중</span>' : '') +
        '</a></li>';
    }).join('') + '</ul>';
  }

  /* ---------- Bottom Sheet (두 페이지 공통) ---------- */
  function createSheet(title, extra) {
    if (!window.HTMLDialogElement) return null;
    var dialog = document.createElement('dialog');
    var opener = null;
    dialog.className = 'psheet';
    dialog.id = 'project-sheet';
    dialog.setAttribute('aria-labelledby', 'project-sheet-title');
    dialog.innerHTML = '<div class="psheet__inner">' +
      '<div class="psheet__head"><h2 class="psheet__title" id="project-sheet-title">' + title + '</h2>' +
      '<button type="button" class="psheet__close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      itemsHtml(!!extra) + (extra || '') + '</div>';
    document.body.appendChild(dialog);

    function close() {
      if (!dialog.open) return;
      document.documentElement.classList.remove('is-sheet-open');
      dialog.close();
      if (opener) {
        opener.setAttribute('aria-expanded', 'false');
        opener.focus({ preventScroll: true });
      }
    }
    function open(from) {
      opener = from;
      document.documentElement.classList.add('is-sheet-open');
      dialog.showModal();
      from.setAttribute('aria-expanded', 'true');
    }
    /* 바깥(어두운 배경)을 누르거나 닫기 버튼, ESC로 닫아요 */
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('.psheet__close')) close();
    });
    dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    mobile.addEventListener('change', function () { if (!mobile.matches) close(); });
    return { el: dialog, open: open, close: close };
  }

  /* ---------- 모든 페이지: GNB 드롭다운 ---------- */
  function initDetail() {
    var trigger = document.querySelector('.header__link[href="projects.html"]');
    if (!trigger) return;
    var list = indexLinks.length > 0;
    var all = list ? '' : '<a class="pnav__all" href="projects.html">전체 프로젝트 보기</a>';
    var holder = trigger.parentNode;
    var menu = document.createElement('div');
    var sheet = list ? null : createSheet('프로젝트 선택', all);   /* 목록 페이지는 initList의 Bottom Sheet를 써요 */
    var timer = 0;
    var pointer = '';

    holder.classList.add('pdrop');
    menu.className = 'pdrop__menu';
    menu.id = 'project-menu';
    menu.hidden = true;
    menu.innerHTML = '<div class="pdrop__panel">' + itemsHtml(true) + '</div>';
    holder.appendChild(menu);
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'project-menu');

    function show(on) {
      clearTimeout(timer);
      menu.hidden = !on;
      trigger.setAttribute('aria-expanded', String(on));
    }
    holder.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !mobile.matches) show(true); });
    holder.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(timer);
      timer = setTimeout(function () { show(false); }, 150);
    });
    trigger.addEventListener('pointerdown', function (e) { pointer = e.pointerType; });
    trigger.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (mobile.matches) {
        if (!sheet) return;
        e.preventDefault();
        sheet.open(trigger);
        return;
      }
      /* 마우스는 올리면 메뉴가 열리고, 누르면 목록 페이지로 가요. 터치·키보드는 처음에 메뉴를 열고, 한 번 더 누르면 목록 페이지로 가요 */
      if (pointer === 'mouse' && e.detail) return;
      if (!menu.hidden && !list) return;
      e.preventDefault();
      show(menu.hidden);
    });
    holder.addEventListener('focusout', function (e) { if (!holder.contains(e.relatedTarget) && !menu.matches(':hover')) show(false); });
    holder.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { show(false); trigger.focus(); }
    });
    document.addEventListener('pointerdown', function (e) { if (!holder.contains(e.target)) show(false); });
    mobile.addEventListener('change', function () { show(false); });
  }

  /* ---------- 목록 페이지: 모바일 하단 버튼 ---------- */
  function initList() {
    var sheet = createSheet('프로젝트 목록');
    function goTo(i) { indexLinks[i].click(); }   /* 이동은 왼쪽 목차의 기존 동작을 그대로 써요 */

    /* 다른 페이지에서 projects.html#id 로 들어오면 그 카드를 보여줘요 */
    function goToHash() { LIST.forEach(function (p, i) { if (location.hash === '#' + p.id) goTo(i); }); }
    window.addEventListener('load', goToHash);
    window.addEventListener('hashchange', goToHash);
    if (!sheet) return;

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'button pfab';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'project-sheet');
    fab.innerHTML = '프로젝트 목록 <span class="pfab__count"></span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
    document.body.appendChild(fab);
    fab.addEventListener('click', function () { sheet.open(fab); });

    var sheetLinks = sheet.el.querySelectorAll('.pnav__link');
    Array.prototype.forEach.call(sheetLinks, function (link, i) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        sheet.close();
        goTo(i);
      });
    });

    /* 기존 Scroll Spy가 왼쪽 목차에 표시하는 현재 프로젝트를 따라가요 */
    function sync() {
      var now = 0;
      Array.prototype.forEach.call(indexLinks, function (link, i) { if (link.hasAttribute('aria-current')) now = i; });
      fab.querySelector('.pfab__count').textContent = ('0' + (now + 1)).slice(-2) + '/' + ('0' + LIST.length).slice(-2);
      Array.prototype.forEach.call(sheetLinks, function (link, i) {
        if (i === now) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
    var watcher = new MutationObserver(sync);
    Array.prototype.forEach.call(indexLinks, function (link) { watcher.observe(link, { attributes: true, attributeFilter: ['aria-current'] }); });
    sync();
  }

  initDetail();
  if (!detail && indexLinks.length) initList();
})();
