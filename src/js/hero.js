document.addEventListener("DOMContentLoaded", () => {
  // Hamburger-meny funktionalitet
  const toggleBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const hamburger = document.getElementById('hamburger-icon');
  const close = document.getElementById('close-icon');

  if (toggleBtn && mobileMenu && hamburger && close) {
    toggleBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
      hamburger.classList.toggle('hidden');
      close.classList.toggle('hidden');

      toggleBtn.setAttribute('aria-expanded', !mobileMenu.classList.contains('hidden'));
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        hamburger.classList.remove('hidden');
        close.classList.add('hidden');
      });
    });
  } else {
    console.warn("⚠️ Kunde inte hitta alla element för hamburgermenyn. Kontrollera att id:n stämmer.");
  }

  // Säkerställ setInnerHTML finns (äldre fallback)
  if (typeof setInnerHTML === 'undefined') {
    function setInnerHTML(el, html) {
      el.innerHTML = html;
    }
  }

  // Hämta data
  const referatP = fetch('./src/data/referat.json?ts=' + Date.now()).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  fetch('./src/data/data.json?ts=' + Date.now())
    .then(res => {
      if (!res.ok) {
        throw new Error(`Kunde inte hämta data.json: ${res.status}`);
      }
      return Promise.all([res.json(), referatP]);
    })
    .then(([data, REFERAT]) => {
      // visa bara den aktiva säsongen (väljs i admin)
      const aktuelltAr = String(data.aktivSasong || data.matcher.reduce((mx, m) => m.datum > mx ? m.datum : mx, "").slice(0, 4));
      data.matcher = data.matcher.filter(m => m.datum.startsWith(aktuelltAr));
      // stil för "Läs referat" på matchkorten
      if (!document.getElementById('mk-ref-stil')) {
        document.head.insertAdjacentHTML('beforeend', `<style id="mk-ref-stil">
          a.match-card { text-decoration: none; position: relative; }
          /* långa lagnamn: max två rader, lika höjd på alla kort så att resultatet stannar i kortet */
          .match-card .my-2 { margin-top: 4px; margin-bottom: 4px; }
          .match-card .match-teams { line-height: 1.15; margin: 4px 0; min-height: 2.3em; display: flex; align-items: center; justify-content: center; text-wrap: balance; }
          .mk-ref { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: rgba(10,18,26,.86); color: #A68F55; font-family: 'Source Sans Pro', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; opacity: 0; transition: opacity .25s ease; z-index: 2; }
          .mk-ref::before { content: ""; width: 28px; height: 2px; background: #A68F55; }
          a.match-card:hover .mk-ref, a.match-card:focus-visible .mk-ref { opacity: 1; }
          .mk-ref-prick { position: absolute; top: 8px; right: 8px; width: 8px; height: 8px; border-radius: 50%; background: #A68F55; box-shadow: 0 0 0 3px rgba(166,143,85,.3); }
          @media (hover: none) {
            /* mobil: länken ligger under resultatet i stället för över kortet */
            .mk-ref { position: static; order: 10; inset: auto; height: auto; flex-direction: row; gap: 6px; padding: 0; margin-top: 8px; font-size: 10px; opacity: 1; background: none; }
            .mk-ref::before { display: none; }
            a.match-card .mt-2 { margin-top: 2px; }
            a.match-card { padding-top: 10px !important; padding-bottom: 14px !important; }
            .mk-ref-prick { display: none; }
          }
        </style>`);
      }

      const idag = new Date();
      idag.setHours(0, 0, 0, 0);

      // Hitta första ospelade matchen som ligger idag eller längre fram
      const kommande = data.matcher.find(m => {
        if (m.spelad === true) return false;

        // Skapa datumet lokalt för att undvika timezone-problem
        const [år, månad, dag] = m.datum.split("-").map(Number);
        const matchDate = new Date(år, månad - 1, dag);
        matchDate.setHours(0, 0, 0, 0);

        return matchDate >= idag;
      });

      console.log("📅 Idag:", idag);
      console.log("⚽ Kommande match:", kommande);

      const container = document.getElementById("match-info");

      if (kommande && container) {
        const [år, månad, dag] = kommande.datum.split("-").map(Number);
        const matchDate = new Date(år, månad - 1, dag);

        const datumFormaterat = matchDate.toLocaleDateString("sv-SE", {
          weekday: "long",
          day: "numeric",
          month: "long",
        });

        container.innerHTML = `
          <div class="flex flex-col items-center gap-[12px] mt-[48px] mb-[32px] md:mt-[16px] md:mb-[24px] text-center">
            <div class="text-[#A68F55] text-[40px] md:text-[56px] font-semibold uppercase leading-none">
              ${matchDate.getTime() === idag.getTime() ? "Matchdag" : "Nästa match"}
            </div>
            <div class="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-[20px]">
              <div class="flex flex-col md:flex-row items-center gap-2 md:gap-4">
                <img src="./assets/fiumelago_logotyp.png" alt="Fiumelago" class="h-16 md:h-20" />
                <div class="text-[32px] md:text-[48px] font-semibold uppercase leading-none">Fiumelago</div>
              </div>
              <div class="text-[28px] md:text-[48px] text-[#A68F55] font-semibold leading-none">vs.</div>
              <div class="flex flex-col md:flex-row items-center gap-2 md:gap-4">
                <div class="text-[32px] md:text-[48px] font-semibold uppercase leading-none">${kommande.motstandare}</div>
                <img src="${kommande.logga}" alt="${kommande.motstandare}" class="h-16 md:h-20" />
              </div>
            </div>
          </div>

          <p class="text-[18px] md:text-[24px] leading-tight text-white mt-[8px] mb-[40px]">
            ${datumFormaterat} – ${kommande.tid} – ${kommande.arena}
          </p>

          <div class="w-full flex justify-center mb-[64px]">
            <a href="#tabellen" class="inline-block w-[168px] text-center py-2 border border-white text-white text-sm uppercase hover:bg-[#A68F55] hover:text-[#0A121A] transition">
              Tabellen
            </a>
          </div>
        `;
      } else if (container && data.matcher.length && data.matcher.every(m => m.spelad)) {
        // Säsongen är slut: summering tills nästa säsong aktiveras i admin
        const spelade = [...data.matcher].sort((a, b) => a.datum.localeCompare(b.datum));
        const sista = spelade[spelade.length - 1];
        const [sv, sd] = sista.resultat.split(/[\u2013-]/).map(Number);
        const div = (data.divisioner || {})[aktuelltAr] || "";
        container.innerHTML = `
          <style>
            .ss { display: flex; flex-direction: column; align-items: center; text-align: center; margin: 40px auto 0; max-width: 720px; padding: 0 8px; }
            .ss-etik { color: #A68F55; font-size: 14px; letter-spacing: .35em; text-transform: uppercase; padding-left: .35em; }
            .ss-rub { font-size: 44px; font-weight: 600; text-transform: uppercase; line-height: 1; margin-top: 10px; }
            .ss-div { color: rgba(255,255,255,.75); font-size: 18px; margin-top: 10px; }
            .ss-stat { display: grid; grid-template-columns: repeat(4, 1fr); width: 100%; margin: 28px 0 22px; border-top: 1px solid rgba(166,143,85,.5); border-bottom: 1px solid rgba(166,143,85,.5); }
            .ss-stat div { padding: 14px 4px; }
            .ss-stat div + div { border-left: 1px solid rgba(255,255,255,.12); }
            .ss-stat b { display: block; font-size: 36px; line-height: 1; font-weight: 600; font-variant-numeric: lining-nums; }
            .ss-stat span { display: block; font-size: 11px; letter-spacing: .2em; text-transform: uppercase; color: rgba(255,255,255,.6); margin-top: 6px; padding-left: .2em; }
            .ss-linje { width: 64px; height: 2px; background: #A68F55; margin: 26px 0 22px; }
            .ss-sista-etik { color: #A68F55; font-size: 12px; letter-spacing: .3em; text-transform: uppercase; padding-left: .3em; margin-bottom: 12px; }
            .ss-sista { display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: center; gap: 16px; width: 100%; max-width: 520px; color: #fff; text-decoration: none; }
            .ss-lag { display: flex; align-items: center; gap: 10px; min-width: 0; font-size: 16px; font-weight: 600; text-transform: uppercase; line-height: 1.1; }
            .ss-lag.v { justify-content: flex-end; text-align: right; }
            .ss-lag.h { justify-content: flex-start; text-align: left; }
            .ss-lag img { height: 34px; flex: none; }
            .ss-res { font-size: 34px; font-weight: 600; font-variant-numeric: lining-nums; white-space: nowrap; }
            .ss-sista:hover .ss-res { color: #A68F55; }
            .ss-vi { color: rgba(255,255,255,.75); font-size: 18px; margin: 22px 0 30px; }
            .ss-knappar { display: flex; gap: 12px; justify-content: center; margin-bottom: 64px; }
            @media (max-width: 767px) {
              .ss-rub { font-size: 38px; }
              .ss-stat b { font-size: 30px; white-space: nowrap; }
              .ss-stat span { font-size: 9px; letter-spacing: .12em; padding-left: .12em; }
              .ss-sista { gap: 10px; align-items: start; }
              .ss-lag img { height: 44px; }
              .ss-res { margin-top: 8px; }
              .ss-lag { flex-direction: column; gap: 6px; font-size: 13px; }
              .ss-lag.v, .ss-lag.h { text-align: center; justify-content: flex-start; }
              .ss-lag.v img { order: -1; }
              .ss-res { font-size: 30px; }
              .ss-knappar a { width: 140px; }
            }
            @media (min-width: 768px) { .ss-rub { font-size: 64px; } .ss-stat b { font-size: 46px; } .ss-lag { font-size: 18px; } .ss-res { font-size: 40px; } }
          </style>
          <div class="ss">
            <div class="ss-etik">Säsongen är slut</div>
            <div class="ss-rub">Tack för ${aktuelltAr}</div>
            <div class="ss-div" id="ss-div">${div}</div>
            <div class="ss-linje"></div>
            <div class="ss-sista-etik">Sista matchen</div>
            <a class="ss-sista" href="./matcher.html#${sista.id}" aria-label="Sista matchen: Fiumelago ${sv}–${sd} ${sista.motstandare}">
              <span class="ss-lag v">Fiumelago <img src="./assets/fiumelago_logotyp.png" alt=""></span>
              <span class="ss-res">${sv} – ${sd}</span>
              <span class="ss-lag h"><img src="${sista.logga}" alt=""> ${sista.motstandare}</span>
            </a>
            <p class="ss-vi">Säsong ${Number(aktuelltAr) + 1} drar igång till våren.</p>
            <div class="ss-knappar">
              <a href="#tabellen" class="inline-block w-[168px] text-center py-2 border border-white text-white text-sm uppercase hover:bg-[#A68F55] hover:text-[#0A121A] transition">Tabellen</a>
              <a href="./matcher.html" class="inline-block w-[168px] text-center py-2 border border-white text-white text-sm uppercase hover:bg-[#A68F55] hover:text-[#0A121A] transition">Alla matcher</a>
            </div>
          </div>`;
      } else if (container) {
        // Ingen kommande match: visa senast spelade matchen istället
        const sista = data.matcher
          .filter(m => m.spelad === true)
          .sort((a, b) => a.datum.localeCompare(b.datum))
          .pop();

        if (sista) {
          const [år, månad, dag] = sista.datum.split("-").map(Number);
          const matchDate = new Date(år, månad - 1, dag);

          const datumFormaterat = matchDate.toLocaleDateString("sv-SE", {
            weekday: "long",
            day: "numeric",
            month: "long",
          });

          const [vi, dom] = sista.resultat.split(/[\u2013-]/).map(Number);
          const utfall = vi > dom ? "Vinst" : vi < dom ? "Förlust" : "Oavgjort";

          container.innerHTML = `
            <style>
              .sm-rad { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
              .sm-lag { display: flex; flex-direction: column; align-items: center; gap: 8px; }
              .sm-vs { color: #A68F55; font-size: 28px; font-weight: 600; line-height: 1; }
              .sm-res { color: #fff; font-size: 44px; font-weight: 600; line-height: 1; white-space: nowrap; font-variant-numeric: lining-nums; margin-top: 12px; }
              .sm-utfall { color: #A68F55; font-size: 15px; text-transform: uppercase; letter-spacing: 0.35em; margin-top: 10px; padding-left: 0.35em; }
              .sm-namn { font-size: 26px; font-weight: 600; text-transform: uppercase; line-height: 1.05; }
              .sm-logo { height: 52px; width: auto; }
              @media (min-width: 768px) {
                .sm-rad { display: grid; grid-template-columns: 1fr auto 1fr; max-width: 600px; margin: 28px auto 4px; align-items: start; gap: 24px; }
                .sm-lag { flex-direction: column; align-items: center; gap: 14px; }
                .sm-vs { font-size: 32px; margin-top: 18px; }
                .sm-hoger .sm-logo { order: -1; }
                .sm-res { font-size: 52px; }
                .sm-namn { font-size: 30px; text-align: center; text-wrap: balance; }
                .sm-logo { height: 64px; }
                .sm-utfall { font-size: 17px; }
              }
            </style>

            <div class="flex flex-col items-center gap-[12px] mt-[48px] mb-[32px] md:mt-[16px] md:mb-[24px] text-center">
              <div class="text-[#A68F55] text-[40px] md:text-[56px] font-semibold uppercase leading-none">
                Senaste match
              </div>

              <div class="sm-rad">
                <div class="sm-lag sm-vanster">
                  <img src="./assets/fiumelago_logotyp.png" alt="Fiumelago" class="sm-logo" />
                  <div class="sm-namn">Fiumelago</div>
                </div>
                <div class="sm-vs">vs.</div>
                <div class="sm-lag sm-hoger">
                  <div class="sm-namn">${sista.motstandare}</div>
                  <img src="${sista.logga}" alt="${sista.motstandare}" class="sm-logo" />
                </div>
              </div>

              <div class="sm-res">${vi} – ${dom}</div>
              <div class="sm-utfall">${utfall}</div>
            </div>

            <p class="text-[18px] md:text-[24px] leading-tight text-white mt-[8px] mb-[40px]">
              ${datumFormaterat} – ${sista.tid} – ${sista.arena}
            </p>

            <div class="w-full flex justify-center mb-[64px]">
              <a href="#tabellen" class="inline-block w-[168px] text-center py-2 border border-white text-white text-sm uppercase hover:bg-[#A68F55] hover:text-[#0A121A] transition">
                Tabellen
              </a>
            </div>
          `;
        } else {
          container.innerHTML = `
            <div class="flex flex-col items-center gap-[12px] mt-[48px] mb-[32px] text-center">
              <div class="text-[#A68F55] text-[40px] md:text-[56px] font-semibold uppercase leading-none">
                Ingen kommande match
              </div>
            </div>
          `;
        }

        console.warn("⚠️ Ingen kommande match hittades.");
      }

      // Skapa matchkort (HTML-sträng)
      function createMatchCard(match) {
        const { datum, tid, motstandare, resultat, spelad, logga } = match;
        const harReferat = !!REFERAT[match.id];
        const lank = spelad;                       // alla spelade matcher länkar till matchsidan
        const status = spelad ? "Avslutad match" : "Kommande match";
        const fiumelagoLogo = "./assets/icons/fiumelago.png";

        let resultClass = "";
        if (spelad && resultat) {
          const [fiumelagoMål, motståndareMål] = resultat.split(/[\u2013-]/).map(Number);
          if (fiumelagoMål > motståndareMål) resultClass = "vinst";
          else if (fiumelagoMål < motståndareMål) resultClass = "forlust";
          else resultClass = "oavgjort";
        }

        const baseClass = `match-card${spelad ? ` avslutad ${resultClass}` : ""}`;
        const allClasses = baseClass;

        const mainInfo = spelad
          ? `<div class="match-result-label">Resultat</div><div class="match-result">${resultat}</div>`
          : `<div class="match-result-label">Speldatum</div><div class="match-result">${datum} ${tid}</div>`;

        return `
          <${lank ? `a href="./matcher.html#${match.id}"` : "div"} class="${allClasses} flex flex-col justify-between items-center text-center p-4 h-full">
            ${harReferat ? `<span class="mk-ref-prick" aria-hidden="true"></span>` : ""}${lank ? `<span class="mk-ref">${harReferat ? "Läs referat" : "Se matchen"}</span>` : ""}
            <div class="match-status">${status}</div>
            <div class="my-2 flex flex-col items-center">
              <img src="${fiumelagoLogo}" alt="Fiumelago" class="match-logo" />
              <div class="match-teams">Fiumelago</div>
              <div class="vs-only">vs.</div>
              <div class="match-teams">${motstandare}</div>
              <img src="${logga}" alt="${motstandare}" class="match-logo" />
            </div>
            <div class="mt-2">${mainInfo}</div>
          </${lank ? "a" : "div"}>
        `;
      }

      customElements.whenDefined("swiper-container").then(() => {
        const swiperEl = document.querySelector("#matchcards");

        Object.assign(swiperEl, {
          slidesPerView: 1,
          spaceBetween: 12,
          centeredSlides: true,
          pagination: {
            el: '.hero-pagination',
            clickable: true,
          },
          breakpoints: {
            640: {
              slidesPerView: 2,
              spaceBetween: 12,
              centeredSlides: false,
            },
            768: {
              slidesPerView: 3,
              spaceBetween: 16,
              centeredSlides: false,
            },
            1024: {
              slidesPerView: 4,
              spaceBetween: 20,
              centeredSlides: false,
            },
            1280: {
              slidesPerView: 5,
              spaceBetween: 24,
              centeredSlides: false,
            },
          },
          virtual: {
            slides: data.matcher.map(createMatchCard),
          },
          navigation: {
            nextEl: '#nextBtn',
            prevEl: '#prevBtn',
          }
        });

        swiperEl.initialize();
        const nasta = data.matcher.findIndex(m => !m.spelad);
        const start = nasta === -1 ? data.matcher.length - 1 : Math.max(0, nasta - 1);
        swiperEl.swiper.slideTo(start, 0);
        document.getElementById("prevBtn").classList.toggle("invisible", swiperEl.swiper.isBeginning);
        document.getElementById("nextBtn").classList.toggle("invisible", swiperEl.swiper.isEnd);

        const swiper = swiperEl.swiper;
        swiper.on('slideChange', () => {
          document.getElementById("prevBtn").classList.toggle("invisible", swiper.isBeginning);
          document.getElementById("nextBtn").classList.toggle("invisible", swiper.isEnd);
        });
      });
    })
    .catch(error => {
      console.error("❌ Fel vid hämtning av matchdata:", error);
    });

  // Hantera klick på referat-kort
  document.addEventListener("click", function (e) {
    const card = e.target.closest(".referat-card");
    if (card && card.dataset.referat) {
      document.getElementById("referat-content").textContent = card.dataset.referat;
      document.getElementById("referat-modal").classList.remove("hidden");
    }
  });

});
