// Laguppställning: prickar på en ritad plan. Tryck/håll över en prick för namn och länk till profilen.
// Spelarna hämtas från src/data/spelare.json. Placeringen (x/y i %) styrs av LU_PLATS nedan,
// räknat på en stående plan där eget mål är nere (y=100) och anfall uppåt (y=0).
const LU_PLATS = {
  "Målvakt":    [[50, 90]],
  "Försvarare": [[24, 71], [50, 74], [76, 71]],
  "Mittfältare":[[18, 50], [50, 53], [82, 50], [34, 38], [66, 38]],
  "Anfallare":  [[24, 19], [50, 14], [76, 19]],
};

(function () {
  const rot = document.getElementById("lu");
  if (!rot) return;
  const plan = rot.querySelector(".lu-plan");
  const lista = rot.querySelector(".lu-lista");

  fetch("./src/data/spelare.json").then(r => r.json()).then(d => {
    const spelare = Array.isArray(d) ? d : (d.spelare || Object.values(d)[0]);
    const per = {};
    spelare.forEach(s => (per[s.position] ??= []).push(s));
    // målvakten saknar nummer i spelare.json – visa 1 som i den gamla uppställningen
    spelare.forEach(s => { if (s.nummer == null && s.position === "Målvakt") s.nummer = 1; });
    const efter = s => s.namn.split(" ").slice(-1)[0];
    const antal = {}; spelare.forEach(s => antal[efter(s)] = (antal[efter(s)] || 0) + 1);
    const kort = s => antal[efter(s)] > 1 ? s.namn[0] + ". " + efter(s) : efter(s);
    let html = "";
    Object.entries(LU_PLATS).forEach(([pos, platser]) => {
      (per[pos] || []).forEach((s, i) => {
        const [x, y] = platser[i % platser.length];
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

    // lista per position (under planen)
    lista.innerHTML = Object.keys(LU_PLATS).map(pos => `
      <div class="lu-grupp"><h5>${pos}</h5>
        ${(per[pos] || []).map(s => `<a href="./spelare.html?id=${s.id}"><b>${s.nummer ?? "–"}</b>${s.namn}${s.roll ? ` <i>${/assist/i.test(s.roll) ? "A" : "C"}</i>` : ""}</a>`).join("")}
      </div>`).join("");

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
