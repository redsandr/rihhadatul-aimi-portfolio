# Daftar temuan Sebas saat main (dicatat 2026-12-25)

Urutan dari Sebas (diperbarui 2026-12-26): **semua yang visual dulu: grafik, animasi, kucing, lokasi, cutscene**. Baru bug alur dan kegiatan warga, lalu lagu dan suara.
Tanda: [ ] belum, [~] sebagian, [x] selesai dan sudah dilihat di dalam game.

## A. Grafik dan animasi (sekarang)
- [x] Wajah di kotak bicara untuk semua orang, setara punya Sebas, dengan ekspresi yang ikut berubah
- [x] Wajah itu digambar dengan cahaya lampu
- [x] Mulut netral saat tampak depan dan samping; ada wajah samping yang mulutnya jatuh di dagu
- [x] Spam Enter: kalimat penuh berkedip, lalu teksnya mengetik ulang dari awal
- [x] Sebas patah-patah saat percakapan
- [~] Karakter berkedip-kedip (flickering) di dalam game (Sebas masih melihatnya 2026-12-26)
- [x] Gendong Ciri: gendong belakang, lalu ada gerakan menurunkannya ke kayu
- [~] Ekspresi sakit; tampilan luka, bicara sambil lelah atau kesakitan (wajah chatbox sudah; badan kecil belum)
- [x] Kepribadian semua karakter ditulis (`KARAKTER.md`); gerakan tiap orang berasal dari situ, tidak ada yang tercampur
- [x] Animasi fight baru untuk Sebas, Ciri, dan Guts (`ANIMASI.md`)
- [x] Musuh lebih seram: tiap musuh punya cara muncul, ancang-ancang, kena, dan kalah sendiri
- [ ] Gerakan Theresa memukul dengan sekop di adegan penyelamatan (sekarang ia hanya berdiri)
- [ ] Tampilan memakai jas atau jas hujan; saat dingin memakai sarung tangan
- [ ] Pergantian cuaca dan suasana memudar pelan, tidak patah
- [x] Ciri tidur, dengan zzz
- [~] Ciri cemong karena sate (wajah chatbox sudah; dipasang di event sate)
- [ ] Duduk harus pas dengan kursinya
- [ ] Menuang tepung harus pas, periksa semua kegiatan sejenis
- [ ] Benda dan orang yang seharusnya di belakang malah tembus ke depan

- [x] Lyusha di hari biasa: beli Whiskas di warung, beri makan, elus, tali, kedekatan empat tingkat dengan keuntungan. Rincian di ATURAN.md "Kucing".

## B. Bug alur
- [x] Dua Ciri saat pertama kali bertemu musuh di hutan
- [x] Setelah event: ada Ciri yang diam di tempat, jadi ada dua
- [~] Warga yang berubah atau terancam tetap diam di hutan; seharusnya lari karena bahaya (penjaga kambing sudah terlihat lari; warga lain dan tamu di pertarungan sungguhan belum dilihat)
- [x] Urutan cerita Ciri: dapat peta, lalu nongkrong ramai malam hari, baru ke hutan
- [x] Musim dingin harus tetap sampai misi Ciri selesai, baru hilang
- [x] Cahara keluar lewat pintu penjara, bukan menembus
- [x] Kucing yang sudah disuruh pulang masih muncul
- [x] Theresa harus tetap makan saat mau dibantu, bukan kembali ke tempat semula
- [~] Cari semua kasus sejenis: orang kembali ke tempat lama setelah adegan (aturan umumnya sudah dipasang; semua adegan belum diuji satu per satu)

### Dari gambar dan pesan 2026-12-26
- [x] Semua karakter berkedip dan hilang saat salju menebal (dua bagian kode memakai nama data yang sama)
- [x] Kucing berdiri menutupi kaki Sebas
- [x] Balon "Prrr." muncul jauh dari kucing (ada dua kucing di rumah)
- [x] Alat press fskill terlihat tidak menempel di mejanya
- [ ] Arah badan warga saat melakukan kegiatan masih berantakan (nanti, setelah visual)
- [ ] Terlalu banyak warga yang mengelap; kegiatannya harus berbeda-beda (nanti, setelah visual)
- [ ] Periksa susunan semua ruangan: rak mantel, sandal, dan TV saling menutupi di rumah

