// Lagkarusellen: byggs från src/data/spelare.json (de som inte slutat).
// Utespelarna visas som matchtröjan bakifrån med namn och nummer – samma tröja som i profilen.
// Har spelaren "trojaBild" används den tröjan (målvaktströjan, väljs i admin). Målvakten med flest matcher i mål står först. Har spelaren "karusellBild" visas den bilden i stället.
(function () {
  const wrap = document.querySelector(".laget-swiper .swiper-wrapper");
  if (!wrap) return;
  const ORDNING = { "Målvakt": 0, "Försvarare": 1, "Mittfältare": 2, "Anfallare": 3 };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let n = 0;
  // matchtröjan bakifrån (samma som i profilen), namn och nummer trycks på
  const troja = s => {
    const tex = s.trojaBild || "./assets/troja.webp", skugga = tex.replace(/\.webp$/, "-skugga.webp");
    const u = "kt" + (n++), efter = (s.namn.trim().split(" ").pop() || "").toUpperCase(), nr = s.nummer ? String(s.nummer) : "";
    const fs = efter.length > 9 ? 52 : 62;
    return `<svg class="player-img karusell-troja" viewBox="0 0 1199 1312" data-player="${esc(s.namn)}" data-id="${esc(s.id)}" data-position="${esc(s.position)}" role="img" aria-label="${esc(s.namn)}${nr ? ", nummer " + nr : ""}">
      <defs><mask id="${u}" maskUnits="userSpaceOnUse" x="0" y="0" width="1199" height="1312"><rect width="1199" height="1312" fill="#000"/>
        <g fill="#fff" font-family="'Oswald','Source Sans Pro',Arial,sans-serif" text-anchor="middle">
          <text x="606" y="340" font-weight="500" font-size="${fs}" letter-spacing="10">${esc(efter)}</text>
          ${nr ? `<text x="606" y="830" font-weight="600" font-size="420">${nr}</text>` : ""}
        </g></mask></defs>
      <image href="${esc(tex)}" width="1199" height="1312"/>
      <g mask="url(#${u})"><rect width="1199" height="1312" fill="#fff" opacity=".96"/><image href="${esc(skugga)}" width="1199" height="1312" style="mix-blend-mode:multiply"/></g>
    </svg>`;
  };
  const bild = s => `<img src="${esc(s.karusellBild)}" alt="${esc(s.namn)}, ${esc(s.position.toLowerCase())}" class="player-img karusell-foto" data-player="${esc(s.namn)}" data-id="${esc(s.id)}" data-position="${esc(s.position)}" />`;

  fetch("./src/data/spelare.json", { cache: "no-cache" }).then(r => r.json()).then(d => {
    const alla = (Array.isArray(d) ? d : (d.spelare || [])).filter(s => !s.slutat);
    alla.sort((a, b) => (ORDNING[a.position] ?? 9) - (ORDNING[b.position] ?? 9) || (b.karusellBild ? 1 : 0) - (a.karusellBild ? 1 : 0) || (a.position === "Målvakt" ? (b.matcherSomMalvakt || 0) - (a.matcherSomMalvakt || 0) : 0) || (a.nummer ?? 99) - (b.nummer ?? 99));
    wrap.innerHTML = alla.map(s => `<div class="swiper-slide karusell-slide">${s.karusellBild ? bild(s) : troja(s)}</div>`).join("");
    document.dispatchEvent(new CustomEvent("karusell-klar"));
  }).catch(() => document.dispatchEvent(new CustomEvent("karusell-klar")));
})();
