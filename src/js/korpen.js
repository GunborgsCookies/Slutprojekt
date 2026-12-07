// Koppling till Korpen Stockholms seriesystem (Zoezi). Används av tabellen på startsidan och av admin.
// Serien anges som nummer eller hela länken, t.ex. https://korpenstockholm.zoezi.se/serie/8368
window.Korpen = (function () {
  const API = "https://korpenstockholm.zoezi.se/api/teamsport/division/";
  const BILD = "https://d36szuo3i5x415.cloudfront.net/korpenstockholm.zoezi.se/?key=";
  const norm = t => String(t || "").trim().toLowerCase().replace(/\s+/g, " ");

  function serieId(v) { const m = String(v || "").match(/(\d{3,})\s*\/?\s*$/); return m ? +m[1] : null; }

  async function hamta(id) {
    const [div, matcher] = await Promise.all([
      fetch(API + "get?id=" + id).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch(API + "matches/get?id=" + id).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    ]);
    const lag = (div.teams || []).map(t => ({ id: t.id, namn: t.name.trim(), bild: t.group && t.group.imagekey ? BILD + t.group.imagekey : null }));
    const namnAv = id => (lag.find(l => l.id === id) || {}).namn || "";
    return {
      id, division: div.name || "",
      lag,
      matcher: (matcher || []).filter(m => (m.competitors || []).length === 2).map(m => {
        const [h, b] = m.competitors.map(c => c.team_id);
        const rad = id => (m.result || []).find(x => x.team_id === id) || {};
        const siffra = r => (r.result !== null && r.result !== undefined && r.result !== "" && !isNaN(+r.result)) ? +r.result : null;
        const rh = rad(h), rb = rad(b), gh = siffra(rh), gb = siffra(rb);
        // walk over: laget som inte kom får 0, det andra laget får sitt resultat (som Korpens egen tabell)
        const wo = r => !!(r.invalid || /walk\s*over/i.test(r.title || ""));
        let mal = null;
        if (m.finished && gh !== null && gb !== null) mal = [gh, gb];
        else if (m.finished && gh !== null && gb === null && wo(rb)) mal = [gh, 0];
        else if (m.finished && gb !== null && gh === null && wo(rh)) mal = [0, gb];
        return { id: m.id, datum: m.startTime.slice(0, 10), tid: m.startTime.slice(11, 16), plats: m.location || "",
                 hemma: namnAv(h), borta: namnAv(b), mal, wo: wo(rh) || wo(rb), oklart: !!m.finished && !mal };
      })
    };
  }

  // 3 poäng för vinst, 1 för oavgjort. Ordning: poäng, målskillnad, gjorda mål.
  function tabell(k) {
    const T = {}; k.lag.forEach(l => T[l.namn] = { lag: l.namn, matcher: 0, vinster: 0, oavgjorda: 0, forluster: 0, gjorda: 0, "insläppta": 0, poang: 0 });
    k.matcher.forEach(m => {
      if (!m.mal) return; const A = T[m.hemma], B = T[m.borta]; if (!A || !B) return;
      const [a, b] = m.mal;
      A.matcher++; B.matcher++; A.gjorda += a; A["insläppta"] += b; B.gjorda += b; B["insläppta"] += a;
      if (a > b) { A.vinster++; B.forluster++; A.poang += 3; } else if (a < b) { B.vinster++; A.forluster++; B.poang += 3; } else { A.oavgjorda++; B.oavgjorda++; A.poang++; B.poang++; }
    });
    return Object.values(T).map(r => ({ ...r, malskillnad: r.gjorda - r["insläppta"] }))
      .sort((x, y) => y.poang - x.poang || y.malskillnad - x.malskillnad || y.gjorda - x.gjorda || x.lag.localeCompare(y.lag, "sv"))
      .map((r, i) => ({ placering: i + 1, ...r }));
  }

  return { serieId, hamta, tabell, norm, oklara: k => k.matcher.filter(m => m.oklart).length };
})();
