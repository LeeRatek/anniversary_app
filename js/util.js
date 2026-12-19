// 공통 도우미 함수
window.App = window.App || {};

App.util = (function () {
  // 마지막 글자에 받침이 있는지 (한글이 아니면 받침 없음으로 처리)
  function hasBatchim(word) {
    const code = word.charCodeAt(word.length - 1);
    if (code < 0xac00 || code > 0xd7a3) return false;
    return (code - 0xac00) % 28 !== 0;
  }

  // josa('사진', '을', '를') → '사진을',  josa('반지', '을', '를') → '반지를'
  function josa(word, withBatchim, withoutBatchim) {
    return word + (hasBatchim(word) ? withBatchim : withoutBatchim);
  }

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  // el의 위치를 root 기준 좌표로 (화면 확대·축소 이전의 1920×1080 기준 값)
  function rectIn(el, root) {
    const r = el.getBoundingClientRect();
    const rr = root.getBoundingClientRect();
    const scale = rr.width / root.offsetWidth || 1;
    return {
      x: (r.left - rr.left) / scale,
      y: (r.top - rr.top) / scale,
      w: r.width / scale,
      h: r.height / scale,
    };
  }

  // 애니메이션이 끝날 때까지 기다림
  // 중간에 취소되거나 종료 신호가 오지 않아도(창이 가려진 경우 등) 예정 시간이 지나면 넘어감
  function done(animation) {
    const timing = animation.effect.getComputedTiming();
    const ms = Number.isFinite(timing.endTime) ? timing.endTime : 0;
    return Promise.race([animation.finished.catch(() => {}), wait(ms + 50)]);
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  return { hasBatchim, josa, shuffle, wait, $, $$, rectIn, done, clamp };
})();
