# Sebas Works Late · Peta pengembangan enhanced

Acuan awal proyek ini adalah [sepuluh kajian mekanik](MECHANICS_MASTER.md). Nomor 01–10 mengikuti urutan daftar kajian agar gampang dilacak. Setelah 02D, semua tahap di halaman ini masih usulan. Sebagian mekanik dasar sudah ada di game asli. Tiap tahap menguji satu perbaikan di atasnya. Urutan ini bisa berubah mengikuti hasil bermain.

## 01 · NPC dan kehidupan kota

| Tahap | Perubahan yang bisa dicoba | Status |
| --- | --- | --- |
| [01A](IMPLEMENTASI_01_KEHIDUPAN_KOTA.md) | Tinggalkan kejadian di tengah jalan, baca arsip, bandingkan dengan menyaksikan langsung. | Sudah dikodekan, 6c43d74 |
| [01B](IMPLEMENTASI_01B_WARGA.md) | Coba kebiasaan 14 warga, termasuk menolak tumpangan dan menemukan barang lebih dulu. | Sudah dikodekan, b4801be |
| [01C](IMPLEMENTASI_01B_WARGA.md#01c--balasan-untuk-hamdan-dan-wening) | Tulis balasan untuk Hamdan atau Wening. Putus perjalanan Karim lalu kembali. | Sudah dikodekan, 85450eb |
| 01D | Dekati Yusri dan Pak Usman ketika keduanya sedang di tepi laut. Isi obrolan berubah sesudah pertengkaran, saat Pak Usman menjadi perantara, lalu setelah perdamaian. | Sudah dikodekan untuk delapan pasangan |
| 01E | Uji Follow saat Pak Usman berpeluang ikut dua pasangan. Uji juga hujan, darurat, pergantian adegan dan save lama. | Sudah dikodekan dan diuji dengan skenario terkontrol |

**Cara memeriksa 01D.** Saat cuaca cerah, berjalanlah ke dekat kedua warga di tepi laut. Mereka perlu sedang berkunjung bersama. Jika pertemanan terbuka lebih awal lewat kepercayaan, percakapan baru tetap menunggu bagian pertama kisah Ten sticks selesai. Jauhi mereka sebelum kalimat terakhir lalu kembali pada kunjungan lain. Obrolan yang terputus boleh dicoba lagi. Setelah selesai, fase yang sama tidak diulang. Mendengar obrolan tidak otomatis mencatat Sebas sebagai saksi peristiwa asal.

### Delapan pasangan di 01D

Ada 22 percakapan yang mengikuti perkembangan cerita. Hanya fase yang sedang berlaku yang bisa muncul. Jika Sebas melewatkan satu fase, isi arsip tetap mengikuti peristiwa yang benar-benar sudah terjadi. Save lama tetap mengenali percakapan Yusri dan Pak Usman yang sudah didengar.

| Pasangan | Tempat | Perubahan yang bisa diamati |
| --- | --- | --- |
| Yusri dan Pak Usman | Tepi laut | Dari penumpang yang terburu-buru sampai sepuluh tusuk sate. |
| Laila dan Nenek Salmah | Jalan utama | Foto tangan, cetakan untuk dompet, lalu jempol dalam bingkai. |
| Fikri dan Bang Zul | Gerobak | Lutut setelah terjatuh, garis putih, lalu langkah pelan setelah adegan piring. |
| Naufal dan Hamdan | Warung | Radio, gelas yang dicuci, lalu bagian tesis yang sulit dibaca. |
| Mutia dan Pak Ramli | Pos jaga | Lutut, aturan lima menit dan jam yang berhenti. |
| Pak Karim dan Wening | Arsip | Cap pos lama, laci macet dan tanda tangan penerima. |
| Rosna dan Dian | Bukit | Peta yang tergigit, selimut dan nama Eleven. |
| Pak Usman dan Nenek Salmah | Bangku | Satu percakapan setelah keduanya duduk bersama di akhir kisah bangku. |

Untuk menguji, dekati pasangan yang sedang berkunjung saat keduanya terlihat dan tidak sibuk. Menjauh atau perubahan cuaca bisa memotong obrolan. Status selesai tersimpan per pasangan ketika kalimat terakhir muncul. Percakapan yang belum selesai bisa dimulai ulang pada kunjungan berikutnya jika fasenya masih sama.

### 01E · Follow dan giliran warga

| Kondisi | Sebelumnya | Perilaku sekarang |
| --- | --- | --- |
| Pak Usman bisa bertemu Yusri atau duduk dengan Nenek | Pertemuan yang lebih dulu diproses bisa menguasai giliran. | Setelah masa kunjungan berakhir dan lokasi terkait ditinggalkan, pasangan yang sempat tertunda mendapat prioritas. Giliran ini berlaku selama sesi berjalan. |
| Follow lalu Take me there | Posisi yang tersimpan sebelum melewati pintu bisa kedaluwarsa. | Setelah masuk, Sebas mencari posisi warga di lokasi itu. Bila tersedia, ia memilih titik dalam jangkauan bicara yang lebih dekat ke warga tujuan daripada ke orang di sebelahnya. |
| Beberapa warga sama-sama siap berkunjung | Urutan terakhir saja bisa melewatkan warga ketika daftar berubah. | Kunjungan pertama tetap didahulukan. Dalam kelompok yang sama, giliran memperhitungkan kesempatan yang benar-benar terlewat. Penghitung visitWait disimpan per lokasi. Save lama dimulai tanpa antrean. |
| Sebas sedang mengejar tugas darurat | Kisah warga di tempat lain masih bisa berganti bagian. | Perpindahan pintu saat tugas darurat tidak memajukan bagian cerita latar. Hitungan pintu biasa tetap berjalan. |

**Cara mencoba.** Ikuti tugas yang mengarah ke Pak Usman. Gunakan Take me there saat ia berada di dekat Nenek. Periksa siapa yang ditawarkan untuk diajak bicara. Pemain juga bisa berjalan sendiri mengikuti titik emas. Warga yang sedang menjadi pemeran bisu tidak diberi penanda bicara palsu.

**Batas pengujian.** Tes browser mengatur pergantian tempat duduk dan memeriksa posisi akhir jalur. Tes aturan memeriksa giliran pasangan dan pemuatan ulang penghitung kunjungan. Pengujian konflik dan hujan memeriksa syarat percakapan secara terpisah. Belum ada uji permainan penuh dari save lama sampai epilog.

## 02A · Lingkaran bantuan dan arah pendamping

Implementasi awal dari [kajian pertarungan](PERTARUNGAN_DAN_PENDAMPING.md), terutama B01, B02 dan sebagian B07–B08. Aturan waktu dan arah ada di [combatCues.js](../src/game/town/combatCues.js).

### Yang berubah saat bermain

| Momen | Sebelumnya | Sekarang |
| --- | --- | --- |
| Bantuan pendamping | Warna memakai batas waktu terpisah. Pemain bisa menekan saat warna siap dan tetap gagal. | Dua celah di kiri dan kanan lingkaran menutup saat tombol diterima sebagai serangan bersama. Warna dan bentuk mengikuti putusan input yang sama. |
| Gerakan dikurangi | Lingkaran luar tetap mengecil. | Hanya ada dua bentuk tetap, bercelah atau utuh. Waktu input tetap sama. |
| Pertemuan pertama | Panah dan lingkaran menandai jalan keluar. | Saat tujuan berubah, pendamping yang bebas menoleh ke celah selama paling lama 1,2 detik. Panah tetap ada. |
| Pertemuan kedua | Petunjuk ek disampaikan lewat percakapan. | Ketika petunjuk muncul dan penunggang sedang mengintai sendirian, pendamping juga menghadap ek hingga 1,2 detik. Jika sibuk bertarung atau jatuh, aksi itu tetap diutamakan. |

### Cara mencoba

1. Di duel pertama, bertahan sampai tujuan berubah menjadi **Get to the gap by the path**. Perhatikan arah pendamping dan bergerak ke celah. Ulangi dengan suara dimatikan.
2. Dalam pertemuan terakhir, tunggu sampai kawanan habis dan penunggang mengintai. Amati saat pendamping memberi petunjuk tentang pohon. Pemain tetap boleh memilih cara lain.
3. Saat bantuan muncul, tunggu lingkaran dalam utuh lalu tekan Swing satu kali. Bunyi tap adalah aba-aba untuk bersiap. Coba lagi dengan gerak dikurangi.

Pada percobaan awal, waktu berhasil lebih dari 0,90 dan kurang dari 1,23 detik. Sesudah kalah, batasnya lebih dari 0,85 dan kurang dari 1,27 detik. Batas mengikuti rumus lama. Sebelum 0,24 detik input diabaikan. Setelahnya, input pertama menyelesaikan kesempatan. Hasil terakhir hanya ada pada pertarungan aktif di lastAssist, dengan nilai early, ready, late atau missed. Tidak ada perubahan format save.

### Verifikasi dan batas

- Jalankan `node --test cek/combat-cues.test.mjs` untuk batas ketat, sampel simulasi 30 dan 60 langkah per detik, pergantian tujuan duel dan pembatalan isyarat ek.
- Jalankan `node cek/combat-cues.mjs` untuk 48 kombinasi waktu dan pengaturan di Chrome. Tes membaca piksel kiri dan kanan lingkaran, lalu memanggil Swing dan Block berurutan untuk memeriksa meter, napas dan jeda. Tes juga membandingkan gambar empat arah dan memastikan posisi serta arah serangan tetap.
- Pengujian ini memakai keadaan terkontrol. Belum ada pengukuran latensi layar sentuh, penilaian pemain terhadap kejelasan isyarat atau permainan lengkap kedua duel sampai epilog.

## 02B · Dua ancaman sekaligus

Bagian ini menerapkan skenario B06 dari [kajian pertarungan](PERTARUNGAN_DAN_PENDAMPING.md). Aturan tanda ada di [reads.js](../src/game/town/reads.js). [fight.js](../src/game/town/fight.js) memperbarui tanda setelah musuh bergerak dan menentukan sasaran.

### Cara membaca tanda

Saat dua lawan mengincar Sebas, perhatikan tanda yang diapit kurung putih. Misalnya, musuh kiri berada 60 piksel dari Sebas dan masih bersiap selama 0,6 detik. Lawan kanan berjarak 90 piksel dan tinggal 0,2 detik lagi sebelum bergerak. Kurung muncul di kanan. Tanda di kiri tetap terlihat. Begitu ancang-ancang kanan berakhir, indikator tombol bisa beralih ke kiri.

| Situasi | Keputusan game |
| --- | --- |
| Beberapa simbol dalam jarak kurang dari 150 piksel | Pilih waktu ancang-ancang tersisa paling pendek, lalu jarak terdekat jika waktunya sama. Ikon pelat retak mendapat giliran sesudah ancaman bertahan. |
| Lawan mengincar teman | Pose dan jejak serangan tetap terlihat. Serangan terarah ini tidak meminta Sebas menekan tombol. Serangan area dan bahaya yang muncul dari bawah kaki tetap bisa memberi peringatan. |
| Tipuan atau arah serbuan berubah | Saat menggertak tidak muncul perintah. Penunggang yang membidik ulang memakai sasaran gerakan terbaru. Bel belakang mengabaikan tipuan dan serangan ke pendamping. |
| Bantuan pendamping dan serangan bersama | Petunjuk ancaman biasa berhenti sementara agar tidak bersaing dengan input khusus. |
| Hindar tanpa arah | Utamakan terjangan aktif, lalu ancaman prioritas. Tombol arah dan jalur yang sudah dipilih pemain tetap didahulukan. |

**Batas indikator.** Waktu di sini mengukur sisa ancang-ancang. Waktu tempuh setelah musuh menerjang belum masuk perhitungan. Sasaran yang berbeda tidak menjamin Sebas aman jika ia masuk ke lintasan musuh. Aturan kerusakan, biaya napas dan tempo serangan tetap.

### Cara menguji

- Di Test Room, buka Lawan dan gunakan pertarungan berkelompok. Berdiri di antara dua musuh. Bandingkan tanda saat kedua musuh mengincar Sebas dan saat satu beralih ke teman. Coba juga tanpa suara dan dengan gerakan dikurangi.
- Jalankan node --test cek/threats.test.mjs untuk prioritas waktu, jarak, pergantian sasaran, fase bantuan dan tipuan.
- Jalankan node cek/combat-cues.mjs untuk memeriksa piksel tanda kurung, arah hindar otomatis dan manual, serta sergapan dua musuh melalui simulasi pertarungan. Tes bel menghitung panggilan bunyi, bukan tingkat keterdengaran.
- Belum ada pengamatan pemain baru untuk menentukan apakah mereka memahami tanda pada layar kecil. Ini masih bagian dari uji B06 dan B10.

## 02C · Block, parry dan napas

Tahap ini mengerjakan skenario B04 dan B05 dari [kajian pertarungan](PERTARUNGAN_DAN_PENDAMPING.md). Perhitungan pertahanan dan sumber input ada di [guard.js](../src/game/guard.js). Biaya pertahanan, pemulihan napas dan waktu parry tetap mengikuti aturan semula.

### Yang terlihat saat bermain

Tahan C atau sentuh Block saat serangan yang bisa ditahan datang dari depan. Tombol akan menampilkan hasil benturan sebentar. Teks tetap terbaca saat suara dimatikan.

| Hasil | Pemicu | Dampak |
| --- | --- | --- |
| Parry | Pertahanan baru diangkat kurang dari 0,20 detik sebelum terkena. Tambahan 0,05 detik berlaku setelah kalah dan 0,07 detik dari latihan yang sesuai. | Memulihkan hingga 1 napas dan menambah 18 meter. |
| Held | Pertahanan sudah terangkat lebih lama dan napas cukup. | Menghabiskan 0,8 napas untuk serangan ringan atau 1,7 untuk serangan berat. Meter bertambah 5. |
| Broken | Napas kurang untuk menahan serangan biasa. | Napas habis dan pertahanan patah selama 0,95 detik. Serangan besar juga bisa melukai Sebas. |

Tanda panah ganda tetap meminta pemain menghindar. Serangan dari belakang bisa melewati pertahanan. Saat mengangkat Block, Sebas mengutamakan serangan aktif dan ancaman yang bisa ditahan. Tipuan dan serangan yang ditujukan ke pendamping tidak diprioritaskan.

### Cara mencoba

1. Buka bagian Lawan di Test Room. Pilih pertarungan dengan beberapa lawan. Tahan C lebih awal, kemudian coba menekannya mendekati benturan berikutnya. Bandingkan Held dan Parry.
2. Perhatikan ruas napas terakhir. Kini 1,5 napas terlihat sebagai satu ruas penuh dan setengah ruas. Dengan 1,5 napas, serangan berat biasa mematahkan pertahanan. Dengan brace, biayanya turun menjadi 1,105 sehingga pertahanan bertahan.
3. Tahan C sambil menyentuh Block. Lepaskan satu sumber dan pastikan pertahanan bertahan sampai sumber terakhir dilepas. Coba geser jari keluar lalu lepaskan, pindah jendela, dan hindari serangan berikutnya. Periksa apakah pertahanan terangkat lagi tanpa diminta.

### Verifikasi

Jalankan node --test cek/guard.test.mjs untuk batas timing, biaya, arah dan input bersamaan. Jalankan node cek/guard.mjs untuk simulasi benturan proyektil dan emulasi sentuh Chrome. Tes juga memeriksa posisi tombol Block dan Dodge selama label berganti pada layar 844 × 420. Perangkat sentuh fisik dan kenyamanan pemain masih perlu diuji.

## 02D · Kalah, penyelamatan dan persediaan

Tahap ini menguji jalur kalah B07, B09 dan B11 dari [kajian pertarungan](PERTARUNGAN_DAN_PENDAMPING.md).

| Situasi | Sebelumnya | Sekarang |
| --- | --- | --- |
| Masuk duel setelah kalah melawan kawanan | Semua pertarungan hutan memakai satu penghitung. | Kawanan, duel pertama dan duel akhir masing-masing punya penghitung selama sesi bermain. Bonus HP dan kelonggaran waktu mengikuti pertarungan itu saja. |
| Kalah di duel pertama | Kekalahan di tempat lain bisa mempercepat adegan lolos. | Dua kekalahan pertama memberi kesempatan ulang. Kekalahan ketiga memicu adegan lolos dan menandai `r4-down`. |
| Kalah di duel akhir bersama pendamping | Roti baru diberikan setelah percakapan di kemah. | Saat tiba di kemah, `th-save` dan satu roti diberikan sebelum dialog. Kekalahan berikutnya memulai percobaan ulang tanpa hadiah kedua. `r6-won` tetap belum aktif. |
| Menekan makan dan plester beruntun | Dua barang bisa habis selama satu animasi. | Selama 0,7 detik kedua aksi terkunci bersama di semua pertarungan. Barang yang sudah dipakai tetap terpakai setelah kalah. |

### Cara memeriksa

Jalankan `node cek/forest-retry.mjs 9447` dari folder proyek. Skrip memakai profil Chrome terpisah, mengatur tiga retry kawanan sebagai kondisi awal, lalu menjalankan logika duel dan adegan hutan. Proyektil memicu kekalahan saat HP tinggal satu. Skrip mempercepat dialog dan perpindahan karakter, memeriksa timer lama serta memuat ulang halaman lewat penyimpanan game.

| Titik pemeriksaan | Roti | Plester |
| --- | ---: | ---: |
| Awal | 2 | 2 |
| Makan lalu langsung menekan makan dan plester lagi | 1 | 2 |
| Pakai plester setelah retry | 1 | 1 |
| Diselamatkan di kemah | 2 | 1 |
| Kalah kembali lalu muat ulang | 2 | 1 |

Uji manual yang tersisa meliputi jalur lolos tanpa terkena pukulan, tempo adegan pada kecepatan normal dan kontrol sentuh setelah bangun di kemah.

## 03–10 · Usulan berikutnya

| Bab dan kajian | Percobaan pertama | Syarat untuk lanjut |
| --- | --- | --- |
| [03 Gerak dan kamera](GERAK_EKSPLORASI_MOTOR_KAMERA.md) | Bandingkan perjalanan pulang dengan berjalan dan naik motor. | Belokan terbaca dan pintu bisa dicapai dengan kedua cara. |
| [04 Memancing](MEMANCING_DAN_EKOSISTEM_AIR.md) | Ukur jangkauan lemparan lalu uji riak dan pelampung. | Tiga lemparan bisa dimainkan dan dihentikan tanpa kehilangan kendali, termasuk saat hujan. |
| [05 Warung](MEMASAK_SATE_WARUNG_DAN_MAKAN_BERSAMA.md) | Uji respons soal sendok dan serah terima porsi. | Pilihan duduk, bungkus dan batal tetap konsisten setelah muat ulang. |
| [06 Lyusha](LYUSHA_DAN_PERILAKU_PENDAMPING.md) | Beri jeda dan arah pandang sebelum ia mengikuti atau tinggal. | Pemain bisa mengenali pilihannya dan bertemu lagi setelah pindah lokasi. |
| [07 Investigasi](INVESTIGASI_PEKERJAAN_DAN_DEDUKSI.md) | Telusuri satu kesimpulan dari bukti yang dibuka. | Pemain bisa menjelaskan dasar kesimpulan dan mengoreksi dugaan. |
| [08 Cuaca dan rumah](CUACA_LINGKUNGAN_DAN_RUMAH.md) | Ikuti perubahan jalan, tempat berteduh dan rumah setelah hujan. | Perubahan terasa di perjalanan dan akses penting tetap terbuka. |
| [09 Aktivitas sampingan](MINIGAME_DAN_AKTIVITAS_SAMPINGAN.md) | Pilih satu permainan kecil yang hasilnya diingat seorang warga. | Main ulang, batal dan muat ulang tidak menggandakan hasil. |
| [10 Horor dan audio](HOROR_AUDIO_DAN_GAME_FEEL.md) | Uji satu momen hening ketika Sebas berhenti. | Isyarat penting tetap terbaca saat suara mati dan gerakan dikurangi. |

## Finish · Kriteria rilis yang diusulkan

1. **Integrasi.** Main dari save baru sampai epilog. Coba save lama di tengah cerita. Catat lokasi, tugas aktif dan status warga sebelum dan sesudah muat ulang.
2. **Uji pemain.** Bandingkan versi awal dan enhanced pada tujuan yang sama dengan [lembar penilaian induk](MECHANICS_MASTER.md#standar-pembanding-dan-keputusan). Simpan catatan kejadian dan masukan pemain.
3. **Kelayakan teknis.** Jalankan tes aturan, adegan browser dan build produksi. Periksa performa, kontrol sentuh fisik, keyboard, suara mati dan pengurangan gerak.
4. **Kandidat rilis.** Catat masalah yang tersisa, panduan pengujian, commit yang lolos dan cara kembali ke versi stabil. Keputusan publikasi atau penggabungan ke repo asli tetap terpisah.
