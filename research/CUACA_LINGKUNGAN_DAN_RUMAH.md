# Cuaca, lingkungan, dan rumah · Jalan pulang setelah hujan

Kajian 08 · [Induk mekanik](MECHANICS_MASTER.md) · [Investigasi](INVESTIGASI_PEKERJAAN_DAN_DEDUKSI.md) · [Gerak dan motor](GERAK_EKSPLORASI_MOTOR_KAMERA.md) · [Lyusha](LYUSHA_DAN_PERILAKU_PENDAMPING.md)

**Keputusan desain yang diusulkan.** Mulai dari perjalanan pendek antara gerobak Bang Zul, bangku, dan kamar Sebas. Pemain seharusnya bisa memperkirakan tempat berteduh, mengenali jalan yang masih licin setelah hujan, lalu melihat dari bangku apakah lampu mejanya tadi ditinggal menyala. Ketiga hal itu bisa diuji tanpa menambah misi atau meter kondisi tubuh.

Audit mengacu pada revisi lokal `d773153`. Bagian 1–3 membedakan hasil pemeriksaan kode, simulasi terpisah, dan interpretasi. Adegan, dialog, serta penyimpanan baru di bawah adalah usulan. Belum ada perubahan game atau uji pemain. Mengandung spoiler arsip dan malam setelah Jumat.

## 1. Koreksi kajian 07 · Adakah jalan beratap ke arsip?

