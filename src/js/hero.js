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
  fetch('./src/data/data.json?ts=' + Date.now())
    .then(res => {
      if (!res.ok) {
        throw new Error(`Kunde inte hämta data.json: ${res.status}`);
      }
      return res.json();
    })
    .then(data => {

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
              Matchdag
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
        const { datum, tid, motstandare, resultat, spelad, logga, referat } = match;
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
        const allClasses = referat ? `${baseClass} referat-card` : baseClass;
        const referatAttr = referat ? `data-referat="${referat}"` : "";

        const mainInfo = spelad
          ? `<div class="match-result-label">Resultat</div><div class="match-result">${resultat}</div>`
          : `<div class="match-result-label">Speldatum</div><div class="match-result">${datum} ${tid}</div>`;

        return `
          <div class="${allClasses} flex flex-col justify-between items-center text-center p-4 h-full" ${referatAttr}>
            <div class="match-status">${status}</div>
            <div class="my-2 flex flex-col items-center">
              <img src="${fiumelagoLogo}" alt="Fiumelago" class="match-logo" />
              <div class="match-teams">Fiumelago</div>
              <div class="vs-only">vs.</div>
              <div class="match-teams">${motstandare}</div>
              <img src="${logga}" alt="${motstandare}" class="match-logo" />
            </div>
            <div class="mt-2">${mainInfo}</div>
          </div>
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
