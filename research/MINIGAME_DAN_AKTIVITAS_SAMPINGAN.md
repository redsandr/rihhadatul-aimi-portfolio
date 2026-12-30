# Minigame dan aktivitas sampingan · Apa yang diingat warga?

Kajian 09 · [Induk mekanik, bagian H](MECHANICS_MASTER.md) · [Cuaca dan rumah](CUACA_LINGKUNGAN_DAN_RUMAH.md) · [Investigasi](INVESTIGASI_PEKERJAAN_DAN_DEDUKSI.md) · [Kehidupan warga](NPC_DAN_KEHIDUPAN_KOTA.md)

**Rekomendasi pertama untuk Gang Belakang.** Pertahankan dua kegiatan yang sudah ada. Saat gerimis, pemain memilih pakaian mana yang sempat dibawa. Saat ada warga senggang, pemain memilih ujung domino yang ingin dibiarkan terbuka. Pada pertemuan berikutnya, uji apakah warga bisa menyebut satu hal yang sungguh terjadi. Jika gang sedang sepi, biarkan pemain melihat jemuran atau pergi tanpa harus memancing hujan atau mendatangkan lawan.

Kajian memakai kode lokal `d773153` dan arah kegiatan lingkungan (catatan lokal `tambahan cerita.md`, baris 1410). Saya menjalankan fungsi domino dan potongan logika tanggapan jemuran di Node. Bagian lain berasal dari pembacaan kode. Contoh percakapan Indonesia, perubahan kontrol dan usulan tes di bawah belum diterapkan atau diuji dengan pemain. Ada spoiler permainan gelas dan kasus mantel.

## 1. Jemuran · Apa yang sampai ke keranjang?

### Satu keputusan dalam tiga langkah

Di tali sebelah kanan ada seprai bunga, celemek merah dan satu kaus kaki. Sebas bisa membawa tiga satuan. Seprai memakan dua. Dengan begitu, menyelamatkan seprai dan celemek berarti meninggalkan kaus kaki untuk perjalanan berikutnya. Menyelamatkan celemek dan kaus kaki menyisakan satu ruang, cukup untuk kaus lain tetapi terlalu kecil untuk seprai.

