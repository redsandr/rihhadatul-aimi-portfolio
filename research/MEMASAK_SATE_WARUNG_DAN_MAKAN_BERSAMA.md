# Memasak, sate, warung kopi dan makan bersama · Satu piring untuk siapa?

Kajian 05 · [Induk mekanik](MECHANICS_MASTER.md) · [Warga](NPC_DAN_KEHIDUPAN_KOTA.md) · [Memancing](MEMANCING_DAN_EKOSISTEM_AIR.md) · kode lokal d773153. Ada spoiler hubungan dan urutan makan malam.

**Kedudukan.** Bahan diskusi revamp. Hasil uji berasal dari fungsi lokal yang dijalankan terpisah dengan Node, enumerasi kombinasi dan perhitungan waktu ideal. Belum ada playtest manusia, pengukuran input atau perubahan pada game. Nama warga dipakai untuk penulis. Di antarmuka, ikuti waktu perkenalan masing-masing.

## 1. Mulai dari keputusan di depan gerobak

Lyusha sudah di rumah. Sebas kembali ke gerobak. Penjual menarik kursi dengan kaki sambil memegang kertas bungkus. Sebas boleh duduk, meminta makanan untuk dibawa, atau mengatakan ia perlu kembali dulu. Beberapa menit kemudian Theresa membuka pintu. Apa yang ia lihat di tangan Sebas? Apakah ia perlu mengambil satu piring, dua piring, atau cukup menggeser tempat duduk?

Ini uji pertama untuk seluruh sistem makanan. Jika pemain yang sudah makan di gerobak disuruh mengaku masih belum makan, tambahan resep tidak akan memperbaiki adegan itu. **Usul utama ialah menyambungkan satu keputusan dari gerobak sampai meja sebelum memperluas dapur.**

Ikuti jalur kerja gerobak ke Theresa (catatan lokal `tambahan cerita.md`, baris 1979), pemicu pembukuan yang disepakati (catatan lokal `tambahan cerita.md`, baris 3728), urutan kopi Sebastian (catatan lokal `tambahan cerita.md`, baris 2305) dan serah terima (catatan lokal `handoff Claude.md`). Pertemuan di gerobak dapat membuka obrolan tentang pekerjaan. Menuntaskan pemeriksaan catatan tidak menjadi biaya memperoleh makan. Percakapan kopi mendahului makan ramai dalam rancangan baru. Semua minigame dapur dan pesanan di bawah tetap pilihan kecuali ada keputusan cerita yang menyatakan sebaliknya.

### Satu bahan, lima keputusan berbeda

| Tempat dan peran Sebas | Keputusan pemain | Tanda hasil yang perlu terlihat |
|---|---|---|
| Dapur Bang Zul, membantu | Mana yang masuk lebih dulu dari gagang ke ujung? | Susunan daging terlihat saat tusuk diangkat |
| Gerobak, memanggang | Kapan diangkat dari bara? | Permukaan berubah dan suara mendesis mereda |
| Gerobak ramai, melayani | Apa permintaan orang ini dan bagaimana memperbaiki kekeliruan? | Pelanggan menerima kematangan dan saus yang ia minta |
| Warung Hamdan, memperhatikan | Apa yang perlu ditanyakan sebelum menuang? | Orang itu dapat kembali bekerja, berteduh atau beristirahat |
| Meja makan, menemani | Siapa yang mendapat tempat dan kapan Sebas berhenti menyela? | Porsi, posisi tangan, kursi dan percakapan mengikuti pengalaman pemain |

## 2. Dari dapur ke bara · apa yang sudah berfungsi

### Menyusun empat tusuk

