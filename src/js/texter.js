// Texter på startsidan som går att ändra i admin (fliken Startsidan).
// Elementen är märkta med data-t="nyckel" i index.html; ändrade texter sparas i data.json under "texter".
// Är en text tom i admin visas originaltexten från index.html.
(function () {
  const RED = window.parent !== window && /[?&]redigera\b/.test(location.search);

  const fyll = texter => {
    document.querySelectorAll("[data-t]").forEach(el => {
      if (!el.dataset.orig) el.dataset.orig = el.textContent.replace(/\s+/g, " ").trim();
      const v = texter[el.dataset.t];
      const ny = typeof v === "string" && v.trim() ? v.trim() : el.dataset.orig;
      if (el.textContent.replace(/\s+/g, " ").trim() !== ny && document.activeElement !== el) el.textContent = ny;
    });
  };

  if (!RED) {
    window.FIUME_DATA = window.FIUME_DATA || fetch("./src/data/data.json?ts=" + Date.now()).then(r => r.json());
    window.FIUME_DATA.then(d => fyll(d.texter || {})).catch(() => {});
    return;
  }

  // ---- Redigeringsläge: sidan visas i admin och texterna går att skriva i direkt ----
  document.head.insertAdjacentHTML("beforeend", `<style>
    [data-t] { outline: 1px dashed rgba(166,143,85,.7); outline-offset: 4px; cursor: text; }
    [data-t]:hover { outline-color: #A68F55; }
    [data-t]:focus { outline: 2px solid #A68F55; background: rgba(166,143,85,.10); }
  </style>`);
  document.querySelectorAll("[data-t]").forEach(el => {
    el.textContent = el.textContent.replace(/\s+/g, " ").trim();   // ta bort radbrytningar/indrag från HTML-koden
    el.setAttribute("contenteditable", "plaintext-only");
    el.spellcheck = false;
    el.addEventListener("input", () => parent.postMessage({ typ: "text-andring", nyckel: el.dataset.t, varde: el.textContent.replace(/\s+/g, " ").trim() }, location.origin));
    el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); el.blur(); } });
  });
  // länkar ska inte leda bort från sidan medan man redigerar
  document.addEventListener("click", e => { if (e.target.closest("a")) e.preventDefault(); }, true);

  addEventListener("message", e => {
    if (e.origin !== location.origin) return;
    const m = e.data || {};
    if (m.typ === "texter-visa") fyll(m.texter || {});
    if (m.typ === "ga-till") {
      const el = document.querySelector(`[data-t="${m.id}"]`) || document.getElementById(m.id);
      if (el) { const y = el.getBoundingClientRect().top + scrollY - (m.id === "hero" ? 0 : m.id === "trofeer" ? 60 : 140); scrollTo({ top: Math.max(0, y), behavior: "smooth" }); }
    }
  });
  parent.postMessage({ typ: "texter-redo" }, location.origin);
})();
