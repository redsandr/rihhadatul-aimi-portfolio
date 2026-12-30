# Investigasi dan pekerjaan Sebas · Apa yang bisa kita simpulkan?

Kajian 07 · [Induk mekanik](MECHANICS_MASTER.md) · [Warga](NPC_DAN_KEHIDUPAN_KOTA.md) · [Warung dan makan bersama](MEMASAK_SATE_WARUNG_DAN_MAKAN_BERSAMA.md) · kode lokal d773153. **Spoiler sampai kotak pos.**

**Status.** Materi diskusi revamp. Audit kode dan uji Node terbatas pada fungsi dan data yang disebutkan. Belum ada sesi pemain, pengukuran layar atau perubahan game. Angka buku warung dan dokumen latihan adalah data fiksi permainan. Fakta tentang pekerjaan Sebas tetap mengikuti [content.js](../src/game/content.js). Contoh baru di sini tidak menambah klaim profesional.

## 1. Keputusan yang ingin dilatih

Penjual sate bertanya apakah keponakannya mengambil uang. Di hadapan Sebas ada dua catatan yang akhirnya cocok. Pemain tahu mengapa selisihnya hilang. Apakah itu cukup untuk menjawab semua kekhawatiran penjual?

Beberapa malam kemudian, seorang saksi melihat mantel bertudung tanpa wajah. Di rumah Sebas ada mantel serupa yang basah. Pemain punya alasan untuk curiga. Apakah ia sudah tahu siapa yang mengenakannya?

**Dua adegan ini sebaiknya menguji kemampuan yang sama.** Pemain perlu tahu sejauh mana sebuah bukti mendukung jawabannya. Di gerobak, jawaban yang cermat dapat memperbaiki hubungan keluarga. Dalam kasus mantel, kemampuan menahan kesimpulan memberi Sebas ruang untuk mengaku atas pilihannya sendiri.

Tiga hal yang perlu langsung dibenahi dalam rancangan awal adalah respons yang keliru saat pemain memilih baris bank, perbedaan antara membaca bukti portofolio dan mengerjakan kasus warga, serta kesaksian yang dianggap mustahil padahal masih punya penjelasan lain.

## 2. Koreksi terhadap pembacaan dokumen lama

