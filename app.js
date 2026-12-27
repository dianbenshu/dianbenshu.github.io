(function () {
  'use strict';
  var BOOKS = window.BOOKS, SITE = window.SITE || {}, PAGE = 48, READY = '讲稿已备好';
  var $ = function (id) { return document.getElementById(id); }, all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  // 分类块的颜色，和 Spotify 的分类页一样用实色块
  var TILE = ['#1e3264','#e8115b','#148a08','#8d67ab','#ba5d07','#503750','#0d73ec','#a56752','#477d95','#dc148c','#777777','#e13300','#006450','#7358ff','#8c1932','#509bf5','#e91429','#056952','#27856a','#af2896','#535353'];
  var byKey = {}, cats = [], count = {}, query = '', shown = PAGE, homeY = 0;
  BOOKS.forEach(function (b, i) {
    b.a = b.a || ''; b.i = i; b.key = b.t + '|' + b.a; byKey[b.key] = b;
    b.s = plain(b.t + (b.sub || '') + b.a); if (!count[b.c]) { count[b.c] = 0; cats.push(b.c); } count[b.c]++;
  });
  var picked = load().filter(function (k) { return byKey[k]; });
  // 备好的书：各类轮流排
  var turn = {}, ready = BOOKS.filter(function (b) { return b.state === 'ready'; }).map(function (b) { turn[b.c] = (turn[b.c] || 0) + 1; return [turn[b.c], b]; })
    .sort(function (x, y) { return x[0] - y[0] || x[1].i - y[1].i; }).map(function (r) { return r[1]; });
  var done = BOOKS.filter(function (b) { return b.state === 'done'; });

  function plain(s) { return s.toLowerCase().replace(/[\s·•,，:：《》]/g, ''); }
  function load() { try { return JSON.parse(localStorage.getItem('picked')) || []; } catch (e) { return []; } }
  function save() { try { localStorage.setItem('picked', JSON.stringify(picked)); } catch (e) {} }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function link(c) { return '#/' + encodeURIComponent(c); }
  function place() { return SITE.channel ? '视频号“' + SITE.channel + '”' : '视频号'; }

  function card(b) {
    var c = el('div', 'card'), btn = el('button'), art = el('div', 'art'), add = el('span', 'add');
    btn.type = 'button'; btn.dataset.i = b.i; btn.setAttribute('aria-pressed', picked.indexOf(b.key) > -1); btn.setAttribute('aria-label', '想听《' + b.t + '》' + (b.a ? '，' + b.a : ''));
    add.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M12 5v14M5 12h14"/><path class="v" d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
    art.appendChild(makeCover(b)); art.appendChild(add); btn.appendChild(art); btn.appendChild(el('h3', '', b.t)); btn.title = b.t + (b.sub ? '：' + b.sub : '');
    btn.appendChild(el('p', '', b.a || b.sub || ''));
    if (b.state === 'ready') btn.appendChild(el('p', 'tag', READY)); if (b.state === 'done') btn.appendChild(el('p', 'tag', '讲过了'));
    c.appendChild(btn);
    if (/^https?:/.test(b.video || '')) { var a = el('a', 'listen', '去听'); a.href = b.video; a.target = '_blank'; a.rel = 'noopener'; c.appendChild(a); }
    return c;
  }
  function shelf(sec, title, list, more, note) {
    var h = el('div', 'shead'), r = el('div', 'row'); h.appendChild(el('h2', '', title));
    if (more) { var a = el('a', '', '全部 ' + more[1] + ' 本'); a.href = link(more[0]); h.appendChild(a); } else if (note) h.appendChild(el('p', '', note));
    list.forEach(function (b) { r.appendChild(card(b)); }); sec.appendChild(h); sec.appendChild(r); return sec;
  }

  // 首页
  (function () {
    var w = [], step = 7; for (var i = 0, j = 0; i < 50; i++, j = (j + step * 9) % BOOKS.length) w.push(BOOKS[j]);
    w.forEach(function (b) { $('wall').appendChild(makeCover(b)); });
    ['被讨厌的勇气', '纳瓦尔宝典', '三体', '塔勒布', '东野圭吾'].forEach(function (t) { if (!find(t, '').length) return; var b = el('button', '', t); b.type = 'button'; b.dataset.q = t; $('hot').appendChild(b); });
    if (done.length) { var s = el('section', 'shelf'); shelf(s, '已经讲过的', done, null, '可以直接去听'); $('s-ready').parentNode.insertBefore(s, $('s-ready')); }
    if (ready.length) shelf($('s-ready'), '讲稿备好了，可以先讲', ready.slice(0, 14), [READY, ready.length]); else $('s-ready').hidden = true;
    cats.forEach(function (c, i) {
      var a = el('a', 'tile', c), first = BOOKS.filter(function (b) { return b.c === c; }); a.href = link(c); a.style.background = TILE[i % TILE.length];
      a.appendChild(el('small', '', count[c] + ' 本')); a.appendChild(makeCover(first[Math.min(3, first.length - 1)])); $('tiles').appendChild(a);
    });
    ['习惯和时间', '心理学', '小说', '人物传记', '财富和商业', '治愈漫画'].forEach(function (c) {
      if (count[c]) $('shelves').appendChild(shelf(el('section', 'shelf'), c, BOOKS.filter(function (b) { return b.c === c; }).slice(0, 14), [c, count[c]]));
    });
    [['全部'], [READY]].concat(cats.map(function (c) { return [c]; })).forEach(function (c) { if (c[0] === READY && !ready.length) return; var a = el('a', '', c[0]); a.href = link(c[0]); $('chips').appendChild(a); });
  })();

  function find(q, c) { q = plain(q); return (c === READY ? ready : BOOKS).filter(function (b) { return (!c || c === '全部' || c === READY || b.c === c) && (!q || b.s.indexOf(q) > -1); }); }

  // 换页：#/ 是首页，#/分类名 是分类，搜索时在当前网址上显示结果
  var here = null;
  function route() {
    var h = ''; try { h = decodeURIComponent(location.hash.replace(/^#\/?/, '')); } catch (e) {}
    var c = h === '全部' || h === READY || count[h] ? h : '';
    if (here === '' && !query) homeY = scrollY;
    var changed = here !== null; here = c; query = ''; all('.q').forEach(function (i) { i.value = ''; }); shown = PAGE; show();
    if (changed) scrollTo(0, c ? 0 : homeY);
  }
  function show() {
    var on = !!(here || query); $('home').hidden = on; $('browse').hidden = !on; bar(); if (!on) return;
    var r = find(query, query ? '' : here), g = $('grid'); g.textContent = ''; r.slice(0, shown).forEach(function (b) { g.appendChild(card(b)); });
    $('btitle').textContent = query ? '“' + query + '”' : here; $('bcount').textContent = r.length + ' 本';
    all('#chips a').forEach(function (a) { var y = !query && a.textContent === here; if (y) { a.setAttribute('aria-current', 'page'); a.parentNode.scrollLeft = a.offsetLeft - 80; } else a.removeAttribute('aria-current'); });
    $('more').hidden = r.length <= shown; $('more').textContent = '再看 ' + Math.min(PAGE, r.length - shown) + ' 本';
    $('empty').hidden = !!r.length; if (!r.length) { $('empty').firstChild.textContent = '书单里还没有“' + query + '”'; $('empty').lastChild.textContent = '点这本书'; }
  }
  function bar() { $('bar').classList.toggle('solid', !!(here || query) || scrollY > 360); }
  addEventListener('hashchange', route); addEventListener('scroll', bar, { passive: true });
  all('.q').forEach(function (i) {
    i.addEventListener('input', function () {
      var was = query; query = this.value.trim(); if (!was && query && !here) homeY = scrollY; shown = PAGE; show();
      var me = this; all('.q').forEach(function (o) { if (o !== me) o.value = me.value; });
      if (query && !was) { scrollTo(0, 0); var s = document.querySelector('.small .q'); if (me !== s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }
    });
    i.addEventListener('compositionend', function () { this.dispatchEvent(new Event('input')); });
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) this.blur(); });
  });

  // 选书
  function toggle(k) { var n = picked.indexOf(k); if (n > -1) picked.splice(n, 1); else picked.push(k); save(); sync(); }
  function sync() {
    all('[data-i]').forEach(function (n) { n.setAttribute('aria-pressed', picked.indexOf(BOOKS[n.dataset.i].key) > -1); });
    var n = picked.length; $('tray').hidden = !n; $('tray-t').textContent = '选了 ' + n + ' 本'; all('.n').forEach(function (x) { x.hidden = !n; x.textContent = n; });
    $('thumbs').textContent = ''; picked.slice(-3).forEach(function (k) { $('thumbs').appendChild(makeCover(byKey[k])); });
    var u = $('picked'); u.textContent = ''; u.hidden = !n; $('nopick').hidden = !!n;
    picked.forEach(function (k) {
      var b = byKey[k], li = el('li'), d = el('div'), x = el('button', 'x'); d.appendChild(el('h3', '', b.t)); if (b.a) d.appendChild(el('p', '', b.a));
      x.type = 'button'; x.dataset.x = k; x.setAttribute('aria-label', '去掉《' + b.t + '》'); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>';
      li.appendChild(makeCover(b)); li.appendChild(d); li.appendChild(x); u.appendChild(li);
    });
  }
  function open(id) {
    var s = $('sheet'); $('form').hidden = false; $('done').hidden = true; $('msg').hidden = $('copy').hidden = true;
    if (!s.open) { if (s.showModal) s.showModal(); else s.setAttribute('open', ''); } document.documentElement.style.overflow = 'hidden'; s.scrollTop = 0; $(id || 'close').focus();
  }
  function close() { var s = $('sheet'); if (s.close) s.close(); else s.removeAttribute('open'); document.documentElement.style.overflow = ''; }
  $('sheet').addEventListener('close', function () { document.documentElement.style.overflow = ''; });
  $('sheet').addEventListener('click', function (e) { if (e.target === this) close(); });
  $('close').addEventListener('click', close); $('again').addEventListener('click', close);
  document.addEventListener('click', function (e) {
    var t = e.target, n;
    if ((n = t.closest('[data-i]'))) toggle(BOOKS[n.dataset.i].key);
    else if ((n = t.closest('[data-x]'))) toggle(n.dataset.x);
    else if ((n = t.closest('[data-q]'))) { var q = document.querySelector('.small .q'); q.value = n.dataset.q; q.dispatchEvent(new Event('input')); }
    else if ((n = t.closest('.open'))) open(n.dataset.focus);
    else if ((n = t.closest('.brand')) && !here) { query = ''; all('.q').forEach(function (i) { i.value = ''; }); show(); scrollTo(0, 0); }
    else if ((n = t.closest('#chips a')) && query && n.hash === link(here)) route();
  });
  $('more').addEventListener('click', function () { shown += PAGE; show(); });
  $('empty').lastChild.addEventListener('click', function () { var o = $('other'), v = '《' + query.replace(/[《》]/g, '') + '》'; if (o.value.indexOf(v) < 0) o.value = (o.value ? o.value + '、' : '') + v; open('other'); });

  // 提交
  function data() {
    var v = function (id) { return $(id).value.trim(); }, d = {}, n = picked.length, first = n ? '《' + byKey[picked[0]].t + '》' : v('other').slice(0, 30);
    d._subject = '点书：' + first + (n > 1 ? ' 等 ' + n + ' 本' : ''); d._template = 'table';
    if (n) d['书单里的'] = picked.map(function (k) { var b = byKey[k]; return '《' + b.t + '》' + (b.a ? '（' + b.a + '）' : ''); }).join('、');
    if (v('other')) d['书单外的'] = v('other'); if (v('why')) d['想听什么'] = v('why'); if (v('name')) d['称呼'] = v('name');
    if (v('contact')) { d['联系方式'] = v('contact'); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('contact'))) d._replyto = v('contact'); }
    d._honey = v('_honey'); return d;
  }
  function fail(t, copy) { $('msg').textContent = t; $('msg').hidden = false; $('copy').hidden = !copy; $('msg').scrollIntoView({ block: 'nearest' }); }
  function busy(y) { $('send').disabled = y; $('send').textContent = y ? '正在寄出' : '提交'; }
  $('form').addEventListener('submit', function (e) {
    e.preventDefault(); if ($('send').disabled) return; $('msg').hidden = $('copy').hidden = true; var d = data();
    if (!d['书单里的'] && !d['书单外的']) { fail('先选一本，或者写下书单外的书名。'); $('other').focus(); return; }
    if (!SITE.endpoint) return fail('寄信还没有接通，这次没有寄出。可以先复制内容，到视频号私信我。', true);
    busy(true); var c = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (c) c.abort(); }, 20000);
    fetch(SITE.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d), signal: c ? c.signal : undefined })
      .then(function (r) { return r.json().then(function (j) { return r.ok && String(j.success) === 'true'; }); }).catch(function () { return false; })
      .then(function (ok) {
        clearTimeout(timer); busy(false);
        if (!ok) return fail('没有寄出去，你写的内容还在。可以再试一次，或者复制内容，到视频号私信我。', true);
        $('done-t').textContent = '你点了' + [d['书单里的'], d['书单外的']].filter(Boolean).join('、') + '。讲好以后会发在' + place() + '。';
        picked = []; save(); sync(); $('form').reset(); $('form').hidden = true; $('done').hidden = false; $('done').querySelector('h3').focus();
      });
  });
  $('copy').addEventListener('click', function () {
    var d = data(), b = this, t = Object.keys(d).filter(function (k) { return k[0] !== '_'; }).map(function (k) { return k + '：' + d[k]; }).join('\n');
    var ok = function () { b.textContent = '已复制'; setTimeout(function () { b.textContent = '复制我写的内容'; }, 2000); };
    var old = function () { var a = el('textarea'); a.value = t; $('sheet').appendChild(a); a.select(); var y = document.execCommand('copy'); a.remove(); if (y) ok(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, old); else old();
  });
  document.querySelector('.ch').textContent = place();
  route(); sync();
})();
