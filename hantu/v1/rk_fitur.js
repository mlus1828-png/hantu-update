/* [BARU] Tips earphone, Pengaturan, Best Time, Catatan misteri */
(function () {
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const S = window.RKSET = Object.assign({ vol: 1, sens: 1, bright: 1 }, get('rk_set', {}));
  const CATATAN = [
    ['Halaman Harian', '“Sejak malam Jumat, ada yang menyisir rambut di kamar belakang. Padahal kamar itu kosong.”'],
    ['Pesan untuk Ibu', '“Bu, jangan pulang dulu. Dia meniru suaraku.”'],
    ['Catatan Penjaga', '“Kalau tawanya terdengar jauh, artinya dia sudah dekat.”'],
    ['Kertas Gosong', '“Kami sudah membakar fotonya. Paginya foto itu kembali, dan dia tersenyum.”'],
    ['Daftar Nama', 'Tujuh nama dicoret. Nama kedelapan masih kosong… tintanya basah.'],
    ['Resep Aneh', '“Garam di ambang pintu. Jangan sampai garisnya putus.”'],
    ['Surat Terakhir', '“Namanya Sari. Dia hanya mencari anaknya yang hilang di rumah ini.”'],
    ['Sobekan Terakhir', '“Jangan menoleh saat pintu keluar terbuka. Dia ingin ikut.”']
  ];
  let punya = get('rk_notes', []), dapatRonde = 0, waktu = 0, lalu = performance.now();
  const fmt = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0');

  // Volume (semua suara lewat master)
  const volume = () => { if (master) master.gain.value = 0.9 * S.vol; };
  const _audio = audioInit; audioInit = function () { _audio(); volume(); };
  const terang = () => { $('gl').style.filter = S.bright === 1 ? '' : 'brightness(' + S.bright + ')'; };
  terang();
  [['vol', volume], ['sens', null], ['bright', terang]].forEach(([k, fn]) => {
    const el = $('s_' + k), lbl = $('v_' + k), tampil = () => lbl.textContent = Math.round(S[k] * 100) + '%';
    el.value = S[k]; tampil();
    el.oninput = () => { S[k] = +el.value; put('rk_set', S); tampil(); fn && fn(); };
  });

  // Best time: waktu jeda tidak dihitung
  setInterval(() => {
    const n = performance.now(), d = Math.min(0.5, (n - lalu) / 1000); lalu = n;
    if (ROUND && !PAUSED && !ME.escaped) waktu += d;
  }, 100);
  let kunci = '';
  const _start = startRound; startRound = function (seed, diff, order, mode, isHost, mapId) {
    const r = _start.apply(this, arguments);
    waktu = 0; dapatRonde = 0; kunci = (mapId || SELMAP) + '|' + diff + '|' + HANTU; return r;
  };
  const _escape = escapeNow; escapeNow = function () {
    _escape();
    const best = get('rk_best', {}), baru = !best[kunci] || waktu < best[kunci];
    if (baru) { best[kunci] = waktu; put('rk_best', best); }
    $('endS').textContent += ' Waktu: ' + fmt(waktu) + (baru ? ' 🏆 REKOR BARU!' : ' (Terbaik: ' + fmt(best[kunci]) + ')');
  };

  // Sobekan kertas: ditemukan saat membuka laci (maks. 2 per ronde)
  const _open = openSpot; openSpot = function (s, byMe) {
    const baru = !s.open; _open(s, byMe);
    if (!baru || !byMe || dapatRonde >= 2 || (dapatRonde > 0 && Math.random() > 0.25)) return;
    const sisa = CATATAN.map((c, i) => i).filter(i => !punya.includes(i));
    if (!sisa.length) return;
    punya.push(sisa[0]); put('rk_notes', punya); dapatRonde++;
    const p = $('rkPaper'); p.textContent = '📜 Sobekan kertas ditemukan: ' + CATATAN[sisa[0]][0] + ' (baca di menu Catatan)';
    p.style.display = 'block'; setTimeout(() => p.style.display = 'none', 3500);
  };

  function isiRekor() {
    const best = get('rk_best', {}), lv = ['Mudah', 'Normal', 'Sulit'];
    const rows = Object.keys(best).map(k => { const [m, d, h] = k.split('|'); return '<div>⏱ ' + m + ' · ' + (lv[d] || d) + (h === 'kakek' ? ' · Grandpa' : ' · Kunti') + ': <b>' + fmt(best[k]) + '</b></div>'; });
    $('rkBest').innerHTML = rows.join('') || 'Belum ada rekor. Kabur dulu!';
    $('rkCount').textContent = punya.length + '/' + CATATAN.length;
    $('rkNotes').innerHTML = CATATAN.map((c, i) => punya.includes(i) ? '<div class="note"><b>' + c[0] + '</b><br>' + c[1] + '</div>' : '<div class="note off">🔒 Belum ditemukan</div>').join('');
  }
  let asal = 'menu';
  const buka = (dari, id) => { asal = dari; if (id === 'rkRec') isiRekor(); show(id); };
  $('bSet').onclick = () => buka('menu', 'rkSet');
  $('bSetPause').onclick = () => buka('pause', 'rkSet');
  $('bRec').onclick = () => buka('menu', 'rkRec');
  document.querySelectorAll('.rkBack').forEach(b => b.onclick = () => show(asal));
  const _back = window.__back; window.__back = function () {
    if ($('rkSet').style.display === 'flex' || $('rkRec').style.display === 'flex') { show(asal); return true; }
    return _back();
  };

  // Tips earphone: muncul sekali saat masuk
  addEventListener('load', () => { const t = $('rkEar'); t.style.display = 'block'; setTimeout(() => t.style.display = 'none', 7000); });
})();
