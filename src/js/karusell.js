// Lagkarusellen: byggs från src/data/spelare.json (de som inte slutat).
// Varje spelare visas som tröjan bakifrån med namn och nummer – samma som i profilen.
// Har spelaren en egen karusellbild (fältet "karusellBild") visas den i stället, t.ex. målvakten.
(function () {
  const wrap = document.querySelector(".laget-swiper .swiper-wrapper");
  if (!wrap) return;
  const RYGG = "./assets/spelare-rygg-fri.webp", SKUGGA = "./assets/spelare-rygg-skugga.webp";
  const ORDNING = { "Målvakt": 0, "Försvarare": 1, "Mittfältare": 2, "Anfallare": 3 };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let n = 0;
  const troja = s => {
    const u = "k" + (n++), efter = (s.namn.trim().split(" ").pop() || "").toUpperCase(), nr = s.nummer ? String(s.nummer) : "";
    const fs = efter.length > 10 ? 28 : efter.length > 7 ? 34 : 40;
    return `<svg class="player-img karusell-troja" viewBox="20 15 624 690" preserveAspectRatio="xMidYMax meet" data-player="${esc(s.namn)}" data-id="${esc(s.id)}" data-position="${esc(s.position)}" role="img" aria-label="${esc(s.namn)}, nummer ${nr}">
      <defs><mask id="${u}" maskUnits="userSpaceOnUse" x="0" y="0" width="664" height="1010"><rect width="664" height="1010" fill="#000"/>
        <g fill="#fff" font-family="'Oswald','Source Sans Pro',Arial,sans-serif" text-anchor="middle">
          <text x="334" y="338" font-weight="500" font-size="${fs}" letter-spacing="7">${esc(efter)}</text>
          ${nr ? `<text x="334" y="565" font-weight="600" font-size="230" letter-spacing="2">${nr}</text>` : ""}
        </g></mask></defs>
      <image href="${RYGG}" width="664" height="1010"/>
      <g mask="url(#${u})"><rect width="664" height="1010" fill="#fff" opacity=".96"/><image href="${SKUGGA}" width="664" height="1010" style="mix-blend-mode:multiply"/></g>
    </svg>`;
  };
  const bild = s => `<img src="${esc(s.karusellBild)}" alt="${esc(s.namn)}, ${esc(s.position.toLowerCase())}" class="player-img karusell-foto" data-player="${esc(s.namn)}" data-id="${esc(s.id)}" data-position="${esc(s.position)}" />`;

  fetch("./src/data/spelare.json").then(r => r.json()).then(d => {
    const alla = (Array.isArray(d) ? d : (d.spelare || [])).filter(s => !s.slutat);
    alla.sort((a, b) => (ORDNING[a.position] ?? 9) - (ORDNING[b.position] ?? 9) || (a.nummer ?? 99) - (b.nummer ?? 99));
    wrap.innerHTML = alla.map(s => `<div class="swiper-slide karusell-slide">${s.karusellBild ? bild(s) : troja(s)}</div>`).join("");
    document.dispatchEvent(new CustomEvent("karusell-klar"));
  }).catch(() => document.dispatchEvent(new CustomEvent("karusell-klar")));
})();
