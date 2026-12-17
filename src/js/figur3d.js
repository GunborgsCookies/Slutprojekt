/* 3D-figur på spelarprofilen.
   Används när spelaren har "figur" i spelare.json (sökväg till en .glb från Meshy).
   Figuren gör en bakåtvolt en gång när den syns, lägger armarna i kors och står kvar.
   "Spela igen" kör om den. Kameran följer med upp i hoppet så inget klipps. */
(function () {
  var MV_SRC = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
  var VOLT = 'Backflip_Jump', KORS = 'Armar_i_kors', KORS_SLUT = 1.9, VOLT_LANGD = 3.95;
  var VINKEL = '47deg 86deg ';
  var TAN15 = Math.tan(15 * Math.PI / 180);
  var stilKlar = false, skriptLova = null;

  function stil() {
    if (stilKlar) return; stilKlar = true;
    var s = document.createElement('style');
    s.textContent =
      '.p3d{position:relative;width:100%;max-width:560px;margin:0 auto;height:min(130vw,560px);background:radial-gradient(60% 45% at 50% 62%,rgba(166,143,85,.22),transparent 70%)}' +
      '.p3d model-viewer{position:absolute;top:-30px;bottom:0;left:-220px;right:-220px;width:auto;height:auto;pointer-events:none;--poster-color:transparent;background:none}' +
      '.p3d__play{position:absolute;right:0;bottom:30%;display:inline-flex;align-items:center;gap:10px;padding:10px 18px 10px 10px;border-radius:999px;border:1px solid rgba(166,143,85,.6);background:rgba(10,20,35,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#A68F55;font:600 11px/1 "Source Sans Pro",sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer;transition:opacity .3s,background .2s;z-index:2}' +
      '.p3d__play:hover{background:rgba(166,143,85,.15)}' +
      '.p3d__play i{width:30px;height:30px;border-radius:50%;background:#A68F55;display:grid;place-items:center}' +
      '.p3d__play i::before{content:"";margin-left:3px;border-style:solid;border-width:7px 0 7px 11px;border-color:transparent transparent transparent #0d1b2a}' +
      '.p3d__play.dold{opacity:0;pointer-events:none}' +
      '@media (min-width:768px){.p3d{height:660px;margin-top:-50px}.p3d__play{right:-4%;bottom:34%}}';
    document.head.appendChild(s);
  }

  function laddaSkript() {
    if (window.customElements && customElements.get('model-viewer')) return Promise.resolve();
    if (!skriptLova) skriptLova = new Promise(function (ok, fel) {
      var s = document.createElement('script'); s.type = 'module'; s.src = MV_SRC;
      s.onload = ok; s.onerror = fel; document.head.appendChild(s);
    }).then(function () { return customElements.whenDefined('model-viewer'); });
    return skriptLova;
  }

  // Mjuk kurva genom nyckelpunkter [tid, värde]
  function kurva(kf) {
    return function (t) {
      for (var i = 1; i < kf.length; i++) {
        if (t <= kf[i][0]) {
          var a = kf[i - 1], b = kf[i], k = (t - a[0]) / (b[0] - a[0]), e = k * k * (3 - 2 * k);
          return a[1] + (b[1] - a[1]) * e;
        }
      }
      return 0;
    };
  }
  var lyft = kurva([[0, 0], [0.85, 0], [1.05, 0.32], [1.25, 0.5], [1.45, 0.42], [1.65, 0.2], [1.9, 0.02], [2.1, 0]]);
  var utzoom = kurva([[0, 0], [0.85, 0], [1.1, 0.14], [1.35, 0.16], [1.6, 0.06], [1.85, 0], [2.1, 0]]);

  function starta(box) {
    box.dataset.klar = '1';
    stil();
    var mv = document.createElement('model-viewer');
    mv.setAttribute('src', box.dataset.figur);
    mv.setAttribute('alt', box.dataset.namn ? '3D-figur av ' + box.dataset.namn : '3D-figur');
    mv.setAttribute('interaction-prompt', 'none');
    mv.setAttribute('shadow-intensity', '0');
    mv.setAttribute('exposure', '1.05');
    mv.setAttribute('field-of-view', '30deg');
    mv.setAttribute('max-camera-orbit', 'auto auto 40m');
    mv.setAttribute('interpolation-decay', '30');
    mv.setAttribute('animation-crossfade-duration', '350');
    var knapp = document.createElement('button');
    knapp.type = 'button'; knapp.className = 'p3d__play dold';
    knapp.innerHTML = '<i></i><span>Spela igen</span>';
    box.appendChild(mv); box.appendChild(knapp);

    var cam = { r: 4, y: 1 };
    function mat() {
      // Samma utsnitt på alla skärmar: figuren fyller lika stor del av ytan
      var half = 1.12;
      cam.r = half / TAN15; cam.y = half - 0.072;
    }
    function satt(t) {
      mv.cameraTarget = '0m ' + (cam.y + lyft(t)).toFixed(3) + 'm 0m';
      mv.cameraOrbit = VINKEL + (cam.r * (1 + utzoom(t))).toFixed(3) + 'm';
    }
    function stilla() {
      satt(0); mv.jumpCameraToGoal();
      mv.animationName = KORS; mv.currentTime = KORS_SLUT; mv.pause();
    }

    var kor = 0;
    function spela() {
      var id = ++kor;
      knapp.classList.add('dold');
      mat(); satt(0); mv.jumpCameraToGoal();
      mv.animationName = VOLT; mv.currentTime = 0; mv.play();
      var t0 = performance.now(), fas = 0, t2 = 0;
      (function tick() {
        if (id !== kor || !mv.isConnected) return;
        var e = (performance.now() - t0) / 1000;
        if (fas === 0) {
          satt(mv.currentTime);
          if (e > VOLT_LANGD) { fas = 1; satt(0); mv.animationName = KORS; mv.currentTime = 0; mv.play(); t2 = performance.now(); }
        }
        if (fas === 1 && (performance.now() - t2) / 1000 > KORS_SLUT) {
          mv.pause(); mv.currentTime = KORS_SLUT; knapp.classList.remove('dold'); return;
        }
        requestAnimationFrame(tick);
      })();
    }
    knapp.addEventListener('click', spela);

    mv.addEventListener('load', function () {
      mat(); stilla();
      var lugn = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (lugn || !('IntersectionObserver' in window)) { knapp.classList.remove('dold'); return; }
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); setTimeout(spela, 600); }
      }, { threshold: 0.5 });
      io.observe(box);
    }, { once: true });
    mv.addEventListener('error', function () { knapp.remove(); });

    var rt;
    addEventListener('resize', function () {
      if (!mv.isConnected) return;
      clearTimeout(rt); rt = setTimeout(function () { mat(); if (mv.paused) { satt(0); mv.jumpCameraToGoal(); } }, 150);
    });
  }

  function leta() {
    var boxar = document.querySelectorAll('.p3d[data-figur]:not([data-klar])');
    if (!boxar.length) return;
    laddaSkript().then(function () {
      Array.prototype.forEach.call(boxar, function (b) { if (!b.dataset.klar && b.isConnected) starta(b); });
    }).catch(function () {});
  }

  function init() {
    var rot = document.getElementById('profil');
    if (!rot) return;
    leta();
    new MutationObserver(leta).observe(rot, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
