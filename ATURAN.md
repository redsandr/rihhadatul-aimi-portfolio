# Aturan game "Sebas works late"

Satu aturan untuk setiap hal. Kalau kode atau cerita berlawanan dengan halaman ini, halaman ini yang benar.
Perubahan yang menyentuh inti cerita ditanyakan dulu ke Sebas.

## Siapa ada di mana
1. Setiap orang hanya ada satu. Urutan siapa yang mengatur posisinya: pertarungan, adegan, teman yang ikut berjalan, orang yang menunggu Sebas, lalu tempat biasanya. (`people()` di `Town.js`)
2. Orang yang dipasang oleh adegan dilepas otomatis saat adegan selesai. (`endCut()`)
3. Sesudah adegan, orang mulai dari tempat adegan berakhir. Kalau dia memang tinggal di situ, pakai `t.hand(id, x, y, { stays: true })`. Jangan mengembalikan orang ke tempat lama.
4. Tidak ada yang menembus tembok. Kalau jalannya tertutup, dia menunggu sampai di luar layar.
5. Orang yang sedang makan tetap makan sampai bantuan Sebas selesai, bukan sampai dia menawarkan.
6. Tidur, duduk, dan berbaring diatur lewat `base`, supaya tidak berubah saat Sebas keluar masuk.

## Kucing
0. Lyusha betina: *she*. Hanya orang yang belum kenal yang boleh bilang *it*.
1. Hanya ada satu Lyusha. Selama ikut Sebas, dia tidak ada di karpet rumah.
2. Dia berdiri di samping kaki Sebas, tidak pernah di atasnya. (`heel()`)
3. Kalau disuruh pulang, dia pulang dan tidak muncul lagi di tempat lain.
4. **Kedekatan** punya empat tingkat (0 sampai 3) dan tidak pernah turun. Aturannya hanya di `src/game/lyusha.js`: kota, buku catatan, tas, dan obrolan membaca dari sana.
5. Yang menambah: makan (+2, sekali per 7 pintu), main tali (+2, per 5 pintu), elus (+1, per 3 pintu), dielus waktu ada geledek (+2). "Pintu" = setiap kali pindah tempat, jadi tidak bisa dikebut dengan mengulang.
6. Tingkat 1: total 3. Tingkat 2: total 10, minimal 2 kali makan dan 1 kali main. Tingkat 3: total 20, minimal 3 kali makan dan 3 kali main.
7. Yang terlihat: jarak dia mengikuti, bagian yang boleh dielus, dan cara dia menghadapi geledek (sembunyi makin sebentar; di tingkat 3 berdiri di depan Sebas).
8. Keuntungan hanya kalau dia **ikut**. Tingkat 1: membawakan makanan untuk tombol Eat. Tingkat 2: memperingatkan serangan dari belakang, dan sesudah dielus atau diajak main pukulan pertama tidak dihitung. Tingkat 3: sekali per pertarungan, teriakannya menyelamatkan Sebas (tidak di duel).
9. Whiskas ada di meja warung, dicatat di bon. Paling banyak dua di saku. Setelah tiga bungkus, bonnya harus diperiksa dulu: cari baris yang salah hitung.
10. Selama adegan dengan dia, kota yang menggambar Lyusha (`t.loose === t.stray`), bukan adegan prolog. Kalau tidak, dia terlihat dua.

11. Di rumah dia juga Lyusha yang sama, bukan kucing karpet. Dia pindah tempat sendiri (`wander()`), dan dielus di tempat dia berada.
12. Perlindungan sesudah dielus hanya dipakai kalau dia ikut. Kalau dia di rumah, perlindungannya disimpan. (`calm()`)

