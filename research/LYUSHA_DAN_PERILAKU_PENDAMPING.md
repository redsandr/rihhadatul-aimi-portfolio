# Lyusha · Bagaimana pemain tahu ia memilih tinggal?

Kajian 06 · [Induk mekanik](MECHANICS_MASTER.md) · [Warga dan pencarian](NPC_DAN_KEHIDUPAN_KOTA.md) · [Pertarungan](PERTARUNGAN_DAN_PENDAMPING.md) · [Gerak](GERAK_EKSPLORASI_MOTOR_KAMERA.md) · [Laut](MEMANCING_DAN_EKOSISTEM_AIR.md) · [Makanan](MEMASAK_SATE_WARUNG_DAN_MAKAN_BERSAMA.md)

Acuan kode lokal d773153. Ada spoiler sampai epilog. Dokumen ini memisahkan naskah yang sudah dipilih, perilaku di kode, uji logika terisolasi, dan usulan baru. Belum ada playtest manusia atau perubahan kode game.

## 1. Pertanyaan desain

Sebas duduk di depan komputer. Lyusha datang membawa tali. Pemain boleh terus bekerja. Beberapa saat kemudian ia meletakkan tali di dekat kaki kursi dan memilih tempat hangat yang masih menghadap Sebas. Jika pemain bangkit, ia membuka satu mata. Kalau Sebas mengambil tali, ia menurunkan badan dan menunggu ujungnya bergerak.

Ini **usul adegan uji**, belum tambahan resmi untuk pembuka. Yang ingin dilihat adalah siapa memulai interaksi, apakah pemain punya kesempatan menjawab, dan apa yang terjadi ketika ia tidak menjawab. Jangan tambahkan pengingat merah, suara merengek berulang atau penurunan kedekatan. Tali di lantai sudah cukup jika pemain bisa mengenali siapa yang meninggalkannya.

[Model hubungan](../src/game/lyusha.js) memberi arah yang khas. Lyusha sudah mempercayai Sebas. Selama sebelas malam di meja kerja, Sebas yang belajar menyediakan waktu. Karena itu perubahan terbaik juga tampak pada Sebas. Ia menahan pintu sedikit lebih lama, menunggu Lyusha selesai memeriksa sesuatu atau menyingkirkan kursi sebelum menggelar tali. Hindari mengubah kucing menjadi sumber pekerjaan rumah tanpa akhir.

### Batas yang harus tetap terbaca

