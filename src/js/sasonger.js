// Diskret säsongsväljare vid tabellen. 2026 = tabellen som står i HTML:en, äldre år läses från historik.json.
(function () {
  const sek = document.getElementById("tabellen");
  const rad = document.getElementById("sasong-val");
  const tbody = sek && sek.querySelector("tbody");
  if (!rad || !tbody) return;
  const rubrikAr = document.getElementById("tabell-ar");
  const info = document.getElementById("sasong-info");
  const original = tbody.innerHTML;
  const NU = 2026;

  fetch("./src/data/historik.json").then(r => r.json()).then(data => {
    const sasonger = data.sasonger.filter(s => Array.isArray(s.tabell)).sort((a, b) => b.ar - a.ar);
    const ar = [NU, ...sasonger.map(s => s.ar)];
    rad.innerHTML = ar.map(a => `<button type="button" data-ar="${a}" class="${a === NU ? "vald" : ""}">${a}</button>`).join("");
    const nu = data.sasonger.find(x => x.ar === NU);
    const visaNu = () => {
      tbody.innerHTML = original;
      [...tbody.rows].forEach(tr => { if (/fiumelago/i.test(tr.textContent)) tr.classList.add("sasong-vi"); });
      info.textContent = nu ? `${nu.division} · ${nu.serie} · Fiumelago ${nu.placering}:a av ${nu.antal_lag}` : "";
    };
    visaNu();

    rad.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      rad.querySelectorAll("button").forEach(x => x.classList.toggle("vald", x === b));
      const valt = +b.dataset.ar;
      rubrikAr.textContent = valt;
      if (valt === NU) { visaNu(); return; }
      const s = sasonger.find(x => x.ar === valt);
      tbody.innerHTML = s.tabell.map((t, i) => {
        const vi = /fiumelago/i.test(t.lag);
        const bg = vi ? "sasong-vi" : (i % 2 ? "bg-[#f2f2f2]" : "bg-white");
        const logga = vi ? `<img src="./assets/fiumelago_logotyp.png" alt="" class="h-5 w-5" />` : `<span class="sasong-tom"></span>`;
        const ms = t.malskillnad > 0 ? "+" + t.malskillnad : t.malskillnad;
        return `<tr class="${bg}">
          <td class="py-3 px-2">${t.placering}</td>
          <td class="flex items-center gap-2 py-3 px-2">${logga}${t.lag}</td>
          <td class="py-3 px-2">${t.matcher}</td><td class="py-3 px-2">${t.vinster}</td><td class="py-3 px-2">${t.oavgjorda}</td>
          <td class="py-3 px-2">${t.forluster}</td><td class="py-3 px-2">${t.gjorda}</td><td class="py-3 px-2">${t["insläppta"]}</td>
          <td class="py-3 px-2">${ms}</td><td class="py-3 px-2">${t.poang}</td></tr>`;
      }).join("");
      info.textContent = `${s.division} · ${s.serie} · Fiumelago ${s.placering}:a av ${s.antal_lag}`;
    });
  }).catch(() => { rad.style.display = "none"; });
})();