## Tempat untuk berdua
Semua ada di `town/where.js`. Interaksi bebas tidak boleh menulis titik sendiri.
1. Tempat dicari dari posisi mereka sekarang: lantainya kosong, bisa dicapai, dan tidak tertutup benda di depannya (`covered()`). Lantai kosong di belakang jendela atau meja tetap salah.
2. Elus: `together()`. Memberi barang dan tangan di bahu: `facing()`. Main tali: `playground()`. Kucing datang ke Sebas: `beside()`.
3. Yang dipilih selalu yang langkahnya paling sedikit. Kalau satu orang tidak punya ruang, yang lain yang bergerak.
4. Tidak ada yang digeser supaya pas. Kalau harus pindah, dia berjalan.
5. Kalau memang tidak ada tempat, Sebas bilang tidak bisa. Gerakannya tidak dipaksakan.
6. Titik tetap hanya untuk adegan yang tempat dan orangnya memang dipasang (Selasa sampai prolog, misi Ciri dan Theresa).

## Simpanan
1. Isi simpanan masuk lewat `new Town({ vars })`, bukan sesudahnya. Kota sudah menulis simpanan waktu masuk tempat pertama, jadi kalau terlambat, simpanan lama tertimpa.
2. Tempat terakhir ada di `vars.at` dan dipakai lagi oleh `resume()`. Tidak dicatat saat adegan, mimpi, bertarung, naik motor, hari Selasa dan Rabu, atau Jumat bagian 1 sampai 6.
3. Simpanan punya nomor versi `v`. Kalau bentuknya berubah, naikkan `VERSION` di `progress.js` dan tulis satu langkah pengubah di `UPGRADES`.
4. Start over dan memuat file selalu menyisakan satu cadangan (`...-spare`).

## Ruang uji
1. Buka lewat `main.bat` pilihan 2, tombol Test room di layar judul, atau `/game/?uji`. Hanya ada saat server lokal, tidak ikut ke versi online.
2. Simpanannya sendiri (`audit-lab-v1`), jadi simpanan asli tidak tersentuh.
3. Panel buka/tutup: tombol ` atau F2. Kotak cari menerima apa saja; Enter menjalankan hasil teratas. `#nama` mencari tanda cerita, `nama = nilai` mengubah angka, kode `UJI1:` membuka keadaan yang disalin.
4. Klik kanan memindahkan Sebas. Shift + klik kanan memindahkan orang yang terakhir dipilih.
5. Kode ada di `src/game/uji/`. `langkah.js` menyusun simpanan dengan menanyai `done()` tiap langkah misi, jadi misi baru ikut sendiri. `kendali.js` memasang kendali dari luar `Town`. Jangan menaruh kode ruang uji di dalam mesin game.

## Bahaya
1. Saat ada musuh, semua yang tidak ikut bertarung lari ke jalan keluar dan tidak kembali selama Sebas masih di sana.
2. Yang boleh tetap tinggal diberi `brave` (sekarang hanya Guts di kuburan).

## Urutan cerita Ciri
Peta selesai (`r2`), makan malam ramai "Move up" (`sp2`), baru jalan ke hutan (`r3`). Jalan keluar kota terkunci sampai `sp2` selesai.

## Cuaca
1. Musim dingin mulai saat penunggang datang (`r4-met`) dan berlaku di semua tempat luar sampai misi Ciri selesai (`r6`). Setelah itu baru mencair.
2. Dunia Theresa tidak ikut musim dingin.
3. Perubahan cuaca memudar, tidak pernah melompat.

## Gambar
1. Mulut netral saat diam, dari depan dan samping.
2. Wajah chatbox digambar di `<canvas>` (`Portrait.jsx`), jangan `<img>` yang sumbernya diganti-ganti.
3. Data gambar per orang punya nama sendiri: `p.trod` untuk jejak salju, `p.whole` untuk posisi piksel. Bentrok nama di sini pernah membuat semua orang hilang.
4. Kamera di luar cutscene tidak berubah. Cutscene harus sama persis dengan game.
5. Cutscene baru dimainkan langsung di dalam game (`t.direct`). Jangan membuat film bergambar baru.
6. Rumah: pintu dan jendela jalan ada di sisi bawah (dekat pintu). Jendela di dinding belakang menghadap atap-atap di belakang rumah, bukan jalan.
7. Barang yang dipegang mendarat di titik yang sama persis dengan tempat ia berdiri setelahnya (`selasa/gerak.js`: `pose`, `holding`, `tilt`). Tidak ada barang yang muncul sendiri.
8. Lyusha tidak pernah pindah tempat tanpa berjalan atau melompat (`walks`, `hops`, `pads`).
9. Ekspresi tiap orang hanya diatur di `art/sebas/peran.py`: seberapa besar ia menunjukkan perasaan, dan wajah khusus miliknya. `moods.py` dan `art/wajah/` hanya menggambar. Jangan membuat tabel ekspresi kedua, juga tidak di dalam game.
10. Suasana wajah di dalam game dipilih oleh `bodyOf` di `src/game/town/looks.js`, bukan ditulis per adegan. Orang yang masih luka tidak tertawa lepas.
11. Semua kain yang kena angin memakai `hangs` dari `src/game/town/cloth.js`. Berat kain yang menentukan geraknya.

