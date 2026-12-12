// Skytteliga och assistliga under Tabellen på startsidan.
// Har säsongen statistik inlagd under Spelare → Säsongsstatistik i admin (spelare.json → statistik[år]) används den.
// Annars räknas listorna automatiskt från matchprotokollen (data.json → matcher[].protokoll).
// Flikarna visas bara för säsonger som har minst ett ifyllt protokoll.
(function () {
  const flikar = document.getElementById("lf-flikar");
  if (!flikar) return;
  const paneler = [...document.querySelectorAll("#tabellen .lf-panel")];
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const boll = '<svg class="lf-boll" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#A68F55"/><path fill="#0A121A" d="M12 6.5l4.3 3.1-1.6 5h-5.4l-1.6-5z"/></svg>';
  const visaFlik = p => {
    flikar.querySelectorAll("button").forEach(b => b.classList.toggle("vald", b.dataset.p === p));
    paneler.forEach(x => x.classList.toggle("vald", x.dataset.p === p));
  };
  flikar.addEventListener("click", e => { const b = e.target.closest("button"); if (b) visaFlik(b.dataset.p); });

  const ts = "?ts=" + Date.now();
  Promise.all([
    fetch("./src/data/data.json" + ts).then(r => r.json()),
    fetch("./src/data/spelare.json" + ts).then(r => r.json())
  ]).then(([data, sp]) => {
    const spelare = {}; (sp.spelare || []).forEach(s => spelare[s.id] = s);
    const STAT = sp.statistik || {};
    const matcher = (data.matcher || []).filter(m => m.spelad && m.protokoll);

    const lista = (ar, nyckel) => {
      if (STAT[ar]) return STAT[ar].map(r => ({ id: r.id, m: +r.matcher || 0, v: +r[nyckel] || 0 })).filter(x => x.v > 0 && spelare[x.id])
        .sort((a, b) => b.v - a.v || a.m - b.m || spelare[a.id].namn.localeCompare(spelare[b.id].namn, "sv")).slice(0, 5);
      const sum = {};
      matcher.filter(m => String(m.datum || "").startsWith(String(ar))).forEach(m => {
        const p = m.protokoll;
        (p.spelade || []).forEach(id => { (sum[id] = sum[id] || { id, m: 0, v: 0 }).m++; });
        Object.entries(p[nyckel] || {}).forEach(([id, n]) => { (sum[id] = sum[id] || { id, m: 0, v: 0 }).v += +n || 0; });
      });
      return Object.values(sum).filter(x => x.v > 0 && spelare[x.id])
        .sort((a, b) => b.v - a.v || a.m - b.m || spelare[a.id].namn.localeCompare(spelare[b.id].namn, "sv")).slice(0, 5);
    };
    const html = (l, ar, vad) => {
      if (!l.length) return `<p class="lf-tom">Inga ${vad} inlagda för ${ar} än.</p>`;
      let plats = 0;
      return `<ul class="lf-lista">${l.map((x, i) => {
        if (i === 0 || x.v !== l[i - 1].v) plats = i + 1;
        const s = spelare[x.id];
        return `<li><a class="lf-rad${plats === 1 ? " etta" : ""}" href="./spelare.html?id=${encodeURIComponent(x.id)}">
          <span class="lf-plats">${plats}</span>
          <span class="lf-nr">${s.nummer ?? ""}</span>
          <span class="lf-namn">${esc(s.namn)}${plats === 1 ? boll : ""}<small>${x.m} ${x.m === 1 ? "match" : "matcher"}</small></span>
          <span class="lf-stapel"><i style="width:${Math.round(x.v / l[0].v * 100)}%;animation-delay:${i * 80}ms"></i></span>
          <span class="lf-tal">${x.v}</span></a></li>`;
      }).join("")}</ul><p class="lf-fot">${STAT[ar] ? `Säsongsstatistik ${ar}.` : `Räknas från matchprotokollen ${ar}.`}</p>`;
    };
    const rita = ar => {
      const harProt = !!STAT[ar] || matcher.some(m => String(m.datum || "").startsWith(String(ar)));
      flikar.hidden = !harProt;
      if (!harProt) { visaFlik("tabell"); return; }
      document.getElementById("lf-mal").innerHTML = html(lista(ar, "mal"), ar, "mål");
      document.getElementById("lf-ass").innerHTML = html(lista(ar, "assist"), ar, "assist");
    };
    rita(data.aktivSasong || new Date().getFullYear());
    // följ säsongsväljaren bredvid rubriken
    document.getElementById("sasong-val")?.addEventListener("click", e => { const b = e.target.closest("button[data-ar]"); if (b) rita(b.dataset.ar); });
  }).catch(() => {});
})();
