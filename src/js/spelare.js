// Lagkarusellen på startsidan. Startar när karusell.js har byggt spelarna.
document.addEventListener("karusell-klar", () => {
  // Sidan laddar ibland så snabbt att spelarna är klara innan Swiper-biblioteket hunnit laddas – vänta in det
  let forsok = 0;
  const vanta = () => { if (window.Swiper) starta(); else if (forsok++ < 100) setTimeout(vanta, 50); };
  vanta();
});

function starta() {
  if (starta.klar) return; starta.klar = true;
  const namnEl = document.getElementById("player-name");
  const posEl = document.getElementById("player-position");
  const visa = sw => {
    const el = sw.slides[sw.activeIndex] && sw.slides[sw.activeIndex].querySelector(".player-img");
    namnEl.classList.add("opacity-0"); posEl.classList.add("opacity-0");
    setTimeout(() => {
      namnEl.textContent = el ? el.dataset.player : ""; posEl.textContent = el ? el.dataset.position : "";
      namnEl.classList.remove("opacity-0"); posEl.classList.remove("opacity-0");
    }, 150);
  };
  const lagetSwiper = new Swiper(".laget-swiper", {
    loop: true,
    centeredSlides: true,
    initialSlide: 0,
    spaceBetween: 12,
    slidesPerView: 1,
    slideToClickedSlide: true,
    breakpoints: { 640: { slidesPerView: 3 }, 1024: { slidesPerView: 5 } },
    on: { init: visa, slideChange: visa },
  });
  document.querySelector(".custom-prev").addEventListener("click", () => lagetSwiper.slidePrev());
  document.querySelector(".custom-next").addEventListener("click", () => lagetSwiper.slideNext());
}