## Hari sebelum prolog

1. Hari mana yang sedang dimainkan hanya ditentukan `dayOf(flags)` di `src/game/prologue.js`. Simpanan yang sudah punya `pro` atau `pro-on` tidak pernah dikembalikan ke Selasa atau Rabu.
2. Nama teman yang mengundang hanya ada di `FRIEND`, berkas yang sama. Jangan ditulis langsung di dialog.
3. Isi layar dan kertas dari dekat harus muat di x 13 sampai 207. HP yang sempit memotong sisanya.
4. Tulisan di layar hari Rabu memakai `rabu/huruf.js`, supaya angka 8, 3, dan 0 tidak tertukar.
5. Pose sambil berdiri menghadap ke atas atau ke bawah harus punya `walk: true`. Tanpa itu badannya digambar menyamping.
6. Tangan putih Lyusha tidak pernah keluar dari pintu depan. Tidak ada warga yang tahu ada kucing sebelum prolog.
7. Saat berinteraksi dia menghadap ke bendanya, bukan ke `mark` (itu cuma tempat panah). Yang melihat ke jalan (jendela depan, pintu depan) menghadap ke bawah.
8. Lyusha tidak pernah berkata-kata, juga waktu dimainkan. Suaranya hanya ngeong, sisanya gerakan.
9. Lyusha tidak pernah dipindah dengan mengubah `x` dan `y` selama kelihatan. Pakai `comes()` di `selasa/gerak.js`: dia turun dulu, lalu berjalan atau berlari.
10. Mantel bertudung tidak boleh kelihatan dipakai Sebas sebelum penyelidikan Sebastian selesai.
11. Dialog Sebas: jawab yang ada di depannya dengan kalimat biasa. Jangan menutup setiap kalimat dengan lelucon atau pepatah, jangan memberi benda perasaan, dan jangan menjelaskan apa yang baru saja dilihat pemain.

## Jurnal, Follow, dan titik emas
Sebas yang menentukan tempo. Tiga hal ini terpisah dan tidak pernah saling menyalakan. (`heard.js`)
1. **Didengar**: jadi satu baris di jurnal sesudah dialognya selesai. Tidak ada kartu, tidak ada titik emas. Yang belum didengar tidak ditampilkan, dan jumlah yang tersisa tidak disebut. (`told()`)
   Orang yang baru **terlihat** masuk "Who's still up": hanya siapa orangnya, bukan urusannya. (`noticed()`)
   Judul dan keterangan tidak boleh menyebut hal yang belum diketahui. Kalau perlu, urusan itu punya `before`. (`titleOf()`)
