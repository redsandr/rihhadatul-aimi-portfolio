# Pertarungan dan pendamping · Dua kali di depan pohon ek

Kajian 02 · [Induk mekanik](MECHANICS_MASTER.md) · [Kehidupan kota](NPC_DAN_KEHIDUPAN_KOTA.md) · kode lokal d773153. **Bahan diskusi, mengandung spoiler.** Perubahan di bawah adalah usul. Hasil pengujian terbatas pada fungsi dan rumus yang disebutkan. Belum ada pengukuran perangkat, rekaman pemain atau perubahan kode game.

## 1. Keputusan desain yang paling penting

Pada pertemuan pertama, Sebas memegang tongkat. Saat penunggang mengangkat senjata, ia perlu keluar dari bawahnya. Ketika penunggang melaju lurus, tongkat masih bisa menahan serangan. Bila Sebas justru memukul zirah dan tongkatnya patah, jawaban untuk ancaman berikutnya berubah. **Itulah pelajaran pertarungan paling berharga di hutan.** Pemain belajar membaca lawan sekaligus menilai apa yang masih bisa dilakukan dengan benda di tangannya.

Pada perjalanan pulang, kembalikan posisi yang terasa akrab. Pemain mengenali ancang-ancang yang sama, melihat batang ek di belakang Sebas, lalu sengaja bertahan di jalur lawan sedikit lebih lama sebelum menghindar. Ia tahu kapan harus pergi karena pernah lolos dari serangan ini. Kali ini ia juga memilih apa yang akan ditabrak lawan.

Ukur keberhasilan dengan tiga pertanyaan setelah bermain. “Apa yang berubah setelah tongkat patah?” “Kenapa kamu berdiri di situ?” “Apa yang temanmu lakukan sehingga kamu sempat bergerak?” Jawaban spesifik lebih berguna daripada sekadar menang.

Pegangan cerita ada di [BEDAH](../BEDAH.md), [aturan bahaya](../ATURAN.md), [temuan pemain bagian F](../DAFTAR.md) dan rancangan revamp (catatan lokal `tambahan cerita.md`). Penunggang dan Pak Karim orang berbeda. Ucapan minta tolong tidak boleh membuat pemain yakin ada orang yang harus dikeluarkan dari zirah. Pertahankan konsekuensi luka, perjalanan ke kemah dan kesempatan bantuan Theresa.

## 2. Audit singkat sebelum menambah fitur

