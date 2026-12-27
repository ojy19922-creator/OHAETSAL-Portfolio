/* 최상단 이동 버튼: 모든 페이지가 이 파일 하나를 함께 써요 */
(function () {
  var button = document.createElement('button');
  button.type = 'button';
  button.className = 'to-top';
  button.setAttribute('aria-label', '최상단으로 이동');
  button.innerHTML = '<img src="imgs/icon_arrow_upward.svg" alt="" width="24" height="24">';
  document.body.appendChild(button);

  function draw() { button.classList.toggle('is-visible', window.scrollY >= 400); }
  button.addEventListener('click', function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
  });
  window.addEventListener('scroll', draw, { passive: true });
  draw();
})();
