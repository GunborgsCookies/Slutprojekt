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
      '.p3d{position:relative;width:100%;max-width:560px;margin:0 auto;height:min(130vw,560px)}' +
      /* studioljus uppifrån */
      '.p3d::before{content:"";position:absolute;left:-15%;right:-15%;top:-260px;bottom:4%;pointer-events:none;z-index:0;background:radial-gradient(ellipse 50% 100% at 50% 0%,rgba(255,236,200,.24),rgba(255,236,200,.10) 40%,rgba(255,236,200,.03) 75%,transparent 100%)}' +
      /* ljus golvfläck */
      '.p3d__golv{position:absolute;left:-10%;right:-10%;bottom:-3%;height:20%;pointer-events:none;z-index:0;background:radial-gradient(ellipse 50% 50% at 50% 50%,rgba(255,236,200,.22),rgba(255,236,200,.08) 50%,transparent 100%)}' +
      /* tröjnumret bakom figuren */
      '.p3d__num{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font-family:"Cormorant Garamond",serif;font-weight:700;line-height:.8;color:rgba(255,255,255,.07);pointer-events:none;user-select:none;white-space:nowrap;font-size:min(110vw,440px);z-index:0}' +
      '.p3d model-viewer{opacity:0;transition:opacity .5s ease;z-index:1;position:absolute;top:-30px;bottom:0;left:-220px;right:-220px;width:auto;height:auto;pointer-events:none;--poster-color:transparent;background:none}' +
      '.p3d__play{position:absolute;right:0;bottom:30%;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;border-radius:50%;border:1px solid rgba(166,143,85,.35);background:rgba(10,20,35,.35);opacity:.75;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#A68F55;font:600 11px/1 "Source Sans Pro",sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer;transition:opacity .3s,background .2s;z-index:2}' +
      '.p3d__play:hover,.p3d__play:focus-visible{opacity:1;background:rgba(166,143,85,.15)}' +
      '.p3d__play span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
      '.p3d__play i{font-style:normal;color:#A68F55;font:400 18px/1 system-ui,sans-serif}' +
      '.p3d__play i::before{content:"\\21BB"}' +
      '.p3d__play.dold{opacity:0;pointer-events:none}' +
      '.p3d__play{font-size:0}' +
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
    mv.setAttribute('shadow-intensity', '1');
    mv.setAttribute('shadow-softness', '0.8');
    mv.setAttribute('exposure', '1.05');
    mv.setAttribute('field-of-view', '30deg');
    mv.setAttribute('max-camera-orbit', 'auto auto 40m');
    mv.setAttribute('interpolation-decay', '30');
    mv.setAttribute('animation-crossfade-duration', '350');
    // Rätt kameraläge redan från första bilden (ingen inzoomning/blink vid start)
    var half0 = 1.12;
    mv.setAttribute('camera-target', '0m ' + (half0 - 0.072).toFixed(3) + 'm 0m');
    mv.setAttribute('camera-orbit', VINKEL + (half0 / TAN15).toFixed(3) + 'm');
    // Dölj model-viewers egen laddningslinje (den syntes som en mörk skugga upptill)
    var tomBar = document.createElement('div'); tomBar.setAttribute('slot', 'progress-bar'); mv.appendChild(tomBar);
    mv.style.setProperty('--progress-bar-color', 'transparent');
    mv.style.setProperty('--progress-bar-height', '0px');
    var knapp = document.createElement('button');
    knapp.type = 'button'; knapp.className = 'p3d__play dold';
    knapp.innerHTML = '<i></i><span>Spela igen</span>';
    var golv = document.createElement('div'); golv.className = 'p3d__golv';
    var hero = box.closest('.p-hero'), gammal = hero && hero.querySelector('.p-hero__num');
    var nr = box.dataset.nummer || (gammal ? gammal.textContent.trim() : '');
    box.appendChild(golv);
    if (nr) { var num = document.createElement('div'); num.className = 'p3d__num'; num.setAttribute('aria-hidden', 'true'); num.textContent = nr; box.appendChild(num); }
    box.appendChild(mv); box.appendChild(knapp);
    knapp.setAttribute('aria-label', 'Spela igen'); knapp.title = 'Spela igen';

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
    // Två lägen: volt + armar i kors, eller en enda rörelse (data-rorelse) som spelas en gång
    var arVolt = true, ROR = null, blinkTex = null, orgTex = null;
    function stilla() {
      satt(0); mv.jumpCameraToGoal();
      if (arVolt) { mv.animationName = KORS; mv.currentTime = KORS_SLUT; }
      else { mv.animationName = ROR; mv.currentTime = 0; }
      mv.pause();
    }
    function blinka(id) {
      if (!blinkTex || !orgTex) return;
      var bct = mv.model.materials[0].pbrMetallicRoughness.baseColorTexture;
      setTimeout(function () {
        if (id !== kor) return;
        bct.setTexture(blinkTex);
        setTimeout(function () { bct.setTexture(orgTex); }, 380);
      }, 900);
    }

    var kor = 0;
    function spela() {
      var id = ++kor;
      knapp.classList.add('dold');
      mat(); satt(0); mv.jumpCameraToGoal();
      if (!arVolt) {
        mv.animationName = ROR; mv.currentTime = 0; mv.play();
        blinka(id);
        (function tick1() {
          if (id !== kor || !mv.isConnected) return;
          if (mv.currentTime >= mv.duration - 0.06) { mv.pause(); mv.currentTime = mv.duration - 0.03; knapp.classList.remove('dold'); return; }
          requestAnimationFrame(tick1);
        })();
        return;
      }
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
      var finns = mv.availableAnimations || [];
      arVolt = finns.indexOf(VOLT) >= 0 && finns.indexOf(KORS) >= 0;
      ROR = (box.dataset.rorelse && finns.indexOf(box.dataset.rorelse) >= 0) ? box.dataset.rorelse : finns[0];
      if (box.dataset.blink && mv.model && mv.createTexture) {
        try {
          orgTex = mv.model.materials[0].pbrMetallicRoughness.baseColorTexture.texture;
          mv.createTexture(box.dataset.blink).then(function (t) { blinkTex = t; }).catch(function () {});
        } catch (e) {}
      }
      mat(); stilla();
      requestAnimationFrame(function () { mv.style.opacity = '1'; });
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
    stil(); // reservera platsen direkt, innan 3D-skriptet laddats (annars hoppar sidan)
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
