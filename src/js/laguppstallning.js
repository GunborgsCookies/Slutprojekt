// Laguppställning: prickar på en ritad plan. Tryck/håll över en prick för namn och länk till profilen.
// Spelarna hämtas från src/data/spelare.json. Placeringen (x/y i %) styrs av LU_PLATS nedan,
// räknat på en stående plan där eget mål är nere (y=100) och anfall uppåt (y=0).
// 7-manna, 2–3–1 (laget kör med flygande byten – det här är grunduppställningen).
// Byt id:n här för att ändra vem som står var. Slutar någon fylls platsen av nästa i truppen på samma position.
const LU_START = {
  "Målvakt":    ["mattsson"],
  "Försvarare": ["patrik-kenney", "filip-jaatmaa"],
  "Mittfältare":["johan-bartoli", "mathias-eidehall", "richard-hansson"],
  "Anfallare":  ["viktor-kopcke"],
};
const LU_PLATS = {
  "Målvakt":    [[50, 89]],
  "Försvarare": [[30, 70], [70, 70]],
  "Mittfältare":[[17, 54], [50, 54], [83, 54]],
  "Anfallare":  [[50, 20]],
};

(function () {
  const rot = document.getElementById("lu");
  if (!rot) return;
  const plan = rot.querySelector(".lu-plan");
  const lista = rot.querySelector(".lu-lista");

  fetch("./src/data/spelare.json").then(r => r.json()).then(d => {
    const spelare = (Array.isArray(d) ? d : (d.spelare || Object.values(d)[0])).filter(s => !s.slutat);   // slutat = inte med i truppen
    const per = {};
    spelare.forEach(s => (per[s.position] ??= []).push(s));
    // målvakten saknar nummer i spelare.json – visa 1 som i den gamla uppställningen
    spelare.forEach(s => { if (s.nummer == null && s.position === "Målvakt") s.nummer = 1; });
    const efter = s => s.namn.split(" ").slice(-1)[0];
    const antal = {}; spelare.forEach(s => antal[efter(s)] = (antal[efter(s)] || 0) + 1);
    const kort = s => antal[efter(s)] > 1 ? s.namn[0] + ". " + efter(s) : efter(s);
    let html = "";
    const byId = Object.fromEntries(spelare.map(s => [s.id, s]));
    // vilka som står på planen: de som valts ovan och fortfarande är med i truppen,
    // och om någon slutat – nästa spelare på samma position (lägst nummer först)
    const pa = {};
    const tagna = new Set();
    Object.keys(LU_PLATS).forEach(pos => { pa[pos] = (LU_START[pos] || []).map(id => byId[id]).filter(Boolean); pa[pos].forEach(s => tagna.add(s.id)); });
    Object.entries(LU_PLATS).forEach(([pos, platser]) => {
      const reserv = (per[pos] || []).filter(s => !tagna.has(s.id)).sort((a, b) => (a.nummer ?? 99) - (b.nummer ?? 99));
      while (pa[pos].length < platser.length && reserv.length) { const s = reserv.shift(); pa[pos].push(s); tagna.add(s.id); }
    });
    const startId = tagna;
    Object.entries(LU_PLATS).forEach(([pos, platser]) => {
      const rad = pa[pos], n = rad.length;
      rad.forEach((s, i) => {
        // färre spelare än platser: sprid dem jämnt och centrerat på samma rad
        let [x, y] = platser[i % platser.length];
        if (n < platser.length) { const xs = platser.map(p => p[0]), a = Math.min(...xs), b = Math.max(...xs); x = n === 1 ? 50 : Math.round(a + (b - a) * i / (n - 1)); }
        const roll = s.roll ? (/assist/i.test(s.roll) ? "A" : "C") : "";
        html += `
          <div class="lu-spelare ${x < 30 ? "m-v" : x > 70 ? "m-h" : ""} ${100 - y < 30 ? "d-v" : 100 - y > 70 ? "d-h" : ""} ${y > 60 ? "m-upp" : ""} ${x > 60 ? "d-upp" : ""}" style="--x:${x};--y:${y}">
            <button class="lu-prick" aria-expanded="false" aria-label="${s.namn}, ${pos}">
              <span class="lu-nr">${s.nummer ?? "–"}</span>${roll ? `<span class="lu-roll">${roll}</span>` : ""}
            </button>
            <span class="lu-namn">${kort(s)}</span>
            <div class="lu-ruta" role="dialog">
              <div class="lu-r-pos">${pos}${s.roll ? " · " + s.roll : ""}</div>
              <div class="lu-r-namn">${s.nummer ? s.nummer + ". " : ""}${s.namn}</div>
              <div class="lu-r-sedan">I laget sedan ${s.sedan}</div>
              <a class="lu-r-lank" href="./spelare.html?id=${s.id}">Se profil &rarr;</a>
            </div>
          </div>`;
      });
    });
    plan.insertAdjacentHTML("beforeend", html);

    // avbytarbänk under planen
    const bank = spelare.filter(s => !startId.has(s.id));
    lista.innerHTML = `<h5 class="lu-bank-rubrik">Avbytare</h5><div class="lu-bank">` + bank.map(s => `
      <a class="lu-bank-spelare" href="./spelare.html?id=${s.id}">
        <span class="lu-prick lu-prick-liten">${s.nummer ?? "–"}${s.roll ? `<span class="lu-roll">${/assist/i.test(s.roll) ? "A" : "C"}</span>` : ""}</span>
        <span class="lu-bank-namn">${s.namn}<small>${s.position}</small></span>
      </a>`).join("") + `</div>`;

    let oppen = null;
    const stang = () => { if (oppen) { oppen.classList.remove("oppen"); oppen.querySelector(".lu-prick").setAttribute("aria-expanded", "false"); oppen = null; } };
    plan.querySelectorAll(".lu-spelare").forEach(el => {
      const knapp = el.querySelector(".lu-prick");
      knapp.addEventListener("click", e => {
        e.stopPropagation();
        const var_oppen = oppen === el; stang();
        if (!var_oppen) { el.classList.add("oppen"); knapp.setAttribute("aria-expanded", "true"); oppen = el; }
      });
    });
    document.addEventListener("click", e => { if (!e.target.closest(".lu-ruta")) stang(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") stang(); });
  });
})();
