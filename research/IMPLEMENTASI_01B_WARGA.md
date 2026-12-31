# 01B · Kebiasaan empat belas warga

Tahap ini meneruskan [01A](IMPLEMENTASI_01_KEHIDUPAN_KOTA.md) dan menerapkan gagasan [bagian 9](NPC_DAN_KEHIDUPAN_KOTA.md#9-arah-untuk-empat-belas-warga) pada pertemuan yang sudah ada. Adegan tetap mengikuti syarat perkenalan, hadiah, dan jeda kunjungan masing-masing. Pemain tidak mendapat poin kedekatan tambahan dari respons kecil ini.

## Apa yang berubah dan cara mencobanya

| Warga | Sebelumnya | Sekarang dan cara mengecek |
| --- | --- | --- |
| Bang Zul | Riwayat imbang dianggap biasa membungkus. | Pada tawaran ulang di warung, lihat piring atau bungkusan di tangan Zul. Ganti pilihan atau lewat saja. Saat jumlah sama, ia membawa bungkusan ke rumah tanpa mengaku tahu selera Sebas. |
| Kak Mutia | Penolakan hanya mengikuti jeda kunjungan biasa. | Tolak ajakan saat hujan. Selama hujan itu berlangsung ia menunggu. Sesudah reda dan syarat kunjungan berikutnya terpenuhi, ia memberi satu sapaan pendek. |
| Hamdan | Dua cangkir selalu di posisi yang sama. | Setelah bagian ketiga The coffee tab, ambil cangkir di kiri. Saat meja dipakai adegan Sebastian, kunjungan kopi menunggu. |
| Fikri | Pengembalian piring diperiksa saat tawaran muncul. | Ia menggerakkan kaki lalu berhenti di pintu. Saat serah terima dimulai, status piring diperiksa lagi supaya piring yang sudah kembali tidak berpindah dua kali. |
| Pak Ramli | Senter mengikuti kebiasaan ronda saat berkabut. | Perhatikan dua saat Mutia tertidur. Senter padam selama ia tidur. Setelah istirahat di bangku, cahaya diarahkan dekat kaki bila senter aktif. |
| Pak Usman | Joran bisa dipakai lewat penanda kunjungan lama. | Dekati tempat memancing ketika ia memberi joran. Ia menggesernya lalu melihat laut. Tinggalkan lokasi dan coba saat ia tidak di dekat joran. Perjalanan bersamanya hanya bisa dimulai ketika ia ada. |
| Nenek Salmah | Interaksi berakhir saat menjahit. | Lewati pintu setelah lengan dijahit. Dekati Nenek saat suasana tenang. Ia memeriksa hasilnya sekali. Robekan baru membatalkan komentar itu. |
| Yusri | Interaksi motor langsung membawa pemain pergi. | Kembali dari hutan atau bukit. Motor menghadap kiri ke arah kota. Pilih berjalan kaki dan pastikan Sebas tetap di simpang. Saat berkendara atau bersama pendamping, tawaran tidak muncul. |
| Laila | Setelah semua petunjuk habis, foto kembali ke teks umum. | Biarkan foto dipajang. Baca petunjuk lokasi, ambil barang, lalu kembali. Jika masih ada petunjuk lain, foto menunjukkannya dulu. Setelah habis, Sebas memperhatikan senyumnya. |
| Naufal | Pertanyaan tidak merujuk bukti yang dibuka. | Buka bukti ledger. Setelah 12 perpindahan pintu tanpa kemajuan cerita dan saat tujuan aktif, pertanyaan bisa merujuk entri bank. Duduk atau menjeda tujuan mencegah catatan susulan. Kunjungan perkenalan tetap punya dialog sendiri. |
| Wening | Pemain mencari sendiri kisah terakhir di daftar. | Baca satu dari beberapa halaman yang sudah terjadi, tutup, lalu pilih Continue at the ribbon. Pembatas hilang saat kisah selesai dibaca. |
| Rosna dan Eleven | Eleven bisa terus mengarah ke titik lama. | Ambil barang saat Eleven mendekat. Ia beralih ke tepi jalan tanpa memanggil pemain ke titik kosong. Perubahan lokasi juga membatalkan arah lama. |
| Dian | Ada jawaban umum saat prakiraan tidak tersedia. | Temui Dian di bukit. Ia membaca antrean cuaca kota saat bertemu. Langit berbeda, antrean kosong atau cuaca terkunci menahan ramalan susulan. |
| Pak Karim | Pemilihan surat susulan mengandalkan riwayat perkenalan. | Setelah pk dan kunjungan Karim, periksa surat di bawah pintu saat kembali ke rumah. Pengirim harus sudah dikenal dan dipercaya. Surat yang pernah dibaca tidak dikirim lagi. Surat masuk tetap lewat bawah pintu. Tahap 01C menambahkan perjalanan untuk balasan ke dua alamat. |

## 01C · Balasan untuk Hamdan dan Wening

Sebas sekarang bisa membalas dua surat yang punya tujuan jelas di jalan utama. Hamdan mendapat jawaban tentang cangkir besar. Wening mendapat permintaan agar baris di buku arsip tetap kosong sebentar lagi. Surat warga lain tetap bisa dibaca seperti biasa.

1. Baca surat Hamdan atau Wening sampai selesai. Save lama yang sudah mencatat surat itu juga bisa digunakan. Jika ada surat lain di bawah pintu, baca dulu.
2. Dekati kertas di atas peti sebelah ketel di rumah. Pilih **Write back to Hamdan** atau **Write back to Wening** sesuai urutan surat yang dibaca. Tindakan ini langsung menitipkan satu balasan dengan teks tetap. Membaca saja tidak mengirim apa pun.
3. Keluar ke jalan saat cuaca tenang dan tanpa pendamping. Pertemuan pertama warga lain dan urusan cerita tetap bisa mendahului pengantaran. Pak Karim membawa amplop dari pintu rumah Sebas ke warung di kanan atau arsip di kiri. Pemain bebas berjalan.
4. Untuk menguji interupsi, masuk kembali ke rumah sebelum Pak Karim sampai. Saat ada kesempatan berikutnya ia berangkat lagi dari rumah. Setelah ia menyerahkan amplop, balasan yang sama tidak ditawarkan kembali.

Data replies menyimpan status tiap penerima. Ketiadaan status berarti belum ditulis. Tindakan menulis mengubah status menjadi waiting. Hanya penyerahan di dekat pintu tujuan yang mengubahnya menjadi delivered. Urutan mengikuti daftar surat masuk yang telah dibaca. Satu kesempatan kunjungan membawa paling banyak satu amplop. Posisi di tengah jalan tidak disimpan.

## Data dan pemeriksaan

Aturan bersama berada di [neighbours.js](../src/game/neighbours.js). Save lama tetap memakai hitungan pesanan yang tersedia. Riwayat baru disimpan lewat town.set. Penolakan Mutia disimpan terpisah dari sapaan berikutnya. Penanda foto menyimpan ID barang. Pembatas menyimpan kunci kisah dan nomor halaman. Pertanyaan Naufal disimpan ketika kertas tiba agar isinya tetap sama sampai dibaca.

- Jalankan `node --test cek/neighbours.test.mjs cek/town-memory.test.mjs` untuk tes aturan dan memori termasuk [01D](ROADMAP_ENHANCED.md).
- Jalankan `node cek/living-world.mjs 9425` untuk pemeriksaan Chrome dengan profil sementara. Cakupannya termasuk 24 titik cerita yang dipicu langsung, pembatas arsip, joran, foto, perjalanan yang diputus dan dua alamat pengantaran.
- Jalankan `npm run build` untuk memeriksa build produksi.

Tes yang dipercepat belum memastikan semua pertemuan muncul secara alami dalam satu permainan. Arah cahaya, tempo gerakan dan kenyamanan memilih di layar sentuh masih perlu dinilai saat bermain.
