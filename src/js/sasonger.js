// Tabellen på startsidan.
// Aktiv säsong (väljs i admin) hämtas live från Korpen om serien är angiven i admin – annars den sparade tabellen.
// Äldre säsonger läses från historik.json. Säsongsväljaren ligger diskret bredvid rubriken.
(function () {
  const sek = document.getElementById("tabellen");
  const rad = document.getElementById("sasong-val");
  const tbody = sek && sek.querySelector("tbody");
  if (!rad || !tbody) return;
  const rubrikAr = document.getElementById("tabell-ar");
  const info = document.getElementById("sasong-info");
  const original = tbody.innerHTML;          // tabellen som står i HTML:en (2026) – sista reserv
  const ORIGINAL_AR = 2026;
  const ts = "?ts=" + Date.now();

  const radHtml = (t, i, logga) => {
    const vi = /fiumelago/i.test(t.lag);
    const bg = vi ? "sasong-vi" : (i % 2 ? "bg-[#f2f2f2]" : "bg-white");
    const ms = t.malskillnad > 0 ? "+" + t.malskillnad : t.malskillnad;
    return `<tr class="${bg}">
      <td class="py-3 px-2">${t.placering}</td>
      <td class="flex items-center gap-2 py-3 px-2">${logga ? `<img src="${logga}" alt="" class="h-5 w-5" style="object-fit:contain" />` : `<span class="sasong-tom"></span>`}${t.lag}</td>
      <td class="py-3 px-2">${t.matcher}</td><td class="py-3 px-2">${t.vinster}</td><td class="py-3 px-2">${t.oavgjorda}</td>
      <td class="py-3 px-2">${t.forluster}</td><td class="py-3 px-2">${t.gjorda}</td><td class="py-3 px-2">${t["insläppta"]}</td>
      <td class="py-3 px-2">${ms}</td><td class="py-3 px-2">${t.poang}</td></tr>`;
  };

  Promise.all([
    fetch("./src/data/historik.json" + ts).then(r => r.json()).catch(() => ({ sasonger: [] })),
    fetch("./src/data/data.json" + ts).then(r => r.json()).catch(() => ({}))
  ]).then(([hist, data]) => {
    const NU = +(data.aktivSasong || ORIGINAL_AR);
    const division = (data.divisioner || {})[NU] || "";
    // lagens loggor: från våra egna matcher (sparade på sajten), aldrig Korpens stora originalbilder
    const loggor = {}; (data.matcher || []).forEach(m => { if (m.logga) loggor[m.motstandare.trim().toLowerCase()] = m.logga; });
    const loggaFor = lag => /fiumelago/i.test(lag) ? "./assets/fiumelago_logotyp.png" : loggor[lag.trim().toLowerCase()] || null;
    const ritaRader = rader => { tbody.innerHTML = rader.map((t, i) => radHtml(t, i, loggaFor(t.lag))).join(""); };
    const placText = rader => { const f = rader.find(t => /fiumelago/i.test(t.lag)); return f ? `Fiumelago ${f.placering}:a av ${rader.length}` : ""; };

    const sasonger = hist.sasonger.filter(s => Array.isArray(s.tabell) && s.ar !== NU).sort((a, b) => b.ar - a.ar);
    const ar = [NU, ...sasonger.map(s => s.ar)];
    rad.innerHTML = ar.map(a => `<button type="button" data-ar="${a}" class="${a === NU ? "vald" : ""}">${a}</button>`).join("");
    rubrikAr.textContent = NU;

    let liveRader = null;
    const sparad = (data.tabeller || {})[NU];
    const visaNu = () => {
      rubrikAr.textContent = NU;
      if (liveRader) { ritaRader(liveRader); info.textContent = [division, placText(liveRader), "Källa: Korpen Stockholm"].filter(Boolean).join(" · "); return; }
      if (sparad && sparad.rader) { ritaRader(sparad.rader); info.textContent = [division, placText(sparad.rader), `sparad ${sparad.datum}`].filter(Boolean).join(" · "); return; }
      if (NU === ORIGINAL_AR) {
        tbody.innerHTML = original;
        [...tbody.rows].forEach(tr => { if (/fiumelago/i.test(tr.textContent)) tr.classList.add("sasong-vi"); });
        const nu = hist.sasonger.find(x => x.ar === NU && Array.isArray(x.tabell));
        info.textContent = nu ? `${nu.division} · ${nu.serie} · Fiumelago ${nu.placering}:a av ${nu.antal_lag}` : division;
        return;
      }
      tbody.innerHTML = `<tr class="bg-white"><td colspan="10" class="py-6 px-2" style="text-align:center;color:#6b7480">Tabellen för ${NU} kommer när serien har börjat.</td></tr>`;
      info.textContent = division;
    };
    visaNu();

    // live från Korpen
    const serie = window.Korpen && Korpen.serieId((data.korpen || {})[NU]);
    if (serie) {
      Korpen.hamta(serie).then(k => {
        if (Korpen.oklara(k)) throw new Error("walk over eller oklart resultat");   // då litar vi hellre på den sparade tabellen
        const rader = Korpen.tabell(k);
        if (!rader.some(r => r.matcher > 0) && (sparad || NU === ORIGINAL_AR)) return;   // inga spelade matcher än
        liveRader = rader;
        if (rad.querySelector("button.vald")?.dataset.ar == NU) visaNu();
      }).catch(() => {});
    }

    rad.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      rad.querySelectorAll("button").forEach(x => x.classList.toggle("vald", x === b));
      const valt = +b.dataset.ar;
      if (valt === NU) { visaNu(); return; }
      rubrikAr.textContent = valt;
      const s = sasonger.find(x => x.ar === valt);
      tbody.innerHTML = s.tabell.map((t, i) => radHtml(t, i, /fiumelago/i.test(t.lag) ? "./assets/fiumelago_logotyp.png" : null)).join("");
      info.textContent = `${s.division} · ${s.serie} · Fiumelago ${s.placering}:a av ${s.antal_lag}`;
    });
  }).catch(() => { rad.style.display = "none"; });
})();
