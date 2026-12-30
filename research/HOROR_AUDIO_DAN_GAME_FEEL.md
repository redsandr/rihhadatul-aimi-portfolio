# Horor psikologis, audio dan game feel · Setelah Sebas berhenti

Kajian 10 · [Induk mekanik](MECHANICS_MASTER.md) · [Cuaca dan rumah](CUACA_LINGKUNGAN_DAN_RUMAH.md) · [Pertarungan](PERTARUNGAN_DAN_PENDAMPING.md) · [Aktivitas sampingan](MINIGAME_DAN_AKTIVITAS_SAMPINGAN.md)

**Keputusan pertama.** Uji satu langkah basah yang terdengar setelah Sebas berhenti. Tempatkan percobaan di ruang uji. Jika orang menduga tombolnya macet, perbaiki hubungan kaki, bunyi dan bekas air sebelum menulis adegan horor tambahan. Untuk cerita utama, dahulukan keterbacaan pemadaman malam kelima.

Acuan kode lokal `d773153`. Ada spoiler mimpi, pemadaman dan makan malam. Uji Node di bawah mencakup perhitungan lapisan hujan dan syarat berkumpul. Belum ada rekaman keluaran audio, pengukuran perangkat, atau uji pemain. Seluruh dialog baru, angka prototipe dan perubahan kontrol merupakan usulan.

## 1. Empat keadaan dengan akibat berbeda

| Keadaan | Apa yang pemain tahu | Tindakan yang tersedia | Batas |
|---|---|---|---|
| Rumah kosong | Ia tahu kebiasaan benda di kamar | Berhenti, memeriksa, melanjutkan ke ranjang | Jangan hilangkan akses keluar atau simpan demi kejutan |
| Mimpi jendela | Rumah itu dikenali, sudut pandangnya berubah | Mendekat, melihat ke dalam, mengetuk | Cegah peristiwa mimpi mengubah sakelar dan inventaris dunia nyata |
| Listrik padam | Ada orang yang perlu dibantu | Mencari, mengarahkan senter, menemani | Bunyi penunjuk jalan perlu padanan visual |
| Serangan nyata | Ada arah bahaya dan kesempatan merespons | Menangkis, menghindar, menjauh | Jangan memakai isyarat bahaya untuk menipu pemain di tempat aman |

Perbedaannya bisa diajarkan lewat tindakan yang sama. Di rumah, berhenti memberi waktu mendengar ruangan. Dalam mimpi, berhenti di depan kaca memberi kesempatan melihat dua cangkir. Saat padam, memutar badan menggerakkan cahaya. Saat diserang, pemain perlu tahu kapan bisa bergerak lagi. Pertahankan akibat yang konsisten untuk tiap keadaan sebelum mencoba kejutan.

## 2. Teras kos · Memeriksa apa yang sebenarnya didengar

### Satu lokasi memiliki tiga batas

