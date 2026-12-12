// Gör spelarna i karusellen klickbara -> spelare.html?id=...
// Ett tryck på tröjan som står i mitten öppnar profilen. Trycket läses själv (pointerdown/pointerup),
// så att det fungerar även när karusellen precis har rört sig – Swiper slukar annars klick under/efter en svepning.
document.addEventListener('karusell-klar', () => {
  const slug = (namn) => namn.toLowerCase().trim()
    .replace(/[åä]/g, 'a').replace(/ö/g, 'o').replace(/é/g, 'e')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  let pa = false;
  const till = (namn) => {
    if (!namn || pa) return; pa = true; setTimeout(() => { pa = false; }, 1500);
    const el = document.querySelector(`.player-img[data-player="${CSS.escape(namn)}"]`);
    location.href = './spelare.html?id=' + ((el && el.dataset.id) || slug(namn));
  };
  const sw = document.querySelector('.laget-swiper');

  // står tröjan i mitten av karusellen just nu? (det man ser, inte vad Swiper hunnit markera)
  const iMitten = (img) => {
    if (!sw) return true;
    const r = sw.getBoundingClientRect(), s = (img.closest('.swiper-slide') || img).getBoundingClientRect();
    return Math.abs((s.left + s.width / 2) - (r.left + r.width / 2)) < s.width / 2;
  };

  document.querySelectorAll('.player-img').forEach(img => { img.style.cursor = 'pointer'; });

  if (sw) {
    let start = null;
    sw.addEventListener('pointerdown', e => { start = e.isPrimary ? { x: e.clientX, y: e.clientY, t: Date.now() } : null; }, true);
    sw.addEventListener('pointercancel', () => { start = null; }, true);
    sw.addEventListener('pointerup', e => {
      const s = start; start = null;
      if (!s || Math.abs(e.clientX - s.x) > 10 || Math.abs(e.clientY - s.y) > 10 || Date.now() - s.t > 700) return;   // det var en svepning
      const slide = document.elementFromPoint(e.clientX, e.clientY)?.closest('.swiper-slide');
      const img = slide && slide.querySelector('.player-img');
      if (img && iMitten(img)) till(img.dataset.player);
    }, true);
  }
  // reserv för webbläsare utan pointer-händelser
  if (!window.PointerEvent) document.querySelectorAll('.player-img').forEach(img => img.addEventListener('click', () => { if (iMitten(img)) till(img.dataset.player); }));

  // Klick på namnet i den blå raden under karusellen
  const namn = document.getElementById('player-name');
  if (namn) {
    namn.style.cursor = 'pointer';
    namn.title = 'Visa spelarprofil';
    namn.addEventListener('click', () => till(namn.textContent));
  }
});
