// Pensionerade spelare (markerade "slutat" i admin): tröjorna ritas som tyg (WebGL) som rör sig lätt i en pust
// när man håller musen över dem eller trycker på dem. Utan WebGL visas en stillbild.
(function () {
  const rad = document.querySelector("#hof .hof-rad");
  if (!rad) return;

  const TROJA = "./assets/troja-platt.webp", SKUGGA = "./assets/troja-platt-skugga.webp";
  const BW = 928, BH = 979;                       // tröjbildens koordinater för trycket
  const stilla = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ladda = u => new Promise((ok, fel) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fel; i.src = u; });

  // tröjan + tryck (vit text där tygets skuggor syns igenom)
  function textur(bild, skugga, s) {
    const W = 640, H = Math.round(BH * W / BW), k = W / BW;
    const efter = s.namn.trim().split(" ").pop().toUpperCase(), nr = s.nummer ? String(s.nummer) : "";
    const tryck = document.createElement("canvas"); tryck.width = W; tryck.height = H;
    const t = tryck.getContext("2d");
    const skriv = ctx => {
      ctx.fillStyle = "#fff"; ctx.textAlign = "center";
      ctx.font = `500 ${Math.round((efter.length > 9 ? 50 : 60) * k)}px Oswald, "Arial Narrow", Arial, sans-serif`;
      if ("letterSpacing" in ctx) ctx.letterSpacing = `${Math.round(8 * k)}px`;
      ctx.fillText(efter, 464 * k, 268 * k);
      if (nr) { if ("letterSpacing" in ctx) ctx.letterSpacing = "0px"; ctx.font = `600 ${Math.round(330 * k)}px Oswald, "Arial Narrow", Arial, sans-serif`; ctx.fillText(nr, 464 * k, 640 * k); }
    };
    skriv(t);
    t.globalCompositeOperation = "multiply"; t.drawImage(skugga, 0, 0, W, H);
    // klipp bort skuggbilden utanför texten
    const form = document.createElement("canvas"); form.width = W; form.height = H; skriv(form.getContext("2d"));
    t.globalCompositeOperation = "destination-in"; t.drawImage(form, 0, 0);
    const ut = document.createElement("canvas"); ut.width = W; ut.height = H;
    const u = ut.getContext("2d"); u.drawImage(bild, 0, 0, W, H); u.globalAlpha = .96; u.drawImage(tryck, 0, 0);
    return ut;
  }

  const VS = `attribute vec2 p; uniform float t, amp, seed; varying vec2 uv; varying float sh;
  void main() {
    uv = p; float x = p.x, y = p.y;
    float pin = smoothstep(0.0, 1.0, y);                   // kragen sitter still, nederkanten rör sig mest
    float a1 = x * 5.5 - t * 3.1 + seed, a2 = x * 9.0 + y * 4.0 - t * 4.3 + seed * 1.7;
    float w = sin(a1) * .55 + sin(a2) * .30 + sin(y * 6.0 - t * 2.2) * .25;
    float dzdx = amp * pin * (cos(a1) * 5.5 * .55 + cos(a2) * 9.0 * .30) * .06;
    sh = clamp(1.0 - dzdx * 1.4, .6, 1.3);                 // ljus och skugga i vecken
    vec2 pos = vec2(x * 2.0 - 1.0, 1.0 - y * 2.0);
    pos.x += amp * pin * .05 * sin(y * 7.0 - t * 3.4 + seed);
    pos.y += amp * pin * .035 * w + amp * pin * .018 * sin(t * 2.0 + seed);
    float z = amp * pin * w * .06;
    gl_Position = vec4(pos * .94 / (1.0 - z * .9), 0.0, 1.0);
  }`;
  const FS = `precision mediump float; uniform sampler2D tex; uniform float lys; varying vec2 uv; varying float sh;
  void main() {
    vec4 c = texture2D(tex, uv); float g = dot(c.rgb, vec3(.299, .587, .114));
    vec3 d = mix(vec3(g) * 1.05, c.rgb, .45 + .55 * lys);
    gl_FragColor = vec4(d * sh, c.a);
  }`;

  function stillbild(cv, tex) {                         // reserv utan WebGL
    const c = cv.getContext("2d"); c.drawImage(tex, cv.width * .03, cv.height * .03, cv.width * .94, cv.height * .94 / 1.06);
    cv.style.filter = "saturate(.5)";
  }

  function tyg(fig, cv, tex, i) {
    const gl = cv.getContext("webgl", { premultipliedAlpha: false, alpha: true, antialias: true });
    if (!gl) return stillbild(cv, tex);
    const sh = (typ, src) => { const s = gl.createShader(typ); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return stillbild(cv, tex);
    gl.useProgram(pr);
    const N = 40, v = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const a = [x / N, y / N], b = [(x + 1) / N, y / N], c = [x / N, (y + 1) / N], d = [(x + 1) / N, (y + 1) / N];
      v.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const U = n => gl.getUniformLocation(pr, n), uT = U("t"), uA = U("amp"), uS = U("seed"), uL = U("lys");
    gl.uniform1f(uS, i * 2.1);

    let amp = stilla ? 0 : .18, lys = 0, pust = -99, inne = false, synlig = true, igang = false;
    const ro = () => { const r = Math.min(devicePixelRatio || 1, 2); const w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } };
    const rita = now => {
      ro();
      const sedan = (now - pust) / 1000;
      const mal = stilla ? 0 : .18 + (sedan < 4 ? 1.7 * Math.exp(-sedan * .8) * Math.min(1, sedan * 3) : 0);
      amp += (mal - amp) * .14; lys += ((inne ? 1 : 0) - lys) * .09;
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uT, now / 1000 + i * 1.3); gl.uniform1f(uA, amp); gl.uniform1f(uL, lys);
      gl.drawArrays(gl.TRIANGLES, 0, v.length / 2);
      if (synlig) requestAnimationFrame(rita); else igang = false;
    };
    const starta = () => { if (!igang) { igang = true; requestAnimationFrame(rita); } };
    const in_ = () => { inne = true; pust = performance.now(); };
    fig.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") in_(); });
    fig.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") inne = false; });
    fig.addEventListener("click", e => {                   // mobil: första trycket blåser, andra öppnar profilen
      if (fig._touch && !inne) { e.preventDefault(); in_(); clearTimeout(fig._t); fig._t = setTimeout(() => inne = false, 3500); }
    });
    fig.addEventListener("pointerdown", e => { fig._touch = e.pointerType !== "mouse"; });
    fig.addEventListener("focus", in_); fig.addEventListener("blur", () => inne = false);
    // rita bara när tröjorna syns på skärmen
    if ("IntersectionObserver" in window) new IntersectionObserver(e => { synlig = e[0].isIntersecting; if (synlig) starta(); }).observe(fig);
    starta();
  }

  // pensionerade = spelare som är markerade "slutat" i admin (src/data/spelare.json)
  const hamta = fetch("./src/data/spelare.json", { cache: "no-cache" }).then(r => r.json()).then(d => {
    const alla = Array.isArray(d) ? d : (d.spelare || []);
    return alla.filter(s => s.slutat).map(s => ({
      id: s.id, namn: s.namn, nummer: s.nummer,
      ar: s.till && s.till !== s.sedan ? `${s.sedan || ""}–${s.till}` : String(s.sedan || s.till || ""),
      matcher: s.matcher || 0
    })).sort((a, b) => b.matcher - a.matcher);
  });

  Promise.all([hamta, ladda(TROJA), ladda(SKUGGA), document.fonts ? document.fonts.load("600 60px Oswald").catch(() => {}) : 0]).then(([SLUTAT, bild, skugga]) => {
    const hof = document.getElementById("hof");
    if (!SLUTAT.length) { hof.style.display = "none"; return; }
    rad.innerHTML = "";
    SLUTAT.forEach((s, i) => {
      const fig = document.createElement("a"); fig.className = "hof-kort"; fig.href = "./spelare.html?id=" + encodeURIComponent(s.id);
      fig.setAttribute("aria-label", `${s.namn}${s.nummer ? ", nummer " + s.nummer : ""}, ${s.ar}, ${s.matcher} matcher`);
      const cv = document.createElement("canvas"); cv.className = "hof-tyg"; cv.width = 384; cv.height = 430;
      fig.appendChild(cv);
      fig.insertAdjacentHTML("beforeend", `<span class="hof-fot"><span class="hof-tack">Grazie</span><span class="hof-namn">${s.namn}</span><span class="hof-ar">${s.ar}${s.matcher ? ` · ${s.matcher} matcher` : ""}</span></span>`);
      rad.appendChild(fig);
      tyg(fig, cv, textur(bild, skugga, s), i);
    });
  }).catch(() => {});
})();