[skewers.js](../src/game/skewers.js) memakai empat tusuk, masing-masing empat potong. Bobot kecil 1, lemak 2 dan besar 3. Masukan pertama turun ke gagang. Ujung harus besar, lemak tidak boleh berada di ujung mana pun dan dua potongan sejenis tidak boleh berdampingan. [Skewers.jsx](../src/game/Skewers.jsx#L30) sudah menyediakan cabut potongan terakhir dan ulang urutan baki. Menekan Show him beralih ke tahap penataan walau ada kesalahan. Baki yang kurang sempurna tetap bisa selesai.

**Uji menyeluruh.** Jalankan fault dan thick asli pada seluruh 3⁴ = 81 susunan penuh. Tepat lima yang lolos, dibaca dari gagang ke ujung.

| Gagang → ujung | Bobot | Hal yang terlihat |
|---|---:|---|
| Besar → kecil → lemak → besar | 9 | Lemak di tengah dekat ujung |
| Besar → lemak → kecil → besar | 9 | Lemak di tengah dekat gagang |
| Kecil → besar → kecil → besar | 8 | Sah tanpa lemak |
| Kecil → besar → lemak → besar | 9 | Bobot sama dengan dua susunan pertama |
| Kecil → lemak → kecil → besar | 7 | Paling ringan |

Dengan memilih empat dari lima pola secara berulang dan membuang kombinasi yang semua bobotnya sama seperti board(), ada 12 komposisi persediaan berbeda. Komposisi paling jarang muncul lewat 4 urutan pembentuk, yang paling umum lewat 108. Jadi variasi bahan tidak merata. Itu belum tentu masalah. Catat apakah pemain merasa terus mendapat papan sama sebelum mengubah distribusi.

**Risiko mengajar.** [Bang Zul menyebut lemak di tengah](../src/game/town/dagangan.js#L44). Pemain dapat menyimpulkan setiap tusuk wajib berlemak. Padahal pola bobot 8 bisa dipakai tanpa lemak. Uji satu kalimat pendek, “If there’s fat, keep it in the middle.” Gerakkan tangan pada bagian gagang saat menerangkan arah. Saat pemain memilih Show him dan ada masalah, tunjukkan dua potongan penyebabnya, lalu tawarkan memperbaiki atau menyerahkan apa adanya. Jangan menambahkan syarat empat sempurna.

### Baki menyeberang lokasi

[canPrep, ready dan eaten](../src/game/skewers.js#L36) memeriksa hal berbeda. Penjual di dapurnya dan selisih sepuluh pintu memungkinkan persiapan lagi. Baki yang belum ditandai gone tetap tersedia. [dagangan.js](../src/game/town/dagangan.js#L49) menyimpan nilai good dan sorted lalu menampilkan baki saat penjual kembali ke pos. [Rush](../src/game/Friends.jsx#L62) membaca baki pada awal giliran dan menandainya terpakai ketika menyajikan pesanan kedelapan.

**Kasus yang diuji.** Dengan homes.cook.at bernilai c, penghitung pintu 10, baki dibuat pada 0, good 4, sorted benar dan gone salah, canPrep menghasilkan benar bersamaan dengan ready yang masih mengembalikan baki. Setelah eaten, ready menghasilkan null. [Pilihan bantuan dapur](../src/game/talk.js#L1911) mengacu pada canPrep. Karena penyimpanan berikutnya menulis tray yang sama, ada risiko baki sempurna terganti sebelum digunakan. Belum diverifikasi bahwa seluruh urutan dapat dipicu lewat rute warga normal.

| Opsi | Manfaat | Konsekuensi |
|---|---|---|
| Tahan produksi berikut selama ada baki | Mudah dipahami, satu persediaan | Pemain santai yang jarang melayani tidak bisa berlatih |
| Latihan tanpa mengganti baki, ganti hanya atas pilihan pemain | Tetap bisa membantu di dapur | Perlu menjelaskan baki mana yang nanti dipakai |
| Antrean beberapa baki | Menghargai setiap produksi | Menambah urusan jumlah, usia, urutan dan save yang belum dibutuhkan |

**Pilihan uji.** Pertahankan satu baki. Tampilkan baki lama saat latihan dimulai. Bila ada hasil baru, perlihatkan jumlah tusuk rapi dan urutannya sebelum pemain memilih mana yang akan dibawa ke gerobak. Saat batal, baki lama tetap ada. Di gerobak, Bang Zul mengambil tusuk tebal dari sisi yang pemain tata lebih dahulu. Pemain dapat menghubungkan tampilan itu dengan manfaat di bawah.

## 3. Dua panggangan dengan tujuan berbeda

### Latihan lima pesanan

[Grill di Trips.jsx](../src/game/Trips.jsx#L137) memiliki satu zona per pesanan. Gagal terlalu cepat, terlalu lambat, atau membiarkan indikator lewat akan menambah tries. Kesalahan memperlebar zona 0,02 per percobaan hingga tambahan 0,12. Hitungan kegagalan yang tampak di komponen tidak direset setelah setiap keberhasilan.

Durasi ideal = lebar zona dibagi laju indikator. Nilai di bawah dalam milidetik, dibulatkan, sebelum pengaruh frame dan perangkat. Kolom ketiga mengasumsikan sedikitnya enam kegagalan terakumulasi saat pesanan itu dimainkan.

| Pesanan | Tanpa kegagalan | Bantuan maksimum |
|---|---:|---:|
| 1 | 588 | 941 |
| 2 | 442 | 753 |
| 3 | 372 | 651 |
| 4 | 295 | 547 |
| 5 | 250 | 481 |

Pesanan terakhir menyisakan kurang dari setengah durasi pertama. Jika pemain terus terlambat, bedakan terlambat melihat warna dari terlambat menggerakkan tangan. Uji dua tanda tambahan secara terpisah, yaitu kilap tepi saat memasuki zona dan perubahan desis. Sediakan pilihan menahan indikator di zona bagi yang membutuhkan bantuan waktu. Pertahankan tujuan latihan berupa mengenali saat mengangkat.

### Delapan pelanggan ramai

[Rush di Friends.jsx](../src/game/Friends.jsx#L44) membuat pesanan dari pelanggan, jumlah, kematangan dan saus. Jumlah disebut saat memesan. Hasil saat serve ditentukan oleh kecocokan kematangan serta saus. Jangan mengajar pemain menghafal jumlah jika ia tidak punya kendali atas jumlah. Coba tampilkan ikatan tusuk yang sudah disiapkan Bang Zul agar pembagian tugas jelas.

Setiap tusuk yang benar menambah lebar kedua zona 0,012. Baki terurut mengalikan laju dengan 0,9. Dengan keduanya, pesanan terakhir masih lebih mudah dibaca dibandingkan tanpa persiapan.

| Target dan giliran | Tanpa baki | Empat benar dan terurut |
|---|---:|---:|
| Keemasan, pertama | 567 ms | 807 ms |
| Garing, pertama | 467 ms | 696 ms |
| Keemasan, kedelapan | 358 ms | 510 ms |
| Garing, kedelapan | 295 ms | 440 ms |

Kedua komponen membaca prefers-reduced-motion dan memakai pengali laju 0,55 ketika preferensi aktif saat komponen dibuat. Itu memperpanjang jendela sekitar 1,82 kali. Jangan menyamakan pilihan mengurangi gerakan dengan keinginan menurunkan kecepatan permainan. Pertahankan kemudahan yang ada saat menguji pengaturan terpisah.

**Masalah untuk diuji.** Pada fase shout pesanan terlihat, lalu saat memanggang pemain harus mengingatnya. Gagal kematangan sekaligus saus menghasilkan komentar tentang kematangan lebih dahulu. Pemain bisa menyangka saus sudah benar. Uji nota pendek yang dapat dibuka kembali, dengan dua tanda berbeda untuk kematangan dan saus setelah penyerahan. Bandingkan hasil pada delapan pesanan identik. Jangan mengacak ulang pelanggan di antara A dan B.

**Contoh pemulihan.** Pelanggan meminta garing tanpa saus. Sebas mengangkat saat masih keemasan. Jika belum menyentuh saus, tawarkan kembali ke tepi bara satu kali. Jika salah saus setelah dioles, Bang Zul menyisihkan porsi dan menyiapkan pengganti. Catat pesanan terkoreksi terpisah dari keberhasilan pertama. Pertahankan [rekor lama dari delapan](../src/game/Notebook.jsx#L199) agar skor lama tetap bisa dibandingkan. Uji biaya waktu sebelum menetapkan pemulihan sebagai aturan.

## 4. Pesanan, kebiasaan dan dua porsi ke kincir

### Apa yang diingat penjual?

[piring.js](../src/game/town/piring.js#L104) menghitung duduk dan bungkus. habit memilih duduk hanya jika jumlah duduk lebih tinggi. Saat seri, hasilnya bungkus. unlike baru bereaksi sesudah lebih dari dua kunjungan dan salah satu jenis mencapai dua. Fungsi ini juga berpengaruh pada [makanan yang dibawa ke rumah](../src/game/town/visitors.js#L60).

| Riwayat duduk / bungkus | Hasil habit | Duduk dianggap berbeda? | Bungkus dianggap berbeda? |
|---|---|---|---|
| 0 / 0 | Bungkus | Tidak | Tidak |
| 1 / 1 | Bungkus | Tidak | Tidak |
| 2 / 2 | Bungkus | Ya | Tidak |
| 3 / 1 | Duduk | Tidak | Ya |
| 1 / 3 | Bungkus | Ya | Tidak |

Uji memakai rumus asli dengan data piring tiruan. Pada 2 / 2, penjual bisa terkejut ketika Sebas duduk walau ia sama seringnya duduk dan membungkus. **Usul** perlakukan hasil seri sebagai belum ada kebiasaan untuk komentar. Untuk kunjungan rumah yang tetap memerlukan benda konkret, pilih bentuk terakhir yang benar-benar diterima. Bila riwayat kosong, gunakan bungkus praktis tanpa mengaku tahu selera pemain. Jangan memperkenalkan nilai netral langsung ke dialog yang hanya punya cabang sit dan wrap.

### Pisahkan satu pesanan, jumlah porsi dan penerimanya

[parcels](../src/game/bag.js#L9) menghitung flag berurutan zul-w dan zul-e. [wraps](../src/game/town/piring.js#L197) menolak bungkus biasa bila masih membawa satu. [atHome](../src/game/town/piring.js#L233) menandai satu nomor sebagai dimakan. Memanggil wraps dua kali bukan jalur yang dapat diandalkan untuk memperoleh dua porsi cerita.

Untuk percobaan pertama, pesan satu bungkusan berisi dua porsi di adegan kincir. Simpan jumlah diterima, porsi Sebas, porsi Theresa dan sisa. Catat kebiasaan satu kali per keputusan pembelian. Jangan menambahkan dua kunjungan karena ada dua porsi. Bungkusan biasa yang sudah ada di tas tetap terpisah sampai pemain dengan sengaja memilih membagikannya.

| Jalur | Yang dibawa ke kincir | Respons yang sesuai | Hal yang tidak boleh terjadi |
|---|---|---|---|
| Dua porsi jalur utama | Satu bungkus, dua porsi | Beri kabar Lyusha dulu. Buka bungkus dan tawarkan bagian Theresa | Makanan lenyap saat dialog kabar dimulai |
| Sudah makan di gerobak | Tidak ada tambahan otomatis | Sebas boleh menemani. Bila menambah satu porsi untuk Theresa, sebutkan pesanan itu | Sebas mengeluh belum makan atau menghabiskan porsi kedua tanpa pilihan |
| Hanya membawa satu | Satu porsi | Tentukan penerima. Bila menawarkan berbagi, tampilkan satu piring bersama sampai pembagian dirancang | Dua piring penuh muncul dari satu porsi |
| Tidak membeli | Tangan kosong | Kabar Lyusha dan tindak lanjut cerita tetap tersedia. Gunakan makanan yang memang sudah ada jika sudah ditetapkan naskah | Menagih misi dapur atau mewajibkan pemain membeli |
| Theresa belum ingin makan | Sisa sesuai keputusan | Taruh bagiannya di tempat yang terlihat. Percakapan tetap berjalan | Menganggap tawaran sama dengan sudah dimakan |
| Membatalkan sebelum serah terima | Tidak ada porsi baru | Pilihan lama tetap tersedia bila kembali | Kebiasaan bertambah atau makanan masuk tas sebelum diterima |

**Aturan perhitungan.** Untuk pesanan cerita yang belum dibagi pecahan, jumlah diterima = jumlah yang dimakan Sebas + jumlah yang dimakan Theresa + jumlah yang tersisa. Memindahkan porsi dari tas ke meja hanya mengubah tempat. Memberi tahu bahwa Lyusha aman tidak mengubah jumlah. Saat skip, terapkan hanya keputusan yang sudah dibuat. Jika belum memilih penerima, sisakan makanan dan lanjutkan percakapan netral.

**Uji simpan.** Ambil keadaan pada empat titik yang diizinkan game, yaitu sesudah pesanan diterima, sebelum pintu kincir, sesudah porsi ditaruh dan setelah percakapan. Jika suatu titik berada di cutscene yang tidak dapat disimpan, uji dengan keadaan tiruan atau titik simpan sah terdekat sesuai [ATURAN](../ATURAN.md#L41). Saat memuat ulang, cek jumlah, tangan, isi meja, percakapan dan riwayat kebiasaan. Save lama yang hanya menyimpan satu bungkus tidak membuktikan pernah menerima dua porsi.

## 5. Warung kopi · Dua kegiatan yang mudah tertukar

### Tiga minuman yang sudah ada

[Three cups, still hot](../src/game/quests.js#L281) mengantar minuman kepada tiga pelanggan di jalan. Hamdan memberi petunjuk di [talk.js](../src/game/talk.js#L184). Ucapan penerima memberi informasi tambahan. Pertahankan ini sebagai kegiatan mengenal warga di tempat mereka berada.

| Penerima | Petunjuk yang benar-benar diberikan | Jawaban dalam naskah | Respons jika keliru |
|---|---|---|---|
| [Penjaga](../src/game/talk.js#L460) | Masih berjaga dan hampir tertidur | Tiga gula | Ia menjelaskan mengapa tidak ingin susu |
| [Perawat](../src/game/talk.js#L335) | Baru selesai bertugas dan ingin tidur | Hampir seluruhnya susu | Ia menolak minuman yang tidak cocok dan memberi kesempatan memilih lagi |
| [Nelayan](../src/game/talk.js#L535) | Mengaitkan minuman dengan pengalaman di laut | Sedikit garam | Ia menjawab singkat tanpa menjelaskan seluruh masa lalu |

Ini preferensi tokoh dalam cerita. Jangan menganggap semua orang dengan pekerjaan sama punya pesanan yang sama. Uji keenam urutan penerima. Setelah minuman benar diberikan, pilihan yang sudah habis harus hilang dari daftar berikutnya. Bila pemain mengulang jawaban salah, pertahankan kesempatan memperbaiki tanpa mengambil cangkir kedua. Periksa jalur tanpa motor sesuai [kajian gerak](GERAK_EKSPLORASI_MOTOR_KAMERA.md).

### Prototipe lokal di warung

Rancangan warung (catatan lokal `tambahan cerita.md`, baris 1059) meminta kegiatan singkat yang boleh dilewati. Mulai dari dua pelanggan, satu tanda isi gelas dan satu tempat untuk meletakkan hasil. [Papan menu](../src/game/town/things.js#L36) sudah menyebut kopi hitam, sanger dan pancung. Gunakan nama yang ada. Jangan menganggap semua resep sudah dimainkan.

**Pesanan pertama.** Pelanggan meminta kopi hitam tanpa gula dan ingin duduk dekat jendela. Hamdan menyiapkan kopi. Sebas memilih cangkir dan menghentikan tuangan di tanda. Pelanggan kedua meminta setengah cangkir, tetapi kursi yang tadi ia tunjuk kini terkena tampias. Sediakan satu pertanyaan pendek tentang tempat duduk baru. Pemain yang memperhatikan perpindahan dapat langsung mengantar. Pemain yang ragu boleh bertanya tanpa pengurangan nilai.

| Tahap | Tindakan | Bila pemain ragu atau keliru |
|---|---|---|
| Mendengar | Baca permintaan. Simpan nota selama pesanan aktif | Buka ulang tanpa timer |
| Menuang | Tekan untuk mulai, tekan lagi untuk berhenti. Opsi lain memilih garis isi lalu Hamdan membantu | Kurang boleh ditambah. Jika berlebih, koreksi sebelum mengantar. Jangan ulang seluruh dialog |
| Menemukan orang | Kenali pelanggan dari posisi dan ciri yang telah disebut | Jika ia berpindah, ikuti orang yang memesan. Nomor meja lama saja tidak cukup |
| Menyerahkan | Letakkan setelah penerima mengonfirmasi | Salah meja memberi koreksi. Cangkir belum dianggap terpakai |
| Selesai | Hamdan sempat duduk atau merapikan satu rak ketika pekerjaan berkurang | Jika pemain pergi, ia menyelesaikan pekerjaannya sendiri. Tidak ada pesanan menggantung selamanya |

**Eksperimen A/B.** A hanya mencocokkan cangkir dengan penerima. B menambah satu tuangan. Jaga pelanggan, isi permintaan dan hasil sosial sama. Jika peserta B lebih mengingat meter dibandingkan siapa yang berpindah kursi, pindahkan tuangan ke latihan pilihan. Jika tindakan menuang membuat mereka memperhatikan ukuran yang diminta, pertahankan. Jangan meniru tes waktu panggangan dengan palet warna lain.

### Tampias sebagai perubahan ruang

Mulai dengan satu sisi jendela dan satu meja. Hujan terdengar di tepi atap, titik air jatuh di tepi meja, lalu Naufal mengangkat halaman. Sebas dapat menawarkan pindah, menggeser benda ringan dengan izin atau mengelap sisi yang basah. Naufal memegang halaman sementara Sebas menggeser cangkir. Jika pemain pergi, ia pindah sendiri. Jaga halaman tetap utuh.

Akibat kecil yang bisa diuji saat kembali adalah bekas lingkar cangkir di sisi kering dan kursi yang kini menghadap ke dalam. Jangan menyimpan kursi di tengah akses pintu belakang. Saat kisah [tab](../src/game/benang.js#L47) belum sampai Hamdan membaca tulisan mahasiswa, jangan gunakan dampak hujan untuk mempercepat pengungkapan itu. Domino tetap di Gang Belakang. Di warung, orang cukup menyisakan tempat atau mengajak keluar setelah tugas selesai.

## 6. Makan bersama dan urutan cerita

**Benturan yang perlu diputuskan saat implementasi.** Urutan revamp yang disepakati adalah peta selesai → Sebastian → kopi → gerobak → makan malam ramai sebelum hutan. [seat di roads.js](../src/game/roads.js#L285) masih memuat pengantar tentang pria yang sudah duduk dan memberikan kuahnya. [supper.js](../src/game/supper.js#L15) memakai beberapa syarat makan berbeda. Telusuri adegan kuah yang dimaksud sebelum memindahkan pemicu. Jika itu pertemuan lebih awal yang berbeda, pertahankan dan perjelas lokasinya. Jika itu makan ramai yang hendak ditempatkan sesudah kopi, tulis ulang pengantar agar tidak menceritakan kejadian masa depan.

**Uji fungsi laid.** Masukkan hanya flag di tabel dengan vars kosong. Hasil ini memeriksa pemilihan kesempatan makan. Urutan akses aktual memerlukan penelusuran misi lengkap.

| Flag uji | Hasil |
|---|---|
| r2, w1, jeda | sp2 |
| r2, w1, jeda, r4-met | Tidak ada pilihan dari fungsi ini |
| r6-home | sp3 |
| r6-home, r6-ask | Tidak ada pilihan dari fungsi ini |
| cf | bl |
| cf, posted | Tidak ada pilihan dari fungsi ini |

Jangan menyamakan setiap makan ramai dengan sp2 berdasarkan nama. Periksa juga [ramai.js](../src/game/ramai.js), [town/supper.js](../src/game/town/supper.js) dan misi aktif. Saat kesempatan makan berakhir karena cerita maju, bersihkan ajakan lama. Jangan biarkan kursi kosong menawarkan percakapan yang mengandaikan tokoh sudah kembali.

### Tiga kesempatan yang sebaiknya terasa berbeda

1. **Kincir setelah Lyusha aman.** Kabar lebih dulu. Tangan membuka bungkusan ketika percakapan beralih ke makanan. Berikan waktu Theresa memilih menerima atau membiarkan porsi itu. Tidak ada skor.
2. **Kopi bersama Sebastian.** Simpan semua tawaran membantu di belakang percakapan utama. Pelayan menaruh cangkir di sisi yang bisa dijangkau. Jika pemain memilih duduk tanpa memesan, obrolan tetap tersedia. Jangan jadikan penyelesaian tiga perangkap prasyarat baru.
3. **Makan malam sesudah perpisahan.** Pakai posisi kursi yang dikenal. Biarkan orang lain hampir menyodorkan sesuatu ke tempat yang dulu terisi, kemudian berhenti. Jangan memainkan bunyi prestasi di momen itu. Untuk percakapan dua cangkir, pertahankan urutan roti dan bumbu, tarian, makan kelima, lalu percakapan sesuai serah terima. Jangan menyisipkan tutorial resep di antaranya.

## 7. Pekerjaan Sebas · Kenapa gerobak perlu dua masalah berbeda?

Bantuan awal memeriksa catatan yang tampak berselisih. Contoh latihan mengikuti [kajian induk](MECHANICS_MASTER.md). Dua porsi dipesan, satu tercatat dibungkus. Sebas bisa bertanya apakah satu dimakan di tempat. Gunakan pesanan pelanggan contoh bila jalur pemain tidak cocok. Jangan mengarang bahwa Sebas sendiri melakukan pembelian itu.

Belakangan barulah Bang Zul membahas kapasitas. [SatePuzzle](../src/game/puzzles.jsx#L569) memiliki enam pilihan, paling banyak empat menu, maksimum 35 menit dan minimal 110 pesanan. Enumerasi seluruh 64 himpunan, termasuk kosong, menyisakan satu jawaban sah setelah semua syarat diterapkan.

| Susunan | Menit | Pesanan | Hasil |
|---|---:|---:|---|
| Sate Matang, paket sate kuah nasi, nasi putih, es mentimun | 33 | 118 | Lolos |
| Sate Matang, paket sate kuah nasi, kuah | 36 | 110 | Lewat satu menit |

**Rekomendasi.** Pertahankan satu jawaban bila tujuannya melatih pembacaan batas. Tampilkan selisih satu menit pada pilihan kedua agar pemain mengerti apa yang perlu diubah. Jika kelak pemain diminta memilih strategi dagang, sediakan beberapa hasil layak dengan konsekuensi berbeda. Jangan mengubah angka studi kasus portofolio tanpa memeriksa [content.js](../src/game/content.js#L199). Alternatif aman untuk latihan bebas adalah memakai pesanan fiktif yang jelas terpisah.

## 8. Apa yang diambil dari riset luar?

| Sumber | Hal yang relevan | Keputusan lokal |
|---|---|---|
| [Toge Productions, Coffee Talk Devlog #4](https://store.steampowered.com/news/app/914800/view/5317018637400598645) | Peracikan berhubungan dengan cabang percakapan dan ruang untuk bercerita | Uji satu cangkir yang mengubah respons pelanggan. Jalur Sebastian tetap tersedia |
| [Venba, deskripsi pengembang](https://store.steampowered.com/app/1491670/Venba/) | Memasak menjadi cara keluarga berhubungan dan memulihkan resep | Cara menata tusuk Bang Zul dapat diteruskan lewat gerak tangan dan satu koreksi personal |
| [Good Coffee, Great Coffee](https://store.steampowered.com/app/4946350/Good_Coffee_Great_Coffee/) | Permintaan pelanggan, pembuatan minuman dan pengelolaan kedai berada dalam satu pengalaman | Ambil membaca pesanan dahulu. Tunda biaya usaha dan stok sampai ada keputusan yang memerlukannya |
| [Thunder Lotus, Spiritfarer](https://thunderlotusgames.com/games/spiritfarer/) | Memasak dan merawat menjadi bagian dari hubungan dan perpisahan | Nilai perubahan melalui siapa yang menerima porsi dan siapa yang masih duduk |

Ini kajian devlog dan deskripsi pengembang. Tidak ada klaim membandingkan durasi frame atau melakukan playtest langsung pada judul pembanding.

## 9. Urutan prototipe dan verifikasi

| ID | Percobaan | Syarat lulus |
|---|---|---|
| D01 | Susun empat tusuk termasuk satu tanpa lemak, uji dua bobot seri | Aturan yang didengar cocok dengan penilaian. Kedua urutan bobot seri sah |
| D02 | Persiapkan baki sempurna, lewati sepuluh pintu, latihan ulang lalu batal | Baki lama tidak hilang diam-diam |
| D03 | Mulai Rush, keluar setelah pelanggan ketujuh, ulang dan selesaikan | Baki belum habis sebelum penyajian terakhir. Selesai hanya menghabiskan satu baki |
| D04 | Grill lima pesanan, gagal dini, terlambat dan lewat otomatis | Lebar bantuan dan respons kegagalan konsisten. Cek mode gerak dikurangi |
| D05 | Delapan pesanan sama dengan dan tanpa nota, salah saus serta kematangan | Pemain mengetahui apa yang salah dan dapat mengatakan manfaat baki |
| D06 | Dua duduk dan dua bungkus, lalu terima kunjungan di rumah | Komentar netral saat seri. Barang yang terlihat sesuai yang diserahkan |
| D07 | Nol, satu, dua porsi, sudah makan, membawa bungkus lama | Dialog, jumlah, meja dan kabar Lyusha cocok di semua jalur |
| D08 | Skip atau muat ulang di sekitar penyerahan | Tidak ada porsi ganda, piring menghilang atau kebiasaan dihitung dua kali |
| D09 | Tiga minuman dalam enam urutan, coba salah lalu benarkan | Penerima benar hanya dicatat sekali, sisa pilihan cocok |
| D10 | Naufal pindah saat hujan, pemain membantu atau berlalu | Minuman menemukan pemesan, halaman tetap aman dan jalan keluar bebas |
| D11 | Abaikan bantuan warung dan tiga perangkap sebelum kopi Sebastian | Percakapan serta makan ramai dapat dicapai sesuai urutan revamp |
| D12 | Tes sebelum dan sesudah masing-masing batas kesempatan makan | Tidak ada percakapan dari masa depan atau ajakan untuk tokoh yang sudah pergi |
| D13 | Uji menu 36 menit dan 33 menit | Satu menit kelebihan dijelaskan, susunan sah lolos sekali |
| D14 | Kelak bawa ikan dari sesi bebas, batal lalu serahkan untuk dipanggang | Stok berkurang satu kali. Ikan lepas, kenangan buku dan bakso Lyusha tetap terpisah |

**Urutan pengerjaan yang disarankan.** Mulai D07–D08 menggunakan satu meja dan dua porsi. Lanjutkan D06 serta D11 agar naskah konsisten. Sesudah itu amankan baki dan bandingkan pengalaman Rush. Terakhir uji dua pelanggan di warung ketika hujan. Pakai [lembar induk](MECHANICS_MASTER.md) dan tambahkan jumlah porsi, penerima, pilihan awal, keadaan kursi serta kalimat yang diingat peserta. Semua hasil uji manusia masih kosong.

**Pertanyaan sesudah sesi.** “Kenapa Bang Zul menyiapkan itu untukmu?” “Bagaimana kamu tahu cangkir itu milik siapa?” “Apa yang masih ada di meja saat kamu pergi?” Jika jawabannya cocok dengan peristiwa yang dialami, hubungan dari dapur sampai pertemuan berikutnya sudah terbaca.
