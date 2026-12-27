/* 소개 페이지 일상 사진: 사진이 2장 이상이면 저절로 넘어가요 (1장이면 그대로 보여줘요)
   사진을 더할 때는 about.html의 .roll__track 안에 <li> 한 줄만 추가하면 돼요. */
(function () {
  var roll = document.querySelector('.roll');
  if (!roll) return;
  var STAY = 4000;   /* 한 장을 보여주는 시간(ms) */
  var track = roll.querySelector('.roll__track');
  var slides = Array.prototype.slice.call(track.children);
  var total = slides.length;
  if (total < 2) return;

  var now = 0, timer = 0, held = false, seen = false;
  var stopped = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 마지막에서 처음으로 자연스럽게 이어지도록 첫 장을 하나 더 붙여요 */
  var copy = slides[0].cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  track.appendChild(copy);

  var bar = document.createElement('div');
  bar.className = 'roll__bar';
  var dots = slides.map(function (slide, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'roll__dot';
    dot.setAttribute('aria-label', total + '장 중 ' + (i + 1) + '번째 사진');
    dot.addEventListener('click', function () { go(i); wait(); });
    bar.appendChild(dot);
    return dot;
  });
  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'roll__toggle';
  toggle.addEventListener('click', function () { stopped = !stopped; label(); wait(); });
  bar.appendChild(toggle);
  roll.appendChild(bar);

  function label() { toggle.textContent = stopped ? '재생' : '일시정지'; }
  function place(i, slide) {
    track.style.transition = slide ? '' : 'none';
    track.style.transform = 'translateX(' + (-100 * i) + '%)';
  }
  function go(i) {
    now = i;
    place(i, true);
    var shown = i % total;
    slides.forEach(function (slide, n) { slide.setAttribute('aria-hidden', String(n !== shown)); });
    dots.forEach(function (dot, n) {
      if (n === shown) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }
  function rewind() {
    if (now !== total) return;
    now = 0;
    place(0, false);
    track.getBoundingClientRect();   /* 위치를 먼저 반영한 뒤 다시 움직이게 해요 */
  }
  function wait() {
    clearTimeout(timer);
    if (stopped || held || !seen) return;
    timer = setTimeout(function () { rewind(); go(now + 1); wait(); }, STAY);
  }
  track.addEventListener('transitionend', rewind);
  /* 마우스를 올리거나 버튼을 쓰는 동안에는 멈춰요 */
  roll.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = true; wait(); } });
  roll.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { held = false; wait(); } });
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) { seen = entries[0].isIntersecting; wait(); }, { threshold: .4 }).observe(roll);
  } else seen = true;

  label();
  go(0);
  wait();
})();