[roofs.js](../src/game/town/roofs.js) membedakan pijakan kering dari area gambar tempat tetes hujan disembunyikan. Fungsi [under](../src/game/town/weather.js#L319) menghitung bunyi seng dari zona lain di sepanjang jalan. Untuk pengujian, saya gunakan fungsi asli dry dan bagian under beserta konstanta pendukungnya. Masukan tetap berupa jalan terbuka, intensitas hujan 0,75, angin 0,35, tanpa salju dan tanpa lantai dedaunan.

| Titik uji | Pijakan terlindung | Lapisan rain | Lapisan tin |
|---|---|---:|---:|
| Bang Zul (716, 384) | Ya | 0,90 | 0,000 |
| Posisi aktivitas sate (676, 410) | Tidak | 0,90 | 0,000 |
| Pintu kos (544, 214) | Ya | 0,63 | 0,743 |
| Depan teras (544, 250) | Tidak | 0,63 | 0,743 |
| Posisi awal perawat (960, 244) | Tidak | 0,63 | 0,743 |
| Pintu arsip (184, 214) | Tidak | 0,90 | 0,000 |

Angka adalah bobot target sebelum pencampuran. Setiap sumber di [air.js](../src/game/air.js#L85) punya karakter dan tingkat sendiri. Nilai 0,743 tidak berarti suara seng terdengar lebih keras dari hujan 0,63. [sfx.js](../src/game/sfx.js#L69) juga mengubah tingkat secara bertahap ketika target berpindah.

**Implikasi.** Dari (544, 250) ke (544, 214), bunyi seng tetap sama walau Sebas melintasi batas kering. Hal ini masuk akal jika seng di dekatnya tetap bisa didengar. Hindari memakai bunyi seng sebagai satu-satunya tanda bahwa badan sudah aman dari hujan. Di gerobak, periksa bahan atap pada gambar sebelum menambahkan suara seng. Atap kain bisa memerlukan respons lain.

### Percobaan tiga lintasan

1. **Biasakan.** Mulai di jalan menghadap teras. Berjalan ke arah pintu, berhenti sebelum masuk. Lihat titik jatuh air di tepi atap. Pastikan satu bunyi kontak sesuai satu pijakan. Ulangi bila peserta masih belajar kontrol.
2. **Ganggu sekali.** Setelah pose kedua kaki diam, coba jeda 350 milidetik. Tambahkan satu cipratan kecil di luar atap, sedikit ke samping dari jalur Sebas. Bekas muncul di lokasi cipratan. Sebas tetap bisa dibelokkan. Batalkan kejadian bila pemain berbalik, membuka menu, melewati pintu atau masuk dialog selama jeda.
3. **Pulihkan.** Kembali dengan rute yang sama. Tidak ada kejadian kedua. Biarkan pemain memeriksa tempat cipratan tanpa memunculkan kalimat yang menyimpulkan siapa pemilik jejak.

Uji versi pembanding dengan jalur yang sama tanpa tambahan cipratan. Ganti urutan antarpeserta agar urutan kedua tidak otomatis dianggap aneh. Jeda 350 milidetik adalah titik awal percobaan. Catat apakah peserta mengira kaki Sebas masih bergerak, ada orang lain, atau air biasa jatuh dari atap.

[Sol sepatu](../src/game/town/footfall.js#L140) bisa menyimpan sisa basah untuk langkah di dalam. Jangan mengurangi penghitung itu untuk bunyi percobaan. [Sumber acak kota](../src/game/town/Town.js#L2773) juga memilih arah bunyi secara acak. Dalam ruang uji, catat atau bekukan sumber acak supaya suara lingkungan tidak keliru dianggap akibat percobaan. Lyusha boleh menoleh bila ia memang berada di situ. [Aturan suara](../ATURAN.md#L155) mempertahankan dengkur sebagai gerakan yang terlihat saja.

## 3. Malam kelima · Cahaya yang dipinjamkan

[Urutan malam](../BEDAH.md#L334) menempatkan pemadaman sesudah kasus mantel dan sebelum tarian. [Pemicu jalan](../src/game/town/malam/padam.js#L46) memeriksa tahap cerita, lokasi dan keadaan pemain. Penghitung memakai waktu sejak penanda kunjungan jalan dicatat, dengan syarat lebih dari 3,5 detik. Periksa kasus naik motor lalu turun dan kasus baru menutup panel. Jangan menjanjikan jeda 3,5 detik baru setiap kali pemain kembali memegang kendali.

### Bangun orientasi sebelum pemain berjalan

- Saat listrik putus, bunyi neon menyertai perubahan cahaya. Biarkan Sebas menyadari skalanya. Jangan menumpuk bunyi kejutan lain di atas kalimat pertama.
- Penjaga memukul kentongan lima kali sebelum datang membawa senter. Untuk mode teks bunyi, tampilkan “Kentongan terdengar berulang”. Posisi kedatangan penjaga baru dihitung sesudah rangkaian itu. Jangan menambahkan panah arah tanpa sumber posisi yang sah.
- Saat senter berpindah tangan, tampilkan perubahan berkas dan aksi menghadap. [Gambar senter](../src/game/town/Town.js#L4217) menggunakan tiga titik cahaya berjarak 26, 64 dan 112 satuan sepanjang arah hadap. Periksa belokan sempit dengan memutar badan di tempat.
- [Daftar orang yang tampil](../src/game/town/Town.js#L649) saat gelap dibatasi pada pemeran adegan dan warga yang disiapkan untuk keadaan itu. [Peredupan](../src/game/town/gelap.js#L11) menyisakan sumber tertentu, termasuk titik x 728 di jalan dan lilin di gang. Cocokkan dengan arahan naskah tentang apa yang boleh terlihat di luar sorot senter. Amati langsung apakah pemain masih mengenali orang dari kejauhan.

### Lima bantuan dan urutan bebas

| Tugas | Aksi di lokasi | Petunjuk alternatif yang diusulkan |
|---|---|---|
| lo-chair | Bantu Nenek di dekat bangku | Sorot kaki kursi ketika berkas mendekat |
| lo-boy | Beri cahaya di warung | Bibir nampan memantulkan cahaya di dalam berkas |
| lo-stairs | Terangi tangga rusun | Tepi anak tangga pertama muncul sebelum sosok di atas |
| lo-fall | Cari sumber benturan | Teks “Benda jatuh” bila bunyi benar-benar dipicu. Nama orang tetap tersembunyi sampai terlihat |
| lo-fuse | Pegang senter untuk orang yang memperbaiki listrik | Tangan memberi isyarat ke kotak saat pemain mendekat |

**Uji 120 urutan.** Saya ambil lima ID dari [FETCH](../src/game/after.js#L301) dan jalankan pemeriksaan [fetched](../src/game/town/malam/padam.js#L18) di setiap tahap dari lima faktorial urutan. Seluruh 120 urutan memberi hasil salah untuk nol hingga empat bantuan dan benar pada bantuan kelima. Ini menguji syarat daftar lengkap. Akses fisik, interaksi NPC dan pemulihan simpanan masih perlu diuji di game.

[Penunjuk tujuan](../src/game/after.js#L346) memilih tugas pertama yang belum selesai. Ia dapat terasa seperti urutan wajib. Coba ganti keterangan menjadi “Salah satu yang masih perlu dibantu” disertai jumlah yang sudah selesai. Ketika pemain memilih tangga lebih dahulu, jangan otomatis memutar kamera kembali ke bangku.

**Celah yang perlu diuji.** [beam](../src/game/town/gelap.js#L28) memeriksa apakah senter dinyalakan. [Penyaring lima aksi](../src/game/town/malam/padam.js#L440) memeriksa kepemilikan senter, status gelap dan penyelesaian tugas. Syarat lokal itu sendiri tidak menguji arah sorot. Coba mendekat sambil membelakangi target dan dengan senter mati bila kontrol mengizinkan. Jika adegan mulai dalam gelap, usulan pertama adalah membuat Sebas menghadap dan menyalakan senter sebagai bagian dari aksi membantu. Hindari tuntutan membidik presisi untuk bertemu warga.

### Setelah semuanya duduk

[Meja panjang](../src/game/town/malam/padam.js#L447) perlu keadaan gelap, kelima bantuan serta meja yang belum diaktifkan. Setelah pertemuan, [adegan warung](../src/game/town/malam/padam.js#L410) mengambil alih. Jangan membuat telepon berdering dari gang hanya karena penghitung mencapai lima. Saat listrik kembali, periksa bahwa penanda w2 mengakhiri gelap dan bunyi kota kembali tanpa memutar ulang kentongan.

## 4. Jendela, dua cangkir dan satu ketukan

[Mimpi jendela](../src/game/town/nights.js#L196) memberi Sebas peran yang biasanya dipegang orang lain. Ia berada di luar, melihat seseorang duduk di mejanya dengan dua cangkir, lalu mengetuk. Orang di dalam menoleh dan mengira bunyi itu berasal dari angin. Pertahankan jeda saat pemain memilih mendekat. Mengubahnya menjadi film otomatis akan menghilangkan keputusan untuk mengetuk.

| Saat | Hal yang harus terbaca | Hindari |
|---|---|---|
| Sebas tiba | Jendela yang biasa dikenali dari bangku masih menyala | Memakai pilihan lampu meja dunia nyata untuk menghapus petunjuk mimpi |
| Pemain memeriksa kaca | Dua cangkir tersedia, lawan bicara tak terlihat | Teks bantuan yang mengungkap siapa pemilik cangkir kedua |
| Pemain mengetuk | Satu gerak tangan, satu kontak, satu respons dari dalam | Tombol interaksi yang masih ditahan memicu ketukan berikutnya |
| Bangun | Pemain bisa membedakan kamar nyata dan kejadian barusan | Menambahkan barang, luka atau status kunjungan berdasarkan isi mimpi |

Pada [makan malam dan tanggal surat](../BEDAH.md#L315), biarkan tawa yang sudah dimulai selesai secara wajar. Saat tanggal dibaca, hentikan percakapan sampingan yang akan mulai. Setelah Nenek menyodorkan piring, kembalikan suasana jalan perlahan. Uji apakah pemain mengingat piring itu dan siapa yang mengulurkannya. Jangan mengubah tema tokoh jauh sebelum momen ini karena dapat memberi tahu arah cerita lebih awal.

## 5. Mengatur bunyi dan keheningan

[Aturan audio proyek](../ATURAN.md#L153) mengutamakan musik, dengan pengecualian terbatas untuk pukulan dan pintu berat. Ketika petunjuk penting tenggelam, periksa sumber yang bersaing lebih dahulu. [Town.hum](../src/game/town/Town.js#L2744) memilih tema, menyusun lapisan tempat, kemudian menjadwalkan bunyi sesekali. Memilih tema hening tidak otomatis menghapus bunyi tempat. Periksa ketiga jalur secara terpisah.

| Rekaman yang dibutuhkan | Dengarkan | Bila gagal |
|---|---|---|
| Jalan → teras → kos → jalan | Pergeseran hujan terbuka ke atap dan ruang dalam | Periksa target lapisan dan sisa transisi sebelum mengubah tingkat sumber |
| Padam → penjaga → senter | Kentongan terbaca tanpa gumaman warga biasa | Catat apakah bunyi berasal dari dialog, sumber lokasi atau pilihan acak |
| Pintu → percakapan singkat → jalan | Sapaan singkat tidak mengganti tema berkali-kali | Bandingkan dengan penundaan 1,1 detik di aturan proyek |
| Diam → satu langkah → diam | Satu kontak punya asal yang jelas | Bandingkan waktu kontak animasi, pemanggilan bunyi dan awal bunyi pada rekaman |
| Suara mati sejak awal | Semua tugas malam masih dapat dipahami | Periksa teks bunyi dan perubahan benda sebelum menambah petunjuk arah |

Gunakan tab Suara untuk mendengar sumber sendirian, lalu ulangi dalam adegan penuh. Logika tingkat suara dan data [loudness.js](../src/game/loudness.js) belum menunjukkan seberapa jelas hasil pada pengeras suara ponsel. Catat perangkat yang benar-benar dipakai. Jangan menganggap perpindahan volume sudah selesai hanya karena nilai target baru telah dikirim.

## 6. Game feel · Tangkisan yang tetap terbaca tanpa guncangan

[Blok yang berhasil](../src/game/town/fight.js#L346) mengubah napas, memberi dorongan, memicu bunyi, efek kontak, percikan, debu, dorongan kamera dan jeda. [jolt](../src/game/town/fight.js#L363) keluar lebih awal bila gerak dikurangi. Akibatnya jalur tersebut melewati jeda sekaligus guncangan. Periksa terpisah apa yang dilakukan dorongan kamera dan efek lain.

| Blok | Jeda yang diminta | Guncangan yang diminta | Jalur jolt dengan gerak dikurangi |
|---|---:|---:|---|
| Biasa | 40 ms | 2 | Melewati keduanya |
| Besar | 70 ms | 4 | Melewati keduanya |

[Urutan tick](../src/game/town/fight.js#L951) memperbarui umur efek sebelum memeriksa sisa jeda. Saat jeda aktif, bagian rutin berikutnya ditunda. Efek bisa terus menua ketika petarung belum bergerak. Angka 40 dan 70 ms merupakan permintaan kode, bukan hasil pengukuran latensi layar.

**Uji dua serangan berurutan.** Gunakan musuh dan jarak awal sama. Rekam versi biasa, versi gerak dikurangi dan, bila prototipe tersedia, versi tanpa guncangan dengan jeda tetap. Tanyakan kapan pemain merasa bisa menangkis lagi. Bila versi gerak dikurangi membuat serangan kedua terasa datang lebih cepat, periksa waktu simulasi dan penerimaan input sebelum menambah kilatan.

| Penanda rekaman | Yang dicatat |
|---|---|
| A | Tombol ditekan, hanya jika ada penanda input tersinkron |
| B | Pose pertama mulai berubah |
| C | Kontak senjata atau tangan dengan sasaran |
| D | Efek pertama terlihat dan bunyi kontak mulai, catat terpisah |
| E | Aksi berikutnya benar-benar diterima |

Pada rekaman 60 fps, selisih tiga frame setara 50 ms. Tanpa penanda A, laporkan B ke C atau C ke E. Jangan menyebutnya latensi perangkat. Ulangi dengan keyboard dan sentuh. Uji pula menutup dialog di dekat lawan agar satu sentuhan tidak dipakai dua kali.

## 7. Riset pembanding dan keputusan uji

- [Oxenfree](https://store.steampowered.com/app/388880/Oxenfree/) menggunakan radio untuk berhubungan dengan kejadian supernatural. Di kota Sebas, uji dahulu benda yang fungsinya sudah dipahami pemain, seperti kaca jendela dan pintu. Pertahankan tindakan biasa, ubah satu respons dari sisi lain.
- [Xbox Accessibility Guideline 104](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104) membahas teks untuk bunyi penting dan informasi asal suara. Dalam percobaan teras, gunakan “Cipratan di luar atap”. Hindari “Seseorang mengikutimu” karena itu sudah mengambil kesimpulan bagi pemain.
- [Xbox Accessibility Guideline 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117) membahas gerak kamera dan elemen layar. Uji pilihan kamera tenang secara terpisah dari perubahan tempo pertarungan.

### Urutan prototipe

1. **P0 · Malam kelima.** Jalankan dua rute berlawanan dengan audio aktif dan mati. Simpan setelah bantuan ketiga, muat ulang dan tuntaskan sisanya. Lulus bila kelima bantuan dapat ditemukan, meja aktif sekali dan telepon masih menunggu kunjungan ke warung.
2. **P0 · Kendali.** Uji tangkisan susulan, menutup dialog dan membatalkan interaksi. Lulus bila satu input memicu satu tindakan, ancaman berikutnya terlihat dan bantuan gerak tetap dapat dipakai.
3. **P1 · Teras.** Bandingkan lintasan biasa dan lintasan dengan cipratan. Jika peserta menunjuk kaki Sebas sebagai sumber bunyi tambahan, ubah posisi bekas air. Jika mereka menyimpulkan identitas pemakai mantel, singkirkan unsur yang membocorkan cerita.
4. **P1 · Mimpi.** Mulai dari dua keadaan lampu dalam prototipe kajian 08. Mimpi tetap terbaca. Kondisi kamar sebelumnya kembali ketika bangun.
5. **P2 · Makan malam.** Tanyakan apa yang berubah ketika tanggal dibaca dan siapa yang membuat suasana pulih. Bila peserta hanya ingat suara tiba-tiba hilang, beri ruang lebih panjang untuk ekspresi dan piring yang diulurkan.

**Hasil yang layak dibawa ke implementasi pertama** adalah daftar pemicu, rekaman dua rute, dan satu contoh kegagalan yang bisa diulang. Sampai sesi tersebut dijalankan, ketepatan bunyi, kenyamanan gerak dan dampak emosional masih perlu dibuktikan.
