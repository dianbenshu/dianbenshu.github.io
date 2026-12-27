(function () {
  'use strict';
  var BOOKS = window.BOOKS, SITE = window.SITE || {}, PAGE = 40, READY = '讲稿已备好', DONE = '讲过的书', HOT = '大家点的书';
  var $ = function (id) { return document.getElementById(id); }, all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var byKey = Object.create(null), cats = [], count = Object.create(null), votes = SITE.count && window.COUNTS && COUNTS.books || {}, query = '', shown = PAGE, homeY = 0;
  BOOKS.forEach(function (b, i) {
    b.a = b.a || ''; b.i = i; b.key = b.t + '|' + b.a + '|' + (b.sub || ''); byKey[b.key] = b; b.id = bid(b.key); b.n = (Math.floor(+votes[b.id]) || 0) + (+b.asked || 0);
    b.s = plain(b.t + (b.sub || '') + b.a); if (!count[b.c]) { count[b.c] = 0; cats.push(b.c); } count[b.c]++;
  });
  var picked = load().filter(function (k) { return byKey[k]; });
  // 备好的书：各类轮流排
  var turn = {}, ready = BOOKS.filter(function (b) { return b.state === 'ready'; }).map(function (b) { turn[b.c] = (turn[b.c] || 0) + 1; return [turn[b.c], b]; })
    .sort(function (x, y) { return x[0] - y[0] || x[1].i - y[1].i; }).map(function (r) { return r[1]; });
  var done = BOOKS.filter(function (b) { return b.state === 'done'; });

  // 有人点过的书，点的人多的在前；asked 是在网站以外点的人数，加在一起算
  var hot = BOOKS.filter(function (b) { return b.n > 0; }).sort(function (x, y) { return y.n - x.n || x.i - y.i; });

  function bid(k) { var h = 0; for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return 'b' + ('0000000' + h.toString(16)).slice(-8); }
  // 寄出后给每本书加一。同一台设备同一本只算一次；只记书的编号，不记是谁
  function tally(keys) {
    if (!SITE.count) return; var old = []; try { old = JSON.parse(localStorage.getItem('counted')) || []; } catch (e) {}
    var ids = keys.map(function (k) { return byKey[k].id; }).filter(function (i) { return old.indexOf(i) < 0; }); if (!ids.length) return;
    try { localStorage.setItem('counted', JSON.stringify(old.concat(ids))); } catch (e) {}
    // 先记书，再记它们所在的组，最后记总数；超过二十个就放慢，计数服务有次数限制
    var sent = 0, hit = function (i) { return new Promise(function (r) { setTimeout(function () { fetch(SITE.count + i, { keepalive: true, credentials: 'omit' }).then(r, r); }, Math.max(0, ++sent - 20) * 400); }); };
    var groups = ids.map(function (i) { return 'grp-' + i.slice(-1); }).filter(function (g, n, l) { return l.indexOf(g) === n; });
    Promise.all(ids.map(hit)).then(function () { return Promise.all(groups.map(hit)); }).then(function () { hit('all'); });
  }
  function plain(s) { return s.toLowerCase().replace(/[\s·•,，:：《》]/g, ''); }
  function load() { try { return JSON.parse(localStorage.getItem('picked')) || []; } catch (e) { return []; } }
  function save() { try { localStorage.setItem('picked', JSON.stringify(picked)); } catch (e) {} }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function link(c) { return '#/' + encodeURIComponent(c); }
  function place() { return SITE.channel ? '视频号“' + SITE.channel + '”' : '视频号'; }

  // 真实书封盖在素色封面上；没有书封或图片打不开时，露出素色封面（书名加作者）
  var PAPER = ['#fdfdfc', '#f8f4ea', '#eff3f1', '#eef2f7', '#f7f0ee'];
  function cover(b) {
    var h = 0, c = el('span', 'cover'), n = Array.from(b.t).length; for (var i = 0; i < b.t.length; i++) h = (h * 31 + b.t.charCodeAt(i)) >>> 0;
    c.style.background = PAPER[h % PAPER.length]; c.setAttribute('aria-hidden', 'true');
    c.appendChild(el('b', n <= 3 ? 'k' : n === 4 ? 'l' : n <= 8 ? 'm' : '', n > 15 ? b.t.slice(0, 14) + '…' : b.t)); c.appendChild(el('i', '', b.a.split(' ')[0].split('·').pop().slice(0, 6)));
    if (b.cover) { var im = el('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 64; im.height = 92;
      im.onload = function () { if (im.naturalHeight < im.naturalWidth * 1.2) c.classList.add('sq'); c.classList.add('has'); }; im.onerror = function () { im.remove(); };
      im.src = 'covers/' + b.cover; c.appendChild(im); }
    return c;
  }
  function row(b) {
    var li = el('li', 'book'), m = el('div', 'meta'), w = el('button', 'want'), t = el('h3', '', b.t);
    if (b.sub) t.title = b.t + '：' + b.sub;
    m.appendChild(t); m.appendChild(el('p', '', b.a || b.sub || ''));
    if (b.n) m.appendChild(el('p', 'cn', b.n + ' 人想听'));
    if (b.state === 'ready') m.appendChild(el('p', 'st', READY));
    if (b.state === 'done') { var d = el('p', 'st', '讲过了'); if (/^https:\/\//.test(b.video || '')) { d.textContent = ''; var a = el('a', '', '讲过了，去听'); a.href = b.video; a.target = '_blank'; a.rel = 'noopener'; d.appendChild(a); } m.appendChild(d); }
    w.type = 'button'; w.dataset.i = b.i; w.setAttribute('aria-label', '想听《' + b.t + '》'); mark(w, b);
    li.appendChild(cover(b)); li.appendChild(m); li.appendChild(w); return li;
  }
  function mark(w, b) { var y = picked.indexOf(b.key) > -1; w.setAttribute('aria-pressed', y); w.textContent = y ? '已选' : '想听'; }
  function section(title, list, all) {
    var s = el('section', 'sec'), c = el('div', 'card'), u = el('ul', 'two'), a = el('a', 'more'); s.appendChild(el('h2', '', title));
    list.forEach(function (b) { u.appendChild(row(b)); }); c.appendChild(u); a.href = link(all[0]); a.textContent = '查看全部 ' + all[1] + ' 本'; c.appendChild(a); s.appendChild(c); $('sections').appendChild(s);
  }

  // 首页
  (function () {
    if (hot.length) section(HOT, hot.slice(0, 6), [HOT, hot.length]);
    if (done.length) section('讲过的书', done.slice(0, 6), [DONE, done.length]);
    if (ready.length) section(READY, ready.slice(0, 6), [READY, ready.length]);
    var s = el('section', 'sec'), c = el('div', 'card catcard'); s.appendChild(el('h2', '', '分类')); cats.forEach(function (k) { var a = el('a', '', k); a.href = link(k); c.appendChild(a); }); s.appendChild(c); $('sections').appendChild(s);
    ['心理学', '小说', '财富和商业'].forEach(function (k) { if (count[k]) section(k, BOOKS.filter(function (b) { return b.c === k; }).slice(0, 6), [k, count[k]]); });
    var o = el('section', 'card nolist'), w = el('button', 'btn open', '写书名'); o.appendChild(el('p', '', '书单里没有想听的书？')); w.type = 'button'; w.dataset.focus = 'other'; o.appendChild(w); $('sections').appendChild(o);
    ['全部'].concat(hot.length ? [HOT] : [], done.length ? [DONE] : [], ready.length ? [READY] : [], cats).forEach(function (k) { var a = el('a', '', k); a.href = link(k); $('cats').appendChild(a); });
  })();

  function find(q, c) { q = plain(q); return (c === HOT ? hot : c === READY ? ready : c === DONE ? done : BOOKS).filter(function (b) { return (!c || c === '全部' || c === HOT || c === READY || c === DONE || b.c === c) && (!q || b.s.indexOf(q) > -1); }); }

  // 换页：#/ 是首页，#/分类名 是分类，搜索时在当前网址上显示结果
  var here = null;
  function route() {
    var h = ''; try { h = decodeURIComponent(location.hash.replace(/^#\/?/, '')); } catch (e) {}
    var c = h === '全部' || (h === HOT && hot.length) || (h === READY && ready.length) || (h === DONE && done.length) || count[h] ? h : '';
    if (here === '' && !query) homeY = scrollY;
    var changed = here !== null; here = c; query = ''; all('.q').forEach(function (i) { i.value = ''; }); shown = PAGE; show();
    if (changed) scrollTo(0, c ? 0 : homeY);
  }
  function show() {
    var on = !!(here || query); $('home').hidden = on; $('browse').hidden = !on; bar(); if (!on) return;
    var r = find(query, query ? '' : here), g = $('grid'); g.textContent = ''; r.slice(0, shown).forEach(function (b) { g.appendChild(row(b)); });
    $('btitle').textContent = query ? '“' + query + '”' : here; $('bcount').textContent = r.length + ' 本' + (!query && here === HOT && r[0] && r[0].n ? '，人数每小时更新' : '');
    all('#cats a').forEach(function (a) { var y = !query && a.textContent === here; if (y) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('more').hidden = r.length <= shown; $('more').textContent = '再看 ' + Math.min(PAGE, r.length - shown) + ' 本';
    $('empty').hidden = !!r.length; if (!r.length) { $('empty').firstChild.textContent = '书单里还没有“' + query + '”'; $('empty').lastChild.textContent = '点这本书'; }
  }
  function bar() { $('bar').classList.toggle('solid', !!(here || query) || scrollY > 150); }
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
    all('[data-i]').forEach(function (n) { mark(n, BOOKS[n.dataset.i]); });
    var n = picked.length; $('tray').hidden = !n; $('tray-t').textContent = '已选 ' + n + ' 本'; all('.n').forEach(function (x) { x.hidden = !n; x.textContent = n; });
    var u = $('picked'); u.textContent = ''; u.hidden = !n; $('nopick').hidden = !!n;
    picked.forEach(function (k) {
      var b = byKey[k], li = el('li'), d = el('div'), x = el('button', 'x'); d.appendChild(el('h3', '', b.t)); if (b.a) d.appendChild(el('p', '', b.a));
      x.type = 'button'; x.dataset.x = k; x.setAttribute('aria-label', '去掉《' + b.t + '》'); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>';
      li.appendChild(cover(b)); li.appendChild(d); li.appendChild(x); u.appendChild(li);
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
    else if ((n = t.closest('.open'))) open(n.dataset.focus);
    else if ((n = t.closest('.brand')) && !here) { query = ''; all('.q').forEach(function (i) { i.value = ''; }); show(); scrollTo(0, 0); }
    else if ((n = t.closest('#cats a')) && query && n.hash === link(here)) route();
  });
  $('more').addEventListener('click', function () { shown += PAGE; show(); });
  $('empty').lastChild.addEventListener('click', function () { var o = $('other'), v = '《' + query.replace(/[《》]/g, '') + '》'; if (o.value.indexOf(v) < 0) o.value = (o.value ? o.value + '、' : '') + v; open('other'); });

  // 提交
  function data() {
    var v = function (id) { return $(id).value.trim(); }, d = {}, n = picked.length, first = n ? '《' + byKey[picked[0]].t + '》' : v('other').slice(0, 30);
    d._subject = '点书：' + first + (n > 1 ? ' 等 ' + n + ' 本' : ''); d._template = 'table';
    if (n) d['书单里的'] = picked.map(function (k) { var b = byKey[k]; return '《' + b.t + '》' + (b.a ? '（' + b.a + '）' : ''); }).join('、');
    if (v('other')) d['书单外的'] = v('other'); if (v('why')) d['想听什么'] = v('why');
    if (v('contact')) { d['联系方式'] = v('contact'); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('contact'))) d._replyto = v('contact'); }
    d._honey = v('_honey'); return d;
  }
  function fail(t, copy) { $('msg').textContent = t; $('msg').hidden = false; $('copy').hidden = !copy; $('msg').scrollIntoView({ block: 'nearest' }); }
  function busy(y) { $('send').disabled = y; $('send').textContent = y ? '正在寄出' : '提交'; }
  // 同一台设备：一次最多 MAX 本，一天最多寄 DAILY 次。只能拦住随手多点的人
  var MAX = 10, DAILY = 5;
  function today() { var d = new Date(), k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), s = {}; try { s = JSON.parse(localStorage.getItem('sent')) || {}; } catch (e) {} return s.d === k ? s : { d: k, n: 0 }; }
  function sentOne() { var s = today(); s.n++; try { localStorage.setItem('sent', JSON.stringify(s)); } catch (e) {} }
  $('form').addEventListener('submit', function (e) {
    e.preventDefault(); if ($('send').disabled) return; $('msg').hidden = $('copy').hidden = true; var d = data();
    if (!d['书单里的'] && !d['书单外的']) { fail('先选一本，或者写下书单外的书名。'); $('other').focus(); return; }
    if (picked.length > MAX) return fail('一次最多点 ' + MAX + ' 本，请先去掉几本，留下最想听的。');
    if (today().n >= DAILY) return fail('今天已经点了 ' + DAILY + ' 次，明天再来吧。选好的书会留着。');
    if (!SITE.endpoint) return fail('寄信还没有接通，这次没有寄出。可以先复制内容，到视频号私信我。', true);
    busy(true); var c = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (c) c.abort(); }, 20000);
    fetch(SITE.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d), signal: c ? c.signal : undefined })
      .then(function (r) { return r.json().then(function (j) { return r.ok && String(j.success) === 'true'; }); }).catch(function () { return false; })
      .then(function (ok) {
        clearTimeout(timer); busy(false);
        if (!ok) return fail('没有寄出去，你写的内容还在。可以再试一次，或者复制内容，到视频号私信我。', true);
        $('done-t').textContent = '你点了' + [d['书单里的'], d['书单外的']].filter(Boolean).join('、') + '。讲好以后会发在' + place() + '。';
        sentOne(); tally(picked); picked = []; save(); sync(); $('form').reset(); $('form').hidden = true; $('done').hidden = false; $('done').querySelector('h3').focus();
      });
  });
  $('copy').addEventListener('click', function () {
    var d = data(), b = this, t = Object.keys(d).filter(function (k) { return k[0] !== '_'; }).map(function (k) { return k + '：' + d[k]; }).join('\n');
    var ok = function () { b.textContent = '已复制'; setTimeout(function () { b.textContent = '复制我写的内容'; }, 2000); };
    var old = function () { var a = el('textarea'); a.value = t; $('sheet').appendChild(a); a.select(); var y = document.execCommand('copy'); a.remove(); if (y) ok(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, old); else old();
  });
  route(); sync();

  // 自愿打赏：config.js 里填了收款码图片才显示
  if (SITE.tip) {
    $('tip-img').src = SITE.tip;
    all('.tip-open').forEach(function (n) { n.hidden = false; n.addEventListener('click', function () { if ($('sheet').open) $('sheet').close(); $('tip').showModal(); }); });
    $('tip-close').addEventListener('click', function () { $('tip').close(); });
    $('tip').addEventListener('click', function (e) { if (e.target === $('tip')) $('tip').close(); });
  }
})();
