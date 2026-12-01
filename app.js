/* FieldOS · motor da apresentação (Reveal.js) — somente apresentação, não é o produto. */
(function () {
  'use strict';
  var ACTS = [['Problema', 2, 5], ['Proposta', 6, 12], ['Negócio', 13, 16], ['Engenharia', 17, 25]];
  var TOTAL = 26;
  var isPrint = /print-pdf/gi.test(location.search);
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hooks = {};
  var brl = function (v, d) { return v.toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };

  /* ---------- construção ---------- */
  function buildActs() {
    document.querySelectorAll('section[data-n]').forEach(function (s) {
      var n = +s.dataset.n;
      if (s.hasAttribute('data-noacts')) return;
      var box = document.createElement('div');
      box.className = 'acts'; box.setAttribute('aria-hidden', 'true');
      var h = '';
      ACTS.forEach(function (a, k) {
        var cls = n >= a[1] && n <= a[2] ? 'a on' : (n > a[2] ? 'a done' : 'a');
        h += '<div class="' + cls + '" data-id="act' + k + '"><span>' + a[0] + '</span><i></i></div>';
      });
      h += '<span class="n">' + String(n).padStart(2, '0') + '/' + TOTAL + '</span>';
      box.innerHTML = h; s.appendChild(box);
    });
  }
  function useIcon(id, cls) {
    if (id.indexOf('d-') === 0) return '<svg class="ill ' + (cls || '') + '" viewBox="0 0 120 120"><use href="#' + id + '"/></svg>';
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 48 48"><use href="#' + id + '"/></svg>';
  }
  function buildOd() {
    var ns = 'http://www.w3.org/2000/svg';
    document.querySelectorAll('[data-odp]').forEach(function (el) {
      var d = el.dataset.path; el.style.offsetPath = "path('" + d + "')";
      var svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d); svg.appendChild(p); svg.setAttribute('style', 'position:absolute;width:0;height:0');
      document.body.appendChild(svg);
      var L = p.getTotalLength();
      var res = el.dataset.odp.split('|').map(function (q) {
        q = q.trim(); if (q === 'start') return 0; if (q === 'end') return 100;
        var c = q.split(/\s+/).map(Number), best = 0, bd = 1e12;
        for (var i = 0; i <= 800; i++) { var pt = p.getPointAtLength(L * i / 800), dd = (pt.x - c[0]) * (pt.x - c[0]) + (pt.y - c[1]) * (pt.y - c[1]); if (dd < bd) { bd = dd; best = i / 8; } }
        return best.toFixed(2);
      });
      el.dataset.od = res.join('|'); svg.remove();
    });
  }
  window.useIcon = useIcon;
  /* ---------- ilustrações: avatares desenhados ---------- */
  var AV = {
    fernanda: { bg: '#FFE1D8', skin: '#F2C6A3', neck: '#DDA887', shirt: '#7FB8FF', hair: '#3B2618',
      back: 'M56 98C48 52 78 38 100 38C130 38 154 56 146 100C152 130 150 152 140 164L60 164C50 152 52 130 56 98Z',
      front: 'M64 88C66 58 90 46 112 50C132 54 140 72 136 90C124 72 104 64 84 74C76 78 70 84 64 88Z' },
    rodrigo: { bg: '#DCF1FF', skin: '#C98E68', neck: '#B07656', shirt: '#4B43C7', hair: '#2A1D15',
      front: 'M66 88C62 58 84 44 104 46C128 48 140 64 134 88C128 72 112 62 96 64C82 66 72 76 66 88Z',
      beard: 'M67 100C68 128 86 138 100 138C114 138 132 128 133 100C126 118 116 122 100 122C84 122 74 118 67 100Z' },
    marcos: { bg: '#FFF0C2', skin: '#E8B58F', neck: '#CF9A74', shirt: '#7D88A8', hair: '#C2C3CE',
      front: 'M68 84C68 60 86 50 104 52C124 54 134 66 132 86C126 74 114 68 100 70C86 70 74 76 68 84Z',
      beard: 'M68 102C70 126 86 136 100 136C114 136 130 126 132 102C126 116 116 120 100 120C84 120 74 116 68 102Z', glasses: true },
    vendedor: { bg: '#E3FBF3', skin: '#8D5A3B', neck: '#774A30', shirt: '#22C3A0', hair: '#1A1110',
      front: 'M62 92C58 56 80 40 102 42C130 44 146 64 138 94C134 76 124 64 106 62C92 62 80 66 74 78C70 84 66 88 62 92Z' }
  };
  var avN = 0;
  function avatarSVG(k, o) {
    var a = AV[k] || k; var id = 'avc' + (avN++);
    var mouth = a.beard ? '#F6D7C3' : '#1E1B3A';
    return '<svg viewBox="0 0 200 200" class="avsvg"><defs><clipPath id="' + id + '"><circle cx="100" cy="100" r="96"/></clipPath></defs>' +
      '<g class="p-bg"><circle cx="100" cy="100" r="96" fill="' + a.bg + '"/></g>' +
      '<g clip-path="url(#' + id + ')">' +
      (a.back ? '<g class="p-hb"><path d="' + a.back + '" fill="' + a.hair + '"/></g>' : '') +
      '<g class="p-body"><path d="M34 204C36 156 68 136 100 136C132 136 164 156 166 204Z" fill="' + a.shirt + '"/><path d="M86 122h28v18c0 9-28 9-28 0z" fill="' + a.neck + '"/></g>' +
      '<g class="p-head"><ellipse cx="100" cy="94" rx="35" ry="41" fill="' + a.skin + '"/>' +
      (a.beard ? '<path d="' + a.beard + '" fill="' + a.hair + '"/>' : '') +
      '<circle cx="87" cy="95" r="4" fill="#1E1B3A"/><circle cx="113" cy="95" r="4" fill="#1E1B3A"/>' +
      '<circle cx="78" cy="106" r="6" fill="#FF8A7A" opacity=".35"/><circle cx="122" cy="106" r="6" fill="#FF8A7A" opacity=".35"/>' +
      '<path d="M90 113q10 8 20 0" stroke="' + mouth + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      (a.glasses ? '<g fill="none" stroke="#1E1B3A" stroke-width="3"><circle cx="87" cy="95" r="10"/><circle cx="113" cy="95" r="10"/><path d="M97 95h6"/></g>' : '') +
      '</g><g class="p-hair"><path d="' + a.front + '" fill="' + a.hair + '"/></g></g></svg>';
  }
  window.avatarSVG = avatarSVG;
  function buildAvatars() {
    document.querySelectorAll('[data-avatar]').forEach(function (el) { el.innerHTML = avatarSVG(el.dataset.avatar); });
  }
  var PEEPS = [['#FFE1D8', '#F2C6A3', '#7FB8FF', '#3B2618'], ['#DCF1FF', '#C98E68', '#4B43C7', '#2A1D15'], ['#FFF0C2', '#E8B58F', '#FF6F59', '#6B4A2F'],
    ['#E3FBF3', '#8D5A3B', '#22C3A0', '#1A1110'], ['#EEEAFF', '#F0C09C', '#FFC63D', '#B5651B'], ['#FFE9F0', '#D49A74', '#5B4BFF', '#3A2A20']];
  var HAIRS = ['M64 88C66 58 90 46 112 50C132 54 140 72 136 90C124 72 104 64 84 74C76 78 70 84 64 88Z', 'M66 88C62 58 84 44 104 46C128 48 140 64 134 88C128 72 112 62 96 64C82 66 72 76 66 88Z', 'M62 92C58 56 80 40 102 42C130 44 146 64 138 94C134 76 124 64 106 62C92 62 80 66 74 78C70 84 66 88 62 92Z'];
  function peep(i) {
    var c = PEEPS[i % PEEPS.length];
    return avatarSVG({ bg: c[0], skin: c[1], neck: c[1], shirt: c[2], hair: c[3], front: HAIRS[(i * 7) % 3], back: (i % 4 === 0 ? AV.fernanda.back : null) });
  }
  function buildBlobs() {
    document.querySelectorAll('.reveal .slides > section[data-n]').forEach(function (s) {
      var b = document.createElement('div'); b.className = 'blobs'; b.setAttribute('aria-hidden', 'true');
      b.innerHTML = '<i></i><i></i><i></i>'; s.insertBefore(b, s.firstChild);
    });
  }

  function buildPeople() {
    document.querySelectorAll('[data-people]').forEach(function (el) {
      var n = +el.dataset.people, h = '';
      for (var i = 0; i < n; i++) h += '<i data-i="' + i + '">' + peep(i) + '</i>';
      el.innerHTML = h;
    });
  }
  function buildIcons() {
    document.querySelectorAll('[data-ico]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', useIcon(el.dataset.ico)); });
  }

  /* ---------- utilitários de passo ---------- */
  function pick(list, step) { var a = list.split('|'); return a[Math.min(step, a.length - 1)].trim(); }

  function applyMv(sec, step) {
    sec.querySelectorAll('[data-mv]').forEach(function (el) {
      var v = pick(el.dataset.mv, step);
      if (v === '-') { el.style.opacity = 0; return; }
      var raw = v.split(/[\s,]+/), hid = raw[raw.length - 1] === 'h';
      if (hid) raw.pop();
      var p = raw.map(Number);
      el.style.opacity = hid ? 0 : '';
      el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px';
      el.style.transform = p.length === 3 ? 'scale(' + p[2] + ')' : '';
      if (p.length >= 4) { el.style.width = p[2] + 'px'; el.style.height = p[3] + 'px'; }
    });
  }
  function applyOd(sec, step) {
    sec.querySelectorAll('[data-od]').forEach(function (el) { el.style.offsetDistance = pick(el.dataset.od, step) + '%'; });
  }
  function applyTxt(sec, step) {
    sec.querySelectorAll('[data-txt]').forEach(function (el) { el.innerHTML = pick(el.dataset.txt, step); });
    sec.querySelectorAll('[data-cls]').forEach(function (el) {
      var all = el.dataset.cls.split('|');
      all.forEach(function (c) { c.trim() && c.trim() !== '-' && c.trim().split(' ').forEach(function (x) { el.classList.remove(x); }); });
      var c = pick(el.dataset.cls, step); if (c && c !== '-') c.split(' ').forEach(function (x) { el.classList.add(x); });
    });
  }
  function applyCaptions(sec, step) {
    sec.querySelectorAll('.capt, .say').forEach(function (ul) {
      var base = +(ul.dataset.base || 1);
      ul.querySelectorAll('li').forEach(function (li, i) {
        var k = i + base;
        li.classList.toggle('cur', step === k || (step > k && i === ul.children.length - 1 && ul.dataset.hold !== 'no'));
        li.classList.toggle('done', step > k && !(i === ul.children.length - 1 && ul.dataset.hold !== 'no'));
        if (ul.classList.contains('say')) li.classList.toggle('shown', step >= k);
      });
    });
  }
  // foco que anda: o grupo entra grande no centro e depois encolhe para o lugar final
  function applyFz(sec, step) {
    sec.querySelectorAll('[data-fz]').forEach(function (el) {
      var o = (el.dataset.fo || '960 540').split(/\s+/).map(Number);
      el.style.transformOrigin = o[0] + 'px ' + o[1] + 'px';
      var v = pick(el.dataset.fz, step);
      if (!v || v === '-') { el.style.transform = ''; el.style.zIndex = ''; return; }
      var p = v.split(/\s+/).map(Number);
      el.style.transform = 'translate(' + (p[0] - o[0]) + 'px,' + (p[1] - o[1]) + 'px) scale(' + p[2] + ')';
      el.style.zIndex = 20;
    });
  }
  function applyTour(sec, step) {
    sec.querySelectorAll('.tour').forEach(function (t) {
      var vp = t.querySelector('.vp'), cam = t.querySelector('.cam');
      var VW = vp.offsetWidth, VH = vp.offsetHeight, W = +t.dataset.w, H = +t.dataset.h;
      var r = pick(t.dataset.cam || ('0,0,' + W + ',' + H), step).split(',').map(Number);
      var s = Math.min(VW / r[2], VH / r[3]) * (r.length > 4 ? r[4] : 0.92);
      if (r[2] === W && r[3] === H) s = Math.min(VW / W, VH / H);
      var tx = VW / 2 - (r[0] + r[2] / 2) * s, ty = VH / 2 - (r[1] + r[3] / 2) * s;
      cam.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      cam.style.setProperty('--inv', (1 / s).toFixed(3));
      t.querySelectorAll('.spot').forEach(function (sp) {
        var v = pick(sp.dataset.spot, step);
        if (v === '-') { sp.classList.add('hide'); return; }
        sp.classList.remove('hide');
        var q = v.split(',').map(Number), pad = 14;
        sp.style.left = (q[0] - pad) + 'px'; sp.style.top = (q[1] - pad) + 'px';
        sp.style.width = (q[2] + 2 * pad) + 'px'; sp.style.height = (q[3] + 2 * pad) + 'px';
      });
    });
  }
  function tween(from, to, dur, fn, done) {
    if (dur <= 0) { fn(to); done && done(); return; }
    var t0 = performance.now();
    (function f(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      fn(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(f); else done && done();
    })(t0);
  }
  function applyCount(sec, step, instant) {
    sec.querySelectorAll('[data-count]').forEach(function (el) {
      var at = +(el.dataset.at || 0), to = +el.dataset.count, from = +(el.dataset.from || 0), d = +(el.dataset.dec || 0);
      var target = step >= at ? to : from;
      if (el._v === target) return;
      var start = (el._v === undefined) ? from : el._v;
      el._v = target;
      tween(start, target, instant ? 0 : 1300, function (v) { el.textContent = brl(v, d); });
    });
  }
  function applyType(sec, step, instant) {
    sec.querySelectorAll('[data-type]').forEach(function (el) {
      var at = +(el.dataset.at || 0), full = el.dataset.type, show = step >= at;
      if (el._shown === show) return; el._shown = show;
      clearInterval(el._iv);
      if (!show) { el.textContent = ''; return; }
      if (instant) { el.textContent = full; return; }
      var i = 0; el.textContent = '';
      setTimeout(function () {
        el._iv = setInterval(function () { i++; el.textContent = full.slice(0, i); if (i >= full.length) clearInterval(el._iv); }, 28);
      }, +(el.dataset.delay || 250));
    });
  }

  function fragCount(s) {
    var max = -1;
    s.querySelectorAll('.fragment').forEach(function (f) { var i = parseInt(f.getAttribute('data-fragment-index'), 10); if (i > max) max = i; });
    return max + 1;
  }
  function applyStep(sec, step, instant) {
    if (!sec) return;
    for (var k = 1; k <= 10; k++) sec.classList.toggle('s' + k, step >= k);
    sec.dataset.step = step;
    applyMv(sec, step); applyOd(sec, step); applyTxt(sec, step); applyCaptions(sec, step); applyTour(sec, step); applyFz(sec, step);
    applyCount(sec, step, instant || isPrint || reduced); applyType(sec, step, instant || isPrint || reduced);
    if (hooks[sec.id]) hooks[sec.id](sec, step, instant || isPrint || reduced);
  }
  var lastSlide = null;
  function onChange() {
    var s = deck.getCurrentSlide(), f = deck.getIndices().f;
    var step = typeof f === 'number' ? f + 1 : 0;
    var entering = s !== lastSlide; lastSlide = s;
    applyStep(s, step, entering && step > 0);
    if (entering) autoBuild(s);
  }

  /* ---------- montagem automática: cada parte aparece no tempo da fala (roteiro) ---------- */
  // ritmo fixo: começa logo e monta uma parte a cada poucos segundos até a tela final
  var FIRST = 1, GAP = 2.2, GAP_DADOS = 2.8;
  var DADOS = { 'pesquisa': 1, 'retorno': 1, 'preco': 1, 'simulador': 1, 'evolucao': 1, 'funcoes': 1, 'testes': 1 };
  var autoTimers = [];
  function clearAuto() { autoTimers.forEach(clearTimeout); autoTimers = []; }
  function curStep() { var f = deck.getIndices().f; return typeof f === 'number' ? f + 1 : 0; }
  var MANUAL = !!window.FIELDOS_MANUAL;   // versão manual: cada clique mostra uma parte
  function autoBuild(s, from) {
    clearAuto();
    if (isPrint || MANUAL) return;
    var total = fragCount(s);
    if (!total) return;
    from = from || 0;
    var h = deck.getIndices().h, v = deck.getIndices().v;
    var hold = parseInt(s.dataset.hold || '0', 10);           // pausa: espera o clique para continuar
    var limit = (hold && from < hold) ? hold : total;
    if (reduced) { deck.slide(h, v, limit - 1); return; }
    var gap = DADOS[s.id] ? GAP_DADOS : GAP;
    for (var k = from + 1; k <= limit; k++) {
      var sec = from ? gap * (k - from) : FIRST + gap * (k - 1);
      (function (k) {
        autoTimers.push(setTimeout(function () {
          if (deck.getCurrentSlide() !== s || curStep() >= k) return;
          deck.slide(h, v, k - 1);
        }, sec * 1000));
      })(k);
    }
  }
  function stepNow() {   // ↓ ou B: mostra já a próxima parte (se a fala andou mais rápido)
    var s = deck.getCurrentSlide();
    if (curStep() < fragCount(s)) deck.nextFragment();
  }
  function allSlides() { return Array.prototype.slice.call(document.querySelectorAll('.reveal .slides > section')); }
  function goSlide(delta) {
    clearAuto();
    var list = allSlides(), i = list.indexOf(deck.getCurrentSlide()) + delta;
    if (i < 0 || i >= list.length) return;
    if (delta < 0) deck.slide(i, 0, fragCount(list[i]) - 1);   // voltando: já mostra a tela final
    else deck.slide(i, 0, -1);                                  // avançando: o slide se monta sozinho
  }
  function nextSlide() {
    var s = deck.getCurrentSlide(), hold = parseInt(s.dataset.hold || '0', 10);
    if (!MANUAL && hold && curStep() <= hold && hold < fragCount(s)) {   // slide com pausa: o clique continua a montagem
      clearAuto();
      var i = deck.getIndices();
      deck.slide(i.h, i.v, hold);
      autoBuild(s, hold + 1);
      return;
    }
    goSlide(1);
  }
  function prevSlide() { goSlide(-1); }
  // controle remoto pelo celular (remote.js)
  window.FIELDOS_NAV = {
    next: function () { if (MANUAL) deck.next(); else nextSlide(); },
    prev: function () { if (MANUAL) deck.prev(); else prevSlide(); },
    step: function () { if (MANUAL) deck.next(); else stepNow(); }
  };

  /* ---------- ganchos específicos ---------- */
  // 15 · votos que se separam
  function buildVotes() {
    document.querySelectorAll('.vote').forEach(function (v) {
      var groups = [[13, 0], [13, 1], [3, 2]], h = '', idx = 0;
      var colX = [0, 300, 600];
      groups.forEach(function (g) {
        for (var i = 0; i < g[0]; i++) {
          var x0 = ((idx * 137) % 560) + ((idx * 53) % 37), y0 = ((idx * 89) % 260) + ((idx * 31) % 23);
          var x1 = colX[g[1]] + (i % 4) * 46, y1 = 300 - Math.floor(i / 4) * 46;
          h += '<i class="g' + g[1] + '" style="--x0:' + x0 + 'px;--y0:' + y0 + 'px;--x1:' + x1 + 'px;--y1:' + y1 + 'px;--d:' + (idx * 22) + 'ms"></i>';
          idx++;
        }
      });
      v.innerHTML = h;
    });
  }
  // 17 · respondentes que vão para as faixas
  function buildBins() {
    document.querySelectorAll('.bins').forEach(function (b) {
      var groups = [[18, 0], [6, 1], [5, 2]], h = '', idx = 0, colX = [0, 520, 860];
      groups.forEach(function (g) {
        for (var i = 0; i < g[0]; i++) {
          var x0 = (idx % 10) * 62, y0 = Math.floor(idx / 10) * 70;
          var cols = g[1] === 0 ? 6 : 3;
          var x1 = colX[g[1]] + (i % cols) * 62, y1 = 240 - Math.floor(i / cols) * 70;
          h += '<i class="b' + g[1] + '" style="--x0:' + x0 + 'px;--y0:' + y0 + 'px;--x1:' + x1 + 'px;--y1:' + y1 + 'px;--d:' + (idx * 25) + 'ms">' + peep(idx) + '</i>';
          idx++;
        }
      });
      b.innerHTML = h;
    });
  }
  // 18 · simulador do ponto de equilíbrio
  var SIM = { cash: 221.73, contrib: 77.25, adsMin: 1000, adsPer: 15.40, salary: 5000, max: 150 };
  function simRender(sec, n) {
    n = Math.round(n);
    var r = n * SIM.contrib - SIM.cash - Math.max(SIM.adsMin, n * SIM.adsPer);
    sec.querySelector('#simN').textContent = n;
    var out = sec.querySelector('#simR');
    out.textContent = (r < 0 ? '− R$ ' : 'R$ ') + brl(Math.abs(r), 2);
    out.className = 'simr ' + (r < 0 ? 'neg' : 'pos');
    var msg;
    if (r < 0) msg = 'ainda pagando as contas';
    else if (r < 100) msg = 'contas pagas! daqui pra frente, vai para a equipe';
    else if (r < SIM.salary) msg = 'contas pagas · R$ ' + brl(r / 100, 0) + ' por hora para a equipe';
    else if (r - SIM.salary < 100) msg = 'salário cheio: R$ 50 por hora';
    else msg = 'salário cheio + R$ ' + brl(r - SIM.salary, 0) + ' de lucro';
    sec.querySelector('#simMsg').textContent = msg;
    var rng = sec.querySelector('#simRange'); if (+rng.value !== n) rng.value = n;
    var mk = sec.querySelector('#rulerMark'); if (mk) mk.style.left = (n / SIM.max * 100) + '%';
    sec.classList.toggle('profit', r >= SIM.salary);
  }
  hooks['simulador'] = function (sec, step, instant) {
    if (!sec._init) {
      sec._init = true;
      var rng = sec.querySelector('#simRange');
      rng.addEventListener('input', function () { simRender(sec, +rng.value); });
      rng.addEventListener('change', function () { rng.blur(); });
      sec._n = 0;
    }
    var target = [0, 16, 85, 120, 120][Math.min(step, 4)];
    var from = sec._n; sec._n = target;
    tween(from, target, instant ? 0 : 1200, function (v) { simRender(sec, v); });
  };
  // 27 · CT10 contador
  hooks['testes'] = function (sec, step) {
    var c = sec.querySelector('#ctCount'), m = sec.querySelector('#ctMsg');
    c.textContent = step >= 2 ? '1' : '0';
    m.textContent = step >= 3 ? 'segundo clique reconhecido · nada duplicado' : (step >= 2 ? 'primeira aprovação · OT criada' : 'aguardando aprovação');
    if (step === 3) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
  };

  /* ---------- movimento reduzido ---------- */
  function setMotion(off) {
    reduced = off;
    document.documentElement.classList.toggle('motion-off', off);
    deck.configure({ transition: off ? 'none' : 'fade', autoAnimate: false });
  }
  function resetSim() { var i = deck.getIndices(); deck.slide(i.h, i.v, -1); autoBuild(deck.getCurrentSlide()); }
  function slideById(id) { var el = document.getElementById(id); if (el) deck.slide(deck.getSlides().indexOf(el)); }

  var deck = new Reveal({
    width: 1920, height: 1080, margin: 0.04, center: false,
    controls: false, progress: false, hash: true,
    transition: 'fade', transitionSpeed: 'default', backgroundTransition: 'fade', autoAnimate: false,
    autoSlide: 0, autoAnimateDuration: 0.8, autoAnimateEasing: 'cubic-bezier(.16,1,.3,1)',
    showNotes: false, pdfSeparateFragments: false, pdfMaxPagesPerSlide: 1, slideNumber: false,
    keyboard: window.FIELDOS_MANUAL ? true : {
      39: function () { nextSlide(); }, 34: function () { nextSlide(); }, 32: function () { nextSlide(); },
      40: function () { stepNow(); }, 66: function () { stepNow(); }, 78: function () { nextSlide(); }, 13: function () { nextSlide(); },
      37: function () { prevSlide(); }, 33: function () { prevSlide(); }, 38: function () { prevSlide(); },
      80: function () { prevSlide(); }
    },
    plugins: [RevealNotes]
  });
  window.deck = deck;

  buildBlobs(); buildAvatars(); buildOd(); buildActs(); buildPeople(); buildIcons(); buildVotes(); buildBins();

  deck.initialize().then(function () {
    if (reduced) setMotion(true);
    if (isPrint) {
      document.documentElement.classList.add('print-pdf');
      setTimeout(function () {
        document.querySelectorAll('.reveal .slides section').forEach(function (s) { applyStep(s, fragCount(s), true); });
      }, 50);
    } else onChange();
    deck.on('slidechanged', onChange);
    deck.on('fragmentshown', onChange);
    deck.on('fragmenthidden', onChange);

    deck.addKeyBinding({ keyCode: 77, key: 'M', description: 'Ligar/desligar efeitos' }, function () { setMotion(!reduced); });
    deck.addKeyBinding({ keyCode: 82, key: 'R', description: 'Reiniciar o slide' }, resetSim);
    deck.addKeyBinding({ keyCode: 65, key: 'A', description: 'Menu de apêndices' }, function () { slideById('apendices'); });

    document.querySelectorAll('[data-next]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); deck.next(); b.blur(); });
    });
    document.querySelectorAll('[data-goto]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); slideById(a.dataset.goto); });
    });
    var c = document.querySelector('.ctl');
    if (c) {
      c.querySelector('.r').onclick = resetSim;
      c.querySelector('.a').onclick = function () { slideById('apendices'); };
      c.querySelector('.m').onclick = function () { setMotion(!reduced); };
      c.querySelector('.h').onclick = function () { deck.slide(0); };
    }
  });
})();
