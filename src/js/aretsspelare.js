// Årets spelare i Trophy Room. Hämtas från src/data/spelare.json:
// spelarens "aretsSpelare" (åren) och "aretsInfo" (bild och motivering per år) – fylls i under Spelare i admin.
(function () {
  const bild = document.getElementById('playerImage');
  if (!bild) return;
  let lista = [], i = 0;
  const visa = (n, riktning) => {
    const p = lista[n]; if (!p) return; i = n;
    if (riktning) { const del = bild.closest('.as-del') || bild; del.classList.remove('as-in-v', 'as-in-h'); void del.offsetWidth; del.classList.add(riktning > 0 ? 'as-in-h' : 'as-in-v'); }
    bild.src = p.bild || './assets/aretsspelare.png';
    bild.style.objectFit = p.bild ? '' : 'contain';
    document.getElementById('playerName').textContent = p.namn;
    document.getElementById('playerText').textContent = p.text || '';
    document.getElementById('playerYear').textContent = p.ar;
  };
  const forra = () => visa((i - 1 + lista.length) % lista.length, -1);
  const nasta = () => visa((i + 1) % lista.length, 1);
  document.getElementById('prevPlayer').addEventListener('click', forra);
  document.getElementById('nextPlayer').addEventListener('click', nasta);

  // Mobil: svep åt vänster för nästa år, åt höger för föregående
  const del = bild.closest('.as-del');
  if (del) {
    document.head.insertAdjacentHTML('beforeend', `<style>
      @keyframes asInH { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: none; } }
      @keyframes asInV { from { opacity: 0; transform: translateX(-28px); } to { opacity: 1; transform: none; } }
      .as-in-h .as-grid { animation: asInH .35s ease; } .as-in-v .as-grid { animation: asInV .35s ease; }
      .as-svep, .as-pokal-m { display: none; }
      .as-bildram { position: relative; }
      @media (max-width: 767px) {
        .as-del { touch-action: pan-y; }
        .as-pokal-m { display: block; position: absolute; right: -10px; bottom: -26px; width: 92px; filter: drop-shadow(0 8px 14px rgba(0,0,0,.45)); }
        .as-nav .as-pokal { display: none; }
        .as-nav { gap: 22px; margin-top: 26px; }
        .as-svep { display: block; font: 600 11px/1 'Source Sans Pro', sans-serif; letter-spacing: .18em; text-transform: uppercase; color: #A68F55; }
      }
      @media (prefers-reduced-motion: reduce) { .as-in-h .as-grid, .as-in-v .as-grid { animation: none; } }
    </style>`);
    // Mobil: pokalen som märke i hörnet av bilden, och "Svep för fler år" mellan pilarna
    const ram = document.createElement('div'); ram.className = 'as-bildram';
    bild.replaceWith(ram); ram.append(bild);
    const pokal = document.createElement('img'); pokal.className = 'as-pokal-m'; pokal.src = './assets/aretsspelare.webp'; pokal.alt = ''; pokal.loading = 'lazy';
    ram.append(pokal);
    const tips = document.createElement('span'); tips.className = 'as-svep'; tips.textContent = 'Svep för fler år';
    document.getElementById('prevPlayer').insertAdjacentElement('afterend', tips);
    let x0 = null, y0 = 0;
    del.addEventListener('touchstart', e => { if (innerWidth >= 768 || e.touches.length > 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    del.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? nasta : forra)();
    }, { passive: true });
  }
  fetch('./src/data/spelare.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
    (d.spelare || []).forEach(s => (s.aretsSpelare || []).forEach(ar => {
      const info = (s.aretsInfo || {})[ar] || {};
      lista.push({ ar: Number(ar), namn: s.namn, id: s.id, bild: info.bild, text: info.text });
    }));
    lista.sort((a, b) => a.ar - b.ar);
    visa(lista.length - 1);
  }).catch(() => {});
})();
