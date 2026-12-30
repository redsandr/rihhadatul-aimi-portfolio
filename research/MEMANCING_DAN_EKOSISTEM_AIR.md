# Memancing dan ekosistem air · Tiga, lalu kita berhenti

Kajian 04 · [Induk mekanik](MECHANICS_MASTER.md) · [Kehidupan kota](NPC_DAN_KEHIDUPAN_KOTA.md) · [Gerak dan kamera](GERAK_EKSPLORASI_MOTOR_KAMERA.md) · kode lokal d773153. Ada spoiler pertemanan Pak Usman.

**Status.** Rancangan diskusi. Pengujian di bawah menjalankan bagian logika secara terpisah dan menghitung peluang. Belum ada uji manusia atau pengamatan build lewat layar. Dermaga, air payau, kolam dan penggunaan hasil adalah bahan rancangan [PETA](../PETA.md#L147). Kode game tidak berubah.

## 1. Apa yang seharusnya pemain pelajari di laut?

Sebas mendekati tembok laut karena ia tidak bisa diam. Pria di sana meminjamkan joran. Pada lemparan pertama, Sebas mungkin terlalu cepat menarik. Pada lemparan kedua ia memperhatikan pelampung. Sesudah tangkapan ketiga, pria itu masih duduk di tempatnya. Ketika kembali beberapa waktu kemudian, pemain mungkin sengaja berdiri di sebelahnya meski tidak ada target aktif.

**Keputusan utama yang kusarankan ialah memisahkan waktu bersama dari waktu berlatih.** Tiga hasil bersama Pak Usman punya akhir yang jelas. Bila pemain ingin terus berlatih, sediakan kesempatan melempar sendiri setelah kegiatan selesai. Jangan meminta pemain meninggalkan orang yang sedang bercerita demi mengejar ikan langka.

Ada detail yang harus dijaga dari [percakapan awal](../src/game/tales.js#L531) dan [pengakuan Pak Usman](../src/game/bonds.js#L319). Joran pinjaman punya kail. Joran yang dipegang Pak Usman sendiri tidak. Pemain bisa mendengar lelucon tentang kail lebih awal. Alasan ia duduk di tempat perahu dulu berangkat baru mendapat ruang ketika ia percaya. Jangan menjadikan jumlah ikan sebagai syarat baru untuk mengetahui alasan itu.

## 2. Apa yang dihitung game sekarang

| Kejadian | Jejak di kode | Batas saat memperluas |
|---|---|---|
| Misi pinjam joran | [jobs.js](../src/game/town/jobs.js#L92) dan [roads.js](../src/game/roads.js#L399) menyimpan fs-1 sampai fs-3. Sandal kiri, kaleng biskuit berisi benang, lalu ikan | Urutan mendukung cerita Sebas melepas ikan. Jangan menawarkan memasak ikan ini |
| Melapor kepada nelayan | fs menutup misi. [Tas](../src/game/bag.js#L367) mengenali pelampung ukiran. [Kit](../src/game/kit.js#L15) memberi pengali 1,35 saat efek aktif | Pelampung memperpendek penantian. Durasi kesempatan menarik tetap sama |
| Jalan bersama | [outing.js](../src/game/town/outing.js#L234) menambah trip.n untuk tiap hasil, termasuk duplikat. vars.fish hanya menambah indeks baru | Tiga hasil tidak harus tiga jenis baru. Tarikan kosong tidak memajukan hitungan |
| Selesai bersama | [together](../src/game/town/outing.js#L599) menyimpan rekor dan menangani with-fisher pada penyelesaian pertama | Bedakan pernah mendapat sesuatu dari pernah menyelesaikan sesi |
| Ia menyediakan joran kedua | [datang.js](../src/game/town/datang.js#L44) menempatkan mereka berdampingan. [Interaksi joran](../src/game/town/datang.js#L594) mengarah ke outing jika nelayan hadir dan syarat terpenuhi | Izin mengulang bersama belum sama dengan kemampuan memancing sendiri di semua air |
| Buku catatan | [Notebook.jsx](../src/game/Notebook.jsx#L184) membaca indeks dari FISH dan menampilkan temuan bersama | Jangan mengurutkan ulang array untuk tampilan. Simpanan lama merujuk nomor, bukan nama |

Ada dua sandal yang sengaja berpasangan. Yang kiri dari misi awal, yang kanan dari daftar perjalanan. Ada juga ikan besar yang terlepas dan tetap dihitung. Jadi angka 12 berarti **dua belas pengalaman yang bisa diingat bersama**. Membaca semua entri sebagai persediaan akan menciptakan ikan yang tidak pernah dibawa pulang.

## 3. Audit teknis dan hasil uji

### A. Seberapa lama pemain benar-benar menunggu?

Saat melempar, [jobs.js](../src/game/town/jobs.js#L365) memilih angka acak dari 1,8 hingga kurang dari 4,4 detik. Angka itu dikalikan [bite(t)](../src/game/town/ground.js#L26). Faktor dasarnya 0,5 bila wetness aktif, selain itu 1. Bagi dengan efek perlengkapan, lalu kalikan dengan 1 − 0,35 × soak + 0,9 × parch. [Town.wetness](../src/game/town/Town.js#L446) membaca tingkat cuaca luar. soak dan parch menyimpan dampak basah dan kering lebih lama.

Hasil evaluasi fungsi asli dengan masukan terkendali, dalam detik. Kolom atas adalah batas terbuka. Rata-rata memakai nilai tengah distribusi seragam. Ini waktu sampai gigitan, belum termasuk respons dan jeda percakapan.

| Kondisi uji | Minimum | Rata-rata | Batas atas |
|---|---:|---:|---:|
| Netral, tanpa bonus | 1,800 | 3,100 | 4,400 |
| Basah, soak dan parch nol | 0,900 | 1,550 | 2,200 |
| Setelah hujan, soak 1, wetness nol | 1,170 | 2,015 | 2,860 |
| Sangat kering, parch 1 | 3,420 | 5,890 | 8,360 |
| Netral, pelampung aktif | 1,333 | 2,296 | 3,259 |
| Basah, soak 1, pelampung aktif | 0,433 | 0,746 | 1,059 |

Dua pemain yang sama-sama mengetuk dua kali dapat mengalami hasil bertolak belakang. Pada kondisi tercepat, ketukan kedua setelah setengah detik bisa berhasil. Pada keadaan sangat kering, mereka mungkin mengira permainan macet. Pertahankan waktu gigitan yang sudah dipilih ketika cuaca berubah di tengah lemparan. Jangan menambah pengali gerimis kedua. Uji gerak kecil senar saat menunggu lama, tanpa menggunakan tanda yang sama dengan gigitan.

### B. Tiga hasil bisa terlewati saat jeda

Sesudah satu hasil, generator meminta pemain diam, mengosongkan trip.aim lalu menunggu tiga detik sebelum respons nelayan. Sementara itu, properti line masih bisa ditawarkan selama trip.fish tersedia. Fungsi trip.fish menambah penghitung tanpa memeriksa batas tiga atau fase jeda.

**Uji terisolasi dengan Node.** Jalankan cabang line.act, line.gone, pembaruan s.fish, bite dan generator fisher dari berkas lokal. Status fs-3 sudah aktif sehingga jalur misi awal tertutup. Posisi tetap (230,412), wetness 1, soak 1, parch 0, efek 1,35. Ambil nilai acak nol dan entri baru pertama supaya hasil dapat diulang. Tirukan tell dengan menyimpan pasangan angka. Tidak ada canvas, panel, atau pengatur input Game.jsx.

1. Lempar pada detik 0, 0,70, 1,40 dan 2,10. Tarik pada 0,55, 1,25, 1,95 dan 2,65. Bulatkan ke langkah simulasi terdekat. Periksa apakah line masih tersedia sebelum tiap aksi.
2. Pada keberhasilan pertama, lanjutkan generator sampai ia meminta jeda tiga detik. Selama jeda, teruskan pembaruan tali. Periksa keadaan setelah tiga detik sejak lemparan pertama.
3. Gunakan pembanding dengan satu ketuk setiap 0,30 detik. Dalam kondisi yang sama, semua tarikan pembanding terlalu dini.

| Langkah per detik | Awal jeda | Nilai petunjuk | trip.n | Temuan unik |
|---:|---:|---|---:|---:|
| 30 | 0,567 | 1/3 | 4 | 4 |
| 60 | 0,550 | 1/3 | 4 | 4 |
| 120 | 0,550 | 1/3 | 4 | 4 |

Ini menunjukkan celah pada logika yang diuji. Belum diketahui apakah pembatas input lain memungkinkan seluruh urutan tersebut saat bermain. Tidak ada alasan menyimpulkan semua sesi hujan menghasilkan empat tangkapan.

**Pilihan A, jeda wajib.** Kunci lempar ulang sampai jeda selesai. Paling dekat dengan naskah, tetapi tombol yang diam tiga detik bisa disangka rusak. Tampilkan Sebas menggulung tali, nelayan menggeser ember dan aksi berhenti tetap tersedia.

**Pilihan B, jeda boleh dipersingkat.** Setelah hasil pertama atau kedua, satu tindakan sadar dapat menyelesaikan jeda setelah gerak tangan berakhir. Lepaskan tombol sebelum lempar berikutnya. Pada hasil ketiga, langsung tutup akses lempar dan biarkan percakapan selesai. Uji A dahulu karena mengubah lebih sedikit aturan.

Keduanya membutuhkan satu aturan bersama. Terima tangkapan hanya saat benar-benar menunggu tarikan dalam sesi yang masih aktif, batasi hasil sampai tiga, perbarui hitungan pada saat yang sama dan cegah perpindahan ke jalur fs selama jeda. Menghapus trip.fish saja berisiko membuka kembali jalur misi bila flag keduanya bertumpuk. Akhiri sesi melalui penutup yang sudah menangani rekor dan pertemanan.

### C. Tali masih terlihat, tetapi tombol tarik hilang

[Penawaran aksi](../src/game/town/Town.js#L2378) mengharuskan jarak kurang dari 22 untuk line. [Pembaruan tali](../src/game/town/jobs.js#L219) membatalkan bila jarak lebih dari 26. Dalam uji posisi x = 230 − jarak dan y = 412, hasilnya sebagai berikut.

| Jarak | Tali sesudah pembaruan | Memenuhi syarat jarak tombol |
|---:|---|---|
| 21 | Aktif | Ya |
| 22, 24, 26 | Aktif | Tidak |
| 27 | Lepas | Tidak |

Uji ini menjalankan pembaruan tali dan membandingkan syarat jarak. Belum memeriksa tabrakan di peta atau seluruh pemilihan aksi. Coba di build dengan mulai dari sisi kiri dan kanan. Selagi tali aktif, usulkan mempertahankan hak menarik sampai batas lepas. Sesudah melewati batas, batalkan sekali. Tombol yang semula untuk menarik jangan sekaligus memulai percakapan dengan warga terdekat.

### D. Kapan pelampung memberi tahu pemain?

[Grafik pelampung](../src/game/town/jobs.js#L285) bergoyang dengan amplitudo 1,2 satuan lalu turun 4. Titik merah digambar 4 × 4 satuan. Saat gigitan terdeteksi, ada plop dan perubahan label. Waktu uji dengan ambang 1,8 menunjukkan belum ada gigitan tepat 1,80, sudah aktif pada 1,81, masih aktif pada 3,30 dan tali hilang pada 3,31. Ini sampel kondisi batas. Waktu yang benar-benar terlihat bergantung pembaruan layar.

**Usul visual.** Tetap gunakan warna lama. Saat gigitan sah, buat riak pecah dari titik pelampung dan senar berubah dari melengkung ke tegang. Saat hujan, riak cuaca tidak boleh menegangkan senar. Pada mode gerak dikurangi, ganti riak dengan garis tepi tetap dan kata kerja tarik. Sediakan opsi santai yang menahan kondisi siap sampai pemain menarik atau memilih pergi. Jangan kurangi hasil atau akses dialog karena bantuan aktif.

## 4. Berapa lama koleksi bertahan?

Pada tiap hasil, selama masih ada yang baru, kode memilih dari kelompok baru dengan peluang 75%. Sisa 25% memilih dari semua 12 entri. Jika k temuan sudah dikenal, peluang bertambah satu ialah 1 − k/48 selama k < 12. Saat lengkap, peluang bertambah nol. Pada 11 temuan pun kesempatan memperoleh yang terakhir masih 77,08%.

Perhitungan berikut memulai koleksi kosong. Pada tiap langkah, pecah peluang berada di k menjadi tetap di k atau pindah ke k + 1 menurut rumus tadi. Angka ini hasil perhitungan distribusi, bukan survei. Asumsinya tepat tiga hasil per sesi, undian independen, tanpa pembatalan dan tanpa celah keempat.

| Sesi selesai | Hasil | Rata-rata temuan unik | Peluang koleksi lengkap |
|---:|---:|---:|---:|
| 1 | 3 | 2,94 | 0% |
| 2 | 6 | 5,70 | 0% |
| 3 | 9 | 8,29 | 0% |
| 4 | 12 | 10,72 | 22,31% |
| 5 | 15 | 11,87 | 89,85% |
| 6 | 18 | 11,99 | 99,53% |

**Implikasi untuk desain.** Pada sesi keenam hampir semua kemungkinan sudah menghasilkan buku lengkap. Jangan mengecilkan peluang terakhir hanya untuk mempertahankan pemain. Sesudah lengkap, tanyakan apakah ia mau duduk lagi, menyambung cerita di warung, atau mencoba air yang berbeda. Sediakan cara melihat catatan tanpa terus menampilkan penghitung ketika pemain sedang ingin diam.

## 5. Empat air, empat keputusan

[PETA](../PETA.md#L147) sudah membedakan air berdasarkan cara bermain. Pertahankan satu kata kerja utama untuk memulai, satu untuk bereaksi dan satu cara batal. Bedakan apa yang harus diperhatikan pemain. Nama hewan mengikuti rancangan dunia permainan. Angka prototipe berikut adalah usul dan tidak menggambarkan perilaku biologis nyata.

### Tembok laut · Kapan harus menarik?

**Tindakan.** Berdiri, lempar, lihat pelampung dan tarik sekali. Tidak perlu memilih umpan saat pertama belajar. Ketika pemain menarik dini, biarkan cipratan kecil menunjukkan kail keluar kosong. Kalau terlambat, biarkan riak menjauh. Teks humor singkat cukup pada kegagalan pertama.

**Hubungan.** Setelah hasil pertama, nelayan menggeser ember sedikit agar Sebas punya ruang. Setelah hasil kedua ia kembali melihat air. Setelah hasil ketiga, ia yang selesai lebih dahulu. Gunakan [karakter Pak Usman](../KARAKTER.md#L100) yang tidak menunjuk atau melambai. Jangan membuatnya mengulang tutorial setiap kali umpan lepas.

**Uji.** Setelah satu kegagalan, tanyakan apa bedanya menunggu dan kehilangan umpan. Jika peserta melihat tombol sepanjang waktu, perbaiki keterbacaan di air sebelum menambah kedalaman mekanik.

### Ujung dermaga · Kapan memberi kelonggaran?

**Tindakan.** Setelah gigitan, tahan untuk menggulung ketika batang joran cukup lurus. Lepaskan ketika lengkungan tajam dan senar bergetar. Mulai dari dua tarikan panjang dengan satu saat melepas di antaranya. Pemain yang tidak nyaman menahan tombol boleh memakai ketuk untuk berganti antara menggulung dan mengendurkan.

**Gagal ringan.** Satu kesalahan mengembalikan sebagian jarak. Tampilkan benda yang semakin dekat agar pemain mengerti apa yang hilang. Hindari mengulang penantian panjang sesudah kesalahan pertama. Saat pemain memilih melepas, tampilkan ikan menjauh dan catat sebagai dilepas bila memang sudah dikenali.

**Kapan layak dibuat.** Baru setelah dermaga dapat dimasuki dengan aman dan penguji tembok laut ingin keputusan lain selama menarik. Sebelum menggambar area baru, pakai ruang uji kecil dengan dua pose joran dan satu bayangan.

### Bawah dermaga · Di mana menjatuhkan umpan?

**Tindakan.** Pilih antara sisi tiang terlindung dan aliran terbuka. Serpihan daun menunjukkan arah arus. Umpan yang dilepas sedikit sebelum celah akan melewati sisi tiang. Ketika ada sentakan, respons tetap satu tarik. Udang, kepiting atau belut dapat memberi variasi arah. Jangan memperpendek jendela respons hanya karena rancangan menyebut air ini cepat.

**Pemulihan.** Bila umpan hanyut, tampilkan lintasan terakhir selama sesaat. Pada mode bantuan, pilih salah satu dari dua titik lewat tombol. Uji apakah peserta memindahkan posisi lempar pada percobaan berikutnya atau sekadar menekan lebih cepat.

### Kolam hutan · Kapan membiarkan air tenang?

**Tindakan.** Sebas berhenti di batas air. Riak langkah mereda dan bayangan kembali mendekat. Uji dua detik diam sebagai titik awal. Gerakan kamera, membuka jurnal atau gerak otomatis pendamping tidak boleh mereset proses. Sediakan perintah duduk bagi pemain yang kesulitan menjaga arah input tetap netral.

**Hasil kosong yang jujur.** Setelah satu siklus tanpa ikan, biarkan pemain melihat dasar kolam, mendengar sekitar dan memilih pergi. Jangan mengunci bukti, makanan cerita atau jalan pulang di sini. Ikuti rancangan fase aman (catatan lokal `tambahan cerita.md`, baris 1307). Kolam tidak ditawarkan saat mencari obat atau ketika jalur masih dipakai musuh aktif.

## 6. Ekosistem air yang dapat dibaca pemain

Mulai dari hubungan sederhana antara tempat, cuaca, perilaku dan orang yang hadir. Tunda simulasi populasi sampai ada keputusan pemain yang benar-benar membutuhkan stok ikan berubah.

| Keadaan | Tanda sebelum melempar | Perubahan yang disarankan | Batas |
|---|---|---|---|
| Mendung | Bayangan pendek mendekati sisi tembok | Persiapan visual menjelang perubahan cuaca | Jangan janjikan hasil langka |
| Hujan | Permukaan ramai, senar tetap terbaca | Gunakan rumus waktu yang sudah ada | Tidak ada bonus hujan tambahan |
| Setelah hujan | Genangan masih tampak | Pengaruh soak memudar bersama tanah | Jangan reset air hanya karena berganti panel |
| Panas dan kering | Pantulan terang, sedikit gerak permukaan | Beri tanda bahwa menunggu bisa lebih lama | Selalu boleh berhenti |
| Angin di dermaga | Tali tambat dan daun mengarah sama | Geser sasaran di air payau bila arah terbaca | Jangan memindah sasaran pertama di tutorial |
| Badai | Papan akses dan perahu diikat | Tutup akses dermaga sesuai PETA | Selesaikan keadaan tali aktif secara aman dan jaga hasil yang sudah diterima |

**Potensi benturan cuaca.** [Misi awal](../src/game/town/jobs.js#L155) dan perjalanan Pak Usman sudah punya aturan lokal yang mengganti badai dengan hujan dalam kondisi tertentu. Pertahankan perlindungan di jalan utama untuk jalur lama. Sebelum mengizinkan perjalanan lintas lokasi, bedakan cuaca dunia, akses dermaga dan keadaan sesi. Jangan menghapus badai di seluruh kota hanya karena pemain membawa joran.

**Jika kelak perlu variasi hasil**, pertahankan dua belas entri lama khusus tembok laut. Beri lokasi baru daftar dan identitas stabil tersendiri. Perlihatkan tanda sebelum memilih tempat. Contohnya, arus dekat tiang membawa serpihan dan sesekali ada gerak menyamping. Uji apakah pemain bisa menduga tempat yang tepat setelah dua kunjungan. Jika tidak, perjelas tanda sebelum menambah kemungkinan undian.

## 7. Ke mana hasilnya pergi?

| Hasil | Perlakuan | Uji konsistensi |
|---|---|---|
| Ikan misi awal | Dilepas sesuai naskah | Tidak muncul sebagai stok setelah pelampung diterima |
| Ikan besar yang lolos | Masuk kenangan bersama | Tidak dapat dimasak atau diberikan |
| Temuan lama dalam buku | Riwayat pengalaman | Save lama tidak menghasilkan barang baru |
| Sendok teh | Usul awal berupa cerita yang dapat disampaikan ke Hamdan | Jika hanya bercerita, jangan gambarkan serah terima barang |
| Ikan yang benar-benar disimpan pada sesi bebas mendatang | Satu pilihan antara dilepas atau dibawa | Bila dilepas tidak masuk tas. Bila disimpan, satu hasil hanya punya satu pemilik |
| Hasil yang dimasak | Bang Zul dapat memanggang ketika senggang dan pemain setuju | Kurangi stok sekali pada penyerahan yang berhasil. Batal tidak memakan stok |

**Lyusha.** [Bag.jsx](../src/game/Bag.jsx#L17) menyebut fishmeal sebagai bakso ikan dari Lyusha. [town/lyusha.js](../src/game/town/lyusha.js#L404) memberikannya dan [fight.js](../src/game/town/fight.js#L35) mengenalinya sebagai makanan Sebas. Jangan pakai variabel itu untuk ikan mentah atau porsi Lyusha. Uji versi tanpa inventaris dahulu. Ia mengikuti gerak pelampung dengan kepala, bereaksi pada cipratan dan kembali duduk bila tidak ada apa-apa. Ia tidak meramalkan gigitan atau merusak lemparan. Jika tidak ikut, semua tanda tetap tersedia.

**Nenek Salmah.** Pakai bangku, koran dan tali dari kisah bench yang sudah ada. Bila bangku telah diperbaiki, Nenek bisa menepuk tempat kosong. Sebas boleh bercerita tentang hasil yang ia lepas. Cerita itu tidak mensyaratkan barang di tas. Jangan meletakkan Nenek di dua lokasi atau mengulang adegan tali jika ia sudah duduk bersama nelayan.

**Pak Usman.** Saat buku lengkap, tawarkan berdiri di sebelahnya tanpa penghitung. Jika pemain pergi, ia tetap melihat laut. Jika pemain tinggal, sesekali terdengar perahu. Ini memberi tempat bagi gagasan sup Nenek dan waktu tenang (catatan lokal `tambahan cerita.md`, baris 1615) tanpa mewajibkan pemain menyelesaikan kisah warga lain. Tidak ada uang, penalti kedekatan atau bonus wajib akibat menyimpan ikan.

## 8. Riset pembanding

| Sumber | Yang bisa dipelajari | Batas adaptasi |
|---|---|---|
| [Nintendo, Animal Crossing: New Horizons](https://animalcrossing.nintendo.com/new-horizons/explore/) | Memancing hidup berdampingan dengan kegiatan dan warga pulau | Jam kota Sebas berhenti. Pakai kondisi air dan pertemuan, jangan membuat jadwal berbasis jam nyata |
| [Training Rod, Stardew Valley Wiki](https://stardewvalleywiki.com/Training_Rod) | Alat latihan memperluas toleransi pemula dengan pembatasan hasil | Sumber komunitas. Di sini bantuan tidak menghilangkan isi cerita atau peluang koleksi |
| [Thunder Lotus, Spiritfarer](https://thunderlotusgames.com/games/spiritfarer/) | Kegiatan menangkap dan memasak berada dalam konteks merawat dan melepas | Uji satu hubungan per hasil. Jangan mewajibkan rantai produksi untuk duduk bersama |
| [Team17, DREDGE Update 2](https://www.team17.com/news/dredge-update-2) | Passive Mode mengurangi tekanan ancaman saat menjelajah | Ini pembanding tekanan lingkungan. Pilihan menahan gigitan adalah usulan lokal |
| [WEBFISHING, deskripsi pengembang](https://store.steampowered.com/app/3146520/WEBFISHING/) | Memancing juga memberi alasan menghabiskan waktu bersama | Uji kenyamanan diam dengan satu NPC sebelum mempertimbangkan sistem sosial yang lebih besar |

Sumber tersebut memberi konteks desain. Tidak ada klaim membandingkan frame, peluang atau respons pemain secara langsung antarjudul.

## 9. Urutan prototipe dan pengujian

**Putaran pertama.** Ulangi kondisi tercepat di build lokal. Bandingkan versi saat ini dengan jeda yang menjaga batas tiga. Tetapkan dulu apakah hitungan dan pembatalan konsisten. **Putaran kedua.** Uji tambahan bentuk riak dan ketegangan senar tanpa mengubah waktu gigitan. **Putaran ketiga.** Tambahkan bantuan waktu dan kesempatan tinggal setelah selesai. Baru pertimbangkan satu prototipe dermaga.

| ID | Skenario | Bukti yang perlu dicatat |
|---|---|---|
| F01 | Misi awal, tarik dini, terlambat lalu tiga kali berhasil | Flag berurutan, satu ikan dilepas, pelampung hanya setelah melapor |
| F02 | Hujan, soak tinggi, pelampung aktif, lempar secepat mungkin | Hitungan, rekor dan catatan konsisten. Tidak ada hasil keempat |
| F03 | Langkah mundur ke jarak 21, 22, 24, 26 dan 27 | Posisi aktual, aksi penerima tombol, saat tali hilang |
| F04 | Tekan dua kali, tahan tombol, buka jurnal saat gigitan | Satu input tidak menangkap sekaligus melempar ulang. Catat apakah waktu berjalan saat panel aktif |
| F05 | Stop here setelah hasil pertama, kedua dan saat jeda terakhir | [endTrip](../src/game/town/Town.js#L900) membersihkan tali. Riwayat tidak hilang. Verifikasi kapan with-fisher dan rekor dianggap sah |
| F06 | Cuaca berubah di tengah lemparan | Waktu lama tetap berlaku untuk tali aktif. Lemparan baru memakai kondisi baru |
| F07 | Duplikat, ikan besar lolos, sandal kanan, sendok | Tidak ada stok palsu atau entri ganda |
| F08 | Lyusha hadir, di rumah, Nenek duduk atau pergi | Hanya tokoh yang tersedia merespons. Posisi tubuh konsisten |
| F09 | Suara mati, hujan deras, layar kecil dan gerak dikurangi | Pemain bisa menyebut tanda gigitan selain suara dan warna |
| F10 | Buku lengkap dan save lama | Nama temuan tetap sesuai indeks. Sesi ulang tidak mengunci progres |
| F11 | Sesi bebas kelak, batal memasak dan muat ulang sesudah menyerahkan | Tidak ada stok negatif atau porsi ganda. fishmeal tidak berubah tanpa sebab |
| F12 | Jalur hutan belum aman, dermaga tertutup, lewati seluruh kegiatan | Jalur cerita utama tetap tersedia tanpa menunggu cuaca atau menangkap spesies tertentu |

Untuk uji manusia, mulai dengan kalimat “Temani nelayan sebentar. Kamu boleh pergi kapan pun.” Jangan menyebut tiga hasil atau letak pelampung. Catat kapan perhatian beralih dari tombol ke air, berapa kegagalan dini dan terlambat, serta apakah pemain memilih tinggal ketika sudah bebas pergi. [Stop here](../src/game/Game.jsx#L1656) sudah tersedia saat perjalanan. Diam karena tidak menemukan cara keluar tidak dihitung sebagai menikmati suasana.

**Keputusan berikutnya untuk dibahas.** Pertahankan tiga hasil bersama Pak Usman, izinkan bermain sendiri sesudahnya sebagai usul terpisah, dan uji sendok dalam percakapan sebelum menambah tas ikan. Jika pemain ingin kembali karena nyaman bersama nelayan, sistem sudah punya alasan kuat untuk diperdalam. Jika mereka pergi karena tidak tahu kapan harus menarik, benahi tanda di tembok laut dahulu.
