/* FieldOS · controle remoto pelo celular (v2)
   A apresentação mostra um código de 4 dígitos. O celular abre /controle,
   digita o código e os dois trocam mensagens por um retransmissor HTTPS
   público (ntfy.sh): funciona em redes diferentes (4G + Wi-Fi), sem instalar nada.
   Tecla C: mostra ou esconde o código. */
(function () {
  if (/print-pdf/.test(location.search) || !window.EventSource || !window.fetch) return;
  var qs = new URLSearchParams(location.search);
  var RELAY = (qs.get('relay') || 'https://ntfy.sh').replace(/\/$/, '');   // ?relay= só para testes
  var PREFIX = 'fieldos-tcc-defesa-';
  var code, es, seen = {}, lastPhone = 0, sendTimer;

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
    if ((e.key === 'c' || e.key === 'C') && !e.ctrlKey && !e.metaKey && !e.altKey) badge.classList.toggle('hide');
  });

  // ---- estado do slide atual, enviado ao celular ----
  function cut(s, max) {   // ntfy aceita até 4096 bytes por mensagem
    var enc = new TextEncoder();
    while (enc.encode(s).length > max) s = s.slice(0, Math.floor(s.length * 0.9));
    return s;
  }
  function state() {
    var d = window.deck; if (!d) return null;
    var s = d.getCurrentSlide(); if (!s) return null;
    var h = s.querySelector('h2, h1');
    var notes = s.querySelector('aside.notes');
    var f = d.getIndices().f;
    return {
      t: 'state',
      n: s.getAttribute('data-n') || '',
      total: document.querySelectorAll('.reveal .slides > section[data-n]').length,
      title: h ? h.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) : (s.id || ''),
      notes: notes ? cut(notes.innerText.trim(), 2800) : '',
      step: typeof f === 'number' ? f + 1 : 0,
      steps: s.querySelectorAll('.fragment').length,
      manual: !!window.FIELDOS_MANUAL
    };
  }
  function post(topic, obj) {
    return fetch(RELAY + '/' + topic + '?cache=no&firebase=no', { method: 'POST', body: JSON.stringify(obj) });
  }
  function broadcast() {   // só envia se um celular falou nos últimos 30 min
    if (!code || Date.now() - lastPhone > 30 * 60 * 1000) return;
    clearTimeout(sendTimer);
    sendTimer = setTimeout(function () {
      var st = state(); if (st) post(PREFIX + code + '-st', st).catch(function () {});
    }, 150);
  }
  function hookDeck() {
    if (!window.deck || !window.deck.on) return setTimeout(hookDeck, 300);
    ['slidechanged', 'fragmentshown', 'fragmenthidden'].forEach(function (ev) { window.deck.on(ev, broadcast); });
  }
  hookDeck();

  function handle(msg) {
    var nav = window.FIELDOS_NAV; if (!msg || !msg.t) return;
    if (msg.id) { if (seen[msg.id]) return; seen[msg.id] = 1; }
    var first = Date.now() - lastPhone > 60000;
    lastPhone = Date.now();
    if (first || msg.t === 'hello') show('ok', '📱 celular conectado', 'código ' + code + ' · tecla C mostra/esconde', 4000);
    if (nav) {
      if (msg.t === 'next') nav.next();
      else if (msg.t === 'prev') nav.prev();
      else if (msg.t === 'step') nav.step();
    }
    broadcast();
  }

  // ---- conexão (EventSource reconecta sozinho) ----
  function start() {
    try { code = sessionStorage.getItem('fieldos-rc'); } catch (e) {}
    if (!/^\d{4}$/.test(code || '')) code = String(Math.floor(1000 + Math.random() * 9000));
    try { sessionStorage.setItem('fieldos-rc', code); } catch (e) {}
    show('', 'controle: <b>' + code + '</b>', 'conectando…');
    es = new EventSource(RELAY + '/' + PREFIX + code + '/sse');
    es.onopen = function () {
      if (Date.now() - lastPhone > 60000) show('', 'controle: <b>' + code + '</b>', 'abra /controle no celular e digite o código');
    };
    es.onerror = function () {
      if (Date.now() - lastPhone > 60000) show('err', 'controle: <b>' + code + '</b>', 'sem internet · tentando de novo (o teclado funciona)');
    };
    es.onmessage = function (e) {
      var d; try { d = JSON.parse(e.data); } catch (x) { return; }
      if (d.event !== 'message' || !d.message) return;
      var m; try { m = JSON.parse(d.message); } catch (x) { return; }
      handle(m);
    };
  }
  start();
})();
