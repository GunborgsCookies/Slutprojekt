// Matchens MVP – en liten ruta nere i hörnet på startsidan som man kan stänga.
// Vem: stjärnan (★ matchens lirare) i protokollet för senaste spelade matchen (admin → Matchprotokoll).
// Bild: den utklippta bilden på spelarkortet (admin → Spelare → "Utklippt bild (MVP)"),
//       annars fotot på matchens lirare i referatet. Finns ingen bild visas rutan utan bild.
// Rutan syns i 14 dagar efter matchen. Stänger man den kommer den inte tillbaka förrän nästa MVP.
// Förhandsvisa oavsett datum: lägg till ?mvp=visa i adressen.
(function () {
  if (window.parent !== window) return;                       // inte i adminens förhandsvisning
  const TVINGA = /[?&]mvp=visa\b/.test(location.search);
  const DAGAR = 14, NYCKEL = "fiumelago-mvp-stangd";
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const las = () => { try { return localStorage.getItem(NYCKEL); } catch { return null; } };
  const spara = v => { try { localStorage.setItem(NYCKEL, v); } catch {} };

  const ts = "?ts=" + Date.now();
  Promise.all([
    fetch("./src/data/data.json" + ts).then(r => r.json()),
    fetch("./src/data/spelare.json" + ts).then(r => r.json()),
    fetch("./src/data/referat.json" + ts).then(r => r.json()).catch(() => ({}))
  ]).then(([data, sp, referat]) => {
    const m = (data.matcher || []).filter(x => x.spelad && x.protokoll && x.protokoll.lirare)
      .sort((a, b) => String(b.datum).localeCompare(String(a.datum)))[0];
    if (!m) return;
    const alder = (Date.now() - new Date(m.datum + "T12:00:00")) / 864e5;
    if (!TVINGA && (alder > DAGAR || alder < 0)) return;
    if (!TVINGA && las() === m.id) return;
    const s = ((sp && sp.spelare) || []).find(x => x.id === m.protokoll.lirare);
    if (!s) return;

    const p = m.protokoll, mal = +(p.mal || {})[s.id] || 0, ass = +(p.assist || {})[s.id] || 0;
    const skylt = [mal ? `${mal} MÅL` : "", ass ? `${ass} ASSIST` : ""].filter(Boolean).join(" · ") || "MATCHENS LIRARE";
    const utklipp = s.mvpBild, foto = !utklipp && ((referat[m.id] || {}).lirare || {}).bild;
    const bild = utklipp ? `<img class="mvp-bild" src="${esc(utklipp)}" alt="">`
      : foto ? `<img class="mvp-bild mvp-foto" src="${esc(foto)}" alt="">` : "";
    const res = m.resultat ? ` · ${esc(String(m.resultat).replace("-", "–"))}` : "";

    document.head.insertAdjacentHTML("beforeend", `<style>
      .mvp-pop { position: fixed; left: 24px; bottom: 24px; z-index: 60; width: 330px; min-height: 118px; padding: 16px 44px 16px 18px; background: rgba(10,18,26,.93); border: 1px solid rgba(217,196,140,.35); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: 0 20px 50px rgba(0,0,0,.5); color: #fff; font-family: 'Source Sans Pro', sans-serif; transition: transform .6s cubic-bezier(.2,.8,.2,1), opacity .6s; transform: translateY(30px); opacity: 0; }
      .mvp-pop.syns { transform: none; opacity: 1; }
      .mvp-pop.har-bild { padding-left: 132px; }
      .mvp-bild { position: absolute; left: 10px; bottom: 0; width: 112px; max-height: 160px; object-fit: contain; object-position: bottom; filter: drop-shadow(0 6px 14px rgba(0,0,0,.6)); }
      .mvp-bild.mvp-foto { left: 16px; bottom: 16px; width: 100px; height: 100px; object-fit: cover; object-position: top; border: 1px solid rgba(217,196,140,.45); filter: none; }
      .mvp-pop small { display: block; font: 700 10px/1 'Source Sans Pro', sans-serif; letter-spacing: .24em; text-transform: uppercase; color: #d9c48c; margin-bottom: 8px; }
      .mvp-pop a.mvp-namn { display: block; font: 600 24px/1.05 'Cormorant Garamond', serif; color: #fff; text-decoration: none; }
      .mvp-pop a.mvp-namn:hover { color: #d9c48c; }
      .mvp-pop .mvp-rad { display: block; margin-top: 8px; font-size: 14px; line-height: 1.3; color: rgba(255,255,255,.7); }
      .mvp-pop em { font-style: normal; display: inline-block; margin-right: 6px; padding: 3px 7px; background: #A68F55; color: #0A121A; font: 700 10px/1 'Source Sans Pro', sans-serif; letter-spacing: .16em; vertical-align: 1px; }
      .mvp-pop .mvp-stang { position: absolute; top: 4px; right: 4px; width: 36px; height: 36px; border: 0; background: none; color: rgba(255,255,255,.6); font-size: 22px; line-height: 1; cursor: pointer; }
      .mvp-pop .mvp-stang:hover { color: #fff; }
      @media (max-width: 600px) { .mvp-pop { left: 12px; right: 12px; bottom: 12px; width: auto; } }
      @media (prefers-reduced-motion: reduce) { .mvp-pop { transition: none; } }
    </style>`);
    const el = document.createElement("aside");
    el.className = "mvp-pop" + (bild ? " har-bild" : "");
    el.setAttribute("aria-label", "Matchens MVP");
    el.innerHTML = `${bild}<button type="button" class="mvp-stang" aria-label="Stäng">×</button>
      <small>Matchens MVP</small>
      <a class="mvp-namn" href="./spelare.html?id=${encodeURIComponent(s.id)}">${esc(s.namn)}</a>
      <span class="mvp-rad"><em>${skylt}</em>mot ${esc(m.motstandare)}${res}</span>`;
    el.querySelector(".mvp-stang").onclick = () => { spara(m.id); el.classList.remove("syns"); setTimeout(() => el.remove(), 600); };
    document.body.appendChild(el);
    setTimeout(() => el.classList.add("syns"), 1200);
  }).catch(() => {});
})();
