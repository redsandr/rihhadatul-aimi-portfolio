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
- [x] Memerban Ciri yang terluka, dengan bimbingan perawat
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
- [x] **Ciri diam melawan musuh selain penunggang.** Yang ikut berjalan sekarang ikut bertarung, siapa pun musuhnya
- [x] **Guts tidak ikut bertarung** di luar kuburan
- [x] **Mengajak Guts membuat Ciri pergi, dan sebaliknya.** Dua orang bisa ikut sekaligus
- [x] **Hampir semua serangan bisa ditahan.** Dibagi tiga: ditahan, dihindari, dipatahkan. Tandanya terlihat dari ancang-ancang
- [x] **Tangkisan yang tepat waktu ke penunggang membuat satu error** dan kalimat Ciri hilang (29 Desember 2026)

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

## H. Cerita awal yang baru (29 Desember 2026)
- [x] Selasa, Rabu, Kamis, prolog, malam pertama di kota, dan hutan mengikuti `tambahan cerita.md`
- [ ] Sebas membaca "Keputusan kecil yang diambil Claude" di `BEDAH.md` dan menandai yang mau diganti
- [x] Di layar kecil, kartu misi hilang selama adegan dan balon ucapan tidak lagi tertutup kartu
- [x] Adegan penutup pertarungan makam, komputer dan HP
- [x] Malam pertama di kota: motor mogok, Sebastian dan Ciri di warung (Sebas berdiri di antara mereka, tidak menutupi Ciri), dan melihat peta
- [x] Kalimat "eleven nights" dan "Three nights now" dari orang yang baru kenal Sebas
- [x] Import yang tidak terpakai di berkas cerita awal

## I. Berikutnya
- [x] Celah cerita, gameplay, mekanik, dunia, eksplorasi, dan pace: semua 63 sudah dibetulkan. Daftarnya di `CELAH.md`
- [x] Sambungan antar misi, makan malam ramai, dan adegan surat. Rancangannya di `BEDAH.md`, bagian "Sambungan antar misi dan adegan kumpul"
- [x] Sesudah pamit pertama Ciri sampai dua cangkir. Yang terpasang ditulis di `BEDAH.md`, bagian "Delapan malam sesudah Ciri pergi"
- [x] Kotak pos sampai epilog. Yang terpasang ditulis di `BEDAH.md`, bagian "Sesudah dua cangkir"

## Bab baru (29 Desember 2026)
- [x] Antrean di depan gerobak, dan makan dengan Ciri dipotong antrean
- [x] Makan malam ramai: pemain meminjam dan menaruh kursi, semua datang satu per satu
- [x] *Three tins*: piring Nenek, rantang untuk dokter, 302, dan kurir
- [x] Bukit dengan Ciri, papan jalan yang diputar, dan jalan ke kincir yang memutar kembali
- [x] Kemah: air, selimut, api, latihan ranting, dan plester perawat
- [x] Perawat dibonceng sampai ujung jalan, juga kalau motornya masih mogok
- [x] Dua klaim CV di jalur utama (arsip dan warung)
- [x] Pemain otomatis untuk pertarungan, di ruang uji dan di `cek/tanding.mjs`, `cek/gelanggang.mjs`
- [x] Makan malam ketiga: amplopnya jatuh waktu membayar, dibaca saat semua masih duduk, dan pemain sendiri yang menyimpannya lagi
- [x] Lakban 302 lepas pada malam itu kalau kamarnya belum pernah didatangi
- [x] Uji cepat adegan surat dan klaim CV: `cek/surat.mjs`, `cek/klaim.mjs`
- [x] *Lights out* (mati lampu): membawa senter ke orang-orang, meja panjang di gang, telepon di warung
- [x] *Far from home* (orang jauh): memancing di tembok laut, dan tidak ada yang bertanya ke Sebas
- [x] Delapan malam: tidur di antara malam, ketukan dan kunjungan, tujuh adegan tangan, tarian sesudah telepon
- [x] *Bilang dulu* di warung, lalu kotak pos sampai epilog (tahap 5)
- [x] Pemutaran ulang cerita tamu sesudah credits, dari buku catatan (tahap 6)
- [x] Satu kalimat Sebas waktu game dibuka lagi, konsol yang menolak sekali, dan enam klaim CV sesudah credits
- [x] Misi sampingan dibagi per bab, dan warga menahan diri tiga hari sesudah tamat