## C. Cutscene
- [ ] Orang-orang menunggu Ciri di tempat sate
- [ ] Memerban Ciri yang terluka (cutscene besar)
- [x] Film Kamis yang masih bergambar diganti adegan langsung, bersama hari Kamis

## D. Lagu dan suara
- [ ] Daftar lagu disepakati dulu dengan Sebas, lalu dibuat (pelan, tidak membocorkan bahwa ceritanya sedih)

## E. Peta, kebiasaan, dan pertemanan (ditambah 2026-12-27)
- [x] Gang Belakang: tempat, rumah dari luar, rute warga, jemuran, meja panjang, dagangan Bang Zul, kentongan, empat kejadian acak
- [~] Kebiasaan, rumah, dan alur warga: baru enam orang (Bang Zul, Hamdan, Pak Ramli, Nenek, Naufal, Fikri). Delapan lainnya menunggu tempatnya dibuat, lihat "Rute warga" di `PETA.md`
- [~] Sistem pertemanan: **aturannya** selesai, tetapi baru Bang Zul dan Kak Mutia yang memakainya. Dua belas warga lain belum. Urutan: Pak Usman, Nenek, Fikri, Pak Ramli, lalu sisanya
- [ ] Memancing bebas dengan empat macam air (rancangan di `PETA.md`). Sekarang hanya di tepi laut bersama Pak Usman
- [ ] Dermaga Lama
- [ ] Lorong Rusun C
- [ ] Bagian dalam rumah warga, hanya yang dipakai cerita

## F. Pertarungan (ditambah 2026-12-27)
- [ ] **Ciri diam melawan musuh selain penunggang.** Sebabnya: `begin` di `fight.js` hanya memberi pasangan pada duel. Pertarungan kawanan (`pack`) dan kuburan (`grave`) dimulai tanpa Ciri. Yang ikut berjalan harus ikut bertarung, siapa pun musuhnya
- [ ] **Guts tidak ikut bertarung** di luar kuburan, dengan sebab yang sama
- [ ] **Mengajak Guts membuat Ciri pergi, dan sebaliknya.** Ruang uji dan game hanya punya satu tempat untuk teman seperjalanan (`t.pal`). Perlu dua tempat, atau aturan jelas kenapa hanya satu yang ikut
- [ ] **Hampir semua serangan bisa ditahan.** Sekarang hanya hantu, tangan dari tanah, dan serangan dari belakang yang tembus. Serangan berat hanya memakan napas lebih banyak. Perlu dibagi: yang bisa ditahan, yang harus dihindari, dan yang harus dipatahkan lebih dulu, dan terlihat dari ancang-ancangnya

## G. Cuaca dan pakaian (ditambah 2026-12-27)
- [ ] **Hujan terlalu sebentar.** Sekarang gerimis sekitar 55 detik, hujan 65 detik, dan badai 55 detik (`SPELLS` di `sky.js`). Perlu lebih panjang supaya kebiasaan warga saat hujan sempat terlihat
- [ ] **Salju lama hanya karena celah yang terbuka saat cerita Ciri**, bukan karena musim kota ini. Perbandingan lamanya dengan hujan perlu dibuat masuk akal, dan pemain perlu bisa menangkap alasannya
- [ ] **Pemain tidak bisa memilih pakaian.** Keadaan sekarang:
  - Jas hujan: ada dua di bawah jok motor, dipakai sendiri waktu naik motor saat hujan
  - Payung abu-abu: hanya lewat cerita Kak Mutia, lalu dikembalikan. Sesudah itu Sebas tidak punya payung
  - Sarung tangan: hadiah, terpakai sendiri waktu dingin
  - Syal: hanya warga yang memakainya. Sebas tidak punya
  - Mantel: hanya dipakai di adegan yang memintanya
- [ ] Perlu diputuskan: cara mendapat tiap pakaian (ditemukan, diberi, atau dipinjam; game ini tidak memakai uang selain yang sudah ada), tempat menyimpannya, cara memakai dan melepasnya, dan gunanya di cuaca mana
