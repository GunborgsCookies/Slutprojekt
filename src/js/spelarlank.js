// Gör spelarna i karusellen klickbara -> spelare.html?id=...
document.addEventListener('karusell-klar', () => {
  const slug = (namn) => namn.toLowerCase().trim()
    .replace(/[åä]/g, 'a').replace(/ö/g, 'o').replace(/é/g, 'e')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const till = (namn) => { if (!namn) return; const el = document.querySelector(`.player-img[data-player="${CSS.escape(namn)}"]`); location.href = './spelare.html?id=' + ((el && el.dataset.id) || slug(namn)); };

  // Klick på spelarbilden
  document.querySelectorAll('.player-img').forEach(img => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => { if (img.closest('.swiper-slide-active')) till(img.dataset.player); });
  });

  // Klick på namnet i den blå raden under karusellen
  const namn = document.getElementById('player-name');
  if (namn) {
    namn.style.cursor = 'pointer';
    namn.title = 'Visa spelarprofil';
    namn.addEventListener('click', () => till(namn.textContent));
  }
});
