// Trophy Room på startsidan. Troféerna läggs till och ändras i admin (Startsidan → Trophy Room)
// och sparas i data.json under "trofeer". Finns inga där visas de som står i index.html.
(function () {
  const rad = document.querySelector("#trofeer .tm-rad");
  if (!rad) return;
  const RED = window.parent !== window && /[?&]redigera\b/.test(location.search);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ren = el => el ? el.textContent.replace(/\s+/g, " ").replace("→", "").trim() : "";
  const ikon = (rad.querySelector(".tm-topp svg") || {}).outerHTML || "";

  // det som står i index.html från början
  const STD = [...rad.children].map(d => {
    const a = d.querySelector("a[href]");
    return { ar: ren(d.querySelector(".tm-topp span")), titel: ren(d.querySelector("h3")), text: ren(d.querySelector("p")), lank: a ? a.getAttribute("href") : "", lanktext: a ? ren(a) : "" };
  });

  function rita(lista) {
    rad.innerHTML = lista.map(t => {
      const lank = /^https?:\/\//i.test(t.lank || "") ? t.lank : "";
      return `<div>
        <div class="tm-topp">${ikon}<span>${esc(t.ar)}</span></div>
        <h3 class="font-cormorant text-[20px] uppercase text-[#A68F55] mb-2">${esc(t.titel)}</h3>
        ${t.text ? `<p class="font-source leading-relaxed">${esc(t.text)}</p>` : ""}
        ${lank ? `<a href="${esc(lank)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 mt-3 text-sm font-semibold text-[#A68F55] hover:text-[#8C773F] transition">${esc(t.lanktext || "Läs mer")} <span class="text-lg leading-none">→</span></a>` : ""}
      </div>`;
    }).join("");
  }

  if (!RED) {
    window.FIUME_DATA = window.FIUME_DATA || fetch("./src/data/data.json?ts=" + Date.now()).then(r => r.json());
    window.FIUME_DATA.then(d => { if (Array.isArray(d.trofeer) && d.trofeer.length) rita(d.trofeer); }).catch(() => {});
    return;
  }
  addEventListener("message", e => {
    if (e.origin !== location.origin) return;
    const m = e.data || {};
    if (m.typ !== "trofeer-visa") return;
    rita(m.lista && m.lista.length ? m.lista : STD);
    const el = m.markera != null && rad.children[m.markera];
    if (el) {
      el.style.outline = "2px solid #A68F55"; el.style.outlineOffset = "10px";
      if (m.ga) scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - 200), behavior: "smooth" });
    }
  });
  parent.postMessage({ typ: "trofeer-redo", std: STD }, location.origin);
})();