2. **Disanggupi**: pindah ke "I said I'd do this". Tetap tidak ada titik emas, dan bisa dikerjakan tanpa Follow.
3. **Follow**: panel dan titik emas untuk satu urusan. Mati saat urusan itu selesai, dan misi berikutnya tidak menyala sendiri.
4. Kecuali darurat (Ciri terluka, tamu yang menunggu dengan kompor menyala): penunjuk menyala sendiri lalu mati lagi. Yang tadinya diikuti disimpan, dan pemain menekan Resume sendiri. (`rush()`)
5. Selama hari-hari sebelum prolog, prolog, dan Jumat hanya ada satu urusan, jadi tidak ada tombol Follow.
6. Penunjuk tidak mengubah rutinitas warga. Kalau orangnya sedang pulang, titik menuju tempat biasanya, dan jurnal menulis bahwa ia belum kembali.
7. Undangan biasa diucapkan satu kali. Menolak tidak dihukum dan tidak diulang.
8. Tanda di atas klaim CV hanya terlihat dari dekat, atau saat klaim diikuti. Tidak pernah saat adegan atau saat ia duduk.
9. Kalau tidak ada urusan cerita di jurnal, ada "Take a walk", supaya pemain tidak buntu.

## Sesudah kotak pos
1. Hanya "Lyusha's safe." Tidak ada panel CV, kartu rahasia, atau "Mission finished".
2. Pertama kali pulang, Lyusha masuk dan tinggal di rumah sampai diajak lagi. Di rumah tidak ada yang menagih.
3. Tukang sate menawarkan piring satu kali: duduk, bungkus, atau jalan terus. Ia ingat pilihannya di kunjungan berikut. Yang ditawarkan sekali hanya panggilannya: Sebas selalu bisa memesan piring atau bungkusan sendiri, juga sesudah menolak. Bukan misi, bukan tanda pertemanan. Labelnya tetap "The satay cook" sampai ia percaya. (`town/piring.js`)
4. Nelayan tua hanya menceritakan yang ia lihat. Ia tidak menebak siapa orang itu. Kalau ia yang mengirim Sebas, Sebastian menanggapi soal kotak pos di pertemuan pertama.
5. Teman yang menunggu tidak pulang karena game ditutup lama. Kesabarannya dihitung dari saat game dibuka.

## Pertemanan

Rancangan lengkap ada di `PERTEMANAN.md`. Baru Bang Zul dan Kak Mutia yang memakai aturan ini.

1. Cap ketiga didapat waktu orang itu datang sendiri, bukan karena barang. (`src/game/town/visitors.js`)
2. Waktunya dihitung dari pintu yang dilewati pemain (`doors` dan `OWN` di `src/game/pace.js`), bukan dari misi utama.
3. Tamu tidak mengetuk waktu ada adegan, pertarungan, teman ikut berjalan, atau urusan mendesak. Tidak dibuka atau ditolak tidak dihukum.
4. Buku catatan menulis apa yang orang itu lakukan hanya sesudah terjadi satu kali.
5. Jeda "satu topik dulu" tidak berlaku kalau mereka baru melakukan sesuatu bersama.
6. `vars.seen` milik isi tas. Catatan kunjungan warga bernama `vars.visited`.
7. Berkas di `src/game/town/` tidak boleh mengimpor `heard.js` atau `quests.js`, karena keduanya mengimpor kota.

## Gang Belakang dan rute warga

1. Rute ada di `src/game/town/homes.js`. Tempat orang hanya diputuskan waktu Sebas lewat pintu, dihitung dari jumlah pintu, tidak dari jam.
2. Orang yang dibutuhkan misi, sedang ditunggu, atau punya hal baru untuk dikatakan selalu di posnya. Paling banyak dua dari jalan dan satu dari warung yang pergi bersamaan.
3. Orang yang baru dilihat Sebas tidak boleh sudah ada di tempat berikutnya.
4. Bang Zul tidak boleh pergi sebelum `zul-came`. Waktu ia pergi ada kardus di gerobaknya.
5. Obrolan di rumah ada di `src/game/homes.js` dan tercatat sebagai `~id-home-N`. Nama asli hanya disebut sesudah orang itu percaya.
6. Kursi Nenek terisi sesuai siapa yang percaya ke Sebas (`src/game/town/seats.js`). Tidak ada dialog yang menjelaskannya.
7. Tempat dengan langit terpisah memakai `sky`, dan lantai yang boleh basah atau bersalju ditulis di `flat`. Dinding tidak pernah basah.
8. Siapa saja yang sedang ada dan menghalangi jalan ditanyakan lewat `present(p)`. `around()` hanya untuk buku catatan.
9. `lane.js` hanya berisi tempatnya. Tiap kegiatan punya berkas sendiri: `washing.js` (jemuran, hujan, dan angin), `kentong.js` (pola), `dagangan.js` dengan `src/game/skewers.js` (tusuk sate), `longtable.js` (domino), dan `lanetales.js` (kejadian acak).
10. Pola kentongan dinilai dari perbandingan jeda, bukan kecepatan. Tidak ada tanda di layar. Pola yang belum diajarkan tidak berarti apa-apa.
11. Hanya satu hal terjadi pada satu waktu: langit menunggu sampai kejadian di gang selesai, dan kejadian tidak mulai saat jemuran sedang diselamatkan.
12. Nampan sate yang dibantu Sebas berlaku untuk satu malam ramai, lalu habis. Salah susun tidak dihukum, Bang Zul yang membetulkannya.