**Tidak ada sambungan atap penuh dalam data jalan utama saat ini.** Dugaan selasar dari warung ke arsip dalam kajian 07 perlu dicoret dari daftar penjelasan yang didukung peta. Namun kesaksian perawat masih bisa benar. Ia hanya mengatakan orang itu lewat di depannya dalam keadaan kering pada malam keempat. Ia tidak menyebut tempat berangkat, tujuan, jam, atau apa yang terjadi sesudah mereka berpapasan. Lihat [kalimat asli](../src/game/Tasks.jsx#L591).

### Uji delapan titik

Koordinat berasal dari [titik kegiatan](../src/game/town/scenes.js#L37), [posisi warga](../src/game/town/scenes.js#L170), [pintu](../src/game/town/scenes.js#L272), [bangku](../src/game/town/things.js#L56), dan [tempat berlindung](../src/game/town/rain.js#L31). Saya panggil langsung dua fungsi [roofs.js](../src/game/town/roofs.js) di Node. Kolom terakhir menguji koordinat yang sama pada area gambar yang menahan tetes hujan. Bentuk gambar dan tempat pijakan punya fungsi berbeda.

| Titik di street | x, y | Pijakan terlindung, dry | Area gambar terlindung, sheltered |
|---|---|---|---|
| Bang Zul | 716, 384 | Ya | Ya |
| Posisi aktivitas sate | 676, 410 | Tidak | Tidak |
| Bangku depan kos | 456, 220 | Ya | Ya |
| Pintu rumah | 544, 214 | Ya | Ya |
| Tepi teras untuk pengujian | 544, 235 | Ya | Tidak |
| Posisi awal perawat | 960, 244 | Tidak | Tidak |
| Tujuan berteduh perawat | 1030, 230 | Ya | Ya |
| Pintu arsip | 184, 214 | Tidak | Tidak |

Ada tiga persegi panjang pijakan kering. Teras kos mencakup x 434–672, atap sebelah kanan x 792–1060, keduanya pada y 214–236. Gerobak berada di x 696–836 pada y 374–398. Untuk mencapai arsip dari semua atap itu, pemain harus melewati x di bawah 434. Tidak ada persegi panjang kering di sana. Kesimpulan ini cukup kuat untuk menolak jalur yang seluruhnya beratap di satu layar tersebut. Pengujian ini tidak menghitung jalur bebas tabrakan, perpindahan lewat interior, pemakaian payung atau garis pandang.

**Penemuan yang langsung berguna untuk warung.** Pemilik gerobak terlindung, sementara titik kegiatan pemain terbuka. Saat datang di tengah hujan, coba beri Bang Zul satu gerak kecil, menggeser piring ke sisi dalam. Pertahankan jangkauan interaksi lama. Jika ingin memindahkan pijakan pemain, uji tabrakan dengan gerobak dan antrean terlebih dahulu. Jangan menaruh dua tubuh di koordinat koki.

### Membuat pertanyaan perawat bisa dimainkan

1. Pemain menyematkan pernyataan “kering saat lewat”. Di jalan, tampilkan pilihan “Di mana Kakak berdiri waktu itu?” Posisi NPC sekarang tidak otomatis menjawab pertanyaan tentang malam keempat.
2. Usulan jawaban Mutia, “Aku di bawah atap. Dia lewat di depanku. Habis itu aku lihat ke tas, nyari kunci.” Simpan ini sebagai keterangan tambahan hanya bila penulis menyetujui lokasi tersebut.
3. Dari tempat itu izinkan pemain melihat batas atap. Tunjukkan satu orang berjalan beberapa langkah di bawahnya lalu berhenti di tepi. Tujuannya menunjukkan panjang pengamatan yang mungkin. Jangan gambarkan ulang wajah pengunjung.
4. Buka dua simpulan terpisah. “Ada tempat orang bisa lewat tanpa kena hujan” didukung peta. “Dia sampai ke arsip dalam keadaan kering” masih terbuka. Tetap terima jawaban kedua sebagai pertanyaan yang belum terjawab meski pemain tidak pernah mendapat cuaca hujan selama investigasi.

## 2. Berapa lama jalan mengingat hujan?

[Pengatur cuaca](../src/game/town/Town.js#L512) memeriksa cuaca perjalanan, prakiraan adegan, lalu kebutuhan cerita. Jika tidak ada permintaan khusus, [sky.js](../src/game/town/sky.js#L10) menyediakan rangkaian cuaca. [weather.js](../src/game/town/weather.js#L60) mendekatkan intensitas ke sasaran secara bertahap. [ground.js](../src/game/town/ground.js#L10) menghitung air yang terkumpul, kekeringan, dan pengaruh lelehan salju.

### Simulasi satu rangkaian

Saya ambil fungsi cuaca, rumus tingkat hujan dari Town, serta urutan `SPELLS.rain` dari kode lokal. Mulai dengan tanah kering, jam malam tetap 02.14, tanpa musim dingin. Paksa setiap tahap selama durasi tertulis, lalu tambahkan 60 detik cerah untuk pengamatan. Jalankan pada 30 dan 60 langkah per detik. Nilai tanah memakai pembulatan dua desimal dari `land()`. Hasil pada akhir setiap tahap sama pada kedua laju.

| Detik sejak mulai | Tahap yang berakhir | Intensitas hujan | Air di tanah, soak |
|---:|---|---:|---:|
| 15 | Angin ringan | 0,000 | 0,00 |
| 50 | Mendung | 0,000 | 0,00 |
| 75 | Gerimis | 0,349 | 0,08 |
| 140 | Hujan | 0,750 | 0,60 |
| 170 | Gerimis | 0,350 | 0,73 |
| 205 | Kabut tipis | 0,000 | 0,68 |
| 265 | Cerah tambahan | 0,000 | 0,52 |

Pada 60 langkah per detik, tingkat hujan aktif pada detik 56,72 dan kembali nol pada 174,47. Pada 30 langkah hasilnya 56,73 dan 174,47. Angka 0,52 adalah nilai keadaan tanah dalam skala 0–1. Luas jalan yang tergenang bergantung pula pada bentuk permukaan. Pengujian tidak menjalankan pengacakan cuaca, adegan, animasi, atau penyimpanan penuh.

**Kesempatan bermain terbaik muncul sesudah gerimis.** Saat pemain melihat warga mulai keluar dari atap, tanah masih menyimpan banyak air. Biarkan ia mendengar satu cipratan ketika memotong jalan, berbalik, lalu menemukan sisi yang lebih kering dari pantulan lampu. Jika kedua lintasan terdengar sama, periksa klasifikasi lantai sebelum memperbesar volume.

### Kapan sistem berbeda pendapat?

| Pembaca cuaca | Aturan kode | Dampak yang perlu dilihat di layar |
|---|---|---|
| [Jas motor](../src/game/town/jas.js#L6) dan [payung](../src/game/town/rain.js#L234) | Ambang 0,25 dengan syarat masing-masing | Jas bisa dibutuhkan sebelum warga bergerak. Periksa juga penumpang yang baru naik |
| [Tingkat hujan kota](../src/game/town/Town.js#L539) | Mulai di atas 0,28, bertahan di atas 0,12. Badai perlu jenis storm dan lebih dari 0,8, lalu bertahan di atas 0,78 | Warga tidak bolak-balik tiap kali intensitas bergetar dekat ambang |
| [Langkah](../src/game/town/footfall.js#L44) | Batu atau jalan bisa berbunyi basah di atas 0,3 atau saat kilap melebihi 0,35 | Suara bisa bertahan setelah payung ditutup |
| [Jemuran](../src/game/town/washing.js#L130) | Akumulasi saat tingkat hujan positif. Penyelesaian otomatis setelah reda memeriksa intensitas di bawah 0,05 dan tangan kosong | Beri waktu membawa pakaian terakhir ke tempatnya |

Pertahankan perbedaan yang bisa dijelaskan pemain. Uji titik (544, 235) karena pemeriksaan pijakan dan tetes berbeda di sana. [Pemilihan suara lantai](../src/game/town/footfall.js#L51) juga tidak secara langsung menanyakan apakah pijakan beratap. Bedakan air yang jatuh di kepala dari air yang sudah terbawa sepatu. Rekam sebelum mengganti aturan agar tepi gambar atap tetap rapi.

### Jam cerita

[Dokumen pembuka](../BEDAH.md#L14) memakai 02.14. [Jam untuk pencahayaan](../src/game/town/friday.js#L37) dimulai pada 2,2 jam desimal, setara 02.12 bila dikonversi langsung. [Town.hour](../src/game/town/Town.js#L506) juga bisa mengambil waktu mimpi atau adegan. Gunakan jam naskah untuk kesaksian dan layar HP. Jangan mengubah angka pencahayaan menjadi waktu bukti. Perbedaan dua menit ini belum membuktikan kesalahan pada tampilan jam.

## 3. Gang belakang · Apa yang sempat diselamatkan?

[Jemuran lima keluarga](../src/game/town/washing.js#L17) sudah menyediakan keputusan kecil yang cocok untuk kota ini. Ada sembilan benda dengan ketahanan berbeda. Ketika penghitung berjalan, tambahan kelembapan tiap detik adalah (0,6 + intensitas hujan) dibagi ketahanan benda. Saat kendali ditahan melalui `held`, waktu yang ditambahkan nol.

| Benda | Ketahanan | Gerimis tetap 0,35 | Hujan tetap 0,75 |
|---|---:|---:|---:|
| Kaus kaki mahasiswa | 17 | 17,9 detik | 12,6 detik |
| Celemek merah Bang Zul | 30 | 31,6 detik | 22,2 detik |
| Handuk garis Bang Zul | 38 | 40,0 detik | 28,1 detik |
| Seprai bunga Nenek | 44 | 46,3 detik | 32,6 detik |

Angka ini hasil hitung dari kondisi awal kering dan intensitas konstan sampai jenuh. Dalam permainan, intensitas berubah dan pemain dapat tiba ketika kain sudah basah sebagian.

**Masalah untuk diuji.** Pemain melihat seprai besar lebih dahulu, sementara kaus kaki kecil lebih cepat basah. [Pemilihan bantuan](../src/game/town/washing.js#L147) mengambil benda kering pertama yang tersedia dalam urutan daftar. Dengan semua benda tersedia, handuk berada di depan kaus kaki.

- **Percobaan A.** Pertahankan urutan. Tunjukkan ujung kaus kaki mulai menggumpal dan tetesan pertama jatuh. Beri keterangan pendek saat benda mendapat fokus.
- **Percobaan B.** Biarkan pemain menunjuk satu sisi tali untuk dibantu. Pendamping memilih benda kering terdekat di sisi itu. Jika pemain lebih dulu mengambilnya, pilih ulang dari benda tersisa.
- **Sesudahnya.** Jika hanya celemek yang selamat, Bang Zul bisa langsung memakainya saat pemain kembali dan menggantung handuk yang masih lembap. Bila keduanya basah, izinkan ia tetap melayani pembeli. Peristiwa ini tetap sukarela.

[Jemuran berikutnya](../src/game/town/washing.js#L35) memeriksa selisih penghitung pintu setidaknya empat bila penanda sebelumnya tersedia, hujan sudah berhenti, air tanah di bawah 0,5 dan salju di bawah 0,2. Pada akhir simulasi tadi nilai 0,52 masih terlalu tinggi. Pemain yang bolak-balik masuk pintu bisa merasa permainan macet. Sisakan satu tanda yang dapat dibaca, misalnya penjepit kosong di atas batu yang masih mengilap.

## 4. Pulang ke kos · Satu lampu yang bisa dikenali

[Denah kamar](../src/game/town/scenes.js#L381) sudah punya meja buku, meja render, tempat tidur, kompor, dua tanaman, satu pandangan ke atap belakang, dan kaca yang menghadap jalan. Gunakan kaca sisi jalan untuk hubungan dengan bangku. [Bangku dan pengamatan dari kamar](../src/game/town/things.js#L56) sudah memiliki teks. [Peta balkon](../PETA.md#L111) memberi sudut pandang lain yang bisa diuji kemudian.

### Adegan pertama yang diusulkan

**Di luar.** Sebas melewati gerobak ketika hujan melemah. Bang Zul masih di bawah atap. Di depan kos, lampu membentuk bidang kecil di kaca. Sebas duduk sebentar di bangku. Pemain boleh langsung masuk.

**Di ambang.** Tetes vertikal berhenti mengenai tubuh. Suara jalan terdengar lebih jauh. [Sol sepatu](../src/game/town/footfall.js#L140) sudah memiliki penghitung hingga sembilan pemanggilan langkah basah di dalam. Gunakan penghitung yang sama untuk beberapa bekas yang memudar bila diperlukan. Uji masuk lewat teras panjang dan masuk langsung dari jalan. Jika langkah terakhir di bagian kering selalu menghapus seluruh kesan basah, coba kurangi sisa air bertahap pada setiap langkah kering. Cegah jejak muncul saat pemain diam.

**Di meja.** Setelah menutup buku, pemain memilih “Matikan lampu meja”. Berkas hangat di kertas menyusut. Lampu tengah dan sumber cahaya lain tetap terlihat. Jika Lyusha sedang di dekat meja, ia boleh mengangkat kepala sebentar. Pertahankan satu tubuh Lyusha dan biarkan akses ke pintu tetap lapang.

**Kembali ke bangku.** Satu bagian jendela kehilangan cahaya hangat, sementara siluet kamar masih terbaca. Ubah respons bangku sesuai keadaan yang terlihat. Contoh ketika meja padam, “Dari sini kelihatan lampu tengah masih nyala.” Jika pemain menyalakan kembali lampu, pulihkan tampilan semula.

### Arti jendela bagi Mutia

Dalam [perkenalan yang sudah ditulis](../src/game/bonds.js#L195), Mutia memakai terang jendela untuk mencari kunci. Arahan cerita (catatan lokal `tambahan cerita.md`, baris 1752) menyebut ia mengenali jendela sebelum mengenal pemiliknya. Pertahankan ingatan itu meski pemain memadamkan lampu hari ini.

| Keadaan | Reaksi yang masuk akal |
|---|---|
| Belum kenal, masih ada cahaya | Ia mengenali jendela ketika Sebas menunjuk rumahnya |
| Sudah kenal, baru melihat meja meredup dari jalan | “Tadi aku hampir lewat. Biasanya ada kotak kuning kecil di situ.” |
| Sedang berteduh jauh dari rumah atau tidak berada di jalan | Tidak ada komentar spontan tentang sakelar |
| Baru memuat simpanan | Pulihkan kondisi cahaya. Jangan mengulang komentar seolah sakelar baru ditekan |

Sebelum garis pandang dari posisi perawat diverifikasi secara visual, cukup gunakan dialog perkenalan yang ada.

### Prioritas saat cerita mengambil alih

[Sakelar sebelum tidur](../src/game/town/malam/sepi.js#L157) sudah mengubah `s.off` dan mengganti aksi berikutnya menjadi berbaring. [Mimpi jendela](../src/game/town/nights.js#L196) memerlukan cahaya yang dikenali Sebas. [Pemadaman](../src/game/town/malam/padam.js) punya aturan tersendiri.

| Situasi | Tampilan dan kendali | Yang bertahan saat kembali |
|---|---|---|
| Eksplorasi biasa | Sakelar meja dapat diubah setelah interaksi buku selesai | Satu pilihan pemain, misalnya `deskLampOn`. Simpanan lama memakai kondisi menyala |
| Adegan tidur khusus | Aksi ranjang tetap menjalankan urutan lampu lalu tidur. Sembunyikan aksi meja yang bersaing | Pilihan meja sebelumnya tetap tersimpan |
| Mimpi | Cahaya mengikuti kebutuhan adegan mimpi | Jangan menulis kondisi mimpi ke kamar nyata |
| Pemadaman cerita | Sumber listrik yang terdampak mengikuti adegan. Pertahankan petunjuk keluar yang diizinkan naskah | Setelah listrik pulih, hitung tampilan dari pilihan terakhir dan sumber lain |

Batasi penyimpanan tambahan pada sakelar. [Penyimpanan tanah](../src/game/town/Town.js#L1800) sudah memiliki jalur untuk menyimpan tiga nilai melalui `land()`. Uji perpindahan area dan muat ulang secara terpisah. Jalur tersebut belum menjamin setiap simpanan memulihkan detik cuaca, posisi tetes, atau bekas kaki yang sama.

## 5. Variasi lingkungan dengan biaya kecil

| Kondisi | Pilihan yang bisa dirasakan pemain | Batas |
|---|---|---|
| Jalan masih basah | Potong genangan atau ikuti sisi yang kering | [Gerak](../src/game/town/ground.js#L20) sudah mengalikan laju di genangan sebesar 0,85 saat berjalan, 0,68 untuk motor biasa dan 0,90 dengan grip. Uji dulu sebelum menambah penalti |
| Angin | Amati arah kain dan asap sebelum keluar dari gang | Biarkan pintu dan petunjuk interaksi stabil saat gerak dikurangi |
| Kabut | Gunakan bentuk lampu, tepi trotoar dan bunyi gerobak untuk mengenali simpang | Pemain tanpa suara tetap bisa membaca batas jalan. Tujuan wajib tetap tersedia |
| Hujan dan memancing | Kembali ke Pak Usman setelah gerimis untuk membandingkan jeda | [Rumus gigitan](../src/game/town/ground.js#L27) sudah membaca hujan dan tanah. Hindari pengali tambahan. Lihat [kajian memancing](MEMANCING_DAN_EKOSISTEM_AIR.md) |
| Salju dan pencairan | Perhatikan air kembali mengisi cekungan setelah lapisan salju menipis | Ikuti ketersediaan cuaca di bab terkait. Pemain tidak perlu menunggu salju untuk membaca petunjuk utama |

## 6. Riset pembanding dan cara menguji

[Unpacking](https://store.steampowered.com/app/1135690/Unpacking/) mengajak pemain memahami penghuni rumah melalui barang yang ia tata. Untuk Sebas, uji seberapa banyak yang dapat dipahami dari posisi meja, berkas cahaya, dan tanggapan seorang tetangga. Setelah keluar kamar, minta pemain menunjukkan jendelanya. Catat penanda pertama yang ia sebut.

[Eastshade](https://store.steampowered.com/app/715560/Eastshade/) memberi pemain kebebasan memilih sudut lukisan dan membawa hasil pengamatan kepada warga. Di sini cukup uji dua sudut pandang tetap, bangku dan kaca kamar. Tanyakan benda mana yang bisa dilihat dari kedua sisi. Jika pemain mengira kaca belakang menghadap jalan, perbaiki arah pandang dan penempatan objek sebelum menambah teks.

### Urutan pengujian yang direkomendasikan

| Prioritas | Jalankan | Lulus bila |
|---|---|---|
| P0 | Berjalan dari titik sate ke sisi dalam atap, lalu ke bangku dan pintu saat gerimis | Pemain dapat menunjukkan lokasi yang menahan hujan. Bang Zul tetap dapat diajak bicara |
| P0 | Ulangi saat suara mati dan gerak dikurangi | Tepi kering, genangan, pintu, dan perubahan lampu masih dapat dibedakan |
| P0 | Buka arsip saat cuaca cerah dan saat badai | Jawaban tentang malam keempat sama. Cuaca sekarang tidak menggantikan bukti sejarah |
| P0 | Matikan meja, keluar, duduk, masuk, simpan, muat ulang. Ulangi dalam kondisi menyala | Meja, bagian jendela, serta ucapan bangku konsisten di kedua keadaan |
| P0 | Masuk adegan tidur, mimpi dan pemadaman dari dua kondisi sakelar | Aksi ranjang tetap bisa selesai. Cahaya khusus muncul sesuai adegan dan pilihan awal kembali |
| P1 | Naik motor sendiri lalu dengan penumpang ketika gerimis baru dimulai | Jas dan payung tidak tumpang tindih. Turun dari motor mengembalikan perlengkapan ke pemiliknya |
| P1 | Ambil satu kain, buka dialog, lanjutkan, lalu tinggalkan gang | Kain tidak makin lembap selama kendali ditahan. Tidak ada benda ganda atau kewajiban menuntaskan jemuran |
| P1 | Ulangi rute rumah dengan dan tanpa Lyusha | Akses meja dan pintu tetap tersedia. Tidak ada petunjuk wajib yang hanya bisa diberikan Lyusha |

**Batas prototipe pertama.** Rekam satu perjalanan tanpa mengubah peta. Periksa titik sate dan tepi teras dalam gerak lambat. Lalu coba sakelar meja dengan dua gambar jendela dari bangku. Jika pemain sudah bisa mengenali kamar dari situ, lanjut ke respons Mutia. Tunda perubahan furnitur bebas dan perluasan atap sampai ada masalah navigasi yang dapat ditunjukkan.

**Kajian 09** dapat memakai jemuran sebagai kasus pembuka minigame. Bandingkan keputusan menyelamatkan satu benda, meminta bantuan, dan pergi begitu saja. Ketiganya perlu memberi akhir yang bisa dipahami tanpa papan skor.
