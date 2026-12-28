// Ny hero (testversion). Visas bara om "Startsidans hero" är satt till "Ny" i admin (data.json → heroStil: "ny").
// Originalheron i hero.js lämnas orörd – byter du tillbaka i admin visas den som vanligt.
(function () {
  const hero = document.getElementById("hero");
  if (!hero) return;
  const MAN = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const datum = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const utfall = r => { const [a, b] = r.split(/[–-]/).map(Number); return a > b ? "v" : a < b ? "f" : "o"; };
  // Redigeringsläge: heron visas i admin (Hero-fliken) i en iframe med ?redigera – texterna går att skriva i direkt
  const RED = window.parent !== window && /[?&]redigera\b/.test(location.search);
  const E = (nyckel, tom) => RED ? ` data-e="${nyckel}" data-tom="${tom || "Skriv här …"}" contenteditable="plaintext-only" spellcheck="false"` : "";

  const hamta = Promise.all([
    fetch("./src/data/data.json?ts=" + Date.now()).then(r => r.json()),
    fetch("./src/data/referat.json?ts=" + Date.now()).then(r => r.json()).catch(() => ({})),
    fetch("./src/data/spelare.json?ts=" + Date.now()).then(r => r.json()).catch(() => ({}))
  ]);
  if (!RED) hamta.then(([data, referat, sp]) => rita(data, referat, null, sp)).catch(() => {});
  else {
    let bas = null;
    hamta.then(v => { bas = v; parent.postMessage({ typ: "hero-redo" }, location.origin); });
    addEventListener("message", e => {
      if (e.origin !== location.origin || !bas || (e.data || {}).typ !== "hero-visa") return;
      rita({ ...bas[0], heroStil: "ny", hero: e.data.hero || {} }, bas[1], { visa: e.data.visa }, bas[2]);
    });
  }

  function rita(data, referat, ed, sp) {
    if (data.heroStil !== "ny") return;
    if (ed) { hero.querySelectorAll(".h2").forEach(x => x.remove()); document.getElementById("h2-stil")?.remove(); clearInterval(window.__h2iv); }
    const ar = String(data.aktivSasong || "");
    const sasong = (data.matcher || []).filter(m => m.datum.startsWith(ar)).sort((a, b) => (a.datum + a.tid).localeCompare(b.datum + b.tid));
    if (!sasong.length) return;                                     // inget att visa – originalet får stå kvar
    const idag = new Date(); idag.setHours(0, 0, 0, 0);
    let nasta = sasong.find(m => !m.spelad && datum(m.datum) >= idag);
    const spelade = sasong.filter(m => m.spelad);
    if (!ed && !nasta && spelade.length !== sasong.length) return;
    // Senast spelade matchen visas som slutresultat i två dagar efter matchdagen, sedan tar nästa match över
    const senast = spelade[spelade.length - 1];
    let nyss = senast && (idag - datum(senast.datum)) / 864e5 <= 2 && (!nasta || nasta.datum > senast.datum) ? senast : null;
    // I admin kan man välja vilket läge som visas. Finns ingen kommande match används ett exempel tre dagar fram.
    if (ed && ed.visa === "slut") { nasta = null; nyss = null; }
    if (ed && ed.visa === "nasta") {
      nyss = null;
      if (!nasta) { const x = senast || sasong[0], d = new Date(idag.getTime() + 3 * 864e5); nasta = { ...x, spelad: false, resultat: "", datum: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` }; }
    }
    const tab = ((data.tabeller || {})[ar] || {}).rader || [];
    const vi = tab.find(t => /fiumelago/i.test(t.lag));
    const division = (data.divisioner || {})[ar] || "";
    // Texter och meddelande från admin (fliken Hero). Saknas något används standardtexten.
    const H = data.hero || {};
    const nastaAr = ar ? String(Number(ar) + 1) : "";
    const fyll = t => esc(t).replace(/\{år\}/g, ar).replace(/\{nästa\}/g, nastaAr);
    const SLUT = Object.assign({
      kicker: "Säsongen {år} är avslutad", rubrik: "Stort tack för säsongen!",
      text: "Nu tar vi lite vinteruppehåll och laddar om inför nästa säsong.", slutrad: "Vi ses igen våren {nästa}!",
      jul: true, julText: "Vi önskar er alla en riktigt god jul och ett gott nytt år!"
    }, H.slut || {});
    const M = H.meddelande || {};
    const mAktiv = !!(M.text && M.text.trim()) && (!M.till || datum(M.till) >= idag);
    const ETIKETT = { info: "Info", installd: "Inställt", andrat: "Ändrat" };
    const medd = mAktiv || (ed && M.typ) ? `<div class="h2-medd ${M.typ === "installd" || M.typ === "andrat" ? M.typ : "info"}"><b>${ETIKETT[M.typ] || "Info"}</b><span${E("meddelande.text", "Skriv meddelandet …")}>${esc(M.text)}</span></div>` : "";
    const installd = mAktiv && M.typ === "installd";

    // --- stil ---
    document.head.insertAdjacentHTML("beforeend", `<style id="h2-stil">
      #hero > :not(:first-child):not(.h2) { display: none !important; }
      #hero .h2-ton { position: absolute; inset: 0; z-index: 5; background: linear-gradient(90deg, rgba(10,18,26,.92) 0%, rgba(10,18,26,.72) 42%, rgba(10,18,26,.25) 100%), linear-gradient(0deg, rgba(10,18,26,.95) 0%, rgba(10,18,26,0) 38%); }
      #hero .h2-in { position: relative; z-index: 10; max-width: 1180px; margin: 0 auto; padding: clamp(40px, 7vh, 88px) max(5vw, 16px) 40px; min-height: calc(100vh - 100px); display: grid; grid-template-rows: 1fr auto; gap: 40px; font-family: 'Source Sans Pro', sans-serif; }
      #hero .h2-topp { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, .75fr); gap: 48px; align-items: center; }
      #hero .h2-kick { display: flex; align-items: center; gap: 12px; font: 600 13px/1 'Source Sans Pro', sans-serif; letter-spacing: .28em; text-transform: uppercase; color: #d9c48c; }
      #hero .h2-kick i { width: 8px; height: 8px; border-radius: 50%; background: #A68F55; animation: h2puls 2s infinite; }
      @keyframes h2puls { 0% { box-shadow: 0 0 0 0 rgba(166,143,85,.7); } 70% { box-shadow: 0 0 0 10px rgba(166,143,85,0); } 100% { box-shadow: 0 0 0 0 rgba(166,143,85,0); } }
      #hero .h2-lag { margin: 22px 0 0; display: grid; gap: 6px; }
      #hero .h2-rad { display: flex; align-items: center; gap: 18px; font: 600 clamp(32px, 4.6vw, 58px)/1 'Cormorant Garamond', serif; text-transform: uppercase; }
      #hero .h2-rad img { width: clamp(40px, 4.6vw, 60px); height: clamp(40px, 4.6vw, 60px); object-fit: contain; flex: none; filter: drop-shadow(0 6px 14px rgba(0,0,0,.45)); }
      #hero .h2-mot { font: italic 500 clamp(22px, 2.4vw, 30px)/1 'Cormorant Garamond', serif; color: #A68F55; padding-left: calc(clamp(40px, 4.6vw, 60px) + 18px); }
      #hero .h2-rub { margin: 18px 0 0; font: 600 clamp(42px, 5.6vw, 72px)/1 'Cormorant Garamond', serif; text-transform: uppercase; }
      #hero .h2-rub-tack { font-size: clamp(38px, 4.8vw, 62px); line-height: 1.02; max-width: 12em; }
      #hero .h2-text { margin: 22px 0 0; max-width: 32em; font-size: 18px; line-height: 1.5; color: rgba(255,255,255,.82); }
      #hero .h2-text b { color: #fff; font-weight: 600; }
      #hero .h2-medd { display: inline-flex; align-items: stretch; max-width: 100%; margin: 0 0 22px; background: rgba(10,18,26,.72); border: 1px solid rgba(217,196,140,.45); font-size: 16px; line-height: 1.35; color: #fff; }
      #hero .h2-medd b { flex: 0 0 auto; display: flex; align-items: center; padding: 8px 12px; background: #b38f3f; color: #0a121a; font: 700 12px/1 'Source Sans Pro', sans-serif; letter-spacing: .16em; text-transform: uppercase; }
      #hero .h2-medd span { padding: 8px 14px; }
      #hero .h2-medd.installd { border-color: rgba(192,68,63,.7); } #hero .h2-medd.installd b { background: #c0443f; color: #fff; }
      #hero .h2-medd.andrat { border-color: rgba(230,150,60,.7); } #hero .h2-medd.andrat b { background: #e6963c; color: #0a121a; }
      #hero .h2-jul { margin-top: 16px; max-width: 18em; font: italic 500 clamp(22px, 2.3vw, 30px)/1.2 'Cormorant Garamond', serif; color: #d9c48c; }
      #hero .h2-info { margin-top: 26px; display: flex; flex-wrap: wrap; gap: 8px 22px; font-size: 18px; line-height: 1.3; color: rgba(255,255,255,.85); }
      #hero .h2-info b { font-weight: 600; color: #fff; }
      #hero .h2-knappar { margin-top: 32px; display: flex; gap: 12px; flex-wrap: wrap; }
      #hero .h2-knapp { display: inline-flex; align-items: center; padding: 14px 22px; font: 700 13px/1 'Source Sans Pro', sans-serif; letter-spacing: .16em; text-transform: uppercase; text-decoration: none; border: 1px solid rgba(255,255,255,.55); color: #fff; transition: background .2s, color .2s, border-color .2s; }
      #hero .h2-knapp.fylld { background: #A68F55; border-color: #A68F55; color: #0A121A; }
      #hero .h2-knapp:hover { background: #fff; color: #0A121A; border-color: #fff; }
      #hero .h2-ruta { justify-self: end; width: 100%; max-width: 340px; background: rgba(10,18,26,.55); border: 1px solid rgba(255,255,255,.12); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); padding: 22px 24px; }
      #hero .h2-serie { margin: -2px 0 16px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,.12); font: 600 22px/1.1 'Cormorant Garamond', serif; color: #fff; }
      #hero .h2-ruta small { display: block; font: 600 11px/1 'Source Sans Pro', sans-serif; letter-spacing: .24em; text-transform: uppercase; color: #d9c48c; }
      #hero .h2-tid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin: 16px 0 18px; text-align: center; }
      #hero .h2-tid b { display: block; font: 600 40px/1 'Cormorant Garamond', serif; font-variant-numeric: lining-nums tabular-nums; }
      #hero .h2-tid span { font: 600 10px/1 'Source Sans Pro', sans-serif; letter-spacing: .14em; text-transform: uppercase; color: rgba(255,255,255,.55); }
      #hero .h2-nu { margin: 16px 0 18px; font: 600 34px/1 'Cormorant Garamond', serif; color: #d9c48c; }
      #hero .h2-plac { display: flex; justify-content: space-between; align-items: baseline; border-top: 1px solid rgba(255,255,255,.12); padding: 12px 0 0; margin-top: 4px; font-size: 14px; color: rgba(255,255,255,.75); }
      #hero .h2-plac + .h2-plac { border-top: 0; padding-top: 6px; }
      #hero .h2-plac b { font: 600 26px/1 'Cormorant Garamond', serif; color: #fff; font-variant-numeric: lining-nums; }
      #hero .h2-rad .h2-mal { margin-left: auto; padding-left: 24px; color: #d9c48c; font-variant-numeric: lining-nums; }
      #hero .h2-rad.forlorare { color: rgba(255,255,255,.6); } #hero .h2-rad.forlorare .h2-mal { color: rgba(255,255,255,.6); }
      #hero .h2-utf { display: inline-block; padding: 4px 10px; font: 700 12px/1 'Source Sans Pro', sans-serif; letter-spacing: .16em; text-transform: uppercase; color: #fff; }
      #hero .h2-utf.v { background: #2f9e5a; } #hero .h2-utf.f { background: #c0443f; } #hero .h2-utf.o { background: #6b7480; }
      #hero .h2-nm { margin: 14px 0 16px; }
      #hero .h2-nm .dt { font: 600 30px/1.05 'Cormorant Garamond', serif; }
      #hero .h2-nm .mt { display: flex; align-items: center; gap: 10px; margin-top: 12px; font-size: 16px; font-weight: 600; }
      #hero .h2-nm .mt img { width: 30px; height: 30px; object-fit: contain; }
      #hero .h2-form { display: grid; grid-template-columns: auto repeat(5, minmax(0, 1fr)); gap: 10px; }
      #hero .h2-form > span { writing-mode: vertical-rl; transform: rotate(180deg); font: 600 11px/1 'Source Sans Pro', sans-serif; letter-spacing: .24em; text-transform: uppercase; color: #d9c48c; text-align: center; }
      #hero .h2-m { display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 12px 14px; background: rgba(10,18,26,.6); border-top: 3px solid; text-decoration: none; color: #fff; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); transition: background .2s, transform .2s; }
      #hero .h2-m:hover { background: rgba(10,18,26,.85); transform: translateY(-3px); }
      #hero .h2-m.v { border-color: #2f9e5a; } #hero .h2-m.f { border-color: #c0443f; } #hero .h2-m.o { border-color: #9aa3ad; }
      #hero .h2-m img { width: 32px; height: 32px; object-fit: contain; }
      #hero .h2-m p { margin: 0; font: 600 13px/1.15 'Source Sans Pro', sans-serif; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
      #hero .h2-m p small { display: block; font-weight: 400; font-size: 11px; color: rgba(255,255,255,.55); margin-top: 3px; }
      #hero .h2-m b { font: 600 24px/1 'Cormorant Garamond', serif; font-variant-numeric: lining-nums; white-space: nowrap; }
      #hero .h2-m { position: relative; }
      #hero .h2-m-ref { position: absolute; top: -10px; right: 10px; padding: 3px 7px; background: #A68F55; color: #0A121A; font: 700 9px/1 'Source Sans Pro', sans-serif; letter-spacing: .16em; text-transform: uppercase; }
      #hero .h2-ref { display: inline-flex; align-items: center; gap: 12px; margin-top: 22px; padding: 8px 16px 8px 8px; max-width: 100%; background: rgba(10,18,26,.72); border: 1px solid rgba(217,196,140,.3); border-left: 3px solid #A68F55; color: #fff; text-decoration: none; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); transition: background .2s, transform .2s; }
      #hero .h2-ref:hover { background: rgba(10,18,26,.92); transform: translateY(-2px); }
      #hero .h2-ref-foto { width: 46px; height: 46px; flex: none; border-radius: 50%; border: 2px solid #A68F55; background: #16263a center/cover; display: grid; place-items: center; font: 700 16px/1 'Cormorant Garamond', serif; color: #d9c48c; filter: grayscale(1); }
      #hero .h2-ref-txt { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
      #hero .h2-ref-etik { display: flex; align-items: center; gap: 7px; font: 600 10px/1 'Source Sans Pro', sans-serif; letter-spacing: .22em; text-transform: uppercase; color: #d9c48c; }
      #hero .h2-ref-etik i { width: 7px; height: 7px; border-radius: 50%; background: #e74c3c; box-shadow: 0 0 0 3px rgba(231,76,60,.25); animation: h2ref .7s ease-in-out 2 .6s; }   /* blinkar två gånger, lyser sedan stilla */
      @keyframes h2ref { 50% { opacity: .15; } }
      #hero .h2-ref b { font: 600 20px/1.15 'Cormorant Garamond', serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #hero .h2-ref small { font: 400 12px/1.2 'Source Sans Pro', sans-serif; color: rgba(255,255,255,.62); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #hero .h2-ref-pil { margin-left: 4px; color: #d9c48c; font-size: 18px; }
      @media (max-width: 900px) {
        #hero .h2-topp { grid-template-columns: 1fr; gap: 28px; }
        #hero .h2-ruta { justify-self: stretch; max-width: none; }
        #hero .h2-form { grid-template-columns: repeat(5, minmax(160px, 1fr)); overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
        #hero .h2-form > span { display: none; }
        #hero .h2-m { scroll-snap-align: start; }
        #hero .h2-form { padding-top: 12px; }   /* plats för "Referat"-etiketten ovanför korten */
        #hero .h2-ton { background: linear-gradient(0deg, rgba(10,18,26,.96) 0%, rgba(10,18,26,.75) 55%, rgba(10,18,26,.55) 100%); }
      }
      @media (max-width: 600px) {
        #hero .h2-ref { display: flex; width: 100%; margin-top: 20px; padding: 8px 12px 8px 8px; gap: 10px; }
        #hero .h2-ref-foto { width: 40px; height: 40px; font-size: 14px; }
        #hero .h2-ref b { font-size: 17px; }
        #hero .h2-ref small { font-size: 11px; }
        #hero .h2-ref-etik { font-size: 9px; }
        #hero .h2-ref-pil { margin-left: auto; }
      }
      /* topp 3 i skytteligan längst ner i kortet */
      #hero .h2-sk { margin-top: 18px; border-top: 1px solid rgba(255,255,255,.12); padding-top: 14px; }
      #hero .h2-sk-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 10px; }
      #hero .h2-sk-top a { font: 600 10px/1 'Source Sans Pro', sans-serif; letter-spacing: .18em; text-transform: uppercase; color: #d9c48c; text-decoration: none; white-space: nowrap; }
      #hero .h2-sk-top a:hover { color: #fff; }
      #hero .h2-sk-rad { display: grid; grid-template-columns: 16px minmax(0, 1fr) 28px; align-items: center; gap: 10px; padding: 5px 0; color: #fff; text-decoration: none; }
      #hero .h2-sk-nr { font: 600 13px/1 'Source Sans Pro', sans-serif; color: rgba(255,255,255,.45); }
      #hero .h2-sk-rad:first-of-type .h2-sk-nr { color: #d9c48c; }
      #hero .h2-sk-namn { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
      #hero .h2-sk-namn span { font: 600 14px/1.1 'Source Sans Pro', sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #hero .h2-sk-bar { height: 4px; background: rgba(255,255,255,.1); border-radius: 2px; overflow: hidden; }
      #hero .h2-sk-bar i { display: block; height: 100%; background: linear-gradient(90deg, #A68F55, #d9c48c); border-radius: 2px; }
      #hero .h2-sk-mal { font: 600 22px/1 'Cormorant Garamond', serif; text-align: right; font-variant-numeric: lining-nums; }
      @media (prefers-reduced-motion: reduce) { #hero .h2-kick i, #hero .h2-ref-etik i { animation: none; } }
      ${RED ? `#hero [data-e] { outline: 1px dashed rgba(217,196,140,.6); outline-offset: 5px; cursor: text; min-width: 2em; display: inline-block; }
      #hero [data-e]:hover { outline-color: #d9c48c; }
      #hero .h2-text [data-e] { display: inline; }
      #hero [data-e]:focus { outline: 2px solid #d9c48c; background: rgba(217,196,140,.1); }
      #hero [data-e]:empty::before { content: attr(data-tom); opacity: .45; }
      #hero .h2-in a { pointer-events: none; }
      #intro [data-e] { outline: 1px dashed rgba(140,119,63,.7); outline-offset: 5px; cursor: text; min-width: 4em; display: inline-block; }
      #intro [data-e]:hover { outline-color: #8C773F; }
      #intro [data-e]:focus { outline: 2px solid #A68F55; background: rgba(166,143,85,.10); }
      #intro [data-e]:empty::before { content: attr(data-tom); opacity: .45; }` : ""}
    </style>`);

    // --- innehåll ---
    const knappar = `<div class="h2-knappar"><a class="h2-knapp fylld" href="#tabellen">Tabellen</a><a class="h2-knapp" href="./matcher.html">Alla matcher</a></div>`;
    const tabRader = vi ? `<div class="h2-plac"><span>I tabellen</span><b>${vi.placering}:a</b></div><div class="h2-plac"><span>Poäng</span><b>${vi.poang}</b></div>` : "";
    let vanster, hoger;
    if (nyss) {
      const d = datum(nyss.datum), u = utfall(nyss.resultat);
      const [a, b] = nyss.resultat.split(/[–-]/).map(s => s.trim());
      const dag = d.toLocaleDateString("sv-SE", { weekday: "long" });
      const ord = { v: "Vinst", f: "Förlust", o: "Oavgjort" }[u];
      const harRef = !!referat[nyss.id];
      vanster = `<div class="h2-kick"><i></i>Slutresultat · ${dag[0].toUpperCase() + dag.slice(1)} ${d.getDate()} ${MAN[d.getMonth()]}</div>
        <div class="h2-lag">
          <div class="h2-rad${u === "f" ? " forlorare" : ""}"><img src="./assets/fiumelago_logotyp.png" alt="">Fiumelago<span class="h2-mal">${esc(a)}</span></div>
          <div class="h2-rad${u === "v" ? " forlorare" : ""}">${nyss.logga ? `<img src="${esc(nyss.logga)}" alt="">` : ""}${esc(nyss.motstandare)}<span class="h2-mal">${esc(b)}</span></div>
        </div>
        <div class="h2-info"><span class="h2-utf ${u}">${ord}</span></div>
        <div class="h2-knappar"><a class="h2-knapp fylld" href="./matcher.html#${encodeURIComponent(nyss.id)}">${harRef ? "Läs referatet" : "Till matchen"}</a><a class="h2-knapp" href="#tabellen">Tabellen</a></div>`;
      if (nasta) {
        const n = datum(nasta.datum), nd = n.toLocaleDateString("sv-SE", { weekday: "short" }).replace(".", "");
        hoger = `<small>Nästa match</small><div class="h2-nm"><div class="dt">${nd[0].toUpperCase() + nd.slice(1)} ${n.getDate()} ${MAN[n.getMonth()]} · ${esc(nasta.tid)}</div><div class="mt">${nasta.logga ? `<img src="${esc(nasta.logga)}" alt="">` : ""}${esc(nasta.motstandare)}</div></div>${tabRader}`;
      } else {
        hoger = `<small>Säsongen är slut</small><div class="h2-nm"><div class="dt">Tack för ${esc(ar)}</div></div>${tabRader}`;
      }
    } else if (nasta) {
      const d = datum(nasta.datum), arIdag = d.getTime() === idag.getTime();
      const dag = d.toLocaleDateString("sv-SE", { weekday: "long" });
      vanster = `<div class="h2-kick"><i></i>${arIdag ? `Matchdag · i kväll ${esc(nasta.tid)}` : `Nästa match · ${dag[0].toUpperCase() + dag.slice(1)} ${d.getDate()} ${MAN[d.getMonth()]}`}</div>
        <div class="h2-lag">
          <div class="h2-rad"><img src="./assets/fiumelago_logotyp.png" alt="">Fiumelago</div>
          <div class="h2-mot">mot</div>
          <div class="h2-rad">${nasta.logga ? `<img src="${esc(nasta.logga)}" alt="">` : ""}${esc(nasta.motstandare)}</div>
        </div>
        <div class="h2-info"><span>Avspark <b>${esc(nasta.tid)}</b></span><span><b>${esc(nasta.arena)}</b></span></div>${knappar}`;
      hoger = installd ? `<small>Avspark</small><div class="h2-nu">Matchen är inställd</div>${tabRader}` : `<small>Avspark om</small><div class="h2-tid" id="h2-tid"></div>${tabRader}`;
    } else {
      const V = spelade.filter(m => utfall(m.resultat) === "v").length, O = spelade.filter(m => utfall(m.resultat) === "o").length;
      vanster = `<div class="h2-kick"><i></i><span${E("slut.kicker")}>${fyll(SLUT.kicker)}</span></div><div class="h2-rub h2-rub-tack"><span${E("slut.rubrik", "Rubrik …")}>${fyll(SLUT.rubrik)}</span></div>${knappar}`;
      hoger = `<small>Säsongen i siffror</small><div class="h2-tid"><div><b>${V}</b><span>vinster</span></div><div><b>${O}</b><span>oavgjort</span></div><div><b>${spelade.length - V - O}</b><span>förluster</span></div><div><b>${spelade.length}</b><span>matcher</span></div></div>${tabRader}`;
    }
    // Topp 3 i skytteligan för aktiv säsong, längst ner i kortet. Samma källa som skytteligan under Tabellen (src/js/ligor.js):
    // säsongsstatistik i admin om den finns, annars matchprotokollen. Visas inte förrän säsongens första mål är inlagt.
    hoger += (() => {
      const SP = {}; ((sp || {}).spelare || []).forEach(s => SP[s.id] = s);
      const STAT = ((sp || {}).statistik || {})[ar];
      let l;
      if (STAT) l = STAT.map(r => ({ id: r.id, m: +r.matcher || 0, v: +r.mal || 0 }));
      else {
        const sum = {};
        spelade.filter(m => m.protokoll).forEach(m => {
          (m.protokoll.spelade || []).forEach(id => { (sum[id] = sum[id] || { id, m: 0, v: 0 }).m++; });
          Object.entries(m.protokoll.mal || {}).forEach(([id, n]) => { (sum[id] = sum[id] || { id, m: 0, v: 0 }).v += +n || 0; });
        });
        l = Object.values(sum);
      }
      l = l.filter(x => x.v > 0 && SP[x.id]).sort((a, b) => b.v - a.v || a.m - b.m || SP[a.id].namn.localeCompare(SP[b.id].namn, "sv")).slice(0, 3);
      if (!l.length) return "";
      const topp = l[0].v;
      return `<div class="h2-sk"><div class="h2-sk-top"><small>Skytteliga ${esc(ar)}</small><a href="#tabellen" data-sk>Hela listan →</a></div>` +
        l.map((x, i) => `<a class="h2-sk-rad" href="./spelare.html?id=${encodeURIComponent(x.id)}"><span class="h2-sk-nr">${l.findIndex(y => y.v === x.v) + 1}</span><div class="h2-sk-namn"><span>${esc(SP[x.id].namn)}</span><div class="h2-sk-bar"><i style="width:${Math.max(4, Math.round(x.v / topp * 100))}%"></i></div></div><span class="h2-sk-mal">${x.v}</span></a>`).join("") + `</div>`;
    })();
    // "Nytt referat": det senast publicerade referatet bland de fem senaste matcherna visas som en skylt under knapparna.
    // Riktiga referat går före exempeltexter.
    // Skylten syns i 3 dagar efter publiceringen och försvinner sedan av sig själv (matchkortet behåller etiketten "Referat").
    const farsk = R => R.publicerad && Date.now() - new Date(R.publicerad).getTime() < 3 * 864e5;
    const refM = spelade.slice(-5).filter(m => referat[m.id] && farsk(referat[m.id])).sort((a, b) => {
      const A = referat[a.id], B = referat[b.id];
      return (!!A.exempel - !!B.exempel) || String(B.publicerad).localeCompare(String(A.publicerad));
    })[0];
    if (refM && !nyss) {
      const R = referat[refM.id], namn = String(R.av || "").split(",")[0].trim();
      const bild = R.avBild || ({ "filip jäätmaa": "./assets/kommentator-filip.jpg" })[namn.toLowerCase()] || "";
      const init = namn.split(/\s+/).map(w => w[0] || "").slice(0, 2).join("").toUpperCase();
      vanster += `<a class="h2-ref" href="./matcher.html#${encodeURIComponent(refM.id)}">
        <span class="h2-ref-foto"${bild ? ` style="background-image:url('${esc(bild)}')"` : ""}>${bild ? "" : esc(init)}</span>
        <span class="h2-ref-txt"><span class="h2-ref-etik"><i></i>Nytt referat</span><b>${esc(R.rubrik || "Läs referatet")}</b><small>${esc(refM.motstandare)} ${esc(refM.resultat.replace("-", "–"))}${namn ? " · av " + esc(namn) : ""}</small></span>
        <span class="h2-ref-pil" aria-hidden="true">→</span></a>`;
    }
    const form = spelade.slice(-5).reverse().map(m => {
      const [a, b] = m.resultat.split(/[–-]/); const d = datum(m.datum);
      return `<a class="h2-m ${utfall(m.resultat)}" href="./matcher.html#${encodeURIComponent(m.id)}">${referat[m.id] ? `<span class="h2-m-ref">Referat</span>` : ""}${m.logga ? `<img src="${esc(m.logga)}" alt="">` : "<span></span>"}<p>${esc(m.motstandare)}<small>${d.getDate()} ${MAN[d.getMonth()]}</small></p><b>${esc(a)}–${esc(b)}</b></a>`;
    }).join("");

    hero.insertAdjacentHTML("beforeend", `<div class="h2 h2-ton"></div><div class="h2 h2-in">
      <div class="h2-topp"><div>${medd}${vanster}</div><div class="h2-ruta">${division ? `<div class="h2-serie">${esc(division)}</div>` : ""}${hoger}</div></div>
      ${form ? `<div class="h2-form"><span>Senaste</span>${form}</div>` : ""}
    </div>`);

    // "Hela listan →" öppnar fliken Skytteliga under Tabellen
    hero.querySelector("[data-sk]")?.addEventListener("click", () => document.querySelector('#lf-flikar button[data-p="mal"]')?.click());

    // --- intro under heron: texten från "säsongen slut" när säsongen är över, annars texten för säsongen ---
    const intro = document.getElementById("intro");
    if (intro) {
      const slutLage = !nyss && !nasta, del = slutLage ? "slut" : "lopande";
      const T = slutLage ? { text: SLUT.text, slutrad: SLUT.slutrad, extra: SLUT.julText } : (H.lopande || {});
      const extraNyckel = slutLage ? "julText" : "extra";
      // inget ensamt ord på sista raden (t.ex. "2027!")
      const rad = t => RED ? fyll(t) : fyll(t).replace(/ (\S+)$/, "&nbsp;$1");
      const har = k => !!(T[k] && String(T[k]).trim());
      const visa = RED || har("text") || har("slutrad") || har("extra");
      intro.hidden = !visa;
      intro.querySelector(".in").innerHTML = !visa ? "" : `<div class="orn"><i></i><svg class="boll" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><defs><clipPath id="intro-boll"><circle cx="12" cy="12" r="10.25"/></clipPath></defs><g fill="#A68F55"><polygon points="12.00,8.00 15.80,10.76 14.35,15.24 9.65,15.24 8.20,10.76"/><g clip-path="url(#intro-boll)"><polygon points="14.00,-1.35 15.23,2.45 12.00,4.80 8.77,2.45 10.00,-1.35"/><polygon points="25.31,9.78 22.08,12.12 18.85,9.78 20.08,5.97 24.08,5.97"/><polygon points="18.23,23.98 15.00,21.63 16.23,17.82 20.23,17.82 21.46,21.63"/><polygon points="2.54,21.63 3.77,17.82 7.77,17.82 9.00,21.63 5.77,23.98"/><polygon points="-0.08,5.97 3.92,5.97 5.15,9.78 1.92,12.12 -1.31,9.78"/></g></g><path d="M12.00 8.00L12.00 4.40M15.80 10.76L19.23 9.65M14.35 15.24L16.47 18.15M9.65 15.24L7.53 18.15M8.20 10.76L4.77 9.65" fill="none" stroke="#A68F55" stroke-width="1.3" stroke-linecap="round"/><circle cx="12" cy="12" r="10.25" fill="none" stroke="#A68F55" stroke-width="1.5"/></svg><i></i></div>
        ${har("text") || RED ? `<p class="it"><span${E(del + ".text", slutLage ? "Text …" : "Text under säsongen …")}>${rad(T.text)}</span></p>` : ""}
        ${har("slutrad") || RED ? `<p class="slut"><span${E(del + ".slutrad", "Fet rad (valfri) …")}>${rad(T.slutrad)}</span></p>` : ""}
        ${har("extra") || RED ? `<p class="extra"><span${E(del + "." + extraNyckel, "Extra rad, t.ex. julhälsning (valfri) …")}>${rad(T.extra)}</span></p>` : ""}
        <div class="sign">— Fiumelago</div>`;
    }

    // --- redigering: skicka ändringar till admin ---
    if (RED) document.querySelectorAll("#hero [data-e], #intro [data-e]").forEach(el => {
      el.addEventListener("input", () => parent.postMessage({ typ: "hero-andring", nyckel: el.dataset.e, varde: el.textContent.replace(/\s+/g, " ").trim() }, location.origin));
      el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); el.blur(); } });
    });

    // --- nedräkning ---
    const tid = document.getElementById("h2-tid");
    if (tid && nasta) {
      const [h, mi] = (nasta.tid || "00:00").split(":").map(Number);
      const avspark = datum(nasta.datum); avspark.setHours(h || 0, mi || 0, 0, 0);
      const p = n => String(n).padStart(2, "0");
      const tick = () => {
        let s = Math.floor((avspark - Date.now()) / 1000);
        if (s <= 0) { tid.outerHTML = `<div class="h2-nu">${s > -7200 ? "Matchen pågår – forza Fiume!" : "Slutsignal – resultatet kommer snart"}</div>`; clearInterval(iv); return; }
        const d = Math.floor(s / 86400); s %= 86400; const t = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
        tid.innerHTML = `<div><b>${d}</b><span>dagar</span></div><div><b>${p(t)}</b><span>tim</span></div><div><b>${p(m)}</b><span>min</span></div><div><b>${p(s)}</b><span>sek</span></div>`;
      };
      const iv = window.__h2iv = setInterval(tick, 1000); tick();
    }
  }
})();
