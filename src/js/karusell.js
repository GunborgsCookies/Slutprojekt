// Lagkarusellen: byggs från src/data/spelare.json (de som inte slutat).
// Utespelarna visas bakifrån upp till midjan med namn och nummer på tröjan. Sju olika modeller
// (assets/modeller) fördelas så att grannar aldrig är samma kille. Fältet "modell" (1–7) i
// spelare.json låser en viss modell för en spelare. Har spelaren "karusellBild" visas den i stället (målvakten).
(function () {
  const wrap = document.querySelector(".laget-swiper .swiper-wrapper");
  if (!wrap) return;
  // [bredd, höjd, tröjans mitt x, kragens y, midjans y] per modell
  const MOD = [[248,716,121,105,340],[266,709,129,100,335],[241,705,105,95,330],[271,705,147,97,332],[246,705,110,102,337],[225,715,97,103,338],[272,700,136,96,331]];
  const ORDNING = { "Målvakt": 0, "Försvarare": 1, "Mittfältare": 2, "Anfallare": 3 };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let n = 0;
  const troja = (s, mi) => {
    const [w, h, cx, kr, midja] = MOD[mi], u = "kt" + (n++);
    const efter = (s.namn.trim().split(" ").pop() || "").toUpperCase(), nr = s.nummer ? String(s.nummer) : "";
    const fs = efter.length > 9 ? 11 : efter.length > 7 ? 13 : 15;
    const m = `./assets/modeller/m${mi + 1}.webp`, sk = `./assets/modeller/s${mi + 1}.webp`;
    return `<svg class="player-img karusell-troja" viewBox="0 0 ${w} ${midja}" preserveAspectRatio="xMidYMax meet" data-player="${esc(s.namn)}" data-id="${esc(s.id)}" data-position="${esc(s.position)}" role="img" aria-label="${esc(s.namn)}${nr ? ", nummer " + nr : ""}">
      <defs><mask id="${u}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#000"/>
        <g fill="#fff" font-family="'Oswald','Source Sans Pro',Arial,sans-serif" text-anchor="middle">
          <text x="${cx}" y="${kr + 52}" font-weight="500" font-size="${fs}" letter-spacing="2">${esc(efter)}</text>
          ${nr ? `<text x="${cx}" y="${kr + 150}" font-weight="600" font-size="78">${nr}</text>` : ""}
        </g></mask></defs>
      <image href="${m}" width="${w}" height="${h}"/>
      <g mask="url(#${u})"><rect width="${w}" height="${h}" fill="#fff" opacity=".95"/><image href="${sk}" width="${w}" height="${h}" style="mix-blend-mode:multiply"/></g>
    </svg>`;
  };
  const bild = s => `<img src="${esc(s.karusellBild)}" alt="${esc(s.namn)}, ${esc(s.position.toLowerCase())}" class="player-img karusell-foto" data-player="${esc(s.namn)}" data-id="${esc(s.id)}" data-position="${esc(s.position)}" />`;

  fetch("./src/data/spelare.json", { cache: "no-cache" }).then(r => r.json()).then(d => {
    const alla = (Array.isArray(d) ? d : (d.spelare || [])).filter(s => !s.slutat);
    alla.sort((a, b) => (ORDNING[a.position] ?? 9) - (ORDNING[b.position] ?? 9) || (b.karusellBild ? 1 : 0) - (a.karusellBild ? 1 : 0) || (a.nummer ?? 99) - (b.nummer ?? 99));
    let i = 0;
    wrap.innerHTML = alla.map(s => {
      const mi = s.modell >= 1 && s.modell <= MOD.length ? s.modell - 1 : (i++ % MOD.length);
      return `<div class="swiper-slide karusell-slide">${s.karusellBild ? bild(s) : troja(s, mi)}</div>`;
    }).join("");
    document.dispatchEvent(new CustomEvent("karusell-klar"));
  }).catch(() => document.dispatchEvent(new CustomEvent("karusell-klar")));
})();
