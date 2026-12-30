# Sebas Works Late · Bedah mekanik dan rancangan uji

**Bahan diskusi revamp · 30 Desember 2026 · acuan kode lokal d773153.** Termasuk catatan kerja di luar commit. Semua perubahan di sini berstatus **usul**. Belum ada build pembanding, pengukuran frame, atau hasil bermain dari peserta. Ada spoiler sampai epilog.

Baca berdampingan dengan serah terima (catatan lokal `handoff Claude.md`), rencana perdalaman dan urutan revamp (catatan lokal `tambahan cerita.md`), [keputusan cerita](../BEDAH.md), [aturan](../ATURAN.md), [pertemanan](../PERTEMANAN.md) dan [antrean kerja](../RENCANA.md). Jalur ini meneruskan bagian *Rencana perdalaman mekanik sepanjang revamp*. Urutan prototipe di sini tidak menggeser urutan pengerjaan visual di [DAFTAR](../DAFTAR.md).

## Sepuluh kajian mekanik

1. [NPC dan kehidupan kota · Siapa yang tahu tentang ubin itu?](NPC_DAN_KEHIDUPAN_KOTA.md)
2. [Pertarungan dan pendamping · Dua kali di depan pohon ek](PERTARUNGAN_DAN_PENDAMPING.md)
3. [Gerak, eksplorasi, motor dan kamera · Mengingat jalan pulang](GERAK_EKSPLORASI_MOTOR_KAMERA.md)
4. [Memancing dan ekosistem air · Tiga, lalu kita berhenti](MEMANCING_DAN_EKOSISTEM_AIR.md)
5. [Memasak, sate, warung kopi dan makan bersama · Satu piring untuk siapa?](MEMASAK_SATE_WARUNG_DAN_MAKAN_BERSAMA.md)
6. [Lyusha · Bagaimana pemain tahu ia memilih tinggal?](LYUSHA_DAN_PERILAKU_PENDAMPING.md)
7. [Investigasi dan pekerjaan Sebas · Apa yang bisa kita simpulkan?](INVESTIGASI_PEKERJAAN_DAN_DEDUKSI.md)
8. [Cuaca, lingkungan, dan rumah · Jalan pulang setelah hujan](CUACA_LINGKUNGAN_DAN_RUMAH.md)
9. [Minigame dan aktivitas sampingan · Apa yang diingat warga?](MINIGAME_DAN_AKTIVITAS_SAMPINGAN.md)
10. [Horor psikologis, audio dan game feel · Setelah Sebas berhenti](HOROR_AUDIO_DAN_GAME_FEEL.md)

## Mulai dari satu benda yang sudah ada

