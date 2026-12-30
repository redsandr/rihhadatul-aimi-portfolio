# Gerak, eksplorasi, motor dan kamera · Mengingat jalan pulang

Kajian 03 · [Induk mekanik](MECHANICS_MASTER.md) · [Kehidupan kota](NPC_DAN_KEHIDUPAN_KOTA.md) · [Pertarungan](PERTARUNGAN_DAN_PENDAMPING.md) · kode lokal d773153. Ada spoiler perjalanan ke hutan.

**Status.** Catatan ini memisahkan perilaku yang dibaca di kode, hasil simulasi terbatas dan usulan desain. Tidak ada perubahan pada game. Simulasi Node tidak menjalankan canvas, peta lengkap, masukan perangkat atau penyimpanan sungguhan.

## 1. Satu rute untuk menilai empat mekanik

Berangkat dari rumah, lewat gerobak, turun ke tepi laut lalu pulang melalui bangku dan motor. Pertama kali, pemain boleh memakai Follow. Pada perjalanan kembali, biarkan ia memilih jalan. Saat akhirnya membonceng teman menuju lampu terakhir, lihat apakah ia mengenali jalan yang sebelumnya hanya dilewati sambil mencari Lyusha.

| Pertanyaan untuk pemain | Yang perlu diamati | Jika gagal, periksa dahulu |
|---|---|---|
| “Di mana tadi kamu memutuskan belok?” | Pemain menyebut gerobak, bangku, lampu atau benda lain yang benar-benar tampak | Apakah penanda tempat terlihat **sebelum** belokan? |
| “Kenapa kamu berhenti di situ?” | Ia memilih melihat sesuatu, menunggu teman, atau justru tidak bisa bergerak | Rute, tabrakan dan objek penerima input |
| “Apa yang berubah ketika naik motor?” | Ia memilih jalur lebih lapang dan mengantisipasi tikungan | Ruang pandang, lebar kendaraan, bunyi dan arah roda |
| “Kalau ingin kembali, motornya ada di mana?” | Jawabannya cocok dengan posisi terakhir, termasuk setelah pindah lokasi | Catatan parkir, perubahan bab dan kondisi kendaraan |

**Urutan yang disarankan.** Pastikan aksi hanya terjadi setelah Sebas benar-benar tiba. Pisahkan niat menumpang motor dari niat memulai tantangan. Sesudah itu uji pandangan ke arah perjalanan. Menambah kecepatan sekarang akan mempersulit diagnosis ketiga hal tersebut.

## 2. Apa yang sebenarnya menggerakkan Sebas

