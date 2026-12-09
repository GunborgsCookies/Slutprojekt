// Årets spelare i Trophy Room. Hämtas från src/data/spelare.json:
// spelarens "aretsSpelare" (åren) och "aretsInfo" (bild och motivering per år) – fylls i under Spelare i admin.
(function () {
  const bild = document.getElementById('playerImage');
  if (!bild) return;
  let lista = [], i = 0;
  const visa = n => {
    const p = lista[n]; if (!p) return; i = n;
    bild.src = p.bild || './assets/aretsspelare.png';
    bild.style.objectFit = p.bild ? '' : 'contain';
    document.getElementById('playerName').textContent = p.namn;
    document.getElementById('playerText').textContent = p.text || '';
    document.getElementById('playerYear').textContent = p.ar;
  };
  document.getElementById('prevPlayer').addEventListener('click', () => visa((i - 1 + lista.length) % lista.length));
  document.getElementById('nextPlayer').addEventListener('click', () => visa((i + 1) % lista.length));
  fetch('./src/data/spelare.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
    (d.spelare || []).forEach(s => (s.aretsSpelare || []).forEach(ar => {
      const info = (s.aretsInfo || {})[ar] || {};
      lista.push({ ar: Number(ar), namn: s.namn, id: s.id, bild: info.bild, text: info.text });
    }));
    lista.sort((a, b) => a.ar - b.ar);
    visa(lista.length - 1);
  }).catch(() => {});
})();
