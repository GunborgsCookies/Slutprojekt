// Gör spelarna i karusellen klickbara -> spelare.html?id=...
document.addEventListener('karusell-klar', () => {
  const slug = (namn) => namn.toLowerCase().trim()
    .replace(/[åä]/g, 'a').replace(/ö/g, 'o').replace(/é/g, 'e')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const till = (namn) => { if (!namn) return; const el = document.querySelector(`.player-img[data-player="${CSS.escape(namn)}"]`); location.href = './spelare.html?id=' + ((el && el.dataset.id) || slug(namn)); };

  // Klick på spelarbilden
  document.querySelectorAll('.player-img').forEach(img => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => {
      const sw = document.querySelector('.laget-swiper');
      const aktiv = sw && sw.querySelector('.swiper-slide-active');
      // tryck på den tröja som står i mitten öppnar profilen (eller vilken som helst om karusellen inte kommit igång)
      if (!aktiv || img.closest('.swiper-slide-active')) till(img.dataset.player);
    });
  });

  // Klick på namnet i den blå raden under karusellen
  const namn = document.getElementById('player-name');
  if (namn) {
    namn.style.cursor = 'pointer';
    namn.title = 'Visa spelarprofil';
    namn.addEventListener('click', () => till(namn.textContent));
  }
});