[Konstanta dan tombol](../src/game/town/Town.js#L83), [penerimaan sentuhan](../src/game/town/Town.js#L318), [pembaruan gerak](../src/game/town/Town.js#L2194) dan [pengaruh permukaan](../src/game/town/ground.js#L20) memberi dasar berikut.

- Pada kondisi netral, jalan kaki 96 dan motor 215 satuan dunia per detik. Rasio sekitar 2,24. Arah dinormalisasi sehingga diagonal bebas tidak memperoleh bonus jarak. Saat terhalang, sumbu X diuji dahulu, lalu Y memakai posisi X terbaru. Uji sudut yang sama dari dua arah.
- Gerak mulai dengan pengali mendekati setengah dan mencapai penuh setelah kira-kira 1/7 detik input berkelanjutan. Saat tidak ada arah, push kembali nol. Berbalik langsung tanpa jeda tidak mengulang percepatan. Motor dan kaki memakai kurva dasar yang sama. rev menghaluskan bunyi dan putaran roda, sedangkan perpindahan mengikuti perhitungan speed.
- Animasi melangkah memakai jarak yang benar-benar ditempuh. Satu siklus jalan Sebas mengacu pada LOPE 38. Saat menabrak tembok, cek apakah kaki tetap tenang, kepala menghadap arah yang diminta dan bunyi langkah berhenti.
- Ketukan pada kanvas biasa langsung memanggil tap saat jari turun. Setelah lebih dari 0,28 detik menahan, arah mengikuti jari bila jaraknya lebih dari delapan satuan dan jalur otomatis dihentikan. Saat jari dilepas, tujuan ketuk yang sudah dibuat bisa tetap aktif bila belum masuk mode tahan.
- Naik motor memberi jeda hop 0,34 detik. Cek apakah pemain melihat gerakan naik selama jeda itu. Bila pose terhalang tombol, respons terasa lambat meski durasi animasinya benar.
- Di luar ruang, lumpur dan salju menggunakan penalti terbesar di antara keduanya. Genangan kemudian mengalikan kecepatan dengan 0,85 saat jalan, 0,68 saat naik motor, atau 0,90 saat motor memiliki grip. Dengan faktor lain netral, motor di genangan menjadi 146,2 atau 193,5 satuan per detik. Gunakan perubahan cipratan dan suara ban sebagai penjelasan.

### Uji jari yang berubah pikiran

Ketuk pintu dari jauh, lalu tahan dan geser ke jalan. Ulangi dari dekat dengan durasi 0,20, 0,28 dan 0,35 detik. Ketika dekat, tindakan pertama mungkin selesai sebelum pemain beralih ke mode tahan. Saat jauh, peralihan dapat membatalkan tujuan. Catat urutan pointerdown, pembentukan jalur, perubahan niat, aksi dan pointercancel. Cek juga jari kedua yang dilepas saat jari pertama masih bergerak.

**Usul bila salah masuk sering terjadi.** Biarkan langkah pertama merespons sejak jari turun. Untuk pintu dan tindakan yang memindahkan adegan, tunggu konfirmasi lepas singkat jika pemain sudah di ambang. Ketika niat berubah menjadi berjalan manual, batalkan hanya aksi tertunda milik sentuhan tersebut. Jangan menunda semua input termasuk gerakan atau tombol pertarungan. Bandingkan tingkat salah masuk dengan rasa lambat yang dilaporkan pemain.

## 3. Rute selesai belum tentu berarti sudah sampai

[search dan walkTo](../src/game/town/Town.js#L1981) menelusuri kisi berjarak enam satuan melalui empat arah, memilih titik terdekat yang dapat dicapai, lalu memotong tikungan yang bebas hambatan. Ini berguna ketika pemain mengetuk bagian meja yang padat. Risiko muncul ketika tujuan itu juga membawa perintah membuka pintu atau memakai benda.

Ada tiga jalur menuju fungsi lanjutan. walkTo memanggilnya segera bila jalur kosong. update memanggilnya ketika titik terakhir habis. Saat gerak kurang dari 20% langkah yang diminta dan akumulasi stuck melewati 0,5 detik, kode juga bisa memanggilnya jika tidak ada transisi tertunda. Penghitung itu diinisialisasi saat walkTo, jadi uji beberapa hambatan singkat yang terpisah. [Ketukan pintu](../src/game/town/Town.js#L2148) meneruskan ke pass, sedangkan [masuk manual](../src/game/town/Town.js#L2373) mempertimbangkan posisi, arah, jalur dan kendaraan.

### Hasil pengujian logika rute

Node menjalankan metode blocked, bumps, route, search, clear, walkTo dan pass dari Town.js pada bidang buatan 120 × 120. Dua penghalang mendatar membentuk celah di tengah. Posisi awal (60,12), tujuan (60,108). Tabel menunjukkan titik terakhir jalur, bukan hasil animasi karakter.

| Lebar bukaan | Jalan kaki | Motor |
|---:|---|---|
| 0 | Berhenti di (60,48) | Berhenti di (60,48) |
| 18 | Mencapai (60,108) | Berhenti di (60,48) |
| 36 | Mencapai (60,108) | Mencapai (60,108) |

Perbedaan mengikuti [setengah lebar tabrakan](../src/game/town/Town.js#L1943) sebesar 5 untuk kaki dan 14 untuk motor. Kaki memakai posisi dibulatkan saat cache aktif. Motor memeriksa posisi pecahan. Jangan menganggap bukaan tepat 28 aman di semua sudut. Posisi terhadap kisi dan arah masuk juga berpengaruh.

**Kasus jalur kosong.** Pada bidang yang sama, Sebas di (12,60), dinding vertikal penuh berpusat di x = 24 dengan lebar 12, tujuan (96,60). walkTo menghasilkan path null. Fungsi lanjutan yang memanggil pass untuk pintu tanpa kunci mencapai pengganti visit saat Sebas masih di (12,60). Simulasi ini membuktikan panggilan dapat diteruskan tanpa perpindahan. Belum terbukti ada pintu nyata dengan susunan yang sama. Pengganti visit tidak menjalankan pemeriksaan lanjutan atau perpindahan scene.

### Perbaikan yang paling kecil

| Jenis niat | Kapan boleh selesai | Jika gagal |
|---|---|---|
| Berjalan ke tanah | Titik terdekat boleh cukup | Berhenti normal |
| Masuk pintu | Masih di lokasi asal, berada di sisi masuk dan dekat ambang, syarat cerita masih berlaku | Hadapkan badan ke pintu, beri alasan jika terkunci. Jangan pindah dari balik dinding |
| Mengobrol | Warga masih hadir dan dapat dijangkau dari sisi pemain | Bila warga bergeser, perbarui tujuan sekali. Kalau ia sudah pergi, akhiri tanpa percakapan jarak jauh |
| Memakai benda | Benda masih ada, statusnya masih relevan dan jarak aksi benar | Jangan memberi barang, mengurangi stok atau menyelesaikan tugas |
| Perpindahan naskah | Ikuti pemicu adegan sendiri | Jangan memasang syarat jarak global pada semua visit karena ada perjalanan yang memang memakai transisi |

**Kasus pembanding wajib.** Tokoh yang sudah tepat di depan pintu bisa mendapat rute kosong dan tetap berhak masuk. Solusinya memeriksa posisi akhir sesuai aksi. Menghapus semua pemanggilan pada rute kosong akan merusak interaksi yang sah. Untuk ketukan pintu, target jalur adalah y pintu + 3, sementara jalan manual membandingkan dengan y + 2,5. Selaraskan titik tujuan dan daerah penerimaan sebelum memakai ulang pemeriksaan manual.

## 4. Kamera · Mengapa motor terasa berbeda

[aim](../src/game/town/Town.js#L3064) berpusat pada Sebas atau objek look, naik 26 satuan dari posisi kaki lalu mempertimbangkan inset antarmuka dan batas peta. [wholeCam](../src/game/town/Town.js#L3111) mengatur pembulatan relatif terhadap gerak tokoh untuk mencegah getaran antarpiksel. [loop](../src/game/town/Town.js#L3148) memakai penghalusan eksponensial dengan faktor 1 − exp(−7 × dt), sedangkan reduced memakai 1. Waktu langkah dibatasi maksimum 0,05 detik.

**Simulasi lurus satu detik.** Perhitungan mengulang rumus push dan kamera pada langkah waktu tetap, posisi awal kamera dan tokoh sama, tanpa batas, tanpa hambatan, tanpa proses naik motor, sebelum pembulatan piksel. Ini model numerik, bukan hasil pengukuran FPS game.

| Langkah per detik | Jarak jalan | Kamera tertinggal | Jarak motor | Kamera tertinggal |
|---:|---:|---:|---:|---:|
| 30 | 93,33 | 12,16 | 209,03 | 27,24 |
| 60 | 92,96 | 12,91 | 208,19 | 28,92 |
| 120 | 92,77 | 13,30 | 207,77 | 29,79 |

Pada contoh 60 langkah, motor kehilangan sekitar 16 satuan pandangan ke depan dibandingkan berjalan karena selisih posisi relatif kamera. Di dekat batas peta hasilnya berbeda. Jangan langsung mengubah zoom seluruh kota.

**Eksperimen A/B.** A memakai kamera sekarang. B memberi sasaran kamera tambahan maksimum 16 satuan ke arah mendatar setelah motor konsisten bergerak sekitar 0,2 detik. Besaran itu titik awal dari tabel. Pakai perpindahan aktual supaya kamera tidak melaju saat ban tertahan. Redakan ke nol ketika berhenti atau hendak turun. Ketika berbalik, lewati nol dahulu. Nonaktifkan tambahan pada reduced, cutscene, look, dialog dan saat kamera dibatasi ujung peta. Pertahankan pembulatan yang sudah ada.

**Uji layar sempit.** Dengan aim asli pada scene luar buatan, ukuran dunia tampak 320 × 240, css = 2, inset nol, kaki (620,440), target Y di luar street berubah dari 414 pada boxW 799 ke 380 pada 800. Untuk street, hasilnya 380 pada keduanya. Ini pengujian cabang rumus dengan dimensi lainnya dibekukan, bukan bukti lompatan identik saat resize nyata. Batas kaki street sendiri hanya sampai 417. Di perangkat, uji titik legal dekat air, pintu bawah, rotasi layar, panel obrolan dan kembali ke kontrol. Pastikan label tujuan serta kaki tetap tampak.

## 5. Eksplorasi · Belajar jalan tanpa kehilangan bantuan

[Denah jalan utama](../src/game/town/scenes.js#L271) menempatkan pintu arsip di x 184, rumah 544, gang 765, warung 928 dan flat 1400. Gunakan perbedaan bentuk, bunyi dan kegiatan sebagai pegangan. Dua tempat yang tampak jelas saat berjalan pelan bisa terasa sama ketika melaju melewatinya.

| Rute uji | Isyarat sebelum keputusan | Akibat setelah berbelok |
|---|---|---|
| Rumah ke gang | Papan, sela bangunan dan tangga terbaca dari dua arah | Motor tertahan sebelum tangga. Ada ruang turun dan jalan kembali ke kendaraan |
| Gerobak ke tepi laut | Arah motor, bangku dan ruang terbuka menghubungkan keterangan saksi | Pemain dapat tiba langsung tanpa bertanya kepada semua orang |
| Laut kembali ke rumah | Gunakan sisi belakang penanda yang sama. Uji ketika hujan mengubah kontras | Pemain mengenali posisi gerobak dari arah sebaliknya |
| Lampu terakhir ke hutan | Peta persiapan memperlihatkan satu penanda yang benar-benar dijumpai | Pemain mengambil keputusan jalan kaki dari keadaan jalur dan motor |

Pertahankan [aturan Follow](../ATURAN.md#L91). Menerima urusan tidak otomatis menyalakan titik emas. Satu urusan boleh diikuti, lalu berhenti ketika selesai. Saat pemain memilih berjalan sendiri, jangan diam-diam memindahkannya mendekati tempat tujuan. [travel](../src/game/town/Town.js#L1427) punya jalur transisi untuk jarak jauh. Bedakan penggunaan perjalanan yang disengaja dari tes navigasi manual.

**Rahasia kecil yang cocok untuk uji.** Pakai foto berjempol dari cerita Laila dan Nenek yang sudah memiliki interaksi di [town/benang.js](../src/game/town/benang.js#L861). Bandingkan apakah orang yang kembali dari laut melihatnya tanpa penanda tambahan. Jika dilewatkan, ubah kontras bingkai atau jarak berhenti yang nyaman. Jangan meletakkan temuan wajib di balik cerita sampingan.

## 6. Motor · Mengantar paket atau sekadar ingin pergi?

### Kondisi lokal yang perlu diputuskan

[Daftar alamat](../src/game/town/jobs.js#L85) berurutan dari arsip, warung, kotak pos, studio foto lalu flat. Jarak garis lurus antarpusat tujuan berturut-turut sekitar 744, 488, 765 dan 184 satuan. Total sekitar 2.181, setara 10,14 detik pada kecepatan penuh 215. Ini hanya skala jarak. Titik awal, radius penerimaan, penghalang, belok, permukaan dan percepatan belum masuk. Jangan menjadikan 10 detik target waktu selesai.

[Logika paket](../src/game/town/jobs.js#L235) memeriksa xp-on sampai xp-done. Dalam kondisi tersebut, naik motor ketika belum ada run memulainya. Waktu dasar 46 detik, tambahan 9 bila basah saat mulai, dan 12 setiap kali waktu habis lewat jalur gagal itu. Penerimaan memeriksa jarak kurang dari 40 sebelum memeriksa waktu negatif. Jika tujuan terakhir dicapai pada langkah waktu yang baru melewati nol, cabang tujuan mendapat prioritas.

**Hasil pengujian terisolasi.** Node menjalankan isi cabang paket dengan daftar alamat asli dan tiruan suara, efek, flag serta turun motor. Syarat misi luar dianggap sudah terpenuhi.

| Langkah | Hasil |
|---|---|
| Mulai kering di (600,300), dt 0,01 | Total 46, sisa 45,99 |
| Matikan bike.on dan pindahkan posisi uji ke (184,236) | Indeks maju dari 0 ke 1 dan waktu terus berkurang |
| Paksa sisa 0,001 jauh dari alamat kedua, dt 0,01 | Run kosong dan slack menjadi 12 |
| Naik ulang dalam keadaan basah sambil tetap di alamat pertama | Total 67 dan paket pertama langsung dihitung |

Belum diuji apakah alur antarmuka mengizinkan setiap kombinasi ini. Temuan utamanya adalah **naik motor menjadi pemicu mulai, tetapi tetap di atas motor tidak menjadi syarat menerima paket**. Ini bisa dipakai untuk pengantaran sampai teras. Perlu konsistensi antara tugas yang dijanjikan Fikri, tindakan yang dianggap sah dan cara timer dijelaskan.

### Redesign yang diusulkan

1. **Dengar tawaran.** Fikri menunjukkan alamat pertama. Pemain boleh menerima untuk nanti. Belum ada waktu berjalan.
2. **Pilih saat berangkat.** Ketika menyentuh motor yang tersedia, tawarkan berangkat biasa atau mulai paket bila tawaran sudah disimpan. Ingat pilihan untuk perjalanan itu saja. Saat motor tidak tersedia, beri alasan singkat tanpa memaksa pemain mencari motor yang ditinggal.
3. **Kenali alamat.** Uji dua tujuan dahulu. Arsip cukup dilewati pada sisi yang benar. Di warung, pilih berhenti di titik yang tidak menghalangi pintu dan beri kesempatan menyerahkan langsung. Saat percakapan wajib berjalan, hentikan hitungan. Jangan menghukum pemain yang perlu lebih lama membaca.
4. **Pilih jalan.** Pertahankan urutan sekarang sebagai versi A. Pada versi B, tawarkan memilih urutan dua pengiriman tengah setelah pemain memahami lokasinya. Ukur apakah pemain menimbang jalan atau hanya mengikuti penanda terdekat. Kalibrasi waktu terpisah karena urutan dapat memperpendek rute.
5. **Batal dan ulang.** Beri satu cara jelas menyimpan untuk nanti. Bedakan batal sukarela dari kehabisan waktu. Tentukan apakah paket yang telah diterima tetap tercatat sebelum membuat dialog penghuni. Pada prototipe pertama gunakan satu putaran utuh dan jangan memberi hadiah permanen per alamat. Uji keluar dari jalan utama karena street.begin mengosongkan run.
6. **Perubahan kecil pada kurir.** Sekali saja, di alamat yang memerlukan jeda, Fikri sudah siap melesat tetapi penerima masih menulis. Ia memilih menunggu. Beri pemain waktu memperhatikan kaki yang biasanya tidak diam. Jangan buka konflik ayah melalui selesainya satu balapan.

Alternatif untuk pemain yang ingin menjelajah adalah perjalanan tanpa batas waktu dengan alamat sama. Catat waktu pribadi hanya bila dipilih. Jika cerita mengakui keberhasilan mengantar, kedua mode memperoleh pengakuan itu. Belum ada keputusan menambah hadiah baru.

## 7. Motor yang ditinggal dan konsekuensi perjalanan

[PETA](../PETA.md#L189) menyebut motor Sebas dua tak berbahan bakar campuran, terpisah dari pekerjaan motor listrik di CV. Gang bertangga. Perlu pencatatan lokasi sebelum motor diperluas ke dermaga. Rancangan paket dan bahan bakar (catatan lokal `tambahan cerita.md`, baris 1313) membahas cabang persiapan yang lebih spesifik daripada catatan lama yang masih membuka penyebab mogok. Perlakukan sebagai versi kerja untuk diuji.

| Keadaan | Apa yang pemain lihat | Aksi yang tetap jujur |
|---|---|---|
| Sebelum berangkat | Indikasi sisa bahan bakar ketika menaiki motor dan perubahan sesudah perjalanan panjang | Paket boleh ditunda. Mengantar tidak otomatis mengisi penuh |
| Bahan bakar habis di jalur default | Mesin kehilangan tenaga, kendaraan diamankan dan posisi terakhir dicatat | Periksa peta lalu lanjut jalan. Bantuan Yusri mengikuti batas keberaniannya |
| Pemain betul-betul sudah mengisi, bila fitur tersedia | Motor mencapai batas lintasan yang bisa dikendarai | Parkir karena jalur fisik. Lewati dialog mogok dan bantuan bensin yang tidak relevan |
| Motor masih tertinggal | Tempat parkir rumah kosong dan catatan lokasi konsisten | Follow paket tidak mengarah ke rumah. Masih boleh bicara dengan Fikri dan berjalan |
| Kendaraan diambil kembali | Terlihat siapa membawa kembali atau ada penjelasan pendek yang tepat | Satu motor aktif. Tawaran paket dapat dibuka kembali tanpa timer lama |

**Jangan mencampur posisi pemain dan posisi kendaraan.** [ATURAN simpanan](../ATURAN.md#L41) mengecualikan saat mengendarai motor dari pencatatan tempat terakhir Sebas. Simpan posisi parkir yang sah, alasan kendaraan tidak tersedia dan status pemulihan bersama perubahan cerita terkait. Pada save lama, gunakan fase cerita yang bisa dibuktikan. Jika ambigu, jangan menggandakan motor atau memutar ulang bantuan. Uji pemuatan sebelum mogok, setelah parkir, setelah pulang dengan cara lain dan sesudah pengambilan kembali.

[Turun motor](../src/game/town/Town.js#L1770) mempertahankan posisi kendaraan lalu mencari ruang kaki dengan pergeseran vertikal 12 satuan yang berganti arah di y 400. Uji di 399, 400 dan 401 dari dua arah, dekat bangku dan batas air. Periksa juga Lyusha, teman yang ikut, dan akses menaiki kembali. Regresi penting dari [DAFTAR](../DAFTAR.md) adalah perawat yang menunggu di dekat pintu. Pastikan ia ikut ketika adegan membutuhkannya. Jika kendaraan cerita sedang tidak tersedia, cocokkan konteks adegan terlebih dahulu sebelum mengizinkan pengecualian.

## 8. Riset pembanding

- [Itay Keren, GDC · Scroll Back](https://www.gdcvault.com/play/1022244/Scroll-Back-The-Theory-and) membahas gerak kamera yang mulus dan tidak mengganggu perhatian. Materinya tentang permainan tampak samping. Untuk kota Sebas, uji pandangan mendatar pada motor dahulu karena pemain juga dapat bergerak ke kedalaman layar.
- [Adam Robinson-Yu, GDC · A Short Hike](https://www.gdcvault.com/play/1026613/Independent-Games-Summit-Crafting-A) membahas perancangan dunia terbuka skala kecil. Terapkan pada kemampuan mengenali rute yang sama dari arah pulang sebelum memperluas peta.
- [Ubisoft · The Crew Motorfest Accessibility Spotlight](https://news.ubisoft.com/en-gb/article/OUUpCEKxrkfv6I5sGAeWz/the-crew-motorfest-accessibility-spotlight) memberi konteks perancangan aksesibilitas berkendara sejak awal. Di sini pisahkan kemampuan membaca jalan, mengarahkan motor dan memenuhi batas waktu saat menguji.
- [Game Accessibility Guidelines · gerak kontrol dan kamera](https://gameaccessibilityguidelines.com/avoid-or-provide-option-to-disable-any-difference-between-controller-movement-and-camera-movement/) menyarankan opsi mematikan gerak kamera yang berbeda dari kendali. Pertahankan opsi mengikuti langsung tanpa ayunan tambahan.

Sumber luar memberi pertanyaan desain. Seluruh angka di kajian ini berasal dari proyek lokal, perhitungan atau parameter eksperimen yang ditandai. Belum ada pengukuran permainan pembanding secara langsung.

## 9. Lembar uji untuk build berikutnya

| ID | Percobaan | Bukti kelulusan |
|---|---|---|
| M01 | Sudah di depan pintu, terpisah tembok, jalan memutar, jalan buntu | Hanya posisi sah membuka pintu. Tidak ada aksi jarak jauh |
| M02 | Ketuk warga yang bergerak lalu ambil alih lewat keyboard | Tidak ada obrolan tertinggal atau tarikan kembali ke posisi lama |
| M03 | Tahan singkat, geser, sentuhan kedua, pembatalan sistem | Satu niat menghasilkan paling banyak satu aksi |
| M04 | Jalan diagonal di dua sisi sudut dan ulangi saat bermotor | Tidak menembus, tidak memanjat tangga dengan motor, kaki berhenti saat tertahan |
| M05 | Putar balik motor, turun di batas air, naik lagi dengan pendamping | Satu kendaraan, satu Lyusha, pendamping tidak tertinggal |
| M06 | Kamera biasa dan reduced di 30, 60 dan 120 fps bila tersedia | Ukur belokan terlewat, koreksi arah, getaran dan keluhan pemain |
| M07 | Layar 799 dan 800, rotasi, dialog dekat tepi, keluar dari interior | Pintu, kaki dan tujuan masih terbaca dan dapat disentuh |
| M08 | Follow mati, aktif, tugas selesai, lalu kembali lewat jalan lain | Tidak ada aktivasi otomatis berikutnya. Pemain bisa menyebut patokan |
| M09 | Tawaran disimpan lalu naik motor untuk perjalanan pribadi | Dalam versi usulan tidak ada timer sampai pemain memilih mulai |
| M10 | Pengiriman saat kering, basah, turun motor, batal, ulang dan tenggat tepat habis | Aturan serah terima serta waktu konsisten. Tidak ada hadiah ganda |
| M11 | Cabang habis bahan bakar dan cabang parkir sukarela dengan muat ulang | Dialog, motor, posisi, akses paket dan bantuan Yusri sesuai cabang |

Untuk setiap sesi catat build, ukuran layar, kontrol, cuaca, tujuan yang dimaksud, lokasi aktual saat aksi, alasan rute berakhir, waktu koreksi pertama, dan keterangan pemain. Jangan menghitung berhenti melihat warga sebagai salah arah. Gunakan [skala induk](MECHANICS_MASTER.md) setelah ada pengamatan manusia.

**Keputusan diskusi.** Mulai dari M01 dan M09 karena keduanya menyangkut apakah game menjalankan niat pemain. Setelah itu uji kamera motor di M06. Jika versi lama dan baru sama baiknya untuk melihat tikungan, pertahankan kamera lama. Investasikan waktu berikutnya pada keterbacaan tempat dan pilihan saat parkir.