| Area | Sudah ada | Prioritas pemeriksaan |
|---|---|---|
| Membaca serangan | [reads.js](../src/game/town/reads.js) memilih simbol, jenis respons dan tombol. Tipuan sengaja tidak bertanda | Apakah pemain menyadari perubahan setelah kehilangan tongkat? |
| Kendali | [Game.jsx](../src/game/Game.jsx#L636) menyediakan keyboard, aksi saat sentuhan turun, pelepasan dan pembatalan Block | Saat ibu jari berpindah, apakah guard benar-benar turun dan aksi berikut masuk sekali? |
| Duel pertama | [lesson.js](../src/game/town/lesson.js) sudah mempunyai tiga tujuan, petunjuk suara, lingkaran dan panah tepi layar | Jangan menumpuk penanda baru. Uji apakah mata pemain sempat beralih dari lawan ke jalan keluar |
| Musuh dan teman | [foes.js](../src/game/town/foes.js), [mates.js](../src/game/town/mates.js) dan [help.js](../src/game/town/help.js) memisahkan perilaku lawan dan pendamping | Saat banyak tubuh bertumpuk, apakah pemain tahu siapa yang menyerang siapa? |
| Tumbukan | [fight.js](../src/game/town/fight.js#L300) sudah membedakan tangkisan tepat, tahan biasa, pertahanan patah, jeda dan perlambatan | Uji dulu keterbacaan pada mode gerak dikurangi |
| Kalah | [wilds.js](../src/game/town/wilds.js#L781) memilih ulang, melanjutkan duel atau memanggil penyelamatan | Pastikan sumber pertolongan dan keadaan sesudahnya konsisten di setiap jalur |

Catatan DAFTAR menandai beberapa keluhan lama sebagai selesai, termasuk pendamping diam dan error setelah parry. Gunakan kembali kasus itu sebagai uji regresi. Jangan menganggap masalah lama masih aktif tanpa reproduksi.

## 3. Temuan prioritas tertinggi · Lingkaran bantuan dan hasil tombol berbeda

Saat Sebas kewalahan, teman bisa turun tangan. [needs dan now](../src/game/town/fight.js#L778) mengatur kesempatan, [helping](../src/game/town/fight.js#L832) menggerakkan teman dan memainkan bunyi, [gambar lingkaran](../src/game/town/fight.js#L1571) menunjukkan waktu. Tiga tanda itu perlu dibaca terpisah.

| Waktu sejak bantuan mulai | Yang terjadi menurut kode |
|---|---|
| Sebelum 0,24 detik | now mengabaikan input |
| Mulai 0,24 sampai sebelum jendela sukses | Input pertama yang valid langsung menyelesaikan kesempatan sebagai late, termasuk bila terlalu dini |
| 0,75 | Bunyi tap ketika waktu melewati titik ini. Gunakan sebagai tanda bersiap |
| Sekitar 0,88–1,22 | Warna lingkaran dalam berubah berdasarkan jarak waktu kurang dari 0,17 terhadap 1,05 |
| Sekitar 0,90–1,23 | Jendela berhasil pertama. Batas menggunakan perbandingan ketat |
| Sekitar 0,85–1,27 | Jendela berhasil sesudah gagal. Warna lingkaran masih mengikuti rumus semula |
| Mulai 1,05 | Radius lingkaran luar mencapai radius dalam dan berhenti mengecil. Setelah itu pemain mengandalkan perubahan warna dan hasil aksi |

### Hasil uji rumus lokal

Node mengevaluasi konstanta CLOSES, kondisi ready dan penetapan s.done yang diambil dari berkas asli. Waktu diberikan langsung, satu kesempatan baru per titik. Ini menguji predikat dan tidak menyimulasikan urutan input browser, waktu render atau kesempatan yang telanjur berakhir.

| Detik | Warna siap | Percobaan awal | Setelah gagal |
|---:|---|---|---|
| 0,860 | Tidak | Gagal | Berhasil |
| 0,890 | Ya | Gagal | Berhasil |
| 0,910 | Ya | Berhasil | Berhasil |
| 1,050 | Ya | Berhasil | Berhasil |
| 1,225 | Tidak | Berhasil | Berhasil |
| 1,250 | Tidak | Gagal | Berhasil |

Pada 0,890 detik warna siap sudah menyala meski input pertama dianggap gagal. Selisih awal sekitar 20 milidetik, setara 1,2 interval gambar pada 60 fps. Itu belum membuktikan setiap pemain melihat satu frame keliru. Besarnya dampak harus diperiksa di perangkat. Masalah yang mungkin lebih terasa ialah pemain menganggap bunyi pada 0,75 sebagai perintah menekan dan langsung menghabiskan kesempatan.

### Perubahan pertama yang kuusulkan

1. Hitung batas awal dan akhir sekali untuk setiap kesempatan. Gunakan hasil pemeriksaan yang sama untuk gambar dan putusan input. Pertahankan toleransi saat ini agar perbandingan tidak bercampur dengan perubahan kesulitan.
2. Saat jendela terbuka, tutup dua celah kecil pada garis lingkaran. Bentuk utuh dan warna muncul bersamaan. Saat gerak dikurangi, cukup tampilkan dua keadaan bentuk tanpa pembesaran mendadak.
3. Pisahkan alasan internal terlalu dini, terlalu lambat dan tidak menekan. Pada uji pertama simpan hasil untuk evaluasi saja. Jika pemain memang tidak paham, beri petunjuk singkat sesudah benturan, di luar dialog penting.
4. Jika banyak orang menekan tepat pada tap, bandingkan bunyi sekarang dengan bunyi pada awal jendela. Jangan sekaligus mengganti durasi, posisi teman dan tombol.
5. Uji opsi bantuan otomatis untuk pemain yang tidak dapat melakukan timing presisi. Jaga konsekuensi cerita dan akses akhir sama. Jangan anggap mode gerak dikurangi otomatis berarti pemain meminta pertarungan lebih mudah.

**Syarat lulus teknis.** Setiap sampel ketika bentuk siap terlihat harus diterima pada keadaan simulasi yang sama. Uji satu langkah sebelum, tepat pada dan sesudah kedua batas, sebelum dan sesudah kalah. Tekan dua tombol dalam satu kesempatan. Dampak dan kenaikan meter harus terjadi sekali. Uji juga saat tidak menekan sama sekali.

## 4. Bahasa pertarungan yang perlu dipahami pemain

| Aksi | Tombol | Keputusan yang dipelajari |
|---|---|---|
| Swing | Space atau E | Serangan biasa berantai. Jarak waktu antartekanan di bawah 0,62 detik menjaga urutan kombo jika aksi diterima |
| Strike | F | Pecahkan pelindung ketika sisi terlindung menghadap Sebas. Jangan samakan ikon retak dengan perintah parry |
| Block | C, tahan | Angkat lebih awal untuk bertahan atau tunggu sampai hampir kena untuk membalikkan momentum |
| Dodge | Q atau Shift | Pilih arah. Tanpa arah manual, kode mempertimbangkan jalur yang ada lalu posisi atau arah serang lawan |
| Focus | T | Gunakan untuk membaca ancaman yang datang bertumpuk jika tersedia. Jeda pemakaian 24 detik waktu pertarungan |
| Together | R | Panggil serangan bersama saat meter penuh di luar duel pertama |
| Eat dan Plaster | H dan G | Pilih kapan memulihkan diri jika persediaan tersedia. Pastikan memakai satu barang hanya sekali |

**Tiga simbol.** Perisai memberi tahu bahwa serangan dapat ditahan. Dua panah menyuruh keluar dari lintasan. Pelat retak menandai sisi terlindung yang bisa dibuka. [signOf](../src/game/town/reads.js#L19) menampilkan break hanya saat kondisi perlindungan, arah dan jarak kurang dari 84 terpenuhi di luar cabang ancang-ancang. Tipuan dapat sengaja tidak menampilkan simbol. Ketiadaan tanda juga bisa berarti ancang-ancang sudah lewat.

### Uji fungsi respons yang sudah dijalankan

Node mengimpor answerTo dan signOf. Lawan yang sama dijadikan f.boss dengan up = 1. bare diubah dari false ke true. Hasil tiap sel adalah respons dan simbol saat itu.

| Keadaan penunggang | Dengan alat | Tangan kosong |
|---|---|---|
| raise | Hindar, panah | Hindar, panah |
| wind | Tahan, perisai | Hindar, panah |
| dash | Tahan, tanpa simbol | Hindar, tanpa simbol |
| frost | Hindar, panah | Hindar, panah |

**Implikasi.** Saat melihat dash, pemain yang baru memindahkan pandangan dari tombol mungkin sudah melewatkan perintah. Coba pertahankan identitas serangan lewat arah badan dan jejak lintasan yang sudah ada. Jika gagal, uji jejak singkat bentuk terakhir yang memudar sebelum benturan. Jangan memperpanjang tanda untuk tipuan.

### Anggaran napas

- [Tahan biasa](../src/game/town/fight.js#L330) memakan 0,8 untuk serangan ringan atau 1,7 untuk berat. Brace mengalikan biaya dengan 0,65. Napas kurang mematahkan pertahanan selama 0,95 detik. Pukulan besar masih dapat melukai.
- Parry memakai ambang dasar 0,20 detik sejak mengangkat pertahanan, tambahan 0,05 jika pernah gagal dan 0,07 jika kit.timely aktif. Total maksimum di rumus ini 0,32. Arah hadap dan jenis ancaman tetap diperiksa. Parry memulihkan hingga satu napas dan memberi 18 meter, tahan biasa memberi 5.
- [Hindar](../src/game/town/fight.js#L1350) dapat menjadi langkah kecil seharga satu atau guling seharga dua. Ancaman besar atau permintaan kedua kurang dari 0,42 detik setelah langkah bisa memicu guling. Napas kurang menghasilkan gerak tersandung yang tidak melindungi.
- [Serangan biasa](../src/game/town/fight.js#L1278) mempertimbangkan istirahat, akhir kombo, perlengkapan dan dingin. Pengujian dua versi harus memakai keadaan tubuh dan cuaca sama.

**Contoh yang perlu divisualkan.** Dengan 1,5 napas, satu langkah kecil mungkin berhasil, guling besar gagal, dan tahan berat tanpa brace patah. Dengan brace, 1,7 × 0,65 = 1,105 sehingga tahan berat masih cukup. Jika tampilan membuat semua hasil itu tampak identik, uji penanda biaya pada aksi relevan sebelum mengubah pemulihan stamina.

## 5. Dua pertemuan, dua tujuan

### Pertama · Pulang dengan selamat

| Bagian | Pemicu yang tertulis di lesson.js | Perubahan kecil untuk diuji |
|---|---|---|
| Tetap berdiri | Lawan mendekat, mengangkat senjata selama 1,25 detik. Setelah serangan berakhir, HP tidak berkurang atau hitungan mencapai tiga | Beri ruang kosong di samping telapak Sebas. Jangan contohkan mundur lurus jika bahaya masih menutup jalurnya |
| Jaga jarak | Saat f.said setidaknya 3 dan dua serangan sudah lewat, atau waktu bagian ini melebihi 22 detik, tujuan berganti | Saat teman mencoba melukai zirah, perlihatkan pantulan dan langkah mundur. Pemain harus tahu mengapa bertahan cukup |
| Keluar | Masuk daerah tujuan dengan jarak berbobot vertikal 1,3 kurang dari 24 | Setelah kalimat tentang celah, uji putaran kepala teman ke jalur keluar. Pertahankan panah dan lingkaran yang sudah tersedia |

**Uji terisolasi.** Dengan lesson asli, HP awal 6 dan lawan dipindah dari raise ke rest sambil mengurangi satu HP per siklus, hasil bagian berturut-turut 0, 0, 1. Dengan f.said tetap 0, setelah 221 langkah 0,1 detik pada bagian kedua, tujuan menjadi celah. Memindahkan posisi uji tepat ke gap membuat tick mengembalikan true. Ini memverifikasi jalur cadangan fungsi. Benturan, animasi dan perjalanan sesudahnya belum diuji.

**Bedakan tiga pukulan dan tiga kekalahan.** Hitungan pertama milik pelajaran di dalam satu duel. Secara terpisah, cabang lose pada [wilds.js](../src/game/town/wilds.js#L781) memanggil escapes ketika s.fails sudah lebih dari satu pada saat kalah. Dengan awal nol dan kenaikan tiap ulang biasa, kekalahan ketiga mengantar cerita maju. Periksa kedua jalur menuju [escapes](../src/game/town/hutan.js#L179). Jangan memberikan pujian karena berhasil menghindar kepada pemain yang sebenarnya terus terkena pukulan.

### Kedua · Manfaatkan pohon ek

1. Selama ada kawanan, bantu pemain membaca ancaman terdekat. Hindari mengeluarkan penjelasan panjang ketika dua ancang-ancang aktif bersamaan.
2. Ketika penunggang tinggal sendiri, [kode petunjuk](../src/game/town/fight.js#L1222) sudah menunggu akumulasi lebih dari lima detik dalam keadaan stalk dengan syarat pendamping dan pohon terpenuhi. Bandingkan situasi saat teman bebas, jatuh atau tertahan. Jika pemain kehilangan petunjuk, beri satu tanda fisik pada kulit batang yang dapat dikenali dari jauh.
3. Saat penunggang bersiap, pemain memilih bergeser lebih awal demi aman atau bertahan di lintasan sampai arah terikat. Uji posisi tepat di depan ek, agak ke samping serta tanpa memancing lawan ke ek. Jangan membuat pohon menjadi syarat baru.
4. [Tabrakan](../src/game/town/fight.js#L472) di fase last memakai jarak vertikal dikali 1,2 dan radius 34 dari titik yang diatur di wilds.js. Saat berhasil, penunggang masuk reel selama 3,4 detik. Parry terhadap boss memberi 1,6 detik pada jalur biasa. Tunjukkan perbedaannya lewat senjata tertahan dan tubuh yang berusaha menarik lepas.
5. Periksa [panggilan dan akhir pertempuran](../src/game/town/hutan.js#L326). Pada HP penunggang di bawah 7, fight.js dapat memanggil aside. Pastikan petunjuk orang minta tolong tidak tenggelam oleh teriakan bantuan. Uji saat suara mati dan saat lawan menerima beberapa pukulan beruntun.

Jika kalah pada last ketika th-save belum aktif, boss dan teman yang disyaratkan tersedia, [rescue](../src/game/town/arcs.js#L175) memiliki jalur tersendiri. Catat kapan flag terpasang dan posisi ketika kontrol kembali. Uji ulang sesudah penyelamatan. Jangan menggandakan kunjungan Theresa atau menghapus luka yang masih diperlukan adegan berikut.

## 6. Teman yang membantu tanpa mengambil keputusan pemain

Ada tiga bentuk kerja sama. Pemain seharusnya bisa membedakannya dari apa yang dilakukan tubuh teman.

| Bentuk | Pemicu | Cara membuat sebab dan hasil terbaca |
|---|---|---|
| Pendamping aktif | Perilaku masing-masing selama pertarungan | Teman yang cepat bergerak dari sisi terbuka. Pelindung menempatkan badan di antara ancaman dan Sebas. Jangan arahkan semua efek ke pusat layar |
| Bantuan darurat, f.save | Sebas ditahan, terancam lebih dari satu lawan yang memenuhi syarat, atau terancam saat HP rendah atau pertahanan patah. Ada teman bebas, jeda terpenuhi dan bukan duel pertama | Tunjukkan gerakan menuju Sebas lalu satu tanda respons. Saat tepat, keduanya membalas. Saat meleset, teman tetap menahan ancaman dengan konsekuensi berbeda |
| Together, f.duo | Pemain meminta saat meter 100 dan fase memungkinkan | Beri tanda siapa yang merespons sebelum serangan dimulai. Jika dua teman tersedia, periksa pergantian rekan dan tujuan serang |

Saat bantuan darurat, kode menerima Swing, Strike, Block atau Call melalui jalur terkait. Antarmuka memberi penekanan pada Swing. Tombol Call di layar bisa nonaktif bila meter kurang dari 100. Ajarkan satu input konsisten dan uji tombol lain sebagai toleransi. Jangan menjadikan R satu-satunya petunjuk.

**Dampak kegagalan.** Hasil tepat memberi 25 meter, memulihkan hingga dua napas dan menetapkan jeda bantuan berikut 12 detik waktu pertarungan. Hasil meleset menetapkan 17 detik. Pada satu jalur, teman harus bertahan selama 0,9 detik, pada jalur lain ia jatuh 2,6 detik. Uji apakah pemain memahami mengapa pertolongan berikut belum datang. Jangan menambah hukuman hubungan.

**Serangan kelompok.** Periksa [hunt dan pincer](../src/game/town/fight.js#L544) dengan lawan dari sisi berlawanan. Catat target setiap ancang-ancang, bukan hanya jumlah musuh. Dua tanda yang mengarah ke orang berbeda tidak boleh keduanya memerintahkan pemain menghindar. Uji teknik sederhana, yaitu menonjolkan tanda yang benar-benar mengancam Sebas dan mempertahankan pose ancaman lain. Bila kematian masih sering datang dari luar kamera, periksa pembingkaian dahulu.

## 7. Rasa benturan dan aksesibilitas

Pada parry, jolt meminta jeda 0,12 detik. Tahan biasa meminta 0,04 atau 0,07. [tick](../src/game/town/fight.js#L951) memperbarui umur efek lebih dahulu, lalu berhenti selama stop tersisa. Artinya efek dapat menua saat tubuh diam. Parry biasa juga mengatur slow sebesar 0,3 dengan skala langkah 0,35. Pada reduced, jolt dilewati dan perlambatan parry tersebut menjadi nol.

**Risiko yang harus diukur.** Pemain yang mengurangi gerak mungkin mendapat lebih sedikit waktu nyata untuk mengenali kesempatan balasan meski batas logika sama. Rekam dua percobaan dengan input identik dan bandingkan waktu dari kontak ke pose berikut. Jika selisih memengaruhi keberhasilan, pisahkan pengaturan guncangan dari bantuan waktu. Jangan memaksa gerak kamera sebagai harga untuk mendapat toleransi.

### Pelajaran dari sumber luar

- [Mihir Sheth, materi GDC tentang combat God of War](https://media.gdcvault.com/gdc2019/presentations/Sheth_Mihir_EvolvingCombat.pdf#page=37) memisahkan lawan yang sedang agresif dari yang menunggu. Untuk adegan kawanan, periksa siapa yang perlu diperhatikan pemain pada saat tertentu sebelum mengurangi jumlah musuh.
- [Nine Sols, deskripsi pengembang](https://store.steampowered.com/app/1809540/Nine_Sols/) menempatkan defleksi sebagai pusat pertarungan. Pertanyaan lokal ialah apakah pemain dapat sengaja menunggu benturan ketika memegang alat yang tepat. Angka timing di dokumen ini seluruhnya dari kode Sebas.
- [Naughty Dog, rincian aksesibilitas pertarungan](https://blog.playstation.com/2020/06/09/the-last-of-us-part-ii-accessibility-features-detailed/) menunjukkan bagaimana bantuan dapat dipisahkan menurut hambatan pemain. Uji suara isyarat, kejelasan bentuk dan toleransi waktu secara terpisah.
- [Game Accessibility Guidelines, alternatif untuk timing presisi](https://gameaccessibilityguidelines.com/deadly-scramble-no-timer-mode/) mendukung percobaan bantuan yang tetap memungkinkan pemain mengikuti cerita ketika timing menjadi penghalang.

## 8. Rencana pengujian dan keputusan

Mulai dengan dua versi dan kondisi awal sama. A memakai kode saat ini. B hanya menyatukan isyarat lingkaran dengan hasil input. Tunda perubahan tempo serangan sampai penyebab gagal dapat dibedakan. Untuk percobaan berikutnya tetap gunakan versi terpilih sebagai pembanding.

| ID | Skenario | Bukti yang dibutuhkan |
|---|---|---|
| B01 | Bantuan pada enam titik waktu di bagian 3, lalu batas persis dan dua input serentak | Status visual dan keputusan sama, meter bertambah sekali |
| B02 | Pemain menekan saat bunyi, menunggu bentuk, atau diam | Bedakan terlalu cepat, terlambat dan tidak menekan |
| B03 | Serbuan lurus sebelum dan sesudah tongkat patah | Pemain mengganti respons dan dapat menjelaskan alasannya |
| B04 | Hadap depan, membelakangi, napas kurang, brace aktif | Kerusakan dan gerak kaki sesuai kondisi. Tahan biasa tidak terbaca sebagai parry |
| B05 | Sentuh Block, geser jari keluar, batalkan sentuhan, lalu hindar | Tidak ada guard tertinggal atau input ganda. Ulangi dengan keyboard |
| B06 | Dua serangan dari arah berlawanan, satu tipuan, dua teman | Pemain bisa menyebut ancaman untuk dirinya dan siapa yang membantu |
| B07 | Lolos tanpa terkena, terkena tiga pukulan, kalah tiga kali | Tujuan berubah di jalur yang benar. Tidak ada kemenangan palsu atau adegan kemah ganda |
| B08 | Menjebak di ek, parry biasa, teman tertahan saat petunjuk seharusnya muncul | Kesempatan berbeda bisa dikenali. Arah keluar tetap jelas |
| B09 | Kalah pada last sebelum dan sesudah th-save | Penyelamatan tidak berulang. Periksa posisi, luka dan persediaan |
| B10 | Mode reduced, tanpa audio, layar kecil, 30 dan 60 fps bila perangkat mendukung | Bentuk terbaca dan waktu respons diukur pada tiap kombinasi |
| B11 | Makan atau gunakan plester, kalah, ulang, simpan pada kesempatan berikut dan muat | Catat jumlah sebelum dan sesudah. Putuskan aturan konsumsi retry secara eksplisit bila hasilnya merugikan pemain |

Catat build, perangkat, input, fase, alat, napas, jumlah gagal, bantuan aktif, isyarat pertama yang dilihat, aksi yang diterima, hasil, dan penjelasan pemain. Untuk lima pemain baru, pakai empat dari lima dapat menjelaskan tujuan sebagai ambang diskusi awal. Satu ketidaksesuaian deterministik antara tanda siap dan rumus input tetap perlu diperbaiki meskipun semua peserta menang.

**Urutan yang kusarankan.** Pertama, satukan waktu bantuan dan uji batasnya. Kedua, pastikan patahnya tongkat terbaca. Ketiga, periksa siapa yang menjadi sasaran dalam kawanan dan apakah pemain memahami kegunaan pohon. Keempat, bandingkan mode gerak dikurangi. Baru pertimbangkan kombo tambahan jika pemain sudah menguasai keputusan dasar dan masih kekurangan pilihan.

**Pertanyaan desain yang tersisa.** Apakah bantuan teman sebaiknya tetap menghabiskan kesempatan saat pemain menekan terlalu awal? Usul awal mempertahankan satu tekanan pada mode biasa setelah isyarat diperbaiki. Bila banyak pemain masih tertipu bunyi persiapan, pindahkan bunyi lebih dahulu. Untuk bantuan waktu, uji tahan tombol sampai teman mencapai posisi agar ketepatan sepersekian detik tidak menjadi syarat menikmati kerja sama.
