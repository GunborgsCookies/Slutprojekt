// Tidslinje under Historia. Håll muspekaren över (dator) eller tryck på (mobil) ett årtal för att se rutan.
// Åren läggs till och ändras i admin (Startsidan → Historia) och sparas i data.json under "tidslinje".
// Listan nedan visas bara om data.json inte har någon tidslinje ännu.
// div = 1–4 (staplar, fler fyllda = högre division), plac = "7:a av 8", pokal = guldprick + pokal i rutan. Senaste året markeras som "nu".
const TL_STD = [
  { ar: 2008, titel: "Starten", text: "Fiumelago föds på gruset. Ett gäng vänner och stora drömmar.", bild: "./assets/Lagfoto2008.jpg" },
  { ar: 2011, titel: "Nya ansikten", text: "P. Kenney, R. Hansson och S. Söder gör sina första matcher i tröjan." },
  { ar: 2012, titel: "Nära guld", text: "Med i kampen om seriesegern ända till sista omgången." },
  { ar: 2013, titel: "Topplag på grus", text: "Slåss om toppen med Buddha BK och Lugano FC.", div: 4 },
  { ar: 2014, titel: "Seriesegrare", text: "Seriesegrare efter en rysare mot derbyrivalen Lugano FC. Samma år vinst i Hoyzer Cup.", div: 3, plac: "1:a", pokal: true },
  { ar: 2015, titel: "Uppflyttning", text: "Uppflyttning till division 1. Vinst i Sportfixaren Cup 10 oktober.", div: 2, pokal: true },
  { ar: 2016, titel: "Division 1", text: "Debut i division 1. Kontraktet säkras i sista omgången mot seriesegrarna Buddha BK.", div: 1 },
  { ar: 2017, titel: "Division 1", text: "Tuff säsong i högsta serien – sist och nedflyttning.", div: 1, plac: "8:a av 8" },
  { ar: 2018, titel: "Comeback", text: "Vänder 0–1 till 4–2 i premiären mot LV United." },
  { ar: 2019, titel: "Division 4", text: "Första säsongen i Korpens nya system.", div: 4, plac: "5:a av 7" },
  { ar: 2020, titel: "Division 4", text: "Pandemiår och halv säsong – men vi spelade.", div: 4, plac: "4:a av 8" },
  { ar: 2021, titel: "Division 4", text: "Fem vinster i Division 4.", div: 4, plac: "6:a av 8" },
  { ar: 2022, titel: "Division 3", text: "Upp i Division 3.", div: 3, plac: "6:a av 7" },
  { ar: 2023, titel: "Division 2", text: "Uppe i Division 2.", div: 2, plac: "7:a av 8" },
  { ar: 2024, titel: "Division 2", text: "En poäng på hela säsongen. Vi kom tillbaka ändå.", div: 2, plac: "7:a av 7" },
  { ar: 2025, titel: "Division 4", text: "Omstart – fem vinster och klättring igen.", div: 4, plac: "5:a av 7" },
  { ar: 2026, titel: "Division 3", text: "Mathias Eidehall årets spelare – igen.", div: 3, plac: "7:a av 8" },
];

