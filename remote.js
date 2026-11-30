/* FieldOS · controle remoto pelo celular
   A apresentação mostra um código de 4 dígitos. O celular abre /controle,
   digita o código e os dois se conectam direto (PeerJS / WebRTC).
   Tecla C: mostra ou esconde o código. */
(function () {
  if (!window.Peer || /print-pdf/.test(location.search)) return;
  var PREFIX = 'fieldos-tcc-defesa-';
  var conns = [];
  var peer, code;

  // ---- etiqueta com o código ----
  var css = document.createElement('style');
  css.textContent =
    '#rc-badge{position:fixed;left:18px;bottom:18px;z-index:9999;font:600 15px/1.2 system-ui,sans-serif;' +
    'background:rgba(23,21,58,.88);color:#fff;padding:10px 14px;border-radius:14px;display:flex;gap:10px;align-items:center;' +
    'box-shadow:0 6px 24px rgba(0,0,0,.25);transition:opacity .4s}' +
    '#rc-badge b{font:700 22px/1 ui-monospace,monospace;letter-spacing:.12em;color:#A99FFF}' +
    '#rc-badge small{display:block;font-weight:500;opacity:.7;font-size:12px;margin-top:3px}' +
    '#rc-badge i{width:9px;height:9px;border-radius:50%;background:#FFC24B;flex:none}' +
    '#rc-badge.ok i{background:#2BD4A4}#rc-badge.err i{background:#FF6F59}' +
    '#rc-badge.hide{opacity:0;pointer-events:none}';
  document.head.appendChild(css);
  var badge = document.createElement('div');
  badge.id = 'rc-badge';
  badge.innerHTML = '<i></i><div><span id="rc-txt">ligando controle…</span><small id="rc-sub"></small></div>';
  document.body.appendChild(badge);
  var txt = badge.querySelector('#rc-txt'), sub = badge.querySelector('#rc-sub');
  var hideTimer;
  function show(state, main, small, autoHide) {
    badge.className = state || '';
    txt.innerHTML = main; sub.textContent = small || '';
    clearTimeout(hideTimer);
    if (autoHide) hideTimer = setTimeout(function () { badge.classList.add('hide'); }, autoHide);
  }
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'c' || e.key === 'C') && !e.ctrlKey && !e.metaKey) badge.classList.toggle('hide');
  });

  // ---- estado do slide atual, enviado ao celular ----
  function state() {
    var d = window.deck; if (!d) return null;
    var s = d.getCurrentSlide(); if (!s) return null;
    var h = s.querySelector('h2, h1');
    var notes = s.querySelector('aside.notes');
    var f = d.getIndices().f;
    return {
      t: 'state',
      n: s.getAttribute('data-n') || '',
      total: 31,
      title: h ? h.textContent.replace(/\s+/g, ' ').trim() : (s.id || ''),
      notes: notes ? notes.innerText.trim() : '',
      step: typeof f === 'number' ? f + 1 : 0,
      steps: s.querySelectorAll('.fragment').length,
      manual: !!window.FIELDOS_MANUAL
    };
  }
  function broadcast() {
    var st = state(); if (!st) return;
    conns.forEach(function (c) { if (c.open) { try { c.send(st); } catch (e) {} } });
  }
  function hookDeck() {
    if (!window.deck || !window.deck.on) return setTimeout(hookDeck, 300);
    ['slidechanged', 'fragmentshown', 'fragmenthidden'].forEach(function (ev) { window.deck.on(ev, broadcast); });
  }
  hookDeck();

  function handle(msg) {
    var nav = window.FIELDOS_NAV; if (!nav || !msg) return;
    if (msg.t === 'next') nav.next();
    else if (msg.t === 'prev') nav.prev();
    else if (msg.t === 'step') nav.step();
    else if (msg.t === 'goto' && msg.n) {
      var el = document.querySelector('.reveal .slides > section[data-n="' + msg.n + '"]');
      if (el) window.deck.slide(window.deck.getSlides().indexOf(el), 0, -1);
    }
    setTimeout(broadcast, 120);
  }

  // ---- conexão ----
  function peerOpts() {   // ?peerhost=host:porta só para testes com servidor próprio
    var h = new URLSearchParams(location.search).get('peerhost'); if (!h) return { debug: 0 };
    var p = h.split(':'); return { debug: 0, host: p[0], port: +(p[1] || 443), path: '/', secure: location.protocol === 'https:' };
  }
  function newCode() { return String(Math.floor(1000 + Math.random() * 9000)); }
  function start(tryCode) {
    code = tryCode;
    try { sessionStorage.setItem('fieldos-rc', code); } catch (e) {}
    show('', 'controle: <b>' + code + '</b>', 'abra /controle no celular');
    peer = new Peer(PREFIX + code, peerOpts());
    peer.on('open', function () {
      show('', 'controle: <b>' + code + '</b>', 'abra /controle no celular e digite o código');
    });
    peer.on('connection', function (c) {
      conns.push(c);
      c.on('open', function () {
        show('ok', '📱 celular conectado', 'código ' + code + ' · tecla C mostra/esconde', 4000);
        broadcast();
      });
      c.on('data', handle);
      c.on('close', function () {
        conns = conns.filter(function (x) { return x !== c; });
        if (!conns.length) show('err', 'celular desconectado · <b>' + code + '</b>', 'reabra o controle no celular');
      });
    });
    peer.on('disconnected', function () { setTimeout(function () { if (!peer.destroyed) peer.reconnect(); }, 1500); });
    peer.on('error', function (err) {
      if (err && err.type === 'unavailable-id') { peer.destroy(); start(newCode()); return; }
      if (err && (err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error')) {
        show('err', 'controle sem conexão', 'use o teclado; tentando de novo…');
        setTimeout(function () { if (!peer.destroyed) peer.reconnect(); }, 3000);
      }
    });
  }
  var saved = null;
  try { saved = sessionStorage.getItem('fieldos-rc'); } catch (e) {}
  start(saved || newCode());
})();
