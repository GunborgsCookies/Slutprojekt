// Nyhetskorten på startsidan byggs från src/data/nyheter.json (redigeras i admin under Nyheter).
// "Läs mer" går till nyhetens egen sida (nyhet.html?id=…) eller till nyhetens länk om den har en.
(function () {
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const starta = () => new Swiper(".nyhets-swiper", {
    slidesPerView: 1, spaceBetween: 30,
    navigation: { nextEl: ".nyheter-next", prevEl: ".nyheter-prev" },
    pagination: { el: ".nyheter-pagination", clickable: true },
    breakpoints: { 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
  });
  document.addEventListener("DOMContentLoaded", () => {
    const wrap = document.querySelector(".nyhets-swiper .swiper-wrapper");
    if (!wrap) return;
    fetch("./src/data/nyheter.json", { cache: "no-cache" }).then(r => r.json()).then(d => {
      const lista = (d.nyheter || []).filter(n => !n.dold);
      if (lista.length) wrap.innerHTML = lista.map(n => {
        const href = n.lank || `./nyhet.html?id=${encodeURIComponent(n.id)}`;
        return `<div class="swiper-slide nyhet-kort bg-[#f2f2f2] p-5 flex flex-col text-black">
          ${n.bild ? `<img src="${esc(n.bild)}" alt="" class="w-full h-[248px] object-cover mb-5" style="object-position:${esc(n.bildPos || "center")}" loading="lazy" />` : ""}
          <div class="flex flex-col justify-between flex-1 overflow-hidden">
            <div>
              ${n.kategori ? `<p class="nyhet-kat">${esc(n.kategori)}</p>` : ""}
              <h3 class="text-lg font-cormorant text-[#A68F55] font-semibold leading-tight line-clamp-2 mb-2">${esc(n.rubrik)}</h3>
              <p class="text-sm font-source leading-relaxed line-clamp-3 mb-4">${esc(n.ingress)}</p>
            </div>
            <a href="${esc(href)}" class="text-sm font-source hover:text-[#A68F55]">Läs mer ></a>
          </div>
        </div>`;
      }).join("");
    }).catch(() => {}).finally(starta);
  });
})();