## Meja Theresa

1. Meja, bangku, keranjang roti, dan piring di TV dan di kincir sungguhan memakai angka dan gambar yang sama, dari `src/game/town/setting.js`. Ubah di sana, bukan di salah satu tempat saja.
2. Gerakan menggeser piring selalu selesai dulu, baru Theresa bicara.
3. Kartu misi "Have you eaten?" tidak boleh muncul sebelum prolog selesai, karena membocorkan pertanyaannya.
4. Piring sisa separuh tetap di meja sampai Theresa menegurnya di pertemuan berikutnya.

## Tangan dari dekat

1. Semua tangan dari dekat berasal dari `src/game/tangan.js` (tulang, lalu isi, lalu garis). Jangan menggambar tangan sendiri di adegan.
2. Empat jari tidak sama panjang, ibu jari keluar dari sisi telapak, cahaya selalu dari kiri atas, garis luar 1 piksel.
3. Ponsel dipegang dengan ibu jari di satu sisi dan empat ujung jari di sisi lain.
4. Lubang intip hanya memperlihatkan jalan lewat kaca cembung. Gagang pintu tidak pernah kelihatan dari situ.

## Musik dan bunyi

1. Tema tiap orang ada di `src/game/themes.js`. Orang yang belum kenal hanya terdengar melodi dan satu alat; alat lain masuk seiring kedekatan (`k`). Tidak ada tema yang memberi tahu bahwa ceritanya akan sedih.
2. Lagu tidak pernah dipotong. Yang lama terus bermain sambil mengecil (sekitar 4,6 detik; obrolan dekat 3,4; pertarungan 0,9), yang baru masuk tepat di ketukannya, dengan nada dasar dan tempo yang didekatkan.
3. Lagu tempat yang terpotong obrolan atau film dilanjutkan dari bar yang ditinggalkan, kalau belum lewat 100 detik.
4. Tema baru mulai 1,1 detik setelah obrolan dibuka, supaya sapaan singkat tidak membalik lagu jalan.
5. Akhiran nama lagu: `cook1` tingkat kenal, `friend~` versi pelan, `cook|` terdengar dari balik pintu.
6. Lagu baru atau yang diubah harus diukur ulang (`render` di `music.js`), lalu angkanya masuk `loudness.js`.
7. Musik di depan. Langkah, kain, ketikan dan suasana selalu lebih pelan dari musik; hanya pukulan dan pintu berat yang boleh sedikit di atasnya. Volume umum ada di `unlock()` di `sfx.js`. Bunyi yang diputar terus-menerus makin pelan sendiri.
8. Bunyi benda tidak boleh terasa diputar ulang. Tiap versi di `foley.js` punya ukuran, kecerahan dan panjang sendiri, dan versi yang sudah dua kali terdengar dibuat ulang.
9. Langkah mengikuti lantai yang tergambar, cuaca, dan sepatu orangnya (`town/footfall.js`). Bunyi hujan dan ruangan ada di `air.js`.
10. Kucing tidak mendengkur dengan bunyi. Dengkurnya hanya terlihat.
11. Setiap lagu dan bunyi baru muncul sendiri di ruang uji, tab Suara.