[Daftar kain](../src/game/town/washing.js#L17) memuat sembilan benda dengan total beban sepuluh. Pemain sendirian perlu sekurangnya empat kali menaruh muatan untuk membawa semuanya. Contoh pembagian yang memenuhi kapasitas berikut belum memperhitungkan jarak tempuh.

| Perjalanan | Isi | Beban | Pertimbangan |
|---|---|---:|---|
| 1 | Kaus kaki, celemek, kaus abu-abu | 3 | Tiga benda kecil, termasuk yang paling cepat jenuh |
| 2 | Seprai bunga dan rompi | 3 | Sekali angkut dari bagian kanan |
| 3 | Handuk, baju bercat dan satu kemeja putih di kiri | 3 | Jarak kembali ke keranjang lebih jauh |
| 4 | Kemeja putih yang tersisa | 1 | Bisa diserahkan kepada warga yang membantu bila masih kering |

Dua kemeja tampak serupa. Saat pemain menunjuk, beri label lokasi seperti “Kemeja putih dekat handuk”. Pertahankan identitas internal masing-masing. Saat seprai berada di tangan, tampilkan satu lipatan besar dan satu tempat kosong. Coba itu sebelum menambah tiga ikon permanen di layar.

### Yang sudah dikerjakan permainan

- [Mengambil dan menaruh](../src/game/town/washing.js#L100) mencatat basah atau kering saat kain diangkat. Selama dibawa, kain tidak ikut menambah kelembapan di tali. Keranjang berada di (344, 460). Hanya benda yang sampai ke daftar isi keranjang yang dihitung sebagai terselamatkan kering.
- [Peluang sebelum lomba dimulai](../src/game/town/washing.js#L356) muncul saat kain tersedia dan intensitas mencapai 0,08. Tingkat hujan kota dari kondisi kering baru aktif di atas 0,28. Pemain yang sigap bisa mengangkat kain lebih dahulu. Hindari mengunci tombol sampai dialog pengingat selesai.
- [Kentongan](../src/game/town/kentong.js#L185) sudah dapat mendatangkan bantuan bila ada warga yang bisa dipanggil. Tokoh memilih target kering dalam urutan daftar, mendekat, lalu membantu sampai empat kali percobaan selama kegiatan masih berlangsung. Jadi alternatif menunjuk sisi tali di kajian 08 cukup diuji sebagai variasi dari mekanik yang ada.
- [Keluar gang](../src/game/town/washing.js#L268) ketika lomba berjalan atau keranjang berisi memanggil penyelesaian. Kain tersisa di tangan tidak masuk daftar kering. Jika tangan penuh sebelum lomba aktif dan keranjang kosong, cabangnya berbeda. Uji keduanya sebelum menulis satu pesan keluar untuk semua situasi.

**Usulan di batas gang.** Bila membawa kain, tampilkan “Taruh dulu” dan “Lanjut pergi”. Pilihan pertama menyorot keranjang dan mengembalikan kendali. Pilihan kedua mempertahankan hasil yang sudah ditaruh. Jika tak satu pun sempat ditaruh, jangan membuat warga mengucapkan terima kasih. Hindari panel konfirmasi ketika tangan kosong.

### Temuan uji · Warga berterima kasih untuk benda yang salah

Saya jalankan [owed](../src/game/town/washing.js#L301) dengan penghitung pintu 2, catatan kegiatan di pintu 1, nomor kegiatan 1, daftar penerima ucapan kosong dan tanpa kejadian angin. Setiap baris memakai keadaan baru. Panggilan kedua untuk pemilik yang sama menghasilkan `null` pada ketiga kasus.

| Satu-satunya benda dalam dry | Respons aktual, diringkas | Usulan respons |
|---|---|---|
| apron | Bang Zul berterima kasih untuk handuk | “Celemeknya kering. Tadi aku masih pegang wajan.” |
| sock | Mahasiswa senang kausnya kering | “Yang ini ketemu! Pasangannya sudah di kamar.” |
| shirt1 | Barista menyebut beberapa kemeja dilipat | “Satu kemeja kering. Besok pagi aman.” |

Penyebabnya ada pada dua keputusan berurutan. Fungsi memeriksa apakah **setidaknya satu** benda milik warga tersebut kering. Setelah itu nomor kegiatan memilih variasi dialog dari seluruh kelompok kering milik orang tersebut. Variasi bisa menyebut benda lain. Mengacak urutan kalimat hanya memindahkan kesalahan ke putaran lain.

**Perbaikan yang diusulkan.** Ambil irisan daftar benda kering dan daftar milik warga. Pilih kalimat yang semua benda rujukannya ada dalam irisan. Bila tak ada kalimat khusus, gunakan kalimat netral seperti “Syukurlah masih ada yang kering.” Untuk dua kemeja, bedakan satu dan dua. Gunakan nomor kegiatan untuk memilih variasi setelah penyaringan. Simpan penanda sudah bicara dengan aturan saat ini.

Jangan menafsirkan seluruh daftar `lost` sebagai pakaian yang hanyut. [Penyelesaian](../src/game/town/washing.js#L118) memasukkan semua benda di luar hasil kering, termasuk kain basah yang berhasil dibawa. Kejadian tertiup angin memakai catatan terpisah dan dicek lebih dahulu. Uji percakapan berikutnya agar kabar angin tidak menghapus hasil hujan.

### Bila dua orang mengejar benda yang sama

[helps](../src/game/town/washing.js#L148) memeriksa lomba dan apakah benda sudah diambil. Ia menandai hasil bantuan kering. Dalam [tick](../src/game/town/washing.js#L246), pembaruan hujan berhenti ketika adegan mengambil kendali. Karena itu belum ada bukti bahwa kain bisa melewati ambang basah selama warga berjalan. Uji dengan mencatat kelembapan ketika dipilih dan ketika diangkat. Jika waktu memang tetap berjalan pada jalur tertentu, samakan pemeriksaan kondisi saat mengangkat dengan milik Sebas.

## 2. Domino · Siapa yang duduk di seberang?

[Meja panjang](../src/game/town/longtable.js#L25) mencari warga yang sudah dikenal, ada di daftar lawan, dan tidak sedang dalam perjalanan. Kursi yang sudah ditempati lebih diutamakan, lalu variasi dari lawan terakhir dan jarak. Saat tidak ada orang, Sebas punya komentar sendiri dan berdiri kembali. Pertahankan momen sepi itu.

[Aturan lokal](../src/game/dominoes.js#L4) membuat 28 keping dari 0–0 sampai 6–6. Masing-masing memegang tujuh. Empat belas sisanya tidak masuk tangan dalam ronde ini. Pemain memulai. Jika satu keping cocok di dua ujung berbeda, [panel](../src/game/Dominoes.jsx#L65) meminta pemain memilih sisi.

### Eksperimen terkendali dengan lima lawan

Saya berikan baris pembuka 2–6 kepada fungsi keputusan lawan. Tangan lawan berurutan 2–5, 2–2, 0–2, 5–6, 4–6, 3–5, 1–4. Sebas masih memegang 0–1, 0–3, 1–3, 1–5, 3–3, 5–5. Belum ada yang lewat. Daftar angka yang diketahui tidak dimiliki Sebas masih kosong.

| Lawan | Langkah aktual | Ujung baru | Alasan dari fungsi penilaian |
|---|---|---|---|
| Bang Zul | 5–6 kanan | 2 dan 5 | Melepas jumlah mata terbesar |
| Barista | 2–2 kiri | 2 dan 6 | Dalam keadaan tanpa riwayat, balak mendapat tambahan nilai |
| Penjaga | 0–2 kiri | 0 dan 6 | Mengutamakan kiri, lalu jumlah terkecil |
| Mahasiswa | 5–6 kanan | 2 dan 5 | Mempertahankan banyak keping yang cocok untuk langkah berikutnya |
| Nenek | 2–2 kiri | 2 dan 6 | Menyukai balak dan belum cukup unggul untuk mengalah |

**Satu ronde bisa memberi kesan yang menyesatkan.** Bang Zul dan mahasiswa membuka angka yang sama. Sebas bisa menjawab dengan 1–5, 3–5 atau 5–5. Setelah barista atau Nenek memasang balak, Sebas tak punya angka 2 maupun 6. Di sini perbedaan karakter mulai bisa terlihat lewat apa yang dilakukan lawan setelah Sebas mengetuk meja.

Uji lanjutan dengan keadaan buatan yang menurunkan tangan Nenek menjadi empat keping pertama sementara Sebas memegang enam. Walau ada langkah sah, fungsi menjawab `null`. [Gaya Nenek](../src/game/dominoes.js#L42) mengizinkan ia sengaja lewat saat unggul cukup jauh dan belum ada yang lewat. Beri isyarat kecil seperti ujung jari yang sempat menyentuh keping sebelum mengetuk meja. Jangan perlihatkan isi tangannya sebelum ronde berakhir.

### Tiga perbaikan sebelum menambah lawan

1. **Ikat ucapan ke kejadian.** [Panel memilih ucapan langkah secara acak](../src/game/Dominoes.jsx#L47). Kalimat barista tentang angka empat hanya layak ketika catatan Sebas memang memuat 4 dan langkah itu membuka atau mempertahankan 4. Penjaga hanya boleh menyebut kiri jika ia benar-benar memasang di kiri. Jika syarat tidak terpenuhi, gunakan tanggapan umum.
2. **Sepakati hasil seri.** Dalam uji meja terkunci dengan ujung 4 dan 5, tangan Sebas 0–3 dan lawan 1–2, fungsi memberi kemenangan kepada Sebas karena memakai perbandingan kurang dari atau sama dengan. Keduanya memegang tiga mata. Untuk prototipe, pertahankan hasil lama dan jelaskan aturan rumah sebelum mulai. Jika kelak dipilih seri murni, perbarui judul, dialog, statistik dan riwayat bersama.
3. **Bedakan pamit dari hasil.** [Sesudah ronde](../src/game/town/longtable.js#L62), hasil lengkap menambah jumlah permainan, lawan terakhir dan catatan kunjungan. Keluar lebih awal mendapat respons tersendiri. Dialog pamit Nenek saat ini bisa menyebut kekalahan Sebas karena dipilih berdasarkan nomor ronde. Saring berdasarkan pemenang sebelum memilih variasi.

**Uji kontrol kecil.** Saat kedua ujung berbeda dan keping cocok di keduanya, tampilkan perkiraan dua angka yang akan tersisa pada masing-masing tombol. Biarkan pemain membatalkan pilihan keping. Periksa juga kondisi ketika hanya tombol mengetuk meja yang tampil. Sediakan jalan keluar yang tetap dapat ditemukan dengan keyboard dan layar sentuh.

### Putaran pembanding yang memperlihatkan perbedaan

Saya lanjutkan keadaan uji Bang Zul dan mahasiswa setelah keduanya memasang 5–6. Tiga respons Sebas diuji terpisah dari posisi yang sama. Setiap keping yang dimainkan dikeluarkan dari tangan pemiliknya.

| Jawaban Sebas di kanan | Ujung sebelum lawan bergerak | Bang Zul | Mahasiswa |
|---|---|---|---|
| 1–5 | 2 dan 1 | 2–5 kiri | 1–4 kanan |
| 3–5 | 2 dan 3 | 3–5 kanan | 3–5 kanan |
| 5–5 | 2 dan 5 | 3–5 kanan | 3–5 kanan |

Gunakan jawaban 1–5 dalam sesi demonstrasi. Bang Zul melepas tujuh mata dan meninggalkan 5 serta 1. Mahasiswa membuka 2 serta 4 sehingga lima keping sisanya, 2–5, 2–2, 0–2, 4–6 dan 3–5, menyisakan empat yang bisa dimainkan pada posisi tersebut. Tanyakan kepada peserta mengapa lawan memilih sisi itu setelah tangan dibuka. Jangan memaksakan jawaban 1–5 dalam permainan normal.

## 3. Lima permainan yang terikat pada tokoh

[Daftar pemicu](../src/game/town/games.js#L4) membedakan pembukaan otomatis dan kesempatan meminta lagi. Otomatis memerlukan pemicu cerita, jarak kurang dari 90, pemain tidak sedang naik motor, dan permainan belum ditawarkan dalam catatan `dealt`. Jalur meminta lagi memeriksa tokoh, lokasi dan kelayakan cerita. Keduanya dibatasi tahap sebelum Jumat menurut pemeriksaan `partOf`. [Penanda penyelesaian](../src/game/Game.jsx#L2082) dipasang melalui aksi berhasil.

| Permainan | Yang terjadi sekarang | Perubahan kecil untuk diuji |
|---|---|---|
| [Pak Usman](../src/game/Games.jsx#L66) | Ikuti tiga kontur. Harus dekat lebih dari separuh waktu. Durasi tiap percobaan naik dari 5,2 menjadi 6,5, 7,8 lalu 9,1 detik setelah gagal berulang | Tunjukkan jejak posisi yang tertinggal. Tawarkan pilihan mengikuti per bagian tanpa menahan tombol lama |
| [Menjaga ekspresi](../src/game/Games.jsx#L158) | Bertahan melewati 26 detik tanpa menyentuh batas. Faktor kesulitan berkurang sampai 0,4 | Tambahkan jeda di antara ucapan. Saat kembali, beri satu kesempatan melihat posisi sebelum kendali bergerak |
| [Tiga gelas](../src/game/Games.jsx#L259) | Dua putaran pertama mencari koin. Putaran ketiga memberi pilihan lengan kiri | Perlihatkan gerak lengan yang mencurigakan sebelum tombol baru muncul. Jika salah, ulangi gerak tangan perlahan tanpa mengulang dua putaran awal |
| [Sketsa Sebastian](../src/game/Games.jsx#L390) | Empat kali menjawab mendorong percakapan dan membuka catatan gambar | Izinkan melihat lagi bagian sketsa yang sedang dibicarakan. Jaga identitas pemakai mantel tetap terbuka |
| [Toples Theresa](../src/game/Games.jsx#L544) | Pilih tiga dari enam bahan. Riwayat menyimpan pilihan dan jumlah yang cocok | Sorot satu bahan yang diganti dibanding percobaan sebelumnya agar pemain bisa menguji dugaannya |

**Contoh keputusan di toples.** Ada 20 kombinasi tanpa memperhatikan urutan. Gula gosong, asam jawa dan madu menghasilkan dua kecocokan. Jika madu diganti daun jeruk dan hasil masih dua, kedua pilihan yang ditukar memiliki status sama. Karena hanya dua bahan tetap dan hasilnya dua, ada dua kemungkinan umum, yakni keduanya yang ditukar salah atau keduanya benar dengan satu bahan tetap benar. Jangan membocorkan status madu dari dua percobaan saja. Bila pemain kemudian mengganti daun jeruk dengan kemiri dan mendapat tiga, barulah ada konfirmasi penuh. Simpan tiga percobaan itu berdampingan.

**Saat menutup panel.** Uji keluar sebelum aksi terakhir, bicara lagi, lalu selesaikan. Bedakan “sudah ditawarkan”, “sedang dicoba”, dan “selesai”. Jika cerita sudah bergerak melewati kesempatan tersebut, periksa akses ke percakapan penting. Jangan memaksa pemain mengulang bab hanya untuk mendengar satu keterangan.

## 4. Tari dan fotografi · Kapan ketepatan membantu?

### Tari di dekat kincir

[Tarian Theresa](../src/game/Tasks.jsx#L427) terdiri dari 12 langkah. Tiap langkah diberi 2,4 detik dalam mode biasa. Salah arah atau terlambat mengulang waktu untuk langkah yang sama. Pemain yang bergerak lebih cepat dapat selesai lebih awal. Pengaturan sistem untuk mengurangi gerakan sudah menonaktifkan hitung mundur lewat `calm()`. [Gerakan di lokasi](../src/game/town/dance.js#L29) juga mengurangi goyangan dan membatasi perpindahan pasangan.

Usulan pertama adalah memberi pilihan **“Ikuti pelan-pelan”** langsung di panel, memakai jalur tanpa batas waktu yang sudah ada. Pemain tetap memilih langkah berikutnya. Jika ia salah arah dua kali, perlihatkan pasangan mengawali gerakan melalui perubahan posisi kaki dan panah. Saat keduanya selesai, pastikan [tape-mill dan t5](../src/game/Game.jsx#L2143) tetap tercatat. Keluar sebelum selesai mengembalikan kendali berjalan dan membersihkan pasangan sementara.

### Berkeliling dengan fotografer

[Perjalanan foto](../src/game/town/outing.js#L389) mengambil hingga tiga target yang memenuhi syarat. Penilaian membaca jarak pusat bingkai terhadap sasaran. Bergerak mengurangi satu bintang bila nilai awal lebih dari satu. Berikut hasil penelusuran cabang rumus untuk target di lokasi yang benar.

| Jarak | Diam | Bergerak |
|---|---:|---:|
| 25 | 3 | 2 |
| 26–49 | 2 | 1 |
| 50–77 | 1 | 1 |
| 78 atau lebih | 0 | 0 |

Periksa terutama jarak 77 dan 78. Keduanya menggunakan warna bingkai yang sama pada kode gambar, tetapi hanya satu menghasilkan foto yang diterima. Tambahkan perubahan bentuk pada empat sudut saat masuk jangkauan dan label “Subjek masuk”. Ketika posisi bagus tetapi Sebas masih bergerak, tampilkan “Berhenti sebentar” bila pemain mengejar hasil terbaik.

**Percobaan lanjutan.** Setelah kembali, izinkan pemain memilih satu foto untuk dipajang. Mulai dengan kartu ilustrasi lokasi yang diberi label jelas. Kode skor yang ditinjau belum membuktikan bahwa gambar hasil bidikan disimpan. Jangan menjanjikan cetakan dengan komposisi persis sebelum penangkapan gambar, penyimpanan dan pemulihannya diuji. Membatalkan pilihan harus menjaga pajangan lama.

## 5. Riset pembanding dan batas fitur

[A Little to the Left](https://store.steampowered.com/app/1629520/A_Little_to_the_Left/) menawarkan beberapa solusi, petunjuk dan pilihan melewati teka-teki. Penerapan yang cocok di gang adalah membiarkan pemain memilih keluarga yang dibantu lebih dahulu. Hasil sebagian masih bisa menghasilkan percakapan spesifik. Menyimpan satu kaus kaki sudah cukup untuk satu kenangan.

[Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/offer-a-means-to-bypass-gameplay-elements-that-arent-part-of-the-core-mechanic-via-settings-or-in-game-skip-option/) membahas cara melewati tuntutan tambahan di luar mekanik inti. Terapkan menurut fungsi setiap kegiatan. Domino bisa ditinggalkan tanpa hasil. Tari yang membawa cerita perlu jalur tempo bebas. Sketsa sebaiknya dapat dibaca kembali tanpa mengharuskan pemain mengingat semua detail visual.

### Kapan benda cukup disentuh sekali?

| Benda | Tindakan paling kecil | Kapan layak diperluas |
|---|---|---|
| Penjepit lepas | Pasang kembali sebelum kain terbang | Bila pemain bisa melihat arah angin dan memutuskan mengejar atau tetap di tempat |
| Cangkir di meja | Geser agar lawan punya ruang | Bila posisi baru mengubah tempat orang bisa duduk dan masih aman untuk jalur berjalan |
| Keping domino | Pilih sisi, lihat akibatnya | Sudah cukup untuk satu ronde. Dahulukan ucapan yang akurat |
| Foto di dinding | Lihat lalu kembalikan | Bila pemain pernah memilih kenangan mana yang ingin dipajang |

Tunda papan skor kota, hadiah harian, mata uang aktivitas dan koleksi wajib. Untuk percobaan awal, ukur apakah pemain mengingat keputusan sendiri ketika kembali ke gang.

## 6. Urutan pekerjaan dan uji penerimaan

| Urutan | Skenario | Hasil yang diharapkan |
|---|---|---|
| P0 | Selamatkan hanya celemek, hanya handuk, keduanya, lalu keduanya basah | Bang Zul menyebut benda sesuai hasil. Ucapan khusus tidak berulang pada sapaan kedua |
| P0 | Uji seluruh sembilan benda satu per satu pada dua nomor kegiatan berurutan | Variasi dialog tidak mengganti benda, jumlah atau pemilik |
| P0 | Pergi dengan tangan penuh sebelum dan sesudah hujan aktif, dengan keranjang kosong dan terisi | Hasil kering hanya berasal dari benda yang ditaruh. Tidak ada kain menempel di tangan setelah pindah area |
| P0 | Panggil bantuan saat Sebas mendekati target yang sama | Satu benda hanya masuk sekali. Jika target hilang, warga tidak berpura-pura membawa duplikat |
| P0 | Ulangi domino 2–6, lalu respons 1–5 melawan dua lawan | Bang Zul membuka 5 dan 1. Mahasiswa membuka 2 dan 4. Ucapan sesuai gerak |
| P0 | Tinggalkan domino saat memilih sisi, menunggu lawan dan kehabisan langkah | Tidak ada kemenangan palsu atau giliran yang berjalan setelah panel ditutup |
| P1 | Tutup masing-masing permainan tokoh sebelum selesai dan minta lagi saat masih layak | Pemain bisa kembali. Penanda cerita hanya muncul lewat penyelesaian yang sesuai |
| P1 | Selesaikan tari dengan tempo bebas dan mode biasa | Akses cerita sama, dua tubuh kembali ke keadaan normal |
| P1 | Foto pada jarak 25, 26, 49, 50, 77, 78 dalam keadaan diam dan bergerak | Bentuk bingkai serta teks membedakan foto diterima, foto gagal, dan nilai yang turun karena bergerak |

**Sesi pertama.** Siapkan dua keadaan terpisah, gang gerimis dan meja dengan lawan yang dikenal. Beri instruksi singkat, “Ada waktu sebentar sebelum pulang. Mau ngapain di sini?” Catat jika pemain memilih pergi. Sesudah kembali, tanyakan “Apa yang tadi kamu bantu?” dan “Apa kebiasaan lawanmu?” Bandingkan jawaban dengan kejadian yang tercatat, termasuk ketika tokoh salah bicara.

**Kajian 10** akan berangkat dari suara yang sudah akrab, ketukan meja saat lewat, penjepit yang lepas, dan langkah basah yang mereda. Uji kapan perubahan kecil terdengar disengaja dan kapan pemain menganggapnya masalah audio.