Pak Usman meminjamkan pancing. Sebas mendapat sandal kiri, kaleng benang jahit, dan seekor ikan. Ikannya dilepas. Ketika ditanya berapa lama ia berhenti mondar-mandir, Sebas tidak tahu. Biasanya ia selalu tahu. Lalu Pak Usman menyerahkan pelampung yang ia ukir pada tahun pernikahannya. Lihat [tales.js, percakapan sesudah fs-3](../src/game/tales.js#L543).

Itu memberi kita ukuran keberhasilan yang lebih tajam daripada jumlah spesies. **Bisakah pemain lupa sedang mengejar sesuatu selama tiga lemparan, lalu ingat siapa yang mengajarinya ketika kembali ke laut?** Bila kita memasang meter ketegangan, harga jual dan daftar resep sekaligus, mata pemain mungkin justru terus menghitung. Uji dulu apakah pemain memperhatikan pelampung dan memilih tinggal.

Ada pola serupa di kota. Pemain awalnya mencari kucing. Saat pulang, ia lewat di depan seseorang yang tadi sempat ditanyai. Kalau orang itu mengenali kepulangan mereka, perjalanan pulang punya isi. Kalau semua warga menyambut dengan kalimat sama, kota membocorkan bahwa mereka berbagi satu pengetahuan. Inilah alasan **prioritas desain pertama adalah hubungan warga**, sementara eksperimen teknis termurah bisa dimulai di laut.

### Mana yang dipertahankan

| Pertentangan yang mudah terlewat | Pegangan untuk prototipe | Dampaknya |
|---|---|---|
| Jadwal harian di daftar inspirasi vs jam kota 02.14 | Pakai keadaan tempat, kejadian dan kunjungan. Pisahkan jam kota dari waktu animasi | Warga dapat berpindah tanpa jam baru. Pemain tidak menunggu pukul tertentu |
| Versi pembuka berlapis di catatan | Pertahankan Selasa saat mengendalikan Henry, Rabu, dan Kamis saat Sebas masuk. Ikuti koreksi petir lewat tengah malam menuju Jumat | Jangan menyimpulkan pemain sudah dikenal karena pernah mengendalikan Henry |
| Hadiah makanan vs tahap sahabat | Cap ketiga datang dari inisiatif warga. Kedekatan tidak turun | Hadiah bisa memicu respons setempat. Tidak ada pembelian cap |
| Penunggang dan suara minta tolong | Penunggang dan Pak Karim dua orang. Ashley tetap membaca surat | Kemenangan, melewati dialog, atau aktivitas tambahan tidak boleh menghapus jalur wajib |
| Satu malam lagi vs aktivitas yang tertinggal | Tampilkan konsekuensi akses yang benar sebelum keputusan sesuai versi cerita. Periksa [celah](../CELAH.md) dan [akhir BEDAH](../BEDAH.md) | Jangan menjanjikan semua lokasi tetap buka. Jangan mengunci fajar dengan koleksi |

## A · Kota yang tahu secukupnya

**Sekarang.** [routines.js](../src/game/town/routines.js) memilih kegiatan dari sekitar, cuaca dan suasana hati. [weather.js](../src/game/town/weather.js) memisahkan langit dan jam. [bonds.js](../src/game/bonds.js) bahkan sudah punya catatan Bang Zul meninggalkan panggangan dan pancing kedua milik nelayan. Dokumen pertemanan menyebut dua contoh awal. Periksa pemicu aktual per warga sebelum menyebut seluruh sisanya kosong.

**Pembanding.** Dalam [wawancara pembuat Rain World](https://www.gamedeveloper.com/design/crafting-the-complex-chaotic-ecosystem-of-i-rain-world-i-) preferensi habitat membantu membatasi persebaran makhluk. Di sini ruang gerak warga juga perlu batas yang dipercaya. Risiko kebebasan penuh adalah pemain kehilangan orang yang sedang dibutuhkan. Alternatif jadwal tetap mudah ditebak tetapi berlawanan dengan pengalaman waktu di kota. Uji pilihan lokal dengan alasan yang terlihat.

**Percobaan satu gerobak.** Ketika gerimis mulai, Bang Zul menyelesaikan tusuk yang sedang dipegang, melindungi bara, lalu bergeser ke bagian kering. Pemain yang datang saat tangannya sibuk mendapat anggukan. Selesai gerak itu, ia bisa bicara. Bila tujuan cerita memerlukannya, ia tetap dapat dijangkau di gerobak. Begitu hujan berhenti, ia memeriksa bara sebelum kembali. Saat dua warga ingin berlindung di tempat sama, yang kedua memilih sisi kosong atau tetap di asal. Jangan pindahkan orang yang sedang diajak bicara.

| Fakta minimum | Siapa boleh memakainya | Saat bertemu lagi | Batas |
|---|---|---|---|
| Bang Zul menyaksikan sate diambil | Bang Zul | Bisa bercerita tentang gerobak | Tidak tahu tujuan akhir kucing |
| Sebas bertanya kepadanya | Bang Zul | Boleh menanyakan hasil | Tidak menyimpulkan aman |
| Ia melihat keduanya pulang atau mendapat kabar langsung | Bang Zul | Kalau pernah ditanya, sambung pencarian. Kalau belum, tanggapi yang terlihat | Jangan mengarang percakapan sebelumnya |
| Respons kepulangan selesai | Orang yang merespons | Kembali ke pesanan biasa | Muat ulang tidak mengulang sambutan |

Dahulukan bahaya, percakapan wajib, jawaban pertanyaan, pengakuan kejadian lalu obrolan ringan. Simpan respons opsional yang tertunda hanya selama masih relevan. Saat pemain menutup panel sebelum kalimat muncul, jangan habiskan kesempatan. Ketika pesanan selesai, periksa lagi apakah situasinya masih cocok. [Sesi produksi dialog Hades](https://www.gdcvault.com/play/1026975/Breathing-Life-into-Greek-Myth) memberi konteks biaya menjaga suara banyak tokoh. Urutan prioritas di atas adalah rancangan lokal. Batasi penulisan pertama pada satu sambutan, satu pertanyaan dan respons biasa.

**Bukti yang dicari.** Tanyakan kenapa Bang Zul pindah dan bagaimana ia tahu hasil pencarian. Bila pemain menjawab “semua orang pasti tahu karena quest selesai”, ulangi dengan jalur tanpa saksi. Biaya sedang, terutama pelacakan siapa melihat apa dan kapan percakapan dianggap selesai.

## F + J · Mencari Lyusha tanpa daftar absen

Rute yang disepakati dalam *Rute Lyusha dan petunjuk bebas urutan* ialah rumah → gerobak sate → motor dan bangku → jalan ke laut → belakang kotak pos. Yang bebas adalah **urutan memperoleh cerita**. Penyebab hangatnya kotak pos masih terbuka. Dalam [materi GDC Outer Wilds](https://media.gdcvault.com/GDC%2B2021/beachum_gdc_2021%281%29.pdf#page=15), pengetahuan memungkinkan kemajuan. Terapkan pada kesempatan pergi langsung ke lokasi yang sudah dipahami. Pertahankan bantuan Follow bagi yang membutuhkannya.

| Jalur | Tindakan dan hasil yang harus mungkin | Kesalahan yang dicari |
|---|---|---|
| Langsung ke kotak pos | Kenali gerak putih, dekati dan temukan Lyusha jika ia sudah tiba. Jika tiba lebih awal, tunjukkan bagian perjalanan yang masih berlangsung | Kucing baru muncul sesudah bicara dengan N orang |
| Nenek atau nelayan dahulu, lalu tukang ojek | Catatan terbaru tetap mengarah ke kotak pos. Motor masuk sebagai jejak lebih awal | Follow berputar kembali ke motor |
| Tanya Ciri lalu Bang Zul | Keduanya memberi potongan berbeda. Pertemuan Ciri berikutnya mengenali bahwa mereka pernah bicara | Perkenalan berulang atau Ciri tahu asal kehangatan |
| Lewati perawat dan Ciri | Tetap bisa pulang, makan dan memberi kabar kepada Theresa. Saat bertemu Ciri kelak, perkenalkan secara wajar | Percakapan pilihan diam-diam wajib |

**Jurnal usulan.** Simpan sumber dan posisi jejak di rute terpisah dari urutan baca. “Terlihat dekat motor” adalah kesaksian. “Mungkin sudah ke laut” adalah dugaan. Setelah ditemukan, tutup tujuan pencarian dan singkirkan penunjuk lama. Kabar kepada Theresa tetap tersedia meski pemain tidak membeli dua porsi. Tiga retakan mendahului adegan kursi dalam urutan kerja serah terima.

**Tubuh Lyusha.** Satu kucing, langkah atau lompatan terlihat, tanpa ucapan. Di tempat hangat ia membersihkan kaki. Bila Sebas mendekat, telinga berputar lebih dulu, lalu kepala. Sediakan bentuk ekor yang mudah dibaca saat suara mati. Di rumah, dekati posisinya yang nyata. Gunakan [aturan kedekatan 0–3](../src/game/lyusha.js) dan [gerak](../src/game/town/lyusha.js). Jangan tambah meter lapar yang menghukum pemain karena lama pergi. Dalam bahaya, periksa bantuan yang sudah dipanggil [fight.js](../src/game/town/fight.js) sebelum menambah perilaku. Tanpa Lyusha semua isyarat penting tetap tersedia.

**Uji kritis.** Simpan sebelum pulang, sesudah pulang dan saat mengajak keluar lagi. Hitung tubuh yang tampak, cek penunjuk, lalu tanya satu warga di luar rute. Duplikasi, kesaksian palsu dan jalur buntu menggagalkan versi ini meski pemain menyukai animasinya.

## D · Tiga lemparan di laut

### Apa yang benar-benar dihitung

| Jalur | Aturan kode | Implikasi |
|---|---|---|
| Misi awal | [jobs.js](../src/game/town/jobs.js#L353) membuka aksi dari fs-on sampai fs-3. [roads.js](../src/game/roads.js#L405) menghitung tiga flag. Percakapan menutup fs | Jangan acak benda atau tawarkan memasak ikan yang menurut naskah telah dilepas |
| Jalan bersama Pak Usman | [outing.js](../src/game/town/outing.js#L218) menambah trip.n setiap hasil, menyimpan indeks unik di t.vars.fish dan memberi jeda 3 detik sebelum respons | Tiga hasil boleh berulang. Rekor menghitung temuan unik, termasuk benda. Jangan acak ulang urutan array pada save lama |
| Keduanya | Saat trip.fish ada, fungsi itu kembali sebelum penambahan flag misi awal | Uji keterjangkauan kedua keadaan. Jangan pernah menghitung satu tarikan dua kali |

Ada 12 entri di daftar perjalanan. Saat masih ada yang baru, kode memilih dari kelompok baru dengan peluang 75%, sisanya memilih dari **seluruh** daftar. Jika tiga entri belum ditemukan, peluang hasil baru ialah 75% + 25% × 3/12 = **81,25%**. Mengubah tabel menjadi ikan konsumsi semua akan menghapus lelucon dan mengubah peluang. Ikan besar yang lolos pun tetap tercatat sebagai pengalaman.

### Masalah kontrol yang bisa diuji sebelum membuat minigame

1. [Waktu tunggu](../src/game/town/jobs.js#L367) berada di kisaran 1,8 hingga kurang dari 4,4 detik dikali [bite(t)](../src/game/town/ground.js). Saat faktor lain netral, kondisi basah membagi dua waktu. Peralatan, tanah basah dan kekeringan juga masuk rumus. Gerimis sudah punya pengaruh melalui keadaan dunia. Menambah bonus hujan kedua berisiko memperpendek jeda dua kali.
2. [Pelampung](../src/game/town/jobs.js#L287) berayun dengan amplitudo 1,2 satuan dan turun 4 saat umpan dimakan. Ada bunyi plop, perubahan kata kerja, dan jendela sekitar 1,5 detik. Tarik dini mereset lemparan. Terlambat menghilangkan umpan. Interval aktual bergantung langkah pembaruan.
3. [Pemilihan aksi](../src/game/town/Town.js#L2378) meminta jarak kurang dari 22 untuk line. [Tali](../src/game/town/jobs.js#L219) baru lepas di atas 26. Keduanya menggunakan jarak Euclidean. Di jarak 22 sampai 26 inklusif, tali bisa aktif tanpa tawaran aksi dari sense(). Prioritas first memengaruhi peringkat setelah syarat jarak. **Risiko dari pembacaan kode**, perlu verifikasi benturan peta dan input sentuh.
4. Mulai dari tepi yang bisa dipijak dekat (230,412). Lempar dari jarak 21 lalu mundur ke 22, 24, 26 dan 27 pada percobaan terpisah. Catat jarak nyata, label, objek yang menerima tombol dan apakah umpan hilang. Ulangi saat orang mendekat. Kalau posisi tidak bisa dipijak, tandai tidak terjangkau. Uji juga diam, tahan tombol, ketuk dua kali dan buka jurnal saat umpan dimakan.

**Opsi A** menyamakan batas mulai dan batal. Murah, tetapi satu langkah kecil membatalkan lemparan. **Opsi B** mempertahankan ambang awal, memprioritaskan tarik selama tali aktif sampai batas lepas, membatalkan sekali saat pergi. Aku memilih B untuk dicoba bila masalah terkonfirmasi. Jangan biarkan tombol tarik sekaligus membuka obrolan. Saat kembali dari panel, tunggu pelepasan tombol sebelum menerima aksi baru.

### Dua putaran, satu perubahan per putaran

| Putaran | A | B | Ukuran keputusan |
|---|---|---|---|
| 1 · membaca air | Versi lokal | Tambah satu lingkar riak yang pecah saat pelampung benar-benar turun. Pertahankan durasi, bunyi dan hadiah | Tarikan dini dan terlambat dicatat terpisah. Tanyakan tanda apa yang dipakai tanpa menyebut pelampung |
| 2 · bantuan waktu | Isyarat terpilih, durasi biasa | Pilihan santai mempertahankan kondisi siap sampai pemain menarik atau pergi | Pemain yang kesulitan waktu dapat menyelesaikan tiga hasil sendiri, berhenti kapan saja dan mendapat adegan sama |

[Training Rod di Stardew Valley](https://stardewvalleywiki.com/Training_Rod) memperbesar toleransi untuk pemula dengan batas jenis hasil. Itu sumber komunitas. Di sini kenangan bersama Pak Usman harus tetap utuh pada mode santai. [Panduan aksesibilitas permainan](https://gameaccessibilityguidelines.com/advanced/) juga menyarankan alternatif terhadap tuntutan waktu presisi. Tunda meter tarik berkelanjutan sampai ada bukti pemain menginginkan keputusan selama menarik, bukan sekadar tanda gigitan yang lebih jelas.

### Menghubungkan laut dan warung dengan satu sendok

Dalam daftar yang sudah ada, sendok teh dikenali sebagai milik warung. Pada perjalanan berikutnya ketika hasil itu muncul, beri kesempatan menyebutnya saat Hamdan senggang. Ia membandingkan gagang dengan sendok lain lalu menyisihkannya untuk dicuci. Saat kembali, ada satu sendok di tempat pengering. Tanpa penyerahan, tidak ada perubahan atau pengingat merah. Jangan memaksa pemain mengulang undian untuk membuka percakapan cerita.

- Untuk percobaan, pakai skenario hasil terkendali. Bedakan pernah melihat sendok, membawa, dan sudah mengembalikan. Save lama dengan indeks koleksi saja tidak membuktikan kepemilikan. Bila biaya inventaris terlalu besar, uji versi lisan, Hamdan hanya mendengar cerita dan tidak menerima barang.
- Jika nanti hasil laut boleh dimasak, mulai dari satu ikan yang benar-benar dibawa pulang dalam perjalanan bebas. Pilih melepas atau menyimpan sekali. Memasak menghabiskan satu stok. Memberi Bang Zul hanya mungkin jika ada stok, ia bersedia, dan adegan gerobak mengizinkan. Lyusha boleh memperhatikan gerakan tali tanpa otomatis mendapat ikan.
- [Spiritfarer](https://thunderlotusgames.com/games/spiritfarer/) menempatkan memancing dan memasak dalam kehidupan bersama penumpang. Pelajaran yang diuji di sini ialah siapa yang mengingat kegiatan. Tunda laut dalam, dermaga baru dan ekonomi jual beli sampai dua tempat lama terasa tersambung.

## B · Dua pertemuan di pohon ek

[Bedah hutan](../BEDAH.md) memisahkan pertemuan pertama yang tidak bisa dimenangkan dari jalan pulang. [fight.js](../src/game/town/fight.js#L305), [foes.js](../src/game/town/foes.js), [mates.js](../src/game/town/mates.js), [rider.js](../src/game/town/rider.js) dan [hutan.js](../src/game/town/hutan.js) membagi tanggung jawab respons, musuh, teman, posisi dan fase cerita. Mulai dari satu serangan yang sudah ada. [Nine Sols](https://store.steampowered.com/app/1809540/Nine_Sols/) menjadikan defleksi pusat pertarungan. Kita meminjam pertanyaan tentang kapan pemain berani diam menghadapi serangan. Tidak ada data frame dari game itu di sini.

| Saat | Yang dilihat | Pilihan dan akibat usulan |
|---|---|---|
| Sebelum benturan | Bahu dan senjata mengunci arah. Anjing menahan langkah saat serangan utama menutup jalan | Bertahan menjaga posisi, menghindar meninggalkan garis. Serangan yang wajib dielakkan punya siluet berbeda |
| Benturan | Tangkisan tepat menghentikan senjata sekejap. Tahan biasa membuat kaki bergeser. Hindaran membuat hantaman jatuh di tanah | Teman bergerak ke celah yang terbuka. Saat bantuan gagal, tunjukkan penghalang atau jaraknya |
| Pertama | Setelah bertahan, teman melihat jalan keluar, bergerak lalu menunggu di titik yang terlihat | Menjauh dan lari ke celah dihitung sebagai kemajuan. Hindari tampilan yang menjanjikan bisa membunuh lawan |
| Jalan pulang | Serangan lewat dekat ek meninggalkan bekas pada kulit kayu. Posisi teman menyisakan jalur | Pancing lintasan, keluar dari garis, manfaatkan senjata tersangkut untuk mendorongnya kembali. Suara minta tolong punya padanan visual tanpa membuka identitas terlalu dini |

**Dua risiko berlawanan.** Bila teman menyelesaikan semuanya, pemain tidak tahu kontribusinya. Bila satu parry sempurna jadi syarat, adegan berubah menjadi ujian refleks. Bandingkan versi lokal dengan satu perubahan berupa orientasi tubuh teman ke tujuan setelah berhasil bertahan. Baru setelah itu uji jeda benturan singkat. Hentikan jam kerusakan dan input lawan selama jeda yang membekukan gerak pemain. Pastikan efek tidak menggandakan hit pada frame berikutnya.

**Uji.** Catat aksi pertama setelah tujuan berganti, jumlah pukulan sia-sia ke musuh kebal, sumber kerusakan yang tidak terlihat, pilihan mengulang serta jawaban “apa yang temanmu lakukan?”. Ikuti jalur tiga kekalahan sampai kemah sesuai BEDAH, lalu jalur sukses bertahan. Cek luka, siapa membawa siapa, posisi pedang dan akses pulang. Ulangi dengan suara mati, tanpa guncangan, dan dengan bantuan waktu. Gagal bila pemain mengerti tombol tetapi mengira harus kalah sengaja.

## E + D · Warung, panggangan dan makan bersama

[Devlog Coffee Talk](https://store.steampowered.com/news/app/914800/view/5317018637400598645) menghubungkan meracik minuman dengan percakapan. Warung Hamdan punya persoalan tambahan. Pemain bisa saja hanya mencari kursi untuk mendengar orang lain. Berdasarkan tahap 8 RENCANA dan *Rancangan detail lokasi aktif*, uji **satu meja, dua kebutuhan, tiga cara hadir**.

1. Kurir masih berdiri menghadap pintu. Mahasiswa memiringkan halaman mendekati cahaya. Pemain bisa duduk diam. Kurir tetap bisa pergi dan mahasiswa meneruskan pekerjaan. Ini pembanding untuk melihat apakah lingkungan cukup bercerita.
2. Sebas bisa bertanya apakah minuman hendak dibungkus. Kalau ia salah menebak, kurir mengoreksi sebelum minuman diserahkan. Pemain bisa mengganti wadah tanpa mengulang racikan. Kalau pelanggan sudah pergi, jangan tinggalkan pesanan aktif.
3. Sebas dapat menggeser lampu meja. Mahasiswa membalik halaman dan meluruskan punggung. Bila pesanan juga sudah tertangani, Hamdan punya waktu duduk. Pisahkan sebab tiap gerak agar pemain tahu tindakan mana yang berpengaruh.

**Alternatif.** Timer antrean membuat pilihan cepat bermakna, tetapi berbenturan dengan obrolan panjang. Coba hanya pada giliran membantu yang dipilih sendiri. Saat kopi bersama Sebastian menjelang makan malam ramai, bebaskan meja dari pesanan pilihan. Jangan buat hasil racikan menentukan apakah ia mau memberi informasi utama.

**Bedakan pekerjaan tangan.** [skewers.js](../src/game/skewers.js) sudah membedakan urutan memasang bahan dari waktu memanggang. Saat memasang, tampilkan potongan pertama meluncur ke gagang dan izinkan menarik potongan terakhir. Saat memanggang, tunjukkan sisi yang berubah dan beri pilihan menggeser ke pinggir bara. Saat makan, hilangkan ukuran ketepatan. Catat porsi yang dibeli, yang dibungkus dan siapa yang benar-benar makan. Bila tidak membeli, kabar tentang Lyusha tetap bisa diberikan. Tes dengan nol, satu dan dua porsi serta muat ulang setelah penyerahan.

**Lulus bila** pemain yang hanya duduk tetap mendapat adegan utama, pemain yang membantu dapat menunjuk perubahan pada orang tertentu, dan tidak ada dua tokoh memakai satu kursi. Biaya awal sedang. Menjadwalkan semua kursi, stok dan shift sekaligus berbiaya tinggi karena bertabrakan dengan adegan tetap.

## C + I · Jalan yang bisa dipelajari, rumah yang bisa dikenali

[A Short Hike](https://store.steampowered.com/app/1055540/A_Short_Hike/) menawarkan pilihan jalur dan tempo sendiri. Gunakan [PETA](../PETA.md), [gerak motor](../src/game/town/ride.js), [cuaca](../src/game/town/weather.js) dan [langkah](../src/game/town/footfall.js) untuk percobaan pulang pergi. Tujuannya menguji apakah orang bisa kembali setelah sekali dipandu.

| Bagian | Percobaan | Tanda masalah dan pemulihan |
|---|---|---|
| Berjalan dan kamera | Dari gerobak ke bangku, balik mendadak, lewati pintu serong, kembali dengan Follow mati | Jika pemain melewati pintu saat hendak bicara, periksa prioritas interaksi dan arah kaki sebelum memperbesar ikon |
| Motor dan paket | Bandingkan rute pendek ramai dengan jalan memutar yang mudah disusuri. Tampilkan kaki menapak saat berhenti | Salah belok bisa dikoreksi. Pisahkan kegagalan pengiriman dari mogok yang ditulis untuk hutan |
| Cuaca dan pakaian | Saat gerimis, dengar atap, lihat tepi kering dan warga bergeser. Jaket basah punya bentuk lebih gelap dan tetesan | Jangan memerlukan warna saja. Pastikan tujuan wajib tetap dapat dijangkau saat cuaca berganti di tengah jalan |
| Rumah | Uji satu lampu meja dari dalam, lihat jendelanya dari luar, masuk lagi dan muat ulang | Jika ada lampu lain, jendela tak otomatis gelap. Komentar warga hanya dari posisi yang memungkinkan melihat |
| Rahasia | Sebuah jejak kecil terlihat dari jalan pulang dan bisa diperiksa tanpa marker | Kalau tak terlihat di layar kecil, benahi kontras atau sudut pandang sebelum memasang tugas baru |

[Unpacking](https://store.steampowered.com/app/1135690/Unpacking/) memberi pembanding untuk mengenali pemilik melalui barang. Mulai dengan satu benda yang posisinya mudah diingat. Jangan simpan semua koordinat rumah demi satu perubahan lampu. Biaya rendah untuk satu keadaan, tinggi saat semua benda dapat digeser dan menghalangi jalur Lyusha.

## G · Pekerjaan Sebas dan penyelidikan

Bandingkan tindakan memeriksa dalam [Papers, Please](https://papersplea.se/) dengan menemukan arah lewat pengetahuan di Outer Wilds. Yang pertama cocok untuk membandingkan dua rincian. Yang kedua cocok ketika pemain harus menentukan siapa yang akan ditemui. [Tasks.jsx](../src/game/Tasks.jsx), [Evidence.jsx](../src/game/Evidence.jsx) dan [puzzles.jsx](../src/game/puzzles.jsx) adalah titik pemeriksaan sebelum membangun panel lain.

**Contoh latihan baru, data fiktif.** Bang Zul mencatat pesanan A sebanyak dua porsi. Baris bungkus A berjumlah satu. Ada pula pesanan B untuk satu porsi. Jangan langsung menyebut selisih sebagai kehilangan. Pemain memilih dua baris A, menandai selisih lalu menanyakan apakah satu porsi dimakan di tempat. Jika iya, catatan menjadi dua dipesan, satu dibungkus, satu dimakan. Jika belum ada jawaban, simpan sebagai pertanyaan. Salah memilih B menyorot kode pesanan berbeda dan membiarkan baris A tersemat. Selesaikan bantuan ini dalam satu kegiatan terpisah dari membeli makanan.

**Penerapan ke mantel.** Pisahkan benda yang diperiksa, kesaksian, dan simpulan. Izinkan membuka dua catatan berdampingan atau bergantian dengan satu kutipan tersemat di ponsel. Cari dengan kata yang pernah muncul. Jika kesaksian datang dulu, simpan tanpa menuntut pemain mengulang percakapan setelah menemukan benda. Rekonstruksi boleh menunjukkan urutan yang mungkin. Jangan mengonfirmasi isi surat atau hukum jam sebelum pengungkapan resminya.

**Uji kebalikan.** Beri peserta kedua potongan dalam urutan sebaliknya. Tanyakan apa yang sudah pasti dan apa yang masih perlu ditanyakan. Periksa jalur tanpa kerja sampingan, skip dialog dan kembali dari jurnal. Bila menebak semua kombinasi lebih cepat daripada membaca, kecilkan jumlah bukti dan perjelas alasan ketidakcocokan. Biaya sedang untuk dua bukti, tinggi untuk pencarian bebas seluruh arsip.

## H · Mana yang layak jadi permainan tersendiri?

Gunakan [domino](../src/game/dominoes.js), [tarian](../src/game/town/dance.js), [kemah](../src/game/town/kemah.js) dan [kegiatan perjalanan](../src/game/town/outing.js) sebagai titik awal. Tabel ini menyaring usul, tidak menyatakan setiap kegiatan sudah tersedia.

| Kegiatan | Keputusan khas | Akibat kecil dan cara keluar |
|---|---|---|
| Foto dokumenter dan artistik | Sertakan dua orang dalam bingkai atau tunggu pantulan sepi | Pilih satu cetak untuk dinding. Batal tidak menyimpan gambar atau memberi memori palsu |
| Musik dan tarian | Dengarkan jeda pasangan, lalu jawab dengan satu gerak | Pasangan melambat bila tertinggal. Sediakan ikuti otomatis. Pertahankan urutan roti dan bumbu, tari, makan kelima, dua cangkir |
| Domino | Pilih ujung mana yang dibiarkan terbuka | Lawan menanggapi langkah tertentu. Keluar di tengah dianggap berhenti, bukan menang |
| Kemah dan memperbaiki barang | Kenali sisi bocor dari tetesan lalu arahkan penutup | Satu tempat menjadi kering. Perawatan penting tak menunggu pekerjaan opsional |
| Merapikan dan menyortir | Pilih benda mana yang dibiarkan dekat pemilik | Satu perubahan bertahan saat kembali. Jangan memindahkan properti cerita |
| Menggiring hewan dan mengantar paket | Posisi tubuh mengarahkan gerak vs memilih rute sendiri | Pulihkan hewan tersangkut dan paket tertinggal. Tunda hewan sampai ada alasan tokoh memerlukannya |
| Astronomi | Cocokkan bagian langit dengan celah awan | Biarkan melihat bersama tanpa koleksi wajib. Tunda bila perlu membuat kalender baru |

Pilih domino dahulu bila dua warga bisa bereaksi pada langkah yang sama secara berbeda. Ukur apakah pemain mengingat lawannya. Bila hanya mengingat skor, tulis satu respons spesifik sebelum menambah variasi aturan.

## K + L · Ketegangan, gerak dan bunyi

[Oxenfree](https://store.steampowered.com/app/388880/Oxenfree/) memberi pembanding interaksi radio dan gangguan supernatural. Untuk kota ini, pakai kebiasaan yang sudah dipelajari. Uji contoh **di ruang uji** agar tidak menetapkan hukum dunia baru. Pertama lewati teras saat hujan, dengar langkah berpindah ke lantai kering dan lihat air jatuh di luar. Pada lintasan kedua, satu langkah terdengar lagi sesudah Sebas berhenti dan muncul satu bekas di luar atap. Pada lintasan ketiga semuanya normal. Tanyakan apa yang berubah. Jika peserta menyebut audio macet, perbaiki hubungan gambar dan bunyi. Bila mereka menyimpulkan rahasia surat terlalu awal, buang tanda itu.

Pisahkan horor domestik, mimpi dan ancaman yang bisa melukai. Di rumah jangan hilangkan akses keluar atau simpan demi kejutan. Setelah mimpi, periksa apakah benda dan luka benar-benar boleh terbawa. Saat bahaya nyata, isyarat arah mengalahkan suasana. Sesudah pamit, beri kursi kosong waktu terlihat tanpa bunyi hadiah. Biarkan pemain mendekat atau berlalu.

| Lapisan | Pemeriksaan di build | Kondisi gagal |
|---|---|---|
| Input dan animasi | Rekam saat tombol ditekan, perubahan pose pertama, kontak dan saat kontrol kembali. Ulangi sentuh dan keyboard | Satu ketuk menutup dialog lalu menyerang, atau kaki bergeser ketika tangan menyentuh benda |
| Dampak | Bandingkan tanpa jeda dan jeda pendek dengan kamera tetap. Lihat serangan berikutnya | Efek menyembunyikan bahaya, menggandakan damage atau menghabiskan waktu reaksi |
| Audio lingkungan dan musik | Ikuti [ATURAN](../ATURAN.md), [air.js](../src/game/air.js) dan [loudness.js](../src/game/loudness.js). Uji pintu saat hujan, percakapan dan kembali ke jalan | Lapisan bertumpuk, tanda umpan kalah keras, atau dengkur Lyusha menjadi bunyi padahal hanya boleh terlihat |
| Antarmuka | Periksa aksi yang ditawarkan di dekat dua objek, ukuran teks, kontras, pilihan bantuan dan gerak dikurangi | Hanya warna, suara, getaran atau ketepatan waktu yang menjelaskan satu tindakan wajib |

Untuk pengukuran video, selisih frame × 1.000 / fps rekaman memberi milidetik yang tampak pada rekaman. Tanpa penanda input sinkron, laporkan selisih antarpose saja. Bandingkan [ANIMASI](../ANIMASI.md) dan [GRAFIK](../GRAFIK.md) sebelum mengubah ukuran gerak. Jangan menebak latensi perangkat dari video gameplay orang lain.

## Standar pembanding dan keputusan

**Kekuatan bukti.** Kode lokal menunjukkan aturan yang tertulis. Naskah menunjukkan maksud adegan. Wawancara Rain World, devlog Coffee Talk dan materi GDC memberi alasan atau konteks produksi. Halaman produk menjelaskan fitur yang dipromosikan. Wiki memberi detail komunitas yang perlu dicek lagi terhadap versi permainan. Tidak satu pun mengukur reaksi pemain Sebas. Semua angka target berikut usulan untuk uji formatif.

**Pembanding lanjutan dari daftar awal.** Saat ada akses ke permainan atau rekaman yang jelas versinya, ambil satu klip atau sesi per pertanyaan. Catat platform, versi, kontrol, waktu mulai, tindakan gagal, pemulihan dan bagian yang tidak terlihat. Belum ada observasi langsung untuk daftar berikut.

| Calon pembanding | Adegan yang perlu dicari | Keputusan yang bisa berubah |
|---|---|---|
| Majora’s Mask dan Red Dead Redemption 2 | Temui ulang warga setelah melewatkan rutinitas atau menginterupsi pekerjaannya | Seberapa banyak petunjuk lokasi diperlukan sebelum Follow |
| Yakuza 0 | Keluar dari kegiatan lucu lalu kembali ke tujuan berat | Perlu jeda jalan atau cukup satu reaksi warga |
| Disco Elysium | Buka kembali percakapan setelah bukti baru atau pemeriksaan gagal | Kapan pertanyaan lama layak muncul lagi |
| Eastward | Masuk dari jalan ke interior dan dekati benda kecil | Kontras benda, posisi kamera dan lamanya pose sebelum kontrol kembali |

### Urutan kerja lintas sistem

| Tahap | Potongan terkecil | Syarat maju |
|---|---|---|
| 1. Kendali | Jalan, pintu, aksi pancing, batal, sentuh | Satu input hanya satu akibat, termasuk setelah panel tertutup |
| 2. Warga | Bang Zul, bara dan tempat berteduh | Alasan bergerak terbaca dan ia tetap bisa ditemui |
| 3. Hubungan | Lyusha pulang lewat gerobak dengan dan tanpa saksi | Empat jalur pencarian lolos, tidak ada pengetahuan palsu |
| 4. Hutan | Satu serangan dalam dua fase | Pemain bisa menyebut tujuan yang berbeda dan peran teman |
| 5. Keseharian | Pelampung, sendok, satu meja | Jalur tanpa sendok utuh, pengembalian tidak ganda |
| 6. Kerja | Dua baris pesanan lalu dua bukti dalam urutan terbalik | Pemain bisa membedakan fakta dan dugaan |
| 7. Kegiatan | Satu lawan domino dan satu respons | Ada alasan kembali yang bisa diceritakan |
| 8. Integrasi | Jalur langsung vs banyak singgah sampai epilog | Akses, status benda, surat dan kepulangan sesuai pilihan |

Setelah **setiap** tahap, jalankan jalur tercepat tanpa kegiatan opsional dan satu jalur yang dibatalkan di tengah. Sebelum menyentuh kode cerita, cocokkan urutan kerja dengan keputusan terbaru. Tahap 8 khusus pengujian panjang, termasuk simpan sebelum kotak pos, pilih satu malam lagi bila tersedia, muat ulang, periksa siapa masih hadir dan lanjut sampai fajar. Bedakan konten yang benar-benar tersedia di build dari simulasi naskah.

### Lembar uji yang bisa disalin

Mulai dengan lima pemain baru sebagai pencarian masalah, bukan sampel statistik. Beri tiga orang urutan A lalu B dan dua orang B lalu A. Balik pembagian pada putaran berikutnya. Gunakan keadaan awal setara dan catat cuaca, perlengkapan serta hasil acak. Untuk kesan pertama, pisahkan peserta yang sudah tahu solusi. Penguji cukup berkata “Coba temani Pak Usman sebentar. Kamu boleh berhenti kapan pun.” Jangan menyebut tombol, jumlah tangkapan atau tanda yang ditunggu.

| Sesi / build / perangkat | Urutan dan kondisi | Aksi pertama, jeda, salah tekan | Bantuan dan pemulihan | Kutipan apa adanya | Hasil setelah kembali atau muat ulang |
|---|---|---|---|---|---|
| Belum diuji | — | — | — | — | — |

- **Laut** · Hitung lemparan, dini, terlambat, batal sengaja, aksi hilang dan hasil berhasil secara terpisah. Catat pilihan kembali sesudah kewajiban berakhir hanya bila aksi memang tersedia. Tanyakan apa yang diingat tentang Pak Usman.
- **Kota** · Catat siapa yang ditemui, urutan petunjuk, tujuan yang disangka aktif dan alasan warga mengetahui sesuatu. Keberhasilan langsung tanpa petunjuk tetap sah.
- **Hutan** · Catat kapan peserta menyebut tujuan baru tanpa dibantu. Pisahkan kesalahan membaca lawan dari kegagalan eksekusi.
- **Ambang kerja** · Usulkan 4 dari 5 dapat menjelaskan isyarat utama tanpa arahan. Laporkan per orang dan perangkat. Satu jalur wajib macet, simpanan rusak, bantuan tidak bisa dipakai atau kejadian terduplikasi menghentikan penerimaan. Selidiki juga satu peserta yang tertinggal.

### Penilaian 0–5 dari lampiran

| Dimensi | Bobot | Bukti untuk skor |
|---|---:|---|
| Responsivitas | 15 | Input diterima, kendali kembali saat diharapkan |
| Rasa kendali | 15 | Pemain bisa memperkirakan berat, jeda dan akibat gerak |
| Kedalaman | 10 | Pilihan berbeda masuk akal pada keadaan berbeda |
| Variasi | 10 | Pengulangan mengubah keputusan |
| Kejelasan umpan balik | 10 | Alasan berhasil atau gagal bisa dijelaskan |
| Integrasi dunia | 15 | Ada akibat yang dikenali di tempat atau orang lain |
| Kesesuaian narasi | 10 | Tindakan sesuai pengetahuan tokoh dan urutan kejadian |
| Aksesibilitas | 5 | Tersedia jalur yang dapat digunakan saat satu isyarat hilang |
| Keinginan mengulang | 5 | Pemain memilih kembali tanpa kewajiban |
| Stabilitas | 5 | Batal, transisi dan muat ulang konsisten |

0 berarti gagal total, 1 bisa lewat dengan banyak intervensi, 2 perlu petunjuk, 3 mandiri pada jalur biasa, 4 konsisten di kondisi berbeda, 5 konsisten termasuk kasus batas yang disepakati. Sertakan contoh observasi per nilai. Kosong berarti belum diuji. Untuk adegan sekali jalan, tandai dimensi yang memang tak relevan sebelum tes dan keluarkan bobotnya. Jangan mengeluarkan dimensi hanya karena belum diukur.

**Nilai = 100 × jumlah(bobot × skor) / (5 × jumlah bobot relevan).** Jika semua sepuluh dimensi bernilai 3, contoh hitungnya 60/100. Nilai aktual masih kosong. Bandingkan A dan B pada tujuan dan bobot sama. Bila skor naik tetapi pemain tak lagi mengingat Pak Usman, tinjau ulang tujuan sebelum memilih versi. Akses dan integritas simpanan tetap syarat kelulusan.

### Catatan keputusan untuk diskusi berikutnya

| Usul awal | Biaya relatif | Alasan membatalkan atau mengubah |
|---|---|---|
| Mulai dari saksi kepulangan Lyusha | Sedang, variasi dialog dan data save | Jika pemain tidak melihat reaksi, perbaiki posisi gerobak dalam lintasan pulang sebelum menulis lebih banyak |
| Verifikasi jarak pancing lalu uji riak | Rendah, satu lokasi | Bila jarak tersebut tidak dapat dicapai atau riak tertutup hujan, revisi sesuai rekaman |
| Uji sendok dalam versi lisan dahulu | Rendah, satu respons | Jika pemain berharap benar-benar menyerahkan benda, baru anggarkan status kepemilikan dan pengering |
| Uji arah pandang teman sebelum menambah aksi pedang | Sedang, dua fase dan retry | Bila tujuan sudah jelas dan masalahnya waktu, pindah ke pengukuran isyarat serangan |
| Tahan jadwal penuh, laut dalam dan stok seluruh warung | Tinggi, banyak ketergantungan | Buka kembali ketika ada pilihan bermakna yang tidak bisa diwakili keadaan lokal |

Untuk setiap revisi berikutnya, isi tanggal, build, masalah teramati, sumber, pilihan A dan B, biaya, empat pertanyaan tentang kesenangan mandiri, kehidupan Sebas, dampak pada orang lain dan emosi, lalu hasil uji serta alasan memilih atau menolak. Simpan keputusan inti cerita untuk persetujuan Sebas.
