// 给每本书画一张封面：按书名算出配色、图案和排版，同一本书每次都一样。
(function () {
  // 底色, 图案一, 图案二, 字色
  var P = [['#f4ead8','#e4572e','#17324d','#1b1b1b'],['#173f5f','#f6d55c','#ed553b','#fff'],['#d9482b','#ffd9a0','#7a1f10','#fff'],['#2a6f5e','#f2c14e','#0f3d33','#fff'],['#6c4ab6','#ffb4a2','#3b2477','#fff'],['#f7c9c0','#c1272d','#5b1a2e','#3a0f1c'],['#cfe3ee','#1f5fa8','#f08a4b','#10263b'],['#ffd34d','#1c1c1c','#e5383b','#1a1a1a'],['#23234a','#7fd1ae','#f27059','#fff'],['#dfe8d0','#3d6b35','#e3a72f','#1e2d1a'],['#b23a5e','#ffd6a5','#5c1430','#fff'],['#0a6f7d','#f9e0a2','#054750','#fff']];
  function r(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }
  function o(x, y, s, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + s + '" fill="' + c + '"/>'; }
  function p(d, c) { return '<path d="' + d + '" fill="' + c + '"/>'; }
  var M = [
    function (a, b) { return o(70, 66, 15, a) + p('M0 88Q24 66 50 82T100 74V100H0z', b); },
    function (a, b, g) { return o(50, 100, 46, a) + o(50, 100, 35, g) + o(50, 100, 25, b) + o(50, 100, 13, a); },
    function (a, b) { var s = ''; for (var i = 0; i < 6; i++) s += r(8 + i * 14.5, 92 - i * 7, 11, 8 + i * 7, i === 5 ? a : b); return s; },
    function (a, b) { var s = ''; for (var i = 0; i < 4; i++) s += '<path d="M-5 ' + (62 + i * 11) + 'q13-10 26 0t26 0 26 0 26 0 26 0" fill="none" stroke="' + (i % 2 ? a : b) + '" stroke-width="5"/>'; return s; },
    function (a, b) { var s = ''; for (var y = 0; y < 4; y++) for (var x = 0; x < 7; x++) s += o(11 + x * 13, 58 + y * 11.500, x === 4 && y === 1 ? 5.5 : 2.6, x === 4 && y === 1 ? a : b); return s; },
    function (a, b) { return p('M0 100V75A25 25 0 0 1 25 100zM25 75H50A25 25 0 0 1 25 100zM50 100A25 25 0 0 1 75 75V100zM75 75A25 25 0 0 1 100 100H75z', b) + p('M50 75V50A25 25 0 0 1 75 75zM100 50V75H75A25 25 0 0 1 100 50z', a); },
    function (a, b) { return o(84, 88, 38, b) + o(52, 78, 12, a); },
    function (a, b) { return p('M50 68Q34 56 12 62V92Q34 86 50 97z', a) + p('M50 68Q66 56 88 62V92Q66 86 50 97z', b); },
    function (a, b) { var s = ''; for (var i = 0; i < 7; i++) s += p('M' + (i * 18 - 14) + ' 100l28-40h8l-28 40z', i % 3 === 1 ? a : b); return s; },
    function (a, b, g) { return o(72, 68, 17, a) + o(64, 63, 15, g) + r(0, 90, 100, 10, b) + o(20, 62, 1.6, a) + o(38, 72, 1.2, a) + o(30, 54, 1.2, a); },
    function (a, b) { return p('M0 100 30 58 48 82 66 50 100 100z', b) + p('M66 50 76 64 68 68 60 62z', a); },
    function (a, b) { return r(58, 50, 30, 50, b) + r(64, 58, 7, 9, a) + r(76, 58, 7, 9, a) + r(64, 74, 7, 9, b === '#1c1c1c' ? '#fff' : a) + r(12, 72, 38, 28, a); }
  ];
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; }
  var prev = -1;
  window.makeCover = function (b) {
    var h = b.h || (b.h = hash(b.t + b.a)), c = P[h % 12], g = M[(h >>> 5) % 12], n = Array.from(b.t).length, cjk = /^[\u4e00-\u9fff]+$/.test(b.t);
    var d = document.createElement('div'); d.className = 'cover' + ((h >>> 10) % 3 === 0 ? ' song' : '') + (cjk && n <= 4 && (h >>> 12) % 2 ? ' tall' : '');
    d.style.cssText = 'background:' + c[0] + ';color:' + c[3] + ';--k:' + (n <= 2 ? .27 : n <= 4 ? .2 : n <= 6 ? .165 : n <= 10 ? .145 : n <= 16 ? .115 : .095);
    d.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + g(c[1], c[2], c[0]) + '</svg>';
    var t = document.createElement('b'); t.textContent = n > 26 ? b.t.slice(0, 24) + '…' : b.t; d.appendChild(t);
    d.setAttribute('aria-hidden', 'true'); return d;
  };
  window.coverColor = function (s) { return P[hash(s) % 12]; };
})();
