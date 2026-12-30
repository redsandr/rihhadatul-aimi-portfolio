# NPC dan kehidupan kota · Siapa yang tahu tentang ubin itu?

Kajian 01 untuk [MECHANICS_MASTER](MECHANICS_MASTER.md) · 30 Desember 2026 · kode lokal d773153. **Usulan untuk dibahas.** Nama orang di sini untuk penulis. Di layar, ikuti aturan perkenalan dan kepercayaan. Ada spoiler.

## 1. Pengalaman yang ingin diuji

Bayangkan pemain melewati jalan dekat pos. Kurir berlari. Tepat sebelum sebuah garis putih ia memperpendek langkah, melewatinya, lalu berlari lagi. Penjaga malam tidak berkata apa-apa. Seorang pemain berhenti karena ingat siapa yang mengecat garis itu. Pemain lain baru pertama kali melihatnya. Keduanya semestinya bisa menikmati momen tersebut.

Peristiwa jatuh, mengecat dan melambat **sudah ditulis dan dianimasikan** di [town/benang.js](../src/game/town/benang.js#L102). Yang ingin kita uji ialah **apa yang tertinggal pada lintasan biasa setelah adegan selesai**. Apakah pemain mengenali perubahan kebiasaan? Apakah orang yang hanya melihat garis boleh penasaran tanpa buku catatan langsung menceritakan jawabannya?

Prioritas pertama tetap kepulangan Lyusha lewat gerobak sesuai serah terima (catatan lokal `handoff Claude.md`) dan rancangan pembuka (catatan lokal `tambahan cerita.md`, baris 3597). Ubin memberi kasus pembanding yang murah karena tiga adegannya sudah ada. Gerobak menguji ingatan tentang pemain. Ubin menguji hubungan yang berkembang ketika pemain pergi. Keduanya perlu lulus sebelum pola ini disebarkan ke seluruh kota.

## 2. Audit fondasi yang sudah berjalan di kode

### Tiga lapisan waktu

| Pertanyaan | Sumber yang menjawab | Konsekuensi desain |
|---|---|---|
| Jam berapa menurut dunia cerita? | [weather.js](../src/game/town/weather.js), [BEDAH](../BEDAH.md) | Jam kota tertahan di 02.14. Perubahan cuaca bukan bukti kalender maju |
| Sudah berapa banyak kesempatan berlalu? | [pace.js](../src/game/pace.js#L10), [benang.js](../src/game/benang.js) | Pintu dan kejadian cerita punya penghitung berbeda. Berdiri lama tidak sama dengan memenuhi jeda kunjungan |
| Apa yang sedang dilihat pemain? | [routines.js](../src/game/town/routines.js#L76), [pairs.js](../src/game/town/pairs.js#L40), [rain.js](../src/game/town/rain.js) | Gerakan, berteduh dan lamanya pasangan berkunjung memiliki aturan sendiri. Jangan memaksa perpindahan besar di depan kamera |

**Koreksi pembacaan dokumen lama.** [PERTEMANAN](../PERTEMANAN.md) dan [ATURAN](../ATURAN.md#L112) menyoroti Bang Zul dan Kak Mutia. Itu masih cocok untuk daftar OWN. Waktu menuju kegiatan bersama dan hadiah mereka memakai pintu. Di jalur umum rested(), warga lain memakai jumlah kejadian cerita sejak since, dengan ambang 3 dan 4. Ada pengecualian saat posted atau belum punya catatan waktu. Namun [datang.js](../src/game/town/datang.js#L309) sudah memuat delapan inisiatif di lokasi dan [empat kunjungan rumah](../src/game/town/datang.js#L445). Jadi keberadaan adegan inisiatif dan cara menunggu sampai dekat perlu diaudit terpisah.

Untuk jalur umum, ready() memeriksa hadiah, belum pernah datang, minimal tiga pintu sejak pemberian yang tercatat, minimal tujuh sejak panggilan jika ada dan jeda dua sejak kedatangan sebelumnya. Syarat tempat, cuaca dan situasi tetap berlaku. Pemberian tanpa waktu pada save lama diberi patokan ketika arriving() berjalan. Bang Zul dan Mutia punya jalur khusus di [visitors.js](../src/game/town/visitors.js#L236). Jangan menyamakan semua ambang menjadi tiga pintu.

**Dampak untuk pemain santai.** Seseorang bisa banyak menjelajah, melihat kurir akrab dengan penjaga, tetapi belum bisa mengajak warga tertentu karena kejadian utama belum bertambah. Sebelum mengubah angka, tentukan apakah penundaan itu melindungi pengungkapan cerita atau hanya mengatur jarak. Pertahankan syarat pengetahuan pada yang pertama. Uji pintu atau kegiatan bermakna pada yang kedua.

### Ketika Sebas lewat pintu

Urutan panggilan di [Town.js](../src/game/town/Town.js#L1813) penting untuk mereproduksi masalah.

1. **meanwhile** dapat memajukan satu bagian kisah di tempat lain. Tidak menjalankan seluruh simulasi kota tiap frame.
2. **pairing** mengecek hubungan dan keberadaan pasangan lain. Kunjungan bisa dibuka lewat cerita mereka atau kepercayaan kedua pihak kepada Sebas, kecuali pasangan sea. Batas 120 pada t.time baru dipertimbangkan ulang di transisi yang tidak melibatkan mereka. Jangan menjanjikan mereka kembali tepat setelah 120 detik menunggu.
3. **homing** menentukan siapa yang boleh bergeser dari pos. [needed](../src/game/town/homes.js#L41) memeriksa antara lain perkenalan, tujuan, orang yang ditunggu, pasangan aktif dan topik baru. Keputusan ini mengatur rute rumah. Periksa juga lokasi riil dari pasangan yang sudah aktif.
4. **arriving** memilih kesempatan datang. Untuk HERE, kandidat pertama yang memenuhi syarat mendapat giliran. Di lokasi rumah, alur panggilan juga melibatkan visitors. Uji dua kandidat yang terus bersamaan sebelum menambahkan prioritas baru.

Ada dua arti “tetap di pos”. Warga yang dibutuhkan tidak semestinya pergi ke rumah, tetapi masih boleh bergerak beberapa langkah di sekitar pekerjaannya. Saat Follow menyala, ujung jalur harus menunjuk posisi yang benar-benar dapat diajak bicara. [ATURAN tentang rute](../ATURAN.md#L124) membedakan present() untuk keberadaan fisik dari around() untuk catatan. Jangan menyalin posisi dari buku ke sistem tabrakan.

## 3. Delapan cerita yang sudah menghubungkan warga

Peta berikut membandingkan [THREADS dan DONE](../src/game/benang.js), [jejak fisik](../src/game/town/benang.js#L861) dan [PAIRS](../src/game/town/pairs.js#L8). Kolom terakhir seluruhnya usulan. Selesainya tiga bagian membuat syarat close terpenuhi. Kapan pasangan benar-benar tampak masih bergantung pada keadaan kota.

| Kisah | Perubahan dan jejak yang ada | Pasangan yang bisa terbuka | Pertanyaan untuk kunjungan berikutnya |
|---|---|---|---|
| tile | Fikri jatuh, Pak Ramli mengecat garis, Fikri melambat | Fikri dan Bang Zul, break | Apa yang menghubungkan satu langkah pelan dengan akhirnya punya waktu berhenti di gerobak? |
| ride | Bang Zul dan Yusri berselisih, Pak Usman menengahi, karung arang tiba | Yusri dan Pak Usman, water | Bisakah keduanya berbagi pandangan ketika Yusri melihat arang, tanpa mengulang perselisihan? |
| tab | Hamdan mengecilkan radio, Naufal mencuci gelas, Hamdan membaca satu halaman | Naufal dan Hamdan, cups | Saat Naufal kembali, apakah Hamdan sengaja menyisakan tempat untuk halaman berikut? |
| bench | Koran menyangga bangku, Pak Usman mengikat kaki bangku, Nenek berbagi tempat | Pak Usman dan Nenek Salmah, sea | Apakah perubahan koran menjadi tali terbaca dari arah datang pemain? |
| goat | Eleven menggigit peta, Rosna membawa selimut, Dian menamai bintang | Rosna dan Dian, goats | Dapatkah pemain menemukan sudut yang tergigit tanpa penanda baru? |
| sit | Mutia meminta Ramli duduk, memberi perintah tertulis, akhirnya ia yang beristirahat | Mutia dan Ramli, round | Ketika Mutia datang lagi, apakah ia langsung diberi ruang atau disuruh bekerja lagi? |
| thumb | Laila memotret tangan Nenek, Nenek mengenali tangan ibunya, lalu memotret balik | Laila dan Nenek, album | Bisakah pemain mengaitkan jempol di sudut foto dengan pemotretnya? |
| late | Surat terlambat, laci bagi alamat yang hilang, satu surat akhirnya diterima | Pak Karim dan Wening, post | Apakah label laci muncul sesudah dibuat dan tidak pernah mendahului syarat pk? |

Dua sambungan pertama sengaja diperiksa karena pasangan akhir berbeda dari dua tokoh yang paling terlihat. Ini bisa memberi kesan jaringan pertemanan yang luas. Tanpa penghubung visual, pemain bisa mengira pertemuan berikutnya acak. Jangan langsung mengubah tabel pasangan. Coba satu gerakan penghubung dahulu.

## 4. Percobaan yang sudah dilakukan

**Metode.** Node menjalankan fungsi data asli dari benang.js dan pace.js. Untuk menghindari kebutuhan canvas, fungsi write, meanwhile dan catchesUp diambil dari sumber lokal dan dijalankan terpisah dengan objek kota tiruan. Mode play, hanya flag pro, lokasi home, partOf selalu false, penghitung pintu disetel berturut-turut 0 sampai 70. Tanpa panggilan gossip, percakapan, jalan kaki atau urutan pintu sungguhan. Semua kisah yang memenuhi syarat ikut bersaing. Pengujian ini sengaja menekan kasus terlewat. Angka berikut **bukan jadwal yang dialami pemain biasa**.

| Pintu simulasi | Bagian tile yang selesai | saw | owe | close untuk break |
|---:|---:|---|---|---|
| 12 | 1 | kosong | 0 | belum |
| 33 | 2 | kosong | 1 | belum |
| 54 | 3 | kosong | 2 | ya |

Penomoran owe mulai dari nol. Fikri boleh memiliki hubungan baru walau halaman Sebas belum memuat kisah mereka. Setelah 70 langkah uji, between untuk kurir masih kosong. Pemanggilan langsung catchesUp menghasilkan **20 catatan dari seluruh kota**, halaman kurir kemudian punya tiga bagian, dan panggilan kedua melaporkan hari tenang. Tombol buku sebenarnya mensyaratkan came-archivist. Uji ini melewati syarat tersebut dan tidak membuktikan 20 catatan tampil dalam satu layar.

Uji terpisah pada penghitung pintu 70 dengan went untuk cook dan nurse di 0 serta since untuk barista di 0, tanpa progres cerita tambahan, memberi hasil rested untuk evening **ya, ya, belum**. Ini memeriksa satu fungsi, bukan seluruh syarat undangan.

### Tiga risiko yang perlu dibedakan

- **Kabar tertimpa.** [meanwhile](../src/game/town/benang.js#L827) menyimpan satu indeks owe per kisah. Bagian berikut dapat menggantikannya. [gossip](../src/game/town/benang.js#L840) mencari pembawa kabar yang dikenal, terlihat dan berjarak kurang dari 84. Kabar lama belum tentu terdengar dari jalan. [Buku Wening](../src/game/town/datang.js#L634) tetap dapat menghitung bagian yang belum masuk saw. Menambah antrean semua kabar justru dapat membuat setiap kunjungan penuh interupsi.
- **Catatan mendahului pengalaman.** [begin](../src/game/town/benang.js#L803) mengisi saw sebelum generator memainkan tindakan penting. Pada bagian cat, garis punya pemeriksaan laid sendiri. Uji pergi segera setelah adegan mulai. Bila jurnal sudah tahu hasil ketika Sebas belum melihatnya, pindahkan pengakuan pengetahuan ke momen yang terlihat. Jangan putar ulang seluruh kejadian hanya karena pemain pergi.
- **Sumber kabar hilang.** Melihat langsung, mendengar dari warga dan membaca buku akhirnya masuk saw yang sama. [Notebook](../src/game/Notebook.jsx#L98) memakai between. Catatan umum tetap berguna. Namun kalimat seperti “aku melihatnya sendiri” perlu bukti lebih kuat.

## 5. Riset pembanding dan pilihan yang bisa dibatalkan

| Sumber | Prinsip yang relevan | Penerapan lokal dan batasnya |
|---|---|---|
| [Elan Ruskin, GDC · Rule Databases for Contextual Dialog](https://media.gdcvault.com/gdc2012/slides/Programming%20Track/Ruskin_Elan_DynamicDialog.pdf#page=49) | Kondisi dunia dapat dipakai untuk menyeleksi respons yang seluruh kriterianya terpenuhi | Mulai dari tabel kebenaran gerobak. Bila hanya ada empat hasil, cukup aturan kecil yang bisa diperiksa penulis |
| [Prom Week · Beyond Eliza, materi GDC](https://media.gdcvault.com/gdc2012/slides/Summit_AI/treanor_mike_beyond%20eliza%20constructing.pdf#page=11) | Pertimbangan sosial ikut menentukan pertukaran antartokoh | Uji apakah perselisihan memengaruhi cara menawarkan bantuan. Hindari angka cinta atau kebencian universal |
| [Ubisoft Toronto · Census](https://gdcvault.com/play/1027018/) | Sistem menghubungkan profil, simulasi dan peran karakter dalam permainan | Gunakan identitas yang sama ketika warga bekerja, bertamu dan hadir di adegan. Kota kecil punya tokoh bernama yang sudah ditulis tangan |
| [Wawancara pengembang Rain World](https://www.gamedeveloper.com/design/crafting-the-complex-chaotic-ecosystem-of-i-rain-world-i-) | Preferensi tempat mengarahkan perilaku makhluk | Batasi tujuan pada tempat yang masuk akal dan bisa dijangkau. Warga yang memegang adegan penting tetap dapat dicari |

Ini pembacaan materi desain. Usul dan kondisi uji di bawah berasal dari kebutuhan Sebas Works Late. Belum ada perbandingan langsung durasi atau frekuensi perilaku dengan permainan lain.

## 6. Prototipe pertama · Bang Zul dan Lyusha

**Situasi.** Pemain bisa langsung menuju kotak pos, bisa juga bertanya kepada penjual sate. Saat ia kembali, tangan penjual tetap punya pekerjaan. Satu tatapan ke bawah sudah cukup memberi kesempatan kepada pemain untuk berhenti. Jika ia terus berjalan, jangan tahan kamera atau buka dialog otomatis.

| Pernah ditanya | Penjual tahu Lyusha aman | Respons pertama yang layak | Contoh baris Inggris untuk diuji |
|---|---|---|---|
| Tidak | Tidak | Lanjutkan pelayanan seperti biasa | “Eating here?” |
| Ya | Belum | Tanya kabar hanya jika ada kesempatan bicara | “Any luck?” |
| Tidak | Melihat mereka kembali | Kenali kucing yang pernah mengambil sate jika memang menyaksikan kejadian itu | “Back for seconds?” |
| Ya | Melihat keduanya | Arahkan pandangan ke Lyusha, geser satu tusuk dari tepi | “Found her. Good. I’ll move these.” |

Jika hanya mendapat kabar lisan, jangan arahkan mata ke kucing yang tidak ada. Bila Lyusha sedang di rumah, jawaban singkat “Good. She’s home.” cocok setelah Sebas benar-benar mengatakannya. Jika tidak ada bukti sate diambil di hadapannya, hapus lelucon tentang porsi kedua. Pakai label penjual sate sampai nama boleh muncul. Jangan membuat ingatan baru ini sekaligus membuka cap percaya.

**Kapan warga dianggap melihat?** Untuk percobaan pertama gunakan pertemuan yang ditulis di depan gerobak dengan keduanya hadir dan jalur pandang tidak tertutup. Jangan menyimpulkan saksi hanya karena berada dalam scene street yang luas. Saat pemain melintas dengan motor, beri gestur jika masuk akal, simpan pertanyaan untuk interaksi berikut jika masih relevan. Bila kabar aman sudah diterima, hapus pertanyaan lama sebelum memilih dialog.

**Gangguan yang harus dihormati.** [manner.js](../src/game/town/manner.js#L19) memberi cook daftar jobs kosong. Jangan memberinya kegiatan jalan-jalan umum untuk menunjukkan kepedulian. Saat hujan, pakai gerak tangan di bawah terpal dalam jangkauan kerja. Saat ada pesanan, selesaikan penyerahan tepat sekali. Saat keadaan mendesak, tahan respons pilihan. Jika pemain pulang tanpa membeli, ia tetap bisa memberi kabar kepada Theresa. Pembukuan dan pembahasan menu tetap dua kesempatan berbeda.

**Biaya rendah sampai sedang.** Cari dulu penanda percakapan yang ada. Tambahkan hanya fakta yang belum dapat dibedakan, satu gerak kepala dan variasi pendek. Batal memperluas jika pemain mengira gerobak merupakan syarat menyelesaikan pencarian.

## 7. Prototipe kedua · Garis putih dan tempat berhenti

**Versi A** memakai tiga adegan sekarang. **Versi B** menambahkan satu perubahan sesudah bagian ketiga. Ketika lintasan normal Fikri benar-benar memotong ubin dari arah mana pun, perlambat satu langkah sebelum garis dan kembalikan kecepatannya setelah lewat. Jika paket sedang dibawa, pertahankan pegangan. Jangan membelokkan rutenya demi mempertontonkan animasi. Cegah gerakan berulang saat karakter berhenti tepat di tepi. Dahulukan navigasi, pendampingan dan adegan terarah.

**Jembatan ke gerobak.** Hanya jika kisah tile benar-benar lengkap dan pertemuan break terjadi, Bang Zul mulai menyodorkan bungkusan seperti biasa. Fikri justru menarik kursi sedikit dengan kaki. Bang Zul berhenti melipat, lalu mengambil piring. Sebas boleh lewat. Jangan mengurangi stok atau mengganti pilihan makan Sebas. Bila break terbuka lebih awal karena dua warga sudah percaya pada Sebas, pakai pertemuan biasa. Tidak ada dasar bagi mereka untuk menyebut ubin.

**Kapan catatan masuk?** Pada bagian mengecat, bedakan melihat penjaga berjongkok, melihat garis mengelilingi ubin, dan mendengar untuk siapa garis itu. Cukup pengamatan kedua untuk catatan faktual tentang garis. Penerima perhatian boleh disimpulkan pemain. Jika pemain pergi sebelum garis terlihat, biarkan keadaan jalan maju dan beri kesempatan mendengar kabar atau memeriksa garis setelah kembali. Memeriksa garis saja tidak membuktikan siapa yang mengecat.

**Cara memilih.** Tanyakan “Apa yang berubah di jalan?” lalu “Menurutmu kenapa kurir melakukannya?” Bila jawaban pertama gagal, periksa ukuran garis, arah kamera dan kecepatan lewat. Bila pemain melihat perubahan tetapi tidak tahu alasannya, uji satu kesempatan bertanya pada penjaga. Jangan langsung menambah narator.

## 8. Menjaga ingatan tanpa membanjiri pemain

Pertahankan satu kabar spontan terbaru per kisah untuk percobaan awal. Sediakan jalur melihat akibat langsung. Wening tetap memberi hal yang berharga, yakni kesempatan membaca urutan lengkap. Jika pemain melewatkan seluruh kisah, kabar terakhir harus bisa dimengerti sendiri. Misalnya, alih-alih hanya mengatakan “sekarang dia melambat”, sebut satu langkah pelan di garis putih dekat pos. Jangan mengarang saksi baru.

| Yang perlu dibedakan | Model minimal yang disarankan | Saat memuat save lama |
|---|---|---|
| Kejadian dunia | Tetap gunakan n, at dan syarat tiap kisah | Pertahankan progres dan jejak |
| Pengetahuan Sebas | Pertahankan saw sebagai daftar bagian yang diketahui. Tambah asal hanya saat dialog benar-benar memerlukannya | Asal tidak diketahui. Jangan ubah seluruh saw menjadi kesaksian langsung |
| Kabar spontan | Gunakan owe untuk kesempatan terbaru. Indeks nol valid | Jangan menghapus nilai 0 karena dianggap salah |
| Pengetahuan warga | Pisahkan ditanya, melihat, diberi tahu dan respons yang sudah diberikan untuk kasus gerobak | Tanpa bukti, sapaan netral. Jangan mundurkan pencarian |
| Arsip | Tampilkan judul per kisah dan jumlah bagian yang belum diketahui. Pilih satu kisah atau baca semua | Bagian lama yang telah diketahui tetap terbaca. Jangan aktifkan kembali kabar yang selesai |

**Perubahan yang saling bergantung.** Saat ini catchesUp langsung mengubah semua bagian tertinggal menjadi diketahui. Menambahkan layar daftar di atas fungsi itu saja akan menghabiskan catatan sebelum pemain memilih. Pisahkan daftar tanpa efek samping dari konfirmasi bagian yang benar-benar dibuka. Jika pemain membaca bagian pertama lalu menutup buku, bagian kedua dan ketiga masih tersedia. Bila kabar ketiga masih menunggu, membaca bagian pertama tidak boleh menghapusnya. Setelah membaca bagian ketiga, kabar yang sama tak perlu diputar. Uji simpan di antara dua halaman.

Alternatif murah adalah mempertahankan buku saat ini dan hanya menambah judul tiap kisah dalam hasil. Pilih itu jika peserta tidak kesulitan membaca banyak catatan. Versi pilihan per kisah berbiaya sedang karena menyentuh antarmuka, asal pengetahuan dan penyimpanan. Hindari ketergantungan baru dari town ke heard.js atau quests.js sesuai ATURAN.

## 9. Arah untuk empat belas warga

Pilih satu tanda yang terlihat untuk setiap orang. Kolom pertama mengacu pada [KARAKTER](../KARAKTER.md), [bonds.js](../src/game/bonds.js#L819) dan jalur kunjungan. Kolom lain adalah rancangan uji lanjutan, bukan daftar fitur yang wajib ditambah.

| Warga dan pijakan | Perubahan kecil yang bisa dirasakan | Kasus yang membatalkan respons |
|---|---|---|
| Bang Zul · duduk atau bungkus | Sambil menyapa ia menyiapkan alat yang biasa dipilih dan memberi waktu untuk berubah pikiran | Belum pernah memilih atau riwayat berimbang |
| Kak Mutia · payung dan hujan | Setelah ditolak, pada hujan lain ketuk singkat lalu beri jarak untuk jawaban | Situasi darurat atau pemain baru menolak pada hujan yang sama |
| Hamdan · cangkir kedua | Taruh di sisi meja yang tidak menutupi halaman Naufal | Meja sudah dipesan untuk adegan Sebastian |
| Fikri · menunggu di pintu | Tahan kaki yang biasa berlari sampai Sebas menjawab | Jangan mengambil piring yang sudah dikembalikan |
| Pak Ramli · ronda | Setelah menyediakan bangku, matikan senter saat Mutia beristirahat lalu arahkan ke tanah ketika pergi | Jangan menyinari orang yang sedang tidur atau menutupi bahaya |
| Pak Usman · joran kedua | Geser barang sedikit ketika Sebas datang lalu lanjut menatap laut | Saat tidak hadir, joran tidak boleh memulai perjalanan bersamanya |
| Nenek Salmah · lengan robek | Perhatikan jahitan pada pertemuan sesudah dibetulkan | Jangan menjahit ulang tanpa kerusakan baru |
| Yusri · menunggu di simpang | Posisikan motor menghadap arah pulang dan biarkan pemain menolak | Bukan kepulangan dari luar kota atau kendaraan sedang terikat adegan |
| Laila · foto | Jika benda di latar sudah ditemukan, biarkan pemain meninjau foto sebagai kenangan | Jangan memberi petunjuk barang yang sudah kembali |
| Naufal · pertanyaan di kertas | Hubungkan pertanyaan dengan bukti terakhir yang benar-benar dibuka | Pemain sengaja santai dan belum memulai penyelidikan |
| Wening · arsip | Satu pembatas pada kisah yang baru dibaca sebagian | Jangan membocorkan kejadian yang belum berlangsung |
| Rosna · Eleven | Setelah barang ditemukan, Eleven kembali tertarik pada kegiatan biasa | Hentikan petunjuk ketika target hilang atau pindah lokasi |
| Dian · perkiraan cuaca | Sebut perubahan awan yang bisa dicek pemain saat turun | Langit tujuan berbeda atau cuaca dikunci adegan |
| Pak Karim · balasan surat | Singgah di pintu orang yang memang boleh menerima kabar | Belum memenuhi pk, pengirim belum dikenal, atau akses ditutup cerita |

## 10. Urutan uji sebelum implementasi luas

| ID | Kondisi | Hasil yang dicari |
|---|---|---|
| G1 | Empat kombinasi saksi gerobak, lalu kembali dengan dan tanpa Lyusha | Tidak ada percakapan masa lalu yang dikarang atau pertanyaan yang sudah terjawab |
| G2 | Pesanan aktif, hujan, masuk dialog dan muat ulang sesudah penyerahan | Porsi tepat, gerakan tangan selesai dan jalur Theresa tersedia |
| U1 | Pergi saat cat baru dibuka, saat garis selesai, sesudah jawaban penjaga | Catatan sesuai informasi yang diperoleh. Garis tetap konsisten saat kembali |
| U2 | Buka break lewat kepercayaan sebelum tile lengkap, lalu lewat tile tanpa kepercayaan | Gestur lanjutan hanya sesudah prasyaratnya. Tokoh tidak muncul ganda |
| U3 | Berjalan, naik motor dan lewat dengan suara mati | Gerak bisa dikenali tanpa pemain dipaksa berhenti |
| W1 | Lewati dua bagian, dengar kabar terakhir, baca buku dua kali | Bagian yang tertinggal bisa dipulihkan. Tidak ada kabar atau catatan ganda |
| W2 | Save lama dengan saw, owe bernilai 0, tutup buku sebelum memilih | Tidak ada pengakuan saksi palsu atau pengetahuan baru akibat batal |
| R1 | Pak Usman memenuhi syarat water dan sea, lalu ditarget Follow | Satu tubuh, lokasi dapat dicapai, perjalanan tidak dimulai dengan pendamping kosong |
| R2 | Dua warga memenuhi syarat kunjungan bersamaan, pemain mengabaikan yang pertama | Kesempatan kedua tetap mungkin. Catat siapa terus tertunda dan berapa transisi yang benar-benar memenuhi syarat |
| R3 | Bang Zul dan Yusri sedang berselisih, lalu turun hujan | Periksa obrolan cuaca, sapaan dan pasangan. [Filter feud](../src/game/town/Town.js#L2996) perlu dicocokkan dengan jalur lain |
| R4 | Keluar saat darurat, sesudah surat dikirim dan menjelang fajar | Periksa terpisah kejadian latar, kunjungan dan percakapan. Jangan menganggap semua memakai pemeriksaan tenang yang sama |

Pakai [lembar uji induk](MECHANICS_MASTER.md). Tambahkan kolom siapa hadir, sumber pengetahuan, bagian yang terlihat saat pergi, lokasi Follow dan kondisi setelah kembali. Pisahkan sesi pertama dari pemain yang sudah tahu jawaban. Jangan menyebut ubin atau ingatan saat memberi instruksi.

**Keputusan yang aku sarankan untuk diskusi Sebas.** Pertahankan cerita warga yang tetap maju saat tidak dilihat. Uji dahulu satu kepulangan melalui gerobak dan satu lintasan Fikri setelah garis selesai. Jika peserta sudah menangkap maksudnya dari gerak, hentikan penambahan dialog. Jika masalah justru muncul ketika mereka membuka jurnal, prioritaskan waktu pencatatan dan cara membaca arsip. Tunda perubahan tempo seluruh warga sampai ada bukti pemain yang memilih berkeliling benar-benar tertahan di tahap pertemanan tertentu.
