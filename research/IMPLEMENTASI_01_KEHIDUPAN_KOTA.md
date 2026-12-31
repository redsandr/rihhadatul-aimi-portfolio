# Kajian 01 · Implementasi kehidupan kota

Cabang `feat/living-world` di repositori privat, berangkat dari `a40ad1c`. [Dokumen rancangan](NPC_DAN_KEHIDUPAN_KOTA.md) tetap menjadi rujukan. Catatan ini membatasi klaim pada perilaku yang berubah dalam cabang ini.

## Perbandingan yang dapat dimainkan

| Situasi | Sebelum | Sesudah |
|---|---|---|
| Sebas sudah kenal penjual sate | Percakapan dua porsi menganggap ia pernah menanyakan kucing | Pertanyaan pencarian memerlukan bukti percakapan khusus. Pemain yang melewatkannya tetap dapat memesan |
| Lyusha muncul dekat gerobak | Percakapan tentang kepulangan mengikuti status perkenalan | Penjual dapat menyapa sekali ketika dekat, kucing terlihat di layar, dan garis pandang bebas. Ia hanya menyebut pencarian jika pernah ditanya |
| Lyusha pulang lebih dulu | Dialog sama dengan ketika kucing bersama Sebas | Sebas memberi kabar secara lisan dalam pesanan dua porsi jika pencarian pernah dibahas dan belum ada kabar. Penjual tidak menunjuk kucing yang absen |
| Sebas pergi ketika Pak Ramli baru berjongkok | Memulai adegan langsung mengisi catatan | Peristiwa maju, tetapi catatan baru masuk ketika garis selesai dan lokasi terlihat. Bila terlewat, kabar atau buku Wening masih tersedia |
| Sebas memeriksa garis sesudahnya | Ada jejak visual | Pemain bisa memeriksanya. Bila belum tahu siapa yang mengecat, teks hanya mendeskripsikan garis |
| Fikri lewat sesudah bagian ketiga | Perubahan langkah terutama tampak pada adegan khusus | Ia memendekkan langkah saat mendekati garis di jalur yang sesuai. Kecepatan pulih ketika menjauh |
| Fikri dan penjual bertemu saat istirahat | Percakapan pasangan biasa | Sesudah tiga bagian ubin, tersedia percakapan sekali tentang meminta piring. Gestur memakai gerakan kaki dan tangan yang sudah ada. Tidak ada pengurangan makanan |
| Dua warga memenuhi syarat kunjungan | Kandidat pertama dalam daftar selalu didahulukan | Kesempatan pertama didahulukan atas kunjungan ulang. Kandidat setara bergiliran per lokasi ketika ada persaingan |
| Pemain membuka buku Wening | Semua entri tertinggal langsung dianggap diketahui | Melihat daftar tidak mengubah progres. Pilih satu kisah atau baca berurutan. Hanya entri yang dibuka menjadi diketahui |
| Melihat buku pribadi | Semua entri tampak sama | Catatan baru membedakan pengamatan langsung, kabar lisan dan bacaan. Sumber catatan lama tetap kosong |

## Keputusan teknis

- [Memori kota](../src/game/townMemory.js) memakai penanda lama `~cook-hello-1` untuk percakapan pencarian. Penanda baru `cook-search`, `cook-saw-cat`, dan `cook-told-cat` berdiri sendiri dari status percaya. Pemeriksaan garis pandang dimulai 18 satuan di atas kaki penjual karena kakinya bertumpang tindih dengan area tabrakan.
- [Kisah warga](../src/game/town/benang.js) memiliki satu momen pencatatan per bagian. Pemain harus berada dalam 215 satuan dan lokasi adegan harus tampak di layar. Pemeriksaan ini tidak melacak arah mata pemain. [Data pengetahuan](../src/game/benang.js) mempertahankan n, saw, at, dan owe. Kolom opsional sources menyimpan seen, heard atau read. Mengetahui bagian lain tidak menghapus kabar yang masih menunggu, termasuk indeks nol.
- [Panel arsip](../src/game/Daybook.jsx) hanya mengambil bagian yang sudah berlangsung. Tombol Read all in order membuka halaman pertama. Tombol Next entry membuka halaman berikutnya. Kembali ke daftar atau menutup buku tidak menandai sisa halaman.
- Patroli biasa Fikri berakhir di x 400, sedangkan ubin di x 372. Langkah memendek saat mendekat tanpa memperpanjang rute. Uji parameter jarak 15–46 satuan dan faktor laju 0,46 dengan pemain sebelum menganggapnya final.
- Pertemuan khusus memerlukan pasangan break benar-benar aktif dan kisah tile lengkap. Pertemuan lewat kepercayaan saja tetap memakai dialog biasa. Pengaturan kunjungan berlaku untuk kandidat HERE di [datang.js](../src/game/town/datang.js). Tamu rumah memakai jalurnya sendiri.

## Cara memeriksa

Jalankan dari akar salinan privat setelah memasang dependensi dengan npm ci.

| Perintah | Cakupan |
|---|---|
| `node --test cek/town-memory.test.mjs` | Enam kelompok uji logika, termasuk kasus kepercayaan, kucing terhalang, pengetahuan lama, indeks nol, rotasi, dan prasyarat istirahat |
| `node cek/living-world.mjs` | Chrome headless di Windows memakai profil sementara. Dua lintasan ubin, kondisi pandangan penjual, parser dialog, klik arsip, isi penyimpanan browser dan 24 momen adegan menggunakan simulasi waktu |
| `npm run build` | Build produksi Vite. Peringatan ukuran berkas Town masih ada |

Untuk bermain manual gunakan `npm run dev -- --port 5377 --strictPort` dan buka `/game/` pada alamat lokal yang ditampilkan. Gunakan profil uji atau port terpisah dari game utama karena nama penyimpanan browser sama.

### Batas verifikasi

Uji adegan yang dipercepat memanggil pemicu langsung. Uji ini belum membuktikan bahwa seluruh adegan akan muncul secara alami dalam satu permainan. Tes otomatis juga belum mencakup seluruh perjalanan sampai epilog, seluruh kemungkinan Follow, perangkat sentuh fisik, atau rasa gerakan di mata pemain. Animasi baru untuk menarik kursi dan menggeser tusuk sate masih berupa gagasan. Usulan pengembangan individu bagi 14 warga di bagian 9 dokumen asal tetap menjadi bahan iterasi berikutnya.