(function () {
  const rot = document.getElementById("tidslinje");
  if (!rot) return;
  const RED = window.parent !== window && /[?&]redigera\b/.test(location.search);
  const spar = rot.querySelector(".tl-spar");
  const ruta = rot.querySelector(".tl-ruta");
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pokal = `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path fill="currentColor" d="M14 6h20v4h7v5c0 5.5-3.9 9.9-9.1 10.8A10.9 10.9 0 0 1 26 31.7V36h6v6H16v-6h6v-4.3a10.9 10.9 0 0 1-5.9-5.9C10.9 24.9 7 20.5 7 15v-5h7V6Zm0 8h-3v1c0 3 1.7 5.5 4.2 6.6-.8-1.9-1.2-3.9-1.2-6.1V14Zm20 0v1.5c0 2.2-.4 4.2-1.2 6.1 2.5-1.1 4.2-3.6 4.2-6.6v-1h-3Z"/></svg>`;
  const staplar = d => `<span class="tl-div" title="Division ${d}">${[4, 3, 2, 1].map(n => `<i class="${d <= n ? "on" : ""}"></i>`).join("")}</span>`;

  let H = {}, aktiv = null;
  function rita(lista) {
    H = {};
    (lista || []).forEach(h => { const ar = parseInt(h.ar, 10); if (ar > 1900 && ar < 2200) H[ar] = h; });
    const ar = Object.keys(H).map(Number).sort((a, b) => a - b);
    if (!ar.length) { spar.innerHTML = ""; return; }
    const forst = ar[0], sist = ar[ar.length - 1];
    let html = "";
    for (let a = forst; a <= sist; a++) {
      const h = H[a];
      html += h
        ? `<button class="tl-ar har${a === sist ? " nu" : ""}${h.pokal ? " pokal" : ""}" data-ar="${a}" aria-label="${a}: ${esc(h.titel)}"><span class="tl-prick"></span><span class="tl-tal">${a}</span></button>`
        : `<span class="tl-ar"><span class="tl-streck"></span><span class="tl-tal">${String(a).slice(2)}</span></span>`;
    }
    gom();
    spar.innerHTML = `<div class="tl-linje"></div>${html}`;
    spar.querySelectorAll(".tl-ar.har").forEach(k => {
      k.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") visa(k); });
      k.addEventListener("focus", () => visa(k));
      k.addEventListener("click", e => { e.stopPropagation(); visa(k); });   // stängs genom att trycka utanför
    });
  }

  function visa(knapp) {
    const ar = +knapp.dataset.ar, h = H[ar];
    if (!h) return;
    const div = parseInt(h.div, 10);
    ruta.innerHTML = `
      ${h.bild ? `<div class="tl-r-bild"><img src="${esc(h.bild)}" alt="${esc(h.titel)} ${ar}"></div>` : ""}
      ${h.pokal && !h.bild ? `<div class="tl-r-bild tl-r-ikon">${pokal}</div>` : ""}
      <div class="tl-r-text">
        <div class="tl-r-ar">${ar}</div>
        <div class="tl-r-rubrik"><h4>${esc(h.titel)}</h4>${div >= 1 && div <= 4 ? staplar(div) : ""}</div>
        ${h.plac ? `<div class="tl-r-plac">${esc(h.plac)}</div>` : ""}
        ${h.text ? `<p>${esc(h.text)}</p>` : ""}
      </div>`;
    // placera rutan ovanför årtalet, men håll den inom skärmen
    const rb = rot.getBoundingClientRect(), kb = knapp.getBoundingClientRect();
    ruta.classList.add("syns");
    const w = ruta.offsetWidth;
    let x = kb.left + kb.width / 2 - rb.left - w / 2;
    x = Math.max(8, Math.min(x, rb.width - w - 8));
    ruta.style.left = x + "px";
    ruta.style.setProperty("--pil", (kb.left + kb.width / 2 - rb.left - x) + "px");
    if (aktiv) aktiv.classList.remove("aktiv");
    aktiv = knapp; knapp.classList.add("aktiv");
  }
  function gom() { ruta.classList.remove("syns"); if (aktiv) aktiv.classList.remove("aktiv"); aktiv = null; }

  rita(TL_STD);
  if (!RED) {
    window.FIUME_DATA = window.FIUME_DATA || fetch("./src/data/data.json?ts=" + Date.now()).then(r => r.json());
    window.FIUME_DATA.then(d => { if (Array.isArray(d.tidslinje) && d.tidslinje.length) rita(d.tidslinje); }).catch(() => {});
  } else {
    // i admin: tidslinjen ritas om när något ändras, och året man redigerar visas
    addEventListener("message", e => {
      if (e.origin !== location.origin) return;
      const m = e.data || {};
      if (m.typ !== "tidslinje-visa") return;
      rita(m.lista && m.lista.length ? m.lista : TL_STD);
      rot.classList.add("tl-syns");
      if (m.ga) scrollTo({ top: Math.max(0, rot.getBoundingClientRect().top + scrollY - 260), behavior: "smooth" });
      const k = m.oppna && spar.querySelector(`[data-ar="${parseInt(m.oppna, 10)}"]`);
      if (k) { k.scrollIntoView({ block: "nearest", inline: "center" }); setTimeout(() => visa(k), m.ga ? 450 : 0); }
    });
    parent.postMessage({ typ: "tidslinje-redo", std: TL_STD }, location.origin);
  }

  rot.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !RED) gom(); });
  document.addEventListener("click", e => { if (!rot.contains(e.target)) gom(); });
  spar.addEventListener("scroll", () => { if (!RED) gom(); }, { passive: true });

  // linjen ritas ut när den syns
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { rot.classList.add("tl-syns"); o.disconnect(); } }, { threshold: 0.4 }).observe(rot);
})();