- [KARAKTER](../KARAKTER.md#L27) menetapkan Lyusha betina, putih, penakut sekaligus penasaran. Ia menginginkan kehangatan dan kepastian Sebas masih di sana. Sesekali berani, lalu kembali mencari perlindungan.
- [ATURAN](../ATURAN.md#L14) mempertahankan satu Lyusha. Saat berada di rumah, ia tidak sekaligus berjalan di luar. Saat diikuti pemain dari dekat, perpindahannya terlihat sebagai langkah atau lompatan. Suaranya mengeong. Dengkuran tampak melalui gerak tubuh.
- Rute pencarian dalam tambahan cerita (catatan lokal `tambahan cerita.md`) tetap rumah → gerobak → motor dan bangku → sisi laut → belakang kotak pos. Urutan bertanya bebas. Alasan hangatnya kotak pos masih terbuka. Ketertarikan Lyusha pada tempat hangat tidak mengonfirmasi bahwa ia memahami rahasia surat.
- Sesudah ia aman, pemain punya jeda di rumah. Serah terima (catatan lokal `handoff Claude.md`) menjaga makan yang tertunda dan kabar kepada Theresa. Jangan menyisipkan kebutuhan wajib baru di antara penyelamatan dan kepulangan.

## 2. Peta sistem yang sudah ada

| Pertanyaan | Sumber | Batas tanggung jawab |
|---|---|---|
| Seberapa dekat mereka? | [lyusha.js](../src/game/lyusha.js) | Satu sumber untuk syarat tahap, jeda, hadiah, petunjuk dan catatan |
| Siapa mengendalikan tubuhnya saat ini? | [mine, lets dan busy](../src/game/town/lyusha.js#L71) | Interaksi memakai objek stray yang sama. Setelah adegan, lepaskan kendali, sisa properti dan arah lama |
| Di mana ia berdiri? | [heel dan tail](../src/game/town/Town.js#L2459), [where.js](../src/game/town/where.js) | Cari sisi yang bisa dipijak, terlihat dan dapat dicapai. Jangan mengarang koordinat baru untuk setiap adegan |
| Mengapa ia menoleh? | [nature.js](../src/game/town/nature.js) | Cuaca, warga baru, suasana cerita, jarak dan tempat memengaruhi pilihan gerak |
| Bagaimana tubuh memberi jawaban? | [kitten.js](../src/game/town/kitten.js), [gerak.js](../src/game/town/selasa/gerak.js) | Pose, waktu, gerak kaki, jarak hidung ke tangan dan jalur mendekat |
| Apa yang benar-benar dimainkan? | [tali.js](../src/game/town/selasa/tali.js), [mangkuk dan elusan](../src/game/town/lyusha.js#L226) | Hasil tindakan nyata perlu dibedakan dari sekadar membuka interaksi |
| Apa yang boleh ditulis Sebas? | [Notebook.jsx](../src/game/Notebook.jsx#L58) | Pengamatan masa lalu perlu bukti kejadian. Kemampuan yang terbuka boleh ditulis sebagai kemungkinan |

## 3. Kedekatan · Empat tahap tanpa meter

| Tahap di kode | Syarat internal | Jarak sasaran di sisi Sebas | Perbedaan yang ingin dirasakan |
|---|---|---:|---|
| 0 · shares my flat | Awal | 31 | Dua usapan singkat, lalu ia menjauh bila ada tempat |
| 1 · follows my feet | Total 3 | 25 | Ia menunggu dekat pintu dan dapat membawa makanan ketika bekal Sebas kosong |
| 2 · watches my back | Total 10, makan ≥2, main ≥1 | 21 | Ia memperhatikan arah datang bahaya. Kebersamaan bisa menenangkan Sebas |
| 3 · picked me | Total 20, makan ≥3, main ≥3 | 21 | Saat ketakutan ia mencoba bertahan di sisi yang menghadap bahaya. Dapat memberi satu kesempatan bangkit dalam pertarungan yang memenuhi syarat |

Angka adalah alat audit internal. Posisi aktual bisa bergeser karena rintangan, hujan, adegan atau ambang gerak. Tahap 2 dan 3 memiliki jarak dasar sama. Untuk membedakannya, uji **arah pandang dan inisiatif**, bukan memperkecil jarak sampai tubuh menumpuk.

| Interaksi | Tambahan saat layak | Jeda sejak jenis yang sama | Kondisi yang penting |
|---|---:|---:|---|
| Makan | 2 | 7 pintu | Makanan biasa tetap terpakai bila diberikan terlalu cepat |
| Main tali | 2 | 5 pintu | Jalur kegiatan kota menunggu setidaknya satu tangkapan |
| Elus biasa | 1 | 3 pintu | Elusan masih dapat dinikmati di sela jeda |
| Menenangkan setelah geledek | 2 | 1 pintu | Saat mulai mengelus, selisih dari scared kurang dari 16 detik. Menggantikan kategori pet untuk interaksi itu |

### Hasil uji perkembangan

Node mengimpor cared, passed dan bond langsung dari modul lokal. Mulai dengan data kosong. Pada setiap nilai doors, coba ate, play, pet sekali berurutan, lalu naikkan doors satu kali. Tidak ada storm. Simulasi ini mengasumsikan semua tindakan bisa diselesaikan, tanpa waktu perjalanan, persediaan atau lokasi. Angka berikut **bukan target kecepatan bermain**.

| Pintu | Total | Makan | Main | Elus | Tahap |
|---:|---:|---:|---:|---:|---:|
| 0 | 5 | 1 | 1 | 1 | 1 |
| 7 | 11 | 2 | 2 | 3 | 2 |
| 14 | 17 | 3 | 3 | 5 | 2 |
| 15 | 20 | 3 | 4 | 6 | 3 |
| 18 | 21 | 3 | 4 | 7 | 3 |

Temuan penting ada pada pintu ke-15. Fungsi mengembalikan tahap 3 sementara data storm masih kosong. [STAGES](../src/game/lyusha.js#L37) langsung memberi catatan bahwa pada geledek terakhir ia berdiri di depan Sebas. Bahkan bila geledek pernah terjadi, itu belum membuktikan ia berdiri di depan saat itu.

**Usul.** Pertahankan cara mencapai tahap 3 tanpa cuaca tertentu. Saat tahap terbuka, pakai catatan umum yang didukung kebiasaan. Contoh suara Sebas untuk diuji, “I used to check if she was still there. Now I leave room for her.” Baru setelah respons berani sungguh terjadi, tulis pengamatan geledek. Pada save lama, pertahankan tahap, anggap rincian kejadian belum diketahui. Jangan menciptakan ingatan dari nilai tahap.

## 4. Tiga temuan yang perlu diselesaikan sebelum menambah perilaku

### A. Elusan gagal tetap bisa dihitung

[petting](../src/game/town/selasa/gerak.js#L206) dapat berhenti saat tidak ada ruang untuk berdua atau jarak sesudah bergerak masih lebih dari 40. [strokes](../src/game/town/lyusha.js#L309) melanjutkan ke shared setelah generator selesai. Akhir generator belum memberi tahu pemanggil apakah tangan benar-benar mencapai Lyusha.

**Uji terisolasi.** Jalankan petting, strokes, mine, shared dan calm dari sumber lokal. Paksa pencari posisi together mengembalikan null. Gunakan s-cat aktif, di luar rumah dengan Lyusha ikut, tanpa motor dan ruang tidak gelap. Nilai awal n 10, ate 2 dan play 1. Efek suara serta tampilan diganti fungsi kosong.

| Langkah | Hasil teramati |
|---|---|
| Minta elus tanpa ruang | Muncul alasan tidak ada tempat. Generator selesai tanpa pose kontak |
| Baca data sesudahnya | n menjadi 11, pet menjadi 1 dan calm menjadi 1 |
| Panggil calm | Mengembalikan true dan menghabiskan perlindungan |
| Ulangi elus gagal tanpa pindah tempat | n tetap 11 karena jeda, tetapi calm kembali 1 dan bisa dipakai lagi |

Ada dua keputusan berbeda. Kontak yang gagal tidak layak memberi kemajuan atau perlindungan. Elusan sungguhan selama jeda bisa tetap menenangkan Sebas sesuai maksud permainan. Jangan menghapus manfaat yang kedua ketika memperbaiki yang pertama.

**Rancangan perbaikan.** Kembalikan hasil eksplisit dari adegan elus. Bedakan tidak ada ruang, terputus sebelum kontak dan sesi berhasil. Berikan dampak hubungan satu kali setelah kontak sah. Lepas kendali tubuh pada semua jalur keluar. Uji juga pemanggil hari [Rabu](../src/game/town/rabu/index.js#L557) dan [Kamis](../src/game/town/kamis/index.js#L484) karena memakai gerak yang sama. Saat tempat sempit, biarkan Sebas menurunkan tangan dan memberi satu alasan. Jangan memindahkan Lyusha menembus meja.

### B. Sebas bisa disuruh membeli paket yang sudah dibawanya

[Janji Whiskas](../src/game/arcs.js#L849) memakai wk-bag sebelum wk. [Mangkuk](../src/game/town/lyusha.js#L441) menambahkan satu paket selama janji itu aktif. Petunjuk wants membaca pockets yang hanya menghitung vars.whiskas.

**Uji.** Dengan s-cat, cat-home dan wk-bag aktif, wk belum selesai, tanpa stok biasa dan makan sudah layak, fungsi penghitung mangkuk menghasilkan 1. wants justru menunjuk warung di (134,172). Jalur rak biasa juga dapat tersembunyi ketika bk-dead aktif sebelum wk. Ini hasil perbandingan fungsi. Perlu cek kapan halaman jurnal bisa dibuka dalam rangkaian adegan sebenarnya.

**Urutan usul untuk petunjuk.** Janji sudah dibawa → arahkan pulang. Janji masih harus diambil → arahkan ke percakapan Hamdan yang sesuai. Di luar janji → gunakan stok saku biasa. Jika ia sedang makan → biarkan ia selesai. Jangan tambahkan paket khusus ke penghitung kapasitas dua bungkus biasa tanpa keputusan desain baru.

**Uji silang persediaan.** Coba stok biasa 0, 1 dan 2 dengan paket janji tersedia. Sesudah janji ditunaikan, wk aktif dan stok awal tetap. Pada pembelian biasa, [warung](../src/game/town/lyusha.js#L140) memeriksa saku penuh dahulu, lalu bon tiga bungkus. Membatalkan koreksi bon tidak boleh memberi paket. Jika koreksi berhasil dan pembelian langsung dilakukan, bon baru memuat satu pembelian.

### C. Geledek, arah tubuh dan mode gerak dikurangi

[startle](../src/game/town/nature.js#L11) mencatat waktu, menghentikan gerak dan mengatur hide menjadi 5,5 / 4,4 / 3 / 0 menurut tahap. Angka itu nilai awal penghitung. [nature](../src/game/town/nature.js#L29) bisa kembali lebih awal saat bergerak atau sedang berpose, jadi lama bersembunyi di layar perlu diukur tersendiri.

Dalam uji fungsi pada waktu 100 dengan Lyusha di sebelah kanan, tahap 1 menghasilkan hide 4,4, tahap 2 menghasilkan 3, tahap 3 menghasilkan 0 dan arah kanan. Pada reduced ketiganya kembali sebelum mengisi scared. Pose diganti pencatat nama sehingga pengujian tidak menilai hasil gambar. Fungsi tahap 3 mengubah arah dan memilih pose arch. Ia tidak menghitung langkah baru ke depan di fungsi itu. Putar badan di sisi kanan belum tentu sama dengan melindungi Sebas.

**Usul uji.** Pisahkan kejadian “mendengar geledek” dari animasi reaksi. Untuk reduced, cukup arah telinga atau posisi diam yang berbeda ditambah penanda suara tertulis bila diperlukan. Pertahankan kesempatan menenangkan yang sama. Jangan paksa kilat, guncangan atau lompatan. Saat sedang di rumah, di motor atau terpisah, jangan membuat memori perlindungan palsu. Catatan berani hanya muncul saat posisi atau respons alternatifnya sungguh terbaca.

## 5. Otonomi yang bisa dipahami pemain

### Di rumah

[wander](../src/game/town/selasa/gerak.js#L305) sudah memilih dari delapan titik dengan tindakan berbeda. Ia memperhatikan Sebas yang mendekat. Rencana baru ditahan saat jaraknya kurang dari 60, ada pose aktif atau reduced menyala. Ketika mencapai tujuan, jeda berikutnya sekitar 9 sampai kurang dari 22 detik. Memperbanyak titik saja belum menjawab mengapa Lyusha memilih salah satunya.

**Uji satu pilihan bermakna.** Bila Sebas kembali duduk di meja setelah bermain, pilih tempat yang masih punya garis pandang ke kursi dan ruang bagi kakinya. Bila dua tempat sama baiknya, beri kesempatan memilih tempat yang belum baru saja dipakai. Jika pemain memindahkan posisi sebelum Lyusha tiba, selesaikan langkah pendek yang sedang berlangsung sebelum memilih ulang. Hindari mengganti tujuan setiap frame.

**Bila pemain mengabaikan ajakan.** Ia mengendus tali, menggaruk sebentar lalu berbaring. Biarkan pemain mengambil tali nanti. Jangan memunculkan tali lepas bila sesi main masih aktif atau penutup adegan belum selesai. Versi murah memakai pandangan ke tempat tali disimpan dan belum memerlukan properti lantai.

### Di jalan dan ambang pintu

[tail](../src/game/town/Town.js#L2507) sudah membedakan mulai mengejar saat jarak dari target melebihi 15 dan terus mengejar sampai mendekati 3. Kecepatan sasaran bergerak dari 88 ke 150 atau 230 sesuai jarak dan keadaan. [live](../src/game/town/kitten.js#L71) menghaluskan percepatan serta perlambatan. Pertahankan pola ini saat mencoba gestur baru.

| Situasi | Respons pertama | Kapan harus berhenti |
|---|---|---|
| Sebas berhenti di pintu | Lyusha memilih sisi ambang yang kosong, menoleh ke arah tujuan lalu kembali ke Sebas | Begitu pemain masuk, jangan tahan transisi agar animasi selesai |
| Warga baru mendekat | Biarkan respons sniff yang sudah ada berjalan jika aman | Jika warga sedang membawa benda cerita atau berjalan cepat, cukup perhatikan dari jauh |
| Gang sempit | Pilih sisi lain atau sedikit di belakang. Jika seluruh kandidat tertutup, tahan posisi aman terakhir | Jangan paksa berdiri di sel yang tertutup atau menghalangi pintu |
| Sebas mengirimnya pulang | Ia berjalan ke pintu dan berhenti muncul di lokasi lain | Saat masuk rumah, lanjutkan dari satu tubuh yang sama |
| Naik motor | Lompatan ke tempat duduk, lalu tubuh mengikuti kendaraan | Turun di dekat bangku dan air harus berakhir pada lantai sah. Satu Lyusha terlihat |

Saat pergantian lokasi, [Town.js](../src/game/town/Town.js#L1848) mengatur ulang posisi kemunculan. Bedakan pergantian tersembunyi dari perpindahan yang dapat dilihat. Untuk memeriksa kasus tubuh ganda, rekam tepat sebelum transisi, ketika layar kembali dan satu detik sesudahnya. Periksa bayangan, gambar pada jok, objek karpet dan tubuh yang menerima interaksi.

### Hujan dan laut

Saat Sebas diam, tidak dalam percakapan dan hujan aktif, kode dapat memilih area kering yang berjarak kurang dari 150 dari Lyusha dan kurang dari 170 dari Sebas. Saat tiba, ia mengibas air. Uji kondisi Sebas terus berjalan, berhenti sebentar lalu pergi lagi, dan membuka percakapan di bawah atap. Jika Lyusha mondar-mandir di batas atap, pertahankan pilihan tempat sampai Sebas benar-benar meninggalkan area tersebut.

Di laut, rasa ingin tahu dan takut air perlu terlihat bersamaan. Saat senar bergerak, telinganya mengikuti. Saat cipratan datang, satu kaki terangkat dan badan mundur ke lantai aman. Setelah beberapa saat, ia kembali mengintip. Uji dari sisi dekat air dan dari bangku. Jangan beri sinyal sebelum pelampung tenggelam. Pemain yang tidak membawanya tetap bisa membaca seluruh mekanik memancing.

### Urutan keputusan jika beberapa hal datang bersamaan

**Usulan untuk diuji pada satu jalan.** Hormati dahulu siapa yang memegang kendali tubuh dan apakah ia benar-benar hadir. Lalu tangani bahaya aktif, interaksi yang sedang berlangsung, kebutuhan mengejar Sebas, tempat berteduh dan terakhir rasa ingin tahu. Jangan menghentikan seluruh jalur hanya agar Lyusha dapat mengendus sandal. Saat menginterupsi sesi, lepaskan tali, kosongkan sasaran lama dan pastikan tidak ada efek hubungan yang diterapkan dua kali.

Kasus paling berguna adalah geledek ketika Lyusha sedang makan. Jika hidung sudah di mangkuk, biarkan telinga menoleh. Jangan mengganti seluruh pose dengan lari menembus meja. Sesudah itu putuskan apakah ia lanjut makan atau merapat. Hitung satu porsi dan satu kejadian cuaca. Uji juga saat suara geledek tertunda dan pemain sudah berganti ruangan sebelum suara tiba.

## 6. Interaksi yang punya ritme sendiri

### Mengelus

Ada perbedaan antara [profil karakter](../KARAKTER.md#L27) yang menyebut dagu saja pada tahap awal dan daftar KINDS yang sudah memuat punggung serta dagu. Daftar itu juga punya cabang tidur tersendiri. Usul paling kecil ialah mendahulukan dagu pada pertemuan pertama yang terjaga, lalu membuka punggung ketika ia sendiri membalik badan. Bila aturan dagu saja ingin dipertahankan secara ketat, ubah daftar tahap 0 saat implementasi nanti. Jangan menyimpulkan salah satu versi sudah disetujui.

Uji tiga posisi, yaitu terjaga di lantai terbuka, tertidur dekat kursi dan berada di ruang yang tidak memuat dua tubuh. Amati sela hidung dan tangan, kapan ia memeriksa tangan, arah putaran, serta apakah Sebas memberi ruang ketika ia menjauh. Saat tidur, utamakan Sebas yang mencari posisi. Bila tidak mungkin, biarkan ia tidur.

### Main tali

[Permainan tali](../src/game/town/selasa/tali.js#L41) memeriksa tiga tangkapan, tujuh percobaan gabungan atau waktu lebih dari 75 detik. Penutupan otomatis menunggu mode watch melewati 0,4 detik. Saat menggigit, ada mekanik menarik kembali serta pelepasan otomatis. [Kegiatan kota](../src/game/town/lyusha.js#L327) juga memeriksa ruang dan menolak bermain di bawah hujan terbuka.

**Uji pertama.** Tanpa menyebut cara main, amati apakah pemain menggerakkan tali perlahan, menyentak terus atau berhenti sejenak. Pada percobaan berikutnya, buat Lyusha merendahkan badan ketika ujung tali melambat. Bila peserta mulai memberi jeda sebelum menerbangkan tali, perilaku tubuh berhasil mengajar. Bila mereka justru mengira permainan berhenti, perjelas arah pandangan sebelum menambah tulisan.

Untuk kontrol terbatas, usulkan dua tindakan alternatif, geser perlahan dan angkat sebentar. Pertahankan kesempatan menangkap serta keluar kapan pun. Jangan menambah poin untuk setiap sentakan. Berhasil satu kali tetap cukup untuk mencatat satu sesi berbagi waktu bila jedanya terpenuhi.

### Hadiah bakso ikan

[door](../src/game/town/lyusha.js#L370) menambah penghitung sesudah prolog. Ia memeriksa kehadiran, lokasi luar, tahap, jeda hadiah dan stok sate, roti serta fishmeal. Hadiah pertama dapat memenuhi syarat segera setelah tahap 1 pada transisi yang sesuai. Enam pintu dihitung dari hadiah yang tercatat sebelumnya. Stok bungkus Whiskas milik Lyusha tidak sama dengan bekal Sebas.

[Penyerahan](../src/game/town/lyusha.js#L389) menghapus tampilan hadiah sebelum menambah fishmeal dan menulis waktu hadiah. Uji interupsi sebelum tangan menyentuh, ketika benda berpindah, dan setelah penambahan tas. Batal sebelum diterima tidak boleh memakan jatah hadiah enam pintu. Bila pemain hendak mengelus ketika Lyusha membawa sesuatu, start dapat memilih penyerahan dahulu. Tampilkan benda di mulut agar pergantian aksi masuk akal.

## 7. Ketika ada bahaya

| Keadaan yang dibaca di kode | Dampak | Risiko yang perlu diuji |
|---|---|---|
| Tahap ≥2, ikut dan tidak ada bell lain | [Kit](../src/game/town/Town.js#L610) dapat memberi bell dan ears. [alarms](../src/game/town/fight.js#L929) merespons lawan dalam mode tell di belakang dan jarak kurang dari 130 | Pastikan peringatan tidak dobel jika memakai lonceng. Cek apakah pemain tanpa audio tahu arah ancaman |
| calm tersimpan dan here benar saat mulai pertarungan selain duel | [calm](../src/game/town/lyusha.js#L427) menghabiskan simpanan ketika dipanggil. [steady](../src/game/town/fight.js#L257) mencegah pengurangan HP sekali | Dorongan dan reaksi benturan bisa terjadi sebelum HP diperiksa. Hindari janji bahwa semua efek serangan hilang |
| Tahap 3 saat pertarungan yang memenuhi syarat dimulai | [f.paw](../src/game/town/fight.js#L279) dapat mengembalikan HP ke 1, membuat lawan berhenti sebentar dan membebaskan Sebas | Koin dicek lebih dahulu. Uji dua keadaan beruntun yang mestinya menjatuhkan Sebas. Satu penyelamatan Lyusha per pertarungan |
| Lyusha tinggal di rumah, ruang gelap, naik motor atau duel pertama | Syarat hadir atau syarat jenis pertempuran membatasi manfaat tertentu | Pastikan perlindungan tersimpan tidak hilang saat ia tidak ikut. Jangan menganggap semua bantuan memiliki syarat yang identik |

**Pilihan desain yang masih terbuka.** Saat ini calm dipakai di awal pertarungan yang memenuhi syarat. Jika Sebas menang tanpa terkena, manfaat itu sudah dikonsumsi. Usul awal mempertahankan perilaku ini dan menjelaskan bahwa ketenangan menyertai satu pertarungan. Menyimpannya sampai pukulan pertama lintas beberapa pertarungan akan mengubah keseimbangan, terutama ketika ada sumber steady lain. Uji keduanya hanya bila pemain menganggap hadiah hilang tanpa penjelasan.

Untuk momen menyelamatkan, biarkan suara datang dari tepi, kepala musuh menoleh dan Sebas bangkit. Setelah aman, Lyusha kembali ke belakang kaki. Hindari memberi pemain perintah mengirimnya ke tengah serangan. [busy](../src/game/town/lyusha.js#L104) menangani tujuan tepi arena ketika reduced mati. Periksa posisi nyata pada reduced sebelum menyimpulkan perlindungan visual setara.

## 8. Riset pembanding

| Sumber | Pelajaran dari sumber | Penerapan yang layak diuji |
|---|---|---|
| [BlueTwelve tentang gerak kucing di Stray](https://blog.playstation.com/?p=367025) | Tim menekankan iterasi pada gerak dasar, lompatan dan peralihan pose | Rekam rangkaian berhenti, memeriksa, melompat dan mendarat. Cari kaki meluncur atau terputus sebelum menambah pose |
| [GDC, Buddy AI in The Last of Us](https://www.gdcvault.com/play/1020364/) | Perilaku sistem pendamping perlu konsisten dengan hubungan dalam naskah | Uji apakah pemain bisa menggambarkan sifat Lyusha dari perilaku bebas yang ia lihat |
| [Wawancara Fumito Ueda tentang The Last Guardian](https://blog.playstation.com/archive/2016/12/05/the-last-guardian-arrives-exploring-the-narrative-worlds-of-fumito-ueda/) | Kepercayaan berkembang lewat pengalaman bersama | Beri ruang bagi pilihan Lyusha sendiri ketika situasi aman. Jaga perintah pulang tetap dapat diandalkan |
| [Little Kitty, Big City, deskripsi pengembang](https://store.steampowered.com/app/1177980/Little_Kitty_Big_City/) | Rasa ingin tahu memberi alasan menjelajah dan berinteraksi | Satu benda menarik per lokasi sudah cukup untuk uji. Perhatikan apakah pemain ikut melihat tanpa disuruh |

Sumber di atas dipakai sebagai rujukan desain. Angka, aturan kedekatan dan hasil simulasi berasal dari proyek ini. Belum ada perbandingan langsung waktu animasi antargame.

## 9. Tiga adegan uji yang menyambung sampai epilog

**Meja kerja.** Pada awal permainan, Lyusha melewati kaki kursi sementara Sebas terus menatap layar. Setelah hubungan berkembang, coba satu perubahan kecil ketika ia hendak duduk lagi. Sebas mengecek lantai dan memberi ruang lebih dahulu. Tidak perlu teks pengakuan. Cek apakah pemain menyebut perubahan pada Sebas.

**Teras saat hujan.** Pemain berhenti di dekat kanopi. Lyusha berteduh dan melihatnya kembali. Ketika geledek datang, tahap awal memilih tempat terlindung. Pada tahap tertinggi ia berusaha tetap berada di sisi luar dekat Sebas meski tubuhnya gemetar. Jika ruang tidak cukup, pakai orientasi tubuh dan catatan yang sesuai dengan yang sungguh terlihat.

**Sesudah ending.** Ikuti arah KARAKTER bahwa ia lebih sering memeriksa wajah dan tidur menempel. Gunakan satu kesempatan saat Sebas beristirahat. Jika pemain segera bangkit, ia membuka mata lalu kembali nyaman. Jangan menjadikan tahap 3 persyaratan epilog. Bedakan respons dasar setelah cerita dari variasi karena kedekatan pilihan.

## 10. Matriks pengujian

| ID | Skenario | Syarat penerimaan |
|---|---|---|
| L01 | Ulangi ate, play dan pet pada pintu sama lalu satu sebelum dan tepat pada ambang | Satu tambahan per jenis ketika layak. Kedekatan tidak turun |
| L02 | Capai tahap 3 tanpa badai | Tidak muncul ingatan geledek yang belum dialami |
| L03 | Elus di ruang sempit, jarak gagal dan kontak sah | Hanya kontak sah memberi dampak. Kendali kembali dan tubuh tidak tersangkut |
| L04 | Paket janji, stok biasa 0–2, bon penuh | Mangkuk, jurnal dan warung sepakat. Barang digunakan sekali |
| L05 | Tali tanpa tangkapan, satu tangkapan, tiga, tujuh percobaan dan keluar lebih awal | Akhir sesi serta pengakuan bermain sesuai tindakan |
| L06 | Hujan di tepi kanopi, bergerak lagi, buka panel | Tidak mondar-mandir atau menggandakan kibasan |
| L07 | Geledek saat diam, makan, di motor dan sesudah pindah ruang | Reaksi hanya ketika relevan. Uji reduced dan suara mati |
| L08 | Pulang sendiri, Sebas masuk lewat pintu lain, muat ulang, ajak lagi | Tepat satu Lyusha pada tempat yang tepat. Tidak muncul bersamaan di rumah dan luar |
| L09 | Hadiah ketika bekal kosong, bekal tersedia dan penyerahan terputus | Tidak ada duplikasi, jeda dimulai setelah hadiah sah |
| L10 | Ikut bertarung dengan dan tanpa bell, steady dan koin | Arah tanda terbaca dan setiap sumber bantuan terpakai sesuai urutan |
| L11 | Simpan calm lalu tinggalkan Lyusha di rumah, masuk duel, ajak lagi | Perlindungan tetap tersedia sampai pertarungan yang memenuhi syarat |
| L12 | Mendekati laut, naik turun motor dan melewati gang ramai | Tubuh berpijak pada tempat sah. Aksi memancing atau bicara tetap terjangkau |
| L13 | Pencarian langsung ke kotak pos atau melalui warga, kemudian pulang | Tidak ada saksi palsu, kemunculan ganda atau pemaksaan aktivitas sesudah pulang |
| L14 | Epilog dengan tahap rendah dan tinggi | Kehangatan akhir tetap tersedia. Variasi tidak mengarang kejadian sebelumnya |

**Prioritas.** Selesaikan L03, L04 dan L02 dahulu. Ketiganya menyentuh kepercayaan pemain pada apa yang dilihat, dibawa dan diingat. Kemudian bandingkan dua versi teras serta meja kerja. Tahan penambahan aktivitas lain bila peserta belum dapat membedakan kapan Lyusha penasaran, takut atau mengajak bermain.

Untuk uji manusia, pakai [lembar induk](MECHANICS_MASTER.md). Tambahkan posisi sebelum tindakan, tindakan yang benar-benar selesai, siapa memulai, sumber pengetahuan jurnal, status ikut dan akibat sesudah pindah lokasi. Tanyakan “Kapan terakhir kali kamu berhenti karena Lyusha melakukan sesuatu?” lalu “Apa yang berubah pada Sebas?” Jangan sebut angka tahap atau memberitahukan perilaku yang seharusnya mereka cari.