Bahan pembahasan enam klaim (catatan lokal `tambahan cerita.md`, baris 3685) mencatat kekhawatiran bahwa seluruh klaim wajib demi pengiriman surat. [Keputusan di BEDAH](../BEDAH.md#L407) dan [canPost di order.js](../src/game/order.js#L90) sudah memperbarui hal itu. Syarat fungsi pengiriman sekarang ialah flag **bl**. [MailboxPanel](../src/game/Game.jsx#L307) memiliki teks untuk nol, satu atau beberapa klaim yang tersisa. Jangan membangun kembali kunci enam cap.

Ada perbedaan penting antara syarat kotak pos dan urutan cerita sebelum itu. [FIRST](../src/game/order.js#L6) mengharuskan t1 sebelum buku-on dan buku sebelum ciri-met. [Awal cerita](../src/game/awal.js#L125) memberi buku setelah kunjungan ke Theresa. Catatan terbaru (catatan lokal `tambahan cerita.md`, baris 3728) menyetujui makan dan obrolan pekerjaan sebagai alasan penjual menawarkan masalahnya. Bedakan saat menawarkan bantuan, saat membawa buku, saat memeriksa dan saat mengembalikannya.

### Empat arti selesai

| Status | Pemicu sekarang | Yang aman dikatakan |
|---|---|---|
| solved memuat ledger | [Puzzle memanggil onSolve](../src/game/Game.jsx#L195) | Pemain menuntaskan logika puzzle. Ia mungkin belum membuka panel karya |
| done memuat ledger | [reveal](../src/game/Game.jsx#L179) memanggil onChecked saat membuka bukti pertama kali, termasuk melalui Skip to the evidence | Panel bukti dibuka. Ini belum menjamin pemain membaca isinya atau menemukan tiga koreksi |
| buku aktif | [Dialog pengembalian](../src/game/awal.js#L141) sampai ke penanda buku | Percakapan dengan penjual mencapai penyelesaian kasus |
| bl aktif | Tahap sudah memberi tahu mereka | Fungsi canPost mengizinkan keputusan surat. Jumlah klaim tidak dipakai fungsi tersebut |

**Uji terisolasi.** Node mengimpor canPost, unfinished dan held. Predikat RETURNS diambil dari awal.js. Semua baris berikut memakai buku-on aktif, buku belum aktif, solved kosong. Keadaan buatan ini memisahkan fungsi yang diuji. Beberapa kombinasi mungkin tidak dapat dicapai melalui jalur normal.

| Isi done | bl | RETURNS menerima | canPost |
|---|---|---|---|
| Kosong | Tidak | Tidak | Tidak |
| ledger | Tidak | Ya | Tidak |
| Semua enam | Tidak | Ya | Tidak |
| Kosong | Ya | Tidak | Ya |
| ledger | Ya | Ya | Ya |
| Semua enam | Ya | Ya | Ya |

Dengan t1 dan buku-on saja, held untuk ciri-met mengembalikan buku. Artinya menghapus akses lewati tanpa jalur penyelesaian lain dapat menghambat cerita awal. Sebaliknya, pemain yang pernah membuka portofolio sebelum bertemu penjual dapat memenuhi predikat pengembalian segera setelah memperoleh buku. Periksa juga [migrasi save](../src/game/progress.js#L35) agar perubahan tidak membatalkan bab yang sudah berjalan.

### Keputusan desain yang diusulkan

Pertahankan akses cepat ke karya asli. Di jalur cerita, tawarkan dua cara menyelesaikan kasus. Pemain bisa melakukan perbandingan sendiri atau meminta Sebas memperlihatkan caranya. Pada pilihan kedua, tunjukkan tiga pasangan bukti dan akibatnya secara ringkas dengan kendali lanjut. Jika pemain memilih melewati penjelasan, beri ringkasan di meja sebelum pengembalian. Jangan menuntut ia mengulang enam klaim.

- **Sudah membuka portofolio lebih dulu.** Saat menerima buku, tampilkan tindakan singkat membuka catatan khusus penjual. Beri pilihan melihat ringkasan atau memeriksa sendiri.
- **Sudah menyelesaikan puzzle tetapi belum membuka karya.** Akui hasil kasus tanpa memaksa keluar dari cerita untuk membaca deskripsi proyek. Tawarkan karya sebagai halaman terpisah.
- **Sudah mengembalikan buku pada save lama.** Pertahankan buku, progres Ciri dan isi tas sesuai riwayat. Jangan menciptakan solved baru.
- **Pemain hanya ingin melihat CV.** Pertahankan akses langsung. Label yang jujur adalah “Bukti dibuka” dan “Latihan selesai”. Di [ClaimPanel](../src/game/Game.jsx#L215), cap Checked dapat menimbulkan salah tafsir ketika pemain baru saja melewati latihan.

Usul ini mengubah hubungan antarstatus. Saat implementasi, periksa [langkah misi](../src/game/quests.js#L464), [buku di tas](../src/game/bag.js#L426), [akses meja](../src/game/town/Town.js#L1738), pengembalian dan migrasi bersamaan. Jangan memakai satu perubahan label untuk menutupi perbedaan perilaku tersebut.

## 3. Kasus pembuka · Dua minggu di gerobak

### Apa yang sudah benar

[LedgerPuzzle](../src/game/puzzles.jsx#L29) menyediakan lima baris bank dan lima baris buku. Penjumlahan data lokal menghasilkan bank Rp3.778.500, buku Rp3.510.000 dan selisih awal **Rp268.500**. Selisih didefinisikan sebagai bank dikurangi buku. Persamaan ini perlu tampak di layar karena arah koreksi menentukan arti angka negatif.

| Temuan | Bukti yang tampak | Dampak pada buku | Bukti tambahan yang layak diminta |
|---|---|---:|---|
| Arang, 9 Nov | Satu transaksi bank dan dua entri buku Rp185.000 | +Rp185.000 bila entri ganda dibalik | Apakah benar hanya ada satu pembelian? Usul satu nomor nota pada dua baris atau konfirmasi penjual |
| Penjualan, 12 Nov | Bank 2.870.000, buku 2.780.000 | +Rp90.000 | Cocokkan dengan rekap penjualan agar alasan memilih angka bank terlihat |
| Biaya, 14 Nov | Bank mencatat biaya Rp6.500, buku belum mencatatnya | −Rp6.500 | Baris biaya sudah memberi jenis dan nilai. Pemain cukup menunjukkan sisi yang belum memiliki entri |

**Enam urutan diuji.** Node membaca data asli, menghitung jumlah awal dari baris dan mengurangi delta sesuai seluruh permutasi. Kolom di bawah adalah sisa selisih dalam rupiah.

| Urutan | Setelah 1 | Setelah 2 | Setelah 3 |
|---|---:|---:|---:|
| Arang → angka → biaya | 83.500 | −6.500 | 0 |
| Arang → biaya → angka | 83.500 | 90.000 | 0 |
| Angka → arang → biaya | 178.500 | −6.500 | 0 |
| Angka → biaya → arang | 178.500 | 185.000 | 0 |
| Biaya → arang → angka | 275.000 | 90.000 | 0 |
| Biaya → angka → arang | 275.000 | 185.000 | 0 |

Yang menarik justru saat pemain memilih biaya dahulu. Koreksi yang tepat membuat selisih sementara bertambah Rp6.500. Uji keterangan “Biaya masuk ke buku. Saldo buku turun. Masih ada dua perbedaan.” Jangan mengajarkan bahwa setiap langkah yang benar selalu mendekatkan angka ke nol.

### Tiga masalah pada pengalaman sekarang

1. **Sisi bukti yang sah dianggap keliru.** b4 adalah penjualan minggu kedua di bank. Pasangannya l5 berbeda Rp90.000. Hanya l5 memiliki find untuk digits. [Cabang pick](../src/game/puzzles.jsx#L91) menyatakan baris tanpa find cocok di kedua sisi. Memilih b4 lebih dulu berpotensi mengajarkan kebalikan dari apa yang terlihat. Pada b3, nilainya cocok dengan salah satu arang tetapi frekuensinya masih perlu diperiksa.
2. **Pilihan dan baris yang dicoret bisa berbeda.** l3 dan l4 sama-sama menerima temuan copy. [Tampilan](../src/game/puzzles.jsx#L109) selalu mencoret l4. Bila pemain memilih l3, jelaskan bahwa ia menemukan pasangan dan salinan kedua yang dibalik. Tampilkan keduanya sebagai satu kelompok agar keputusan tidak tampak sewenang-wenang.
3. **Dialog melampaui bukti.** [Penutup kasus](../src/game/awal.js#L143) memastikan tidak ada pencurian dan menyebut bank tidak memberitahukan biaya. Dua dokumen menjelaskan selisih dalam periode ini. Keduanya tidak merekam semua peristiwa atau apakah pemberitahuan pernah dikirim. Pertahankan kelegaan penjual sambil membatasi jawaban Sebas.

Contoh dialog pengganti untuk diuji, sesuai bahasa Inggris game.

> **Penjual** “So it was my nephew?”<br>
> **Sebas** “The charcoal went in twice. Two digits changed places. Then there’s the bank fee.”<br>
> **Penjual** “And the money?”<br>
> **Sebas** “That accounts for the whole difference. There’s nothing here pointing to him.”<br>
> **Penjual** “He’s been eating the small pieces all month.”<br>
> **Sebas** “Give him the big one tonight.”

Nama asli penjual mengikuti tahap kepercayaan. Dialog ini usulan, termasuk detail porsi. Jika pemain hanya membuka ringkasan, gunakan penjelasan yang sama tanpa memuji ketelitian yang tidak ia demonstrasikan.

### Prototipe minimum di meja

**Langkah 1.** Sebas membuka buku sekolah dan slip dari halaman bernoda saus. Pemain boleh menyentuh sisi mana saja. Pilihan pertama menyematkan baris lengkap dengan tanggal dan asal. Belum ada bunyi gagal.

**Langkah 2.** Pilih pasangannya. Bila ada dua baris serupa, tampilkan keduanya. Beri tindakan “Bandingkan jumlah”, “Hitung kemunculan” dan “Tidak ada pasangan”. Untuk biaya, alternatif terakhir adalah jawaban sah. Untuk penjualan, pemain harus melihat kedua angka sebelum mendapat penjelasan.

**Langkah 3.** Perlihatkan perubahan dalam pratinjau. Pemain bisa membatalkan atau menerapkan. Jangan mengubah dokumen bank sumber. Biarkan tiga koreksi ditinjau kembali dan lindungi dari penerapan ganda. Jika memilih penjualan dan biaya sekaligus, pertahankan baris pertama lalu jelaskan perbedaan tanggal atau jenis.

**Langkah 4.** Kembali ke gerobak dengan buku. Bila penjual sibuk, ia menggeser satu piring dulu. Pertanyaan tentang keponakan datang sesudah hasil terlihat. Pada kunjungan selanjutnya pemain boleh melihat penjual menyisihkan potongan besar. Jangan menambah tugas mengantar makanan untuk membuktikan percakapan tadi berarti.

**Perbedaan dengan Selasa.** [Pembuka BEDAH](../BEDAH.md#L12) sudah memakai struk, termasuk satu yang dibawa Lyusha. Selasa menekankan menemukan dan mencocokkan bukti yang tersebar. Gerobak memakai dua sumber lengkap yang berbeda isi dan satu pertanyaan manusia. Tidak perlu menyembunyikan nota ketiga di lokasi lain.

## 4. Membaca satu dokumen dengan beberapa cara

Bayangkan pemain baru saja memperbaiki buku Bang Zul. Di meja berikutnya ada koreksi yang disiapkan orang lain. Kali ini pemain boleh menolaknya meskipun saldo akhirnya nol. Pergantian peran dari pencatat ke pemeriksa memberi alasan untuk membuka dokumen kedua.

### Menyetujui koreksi

Tiga contoh [Fskill](../src/game/puzzles.jsx#L155) menghasilkan urutan persetujuan `[true, false, false]` dalam pemeriksaan data. Kolom terakhir berikut adalah usulan percakapan setelah pemain memilih alasan.

| Dokumen | Yang bisa diperiksa | Tanggapan Sebas |
|---|---|---|
| KW-118 pada baris 41 dan 42 | Satu bukti dipakai dua kali. Menghapus salinan menghilangkan selisih Rp480.000 | “Simpan baris 41. Tandai 42 sebagai salinan supaya besok kita tahu kenapa angkanya berubah.” |
| Tambahan kas Rp1.250.000 | Selisih habis, sumber uang kosong | “Kalau aku buka buku ini bulan depan, bukti penerimaannya ada di mana?” |
| Biaya Rp15.000 masuk sebagai pendapatan | Arah koreksi terbalik. Selisih menjadi Rp30.000 | “Coba tunjukkan uangnya bergerak ke mana.” |

Pemain menyentuh bagian dokumen yang menjadi alasan, lalu memilih setujui atau kembalikan. Untuk kasus kedua, ruang kosong pada kolom bukti harus bisa dipilih lewat sentuhan dan keyboard. Bila pemain mengembalikan usulan yang tepat dengan alasan keliru, Sebas menanggapi alasan itu. Contohnya, bila pemain mengira kas terlalu besar, tampilkan “Nominal sebesar ini bisa saja benar. Siapa yang mencatat penerimaannya?” Pertahankan pilihan awal agar pemain bisa memperbaiki satu hal saja.

### Pertanyaan yang jawabannya tidak tersedia

[RAG](../src/game/puzzles.jsx#L263) memakai lima kalimat. Hasil pemeriksaan kunci adalah `[1, 3, null]` dengan indeks dimulai dari nol. Di layar gunakan nomor kalimat mulai dari satu.

- Kalimat 1 memuat penurunan penjualan Eropa sebesar 4,1%. Untuk pertanyaan penyebab, arahkan pemain ke kalimat 2 tentang dampak kurs yang sebagian diimbangi kenaikan harga. Bila ia memilih angka penurunan, balas “Kita tahu seberapa besar. Apa yang memengaruhinya?”
- Kalimat 4 menyebut dua pusat distribusi. Terima potongan yang memuat jumlah dan objeknya. Hindari penilaian berdasarkan ketepatan menyeret ujung sorotan.
- Pertanyaan pemulihan margin tahun depan memerlukan pilihan **“Tidak disebutkan dalam kutipan.”** Setelah dipilih, biarkan pemain menulis pertanyaan lanjutan. Jangan mengubah jawaban menjadi ramalan bahwa margin akan turun.

Pindahkan pilihan terakhir itu ke arsip. Pemain yang sudah pernah menggunakannya akan mengenali bahwa ada jawaban sah ketika saksi tidak melihat wajah.

### Tiga variasi pendek

| Aktivitas saat ini | Usulan interaksi | Batas desain |
|---|---|---|
| [CogniFi](../src/game/puzzles.jsx#L364) memuat FOMO, keengganan menerima kerugian, tanpa bias, lalu bias konfirmasi | Tandai frasa yang mendukung dugaan sebelum membuka istilah. Untuk contoh ketiga terima “Belum ada tanda yang jelas di teks ini” | Komentari ucapan dalam contoh. Hindari diagnosis orang dan saran transaksi |
| [3D](../src/game/puzzles.jsx#L498) memakai penggeser 0–3 dengan langkah panah 0,25 | Minta pemain memperhatikan perubahan pantulan saat material dan cahaya berubah. Sediakan tombol menuju tahap akhir | Label hasil pembulatan sudah 3 pada 2,5 sedangkan syarat selesai 2,97. Pakai ambang yang sama untuk label selesai dan aksi |
| [Menu](../src/game/puzzles.jsx#L577) membatasi waktu 35 menit dengan target nilai 110 | Pertahankan pilihan saat waktu terlewati. Tampilkan perubahan menit dan nilai jika satu hidangan ditukar | Kombinasi 33 menit dan nilai 118 dari kajian warung menjadi contoh uji. Tandai sebagai simulasi saat komunikasi keluar tertutup |

Jangan mewajibkan keenam aktivitas sebelum pemain bisa kembali minum kopi. [Jalur investor](../src/game/roads.js#L316) juga menerima alternatif melalui `case-seb`, `t2` atau `r3`. Pertahankan alternatif saat menata ulang lokasi. Pisahkan hasil latihan dari [bukti portofolio](../src/game/Evidence.jsx#L102) agar keputusan pemain tidak mengubah riwayat kerja Sebas.

## 5. Buku tamu Wening · Siapa yang menulis sebelas baris?

[Buku tamu](../src/game/Tasks.jsx#L572) memuat sebelas entri hijau bertuliskan “A visitor”. Setiap malam jam masuk dan keluar sama, pukul 21.10. Hujan lebat tercatat pada malam keempat. Listrik padam pukul 20.00–23.00 pada malam ketujuh. Permainan kini memasangkan empat kesaksian dengan empat jawaban sebelum meminta pemain memilih pengarsip.

### Mana yang benar-benar bertentangan?

| Saksi | Kunci sekarang | Pembacaan yang masih masuk akal | Pertanyaan lanjutan |
|---|---|---|---|
| Koki | Jam masuk dan keluar sama | Ia mengatakan tamu duduk satu jam **sebelum** naik untuk tanda tangan. Bisa saja tamu hanya sebentar di ruang arsip | “Satu jam itu di warung atau di ruang baca?” |
| Perawat | Hujan malam keempat | Tamu yang kering bisa datang lewat selasar beratap | “Dari tempatmu, bagian jalan mana yang terlihat?” |
| Penjaga | Listrik padam malam ketujuh | Belum diketahui kapan ia melihat wajah atau lampu mana yang menyala | “Jam berapa? Lampu meja itu memakai baterai?” |
| Pelajar | Tidak ada yang bertentangan | Bunyi pena, laci dan desahan cocok dengan kegiatan menulis. Identitas penulis masih terbuka | “Kamu bisa melihat mejanya dari situ?” |

Ada masalah yang lebih mendasar. Pemain sedang memeriksa apakah buku itu dapat dipercaya. Kalau buku dan saksi berbeda, mengapa buku otomatis menang? Beri pemain kesempatan menandai **“Catatannya perlu diperiksa.”**

### Satu versi adegan yang bisa langsung diuji di kertas

1. **Buka halaman.** Pemain menyematkan jam masuk dan keluar. Setelah dua malam dibandingkan, sediakan “Lihat semua jam” agar sebelas pengulangan terlihat dalam satu pandangan. Jangan menuntut sebelas ketukan.
2. **Dengarkan koki.** Pertahankan kalimat lama. Pemain memilih “Perlu tanya lokasi”. Usulan jawaban baru koki, “Di bangku sini. Dari sini aku cuma lihat dia naik.” Sekarang pemain punya alasan konkret untuk memeriksa batas pandang.
3. **Uji satu konflik yang jelas.** Jika ingin mempertahankan soal listrik, ubah kesaksian penjaga menjadi “Pukul 21.10 aku membaca namanya di bawah lampu meja arsip.” Tambahkan catatan petugas bahwa lampu itu mati sepanjang pemadaman dan tidak punya daya cadangan. Pemain dapat menyimpulkan bahwa rincian penerangan bertentangan dengan catatan petugas. Ia masih belum tahu apakah penjaga salah malam.
4. **Cari bukti penulis.** Tambahkan kartu peminjaman bertanda tangan Wening. Perlihatkan bentuk angka 2 dan kebiasaan menyisipkan titik pada jam. Sediakan deskripsi teks untuk keduanya. Tinta hijau yang dibahas dalam [dialog](../src/game/talk.js#L274) menjadi petunjuk untuk bertanya. Orang lain bisa meminjam pena.
5. **Tanya Wening.** Tawarkan “Ibu yang mengisi jam-jam ini?” dan “Boleh lihat contoh catatan lain?” Pilihan kedua kembali ke meja dengan bukti tetap terbuka. Wening sendiri yang menjelaskan mengapa ia menulis. Usulan dialog pendek, “Kalau bukunya kosong, sebelum tutup biasanya saya langsung pulang. Kalau ada satu nama, saya duduk sebentar lagi.”
6. **Beri kesempatan hadir.** Pada kunjungan pertama yang memenuhi aturan cerita, geser buku ke arah Sebas. Biarkan pemain melihat perubahan dari tulisan generik ke namanya sendiri. Setelah kembali, halaman itu tetap ada.

Ikuti revisi cerita (catatan lokal `tambahan cerita.md`, baris 1369). Wening menulis sebelas kunjungan fiktif karena kesepian. Sebas menjadi pengunjung nyata ke-12 pada kunjungan pertama setelah prolog melalui rute mana pun. Kaitkan pencatatan dengan kunjungan itu, termasuk jika terjadi sebelum teka-teki selesai. Bila entri sudah ada, adegan akhir cukup membuka kembali halaman tersebut. Pisahkan hitungan ini dari tanggal surat dan identitas pemakai mantel.

**Ketergantungan cerita.** [Game.jsx](../src/game/Game.jsx#L2135) mengatur `tape-name` dan `case-name`. [Tenma](../src/game/guests.js#L548) bergantung pada `case-name`. Periksa juga [urutan arsip dan jalan](../src/game/arcs.js#L916). Membuka contoh tulisan, menanyakan lokasi, atau menandatangani kunjungan tidak boleh sendirian memicu dialog penyelesaian. Sesuaikan [pujian pelajar](../src/game/talk.js#L777) dengan tindakan yang benar-benar dilakukan pemain.

## 6. Mantel basah · Apa yang Sebas ketahui tentang dirinya?

[Rangkaian petunjuk](../src/game/arcs.js#L867) dan [syarat penggabungan](../src/game/arcs.js#L105) memberi empat titik pemeriksaan. Usulan berikut mempertahankan syarat keempatnya dan memisahkan pengamatan dari tafsir.

| Catatan | Yang tertinggal di buku Sebas | Kesimpulan yang masih terlalu jauh |
|---|---|---|
| `sk-1` di (516, 402) | Dua bagian permukaan aus di depan kotak. Posisi kaki berdekatan | Ada dua pengunjung berbeda |
| `sk-2` dari Nenek | Catat hitungan Nenek dengan kata-katanya sendiri. Tudung terlihat, wajah tidak | Nenek mengenali orangnya |
| `sk-draw` dari Sebastian | Simpan gambar bersama keterangan siapa yang menggambarnya dan apa yang ia duga | Gambar mengonfirmasi identitas |
| `sk-3` di rumah (214, 326) | Mantel Sebas serupa dan basah | Sebas pasti memakainya di kotak pos |

**Bila rumah ditemukan dulu.** Tampilkan tetesan air dan gantungan sesuai [arahan BEDAH](../BEDAH.md#L175). Catatan awal cukup berbunyi “Air menetes di bawah gantungan.” Biarkan warga menyebut tudung lebih dahulu. Setelah pemain mendengar kesaksian, buka perbandingan dari buku tanpa memaksanya berjalan pulang lagi. Jangan menampilkan kilas balik seseorang mengenakan tudung.

**Bila saksi ditemukan dulu.** Pemain boleh bertanya “Wajahnya terlihat?” Jawaban negatif disimpan. Saat tiba di rumah, tampilkan kata-kata saksi di samping pengamatan tentang air. Hindari label “mantel pelaku” pada judul, teks aksesibilitas, nama tujuan dan riwayat dialog.

**Setelah empat catatan.** Selama `sk` belum aktif, tawarkan “Apa yang membuatmu curiga?” Pemain memasangkan kesaksian dengan catatan rumah. Sebastian mengakui kecurigaannya dan memberi Sebas kesempatan bicara. Kalimat usulan Sebas, “Aku tahu mantel mana yang ingin kuperiksa. Soal malam itu, aku belum bisa jawab.” Bila pemain memilih menunda, simpan pasangan. Saat kembali, buka tepat pada pertanyaan yang ditinggalkan.

### Jangan tertukar dengan tiga perangkap

[`case-seb`](../src/game/awal.js#L286) merujuk pada tiga perangkap sesudah kopi. Risiko di sini adalah keterampilan tangan ikut menentukan siapa yang bisa mengikuti cerita. Pada [mekanik waktu](../src/game/Tasks.jsx#L323), perkiraan lama sasaran berada dalam zona untuk satu lintasan adalah lebar dibagi laju.

| Tahap | Lebar | Laju | Waktu dasar | Dengan laju × 0,45 |
|---|---:|---:|---:|---:|
| 1 | 0,20 | 0,75 | 267 ms | 593 ms |
| 2 | 0,15 | 0,97 | 155 ms | 344 ms |
| 3 | 0,11 | 1,19 | 92 ms | 205 ms |

Perhitungan mengabaikan jeda perangkat dan pelebaran setelah gagal sebesar 0,025 per percobaan hingga tambahan 0,12. Uji opsi berhenti lalu geser satu langkah. Pertahankan perangkap sebagai aktivitas opsional. Untuk [kotak tiga cincin](../src/game/Tasks.jsx#L223), pakai posisi awal `[3, 6, 1]` dan delapan posisi per cincin. Sebelum pemain memutar, sorot juga cincin berikutnya yang akan ikut bergerak. Beri kesempatan membatalkan satu putaran agar pemain bisa menguji dugaannya sendiri.

## 7. Riset pembanding dan rancangan buku saku

| Rujukan | Hal yang dipelajari | Percobaan untuk Sebas |
|---|---|---|
| [Catatan pengembangan Papers, Please versi ponsel](https://dukope.com/devlogs/papers-please/mobile/) | Penataan dan perpindahan dokumen memengaruhi ritme pemeriksaan di layar kecil | Sematkan satu baris di atas saat sumber kedua dibuka. Uji apakah orang masih bisa menyebut asal kedua angka |
| [Her Story](https://store.steampowered.com/app/368370/Her_Story/) | Pencarian rekaman lewat kata yang diketahui pemain | Sediakan pencarian lokal dalam kutipan yang sudah dibuka. Saran kata berasal dari catatan yang sudah ditemukan |
| [The Case of the Golden Idol](https://store.steampowered.com/app/1677770/The_Case_of_the_Golden_Idol/) | Pemain menyusun identitas, motif dan alat dari petunjuk di lokasi | Pisahkan pertanyaan siapa yang menulis, mengapa ia menulis, dan siapa yang datang. Izinkan satu bagian tetap kosong |
| [Presentasi desain Outer Wilds di GDC](https://media.gdcvault.com/GDC%2B2021/beachum_gdc_2021%281%29.pdf#page=15) | Pengetahuan pemain membuka cara baru untuk maju | Setelah mendengar soal tudung, pengamatan di rumah yang sudah tersimpan bisa dibaca ulang dari mana saja |

Keempat penerapan di kolom kanan adalah hipotesis desain lokal. Uji versi paling kecil dulu dengan dua potong kertas dan satu penjepit.

### Contoh layar sempit setelah berbicara dengan penjaga

> **Malam 7 · Buku tamu**<br>
> 21.10 masuk · 21.10 keluar<br>
> [Lepas sematan]<br>
>
> **Penjaga · Percakapan di pintu**<br>
> “Pukul 21.10 aku membaca namanya di bawah lampu meja arsip.”<br>
> [Ganti sumber] [Dengar lagi]<br>
>
> **Pertanyaan saya**<br>
> Apakah lampu meja menyala saat itu?<br>
> [Simpan pertanyaan] [Buka catatan petugas]

Contoh memakai versi revisi saksi. Tombol catatan petugas muncul sesudah sumbernya ditemukan. Bila belum ada, tampilkan “Cari tahu keadaan lampu” tanpa membocorkan jawaban. Saat sumber diganti, pertahankan posisi baca masing-masing. Tampilkan asal kutipan dalam teks, beri fokus keyboard ke judul sumber baru, lalu kembalikan fokus ke baris asal saat ditutup. Pastikan setiap tindakan seret juga tersedia lewat dua ketukan.

Simpan rujukan ke sumber dan nomor baris, pilihan pemain, serta pertanyaan yang ditunda. Bangun ulang kutipan dari bahasa aktif ketika permainan dimuat. Bila revisi naskah menghilangkan sumber, lepaskan sematan yang kedaluwarsa dan pertahankan progres cerita. Jangan mengisi jawaban baru secara otomatis.

## 8. Urutan prototipe dan uji penerimaan

| Prioritas | Percobaan | Tanda berhasil |
|---|---|---|
| P0 | Pilih baris bank penjualan 12 November lebih dahulu, lalu ulangi dari sisi buku | Kedua arah memperlihatkan selisih Rp90.000 yang sama dan tidak menyebut pasangan itu sudah cocok |
| P0 | Terapkan tiga koreksi dalam enam urutan. Batalkan satu, terapkan lagi | Semua berakhir nol, setiap koreksi tercatat satu kali. Sumber asli utuh |
| P0 | Selesaikan lewat bantuan, tutup, buka lagi, lalu cek percakapan dan akses kotak pos | Narasi sesuai cara selesai. Akses tetap mengikuti aturan cerita di bagian 2 |
| P0 | Tunjukkan ucapan asli koki tanpa kunci jawaban | Pemain boleh menjelaskan bahwa satu jam terjadi sebelum tanda tangan |
| P0 | Datang ke arsip sebelum teka-teki, sesudahnya, dan melalui rute lain. Muat ulang setelah tanda tangan | Tepat satu entri nyata ke-12. Dialog Tenma tidak terbuka karena tanda tangan saja |
| P1 | Bandingkan rute rumah dahulu dan saksi dahulu. Tunda pembicaraan setelah bukti keempat | Petunjuk pertama tentang tudung tetap berasal dari warga. Kedua rute mencapai percakapan yang sama satu kali |
| P1 | Pilih tambahan kas tanpa bukti dan prediksi margin | Pemain bisa menjelaskan mengapa saldo nol dan ketiadaan informasi perlu diperlakukan berbeda |
| P1 | Gunakan keyboard di 2,5 dan 3 pada penggeser. Coba mode gerak berkurang di perangkap | Tampilan selesai sesuai aksi yang tersedia. Pemain bisa melanjutkan cerita tanpa menuntaskan tes refleks |
| P2 | Ganti bahasa dan muat ulang saat dua sumber disematkan | Asal bukti tetap benar, kutipan mengikuti bahasa, pencarian tidak membocorkan catatan terkunci |

**Pertanyaan sesi pertama.** Setelah gerobak, tanyakan “Apa yang bisa kamu katakan kepada Bang Zul tentang keponakannya?” Setelah arsip, tanyakan “Apa yang membuatmu ingin bicara dengan Wening?” Setelah rumah, tanyakan “Bagian mana yang kamu lihat sendiri?” Catat jawaban sebelum memberi petunjuk. Jika pemain hanya menyebut warna hijau atau tombol yang menyala, ulangi sesi dengan penanda itu disembunyikan.

Mulai dengan dua adegan yang murah diuji, yaitu baris penjualan dan kesaksian koki. Keduanya memperlihatkan apakah permainan mengakui pembacaan yang masuk akal. Tunda pembuatan mesin pencarian sampai terlihat bahwa pemain kesulitan menemukan kembali kutipan.

**Lanjutan kajian 08.** Cuaca, lingkungan dan rumah. Mulai dari satu pertanyaan yang muncul di arsip. Saat hujan lebat, bisakah orang berjalan dari warung ke pintu arsip tanpa basah? Telusuri jalur atap, waktu hujan dan apa yang benar-benar bisa dilihat perawat dari tempatnya.
