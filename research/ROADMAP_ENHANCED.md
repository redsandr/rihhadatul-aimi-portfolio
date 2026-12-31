# Sebas Works Late · Peta pengembangan enhanced

Acuan awal proyek ini adalah [sepuluh kajian mekanik](MECHANICS_MASTER.md). Nomor 01–10 mengikuti urutan daftar kajian agar gampang dilacak. Setelah 01D, semua tahap di halaman ini masih usulan. Sebagian mekanik dasar sudah ada di game asli. Tiap tahap menguji satu perbaikan di atasnya. Urutan ini bisa berubah mengikuti hasil bermain.

## 01 · NPC dan kehidupan kota

| Tahap | Perubahan yang bisa dicoba | Status |
| --- | --- | --- |
| [01A](IMPLEMENTASI_01_KEHIDUPAN_KOTA.md) | Tinggalkan kejadian di tengah jalan, baca arsip, bandingkan dengan menyaksikan langsung. | Sudah dikodekan, 6c43d74 |
| [01B](IMPLEMENTASI_01B_WARGA.md) | Coba kebiasaan 14 warga, termasuk menolak tumpangan dan menemukan barang lebih dulu. | Sudah dikodekan, b4801be |
| [01C](IMPLEMENTASI_01B_WARGA.md#01c--balasan-untuk-hamdan-dan-wening) | Tulis balasan untuk Hamdan atau Wening. Putus perjalanan Karim lalu kembali. | Sudah dikodekan, 85450eb |
| 01D | Dekati Yusri dan Pak Usman ketika keduanya sedang di tepi laut. Isi obrolan berubah sesudah pertengkaran, saat Pak Usman menjadi perantara, lalu setelah perdamaian. | Sudah dikodekan untuk delapan pasangan |
| 01E | Uji Follow saat Pak Usman berpeluang ikut dua pasangan. Uji juga hujan, darurat, pergantian adegan dan save lama. | Usulan penutup bab |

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

## 02–10 · Usulan sesudah kehidupan kota

| Bab dan kajian | Percobaan pertama | Syarat untuk lanjut |
| --- | --- | --- |
| [02 Pertarungan](PERTARUNGAN_DAN_PENDAMPING.md) | Arah pandang pendamping saat dua pertemuan di pohon ek. | Pemain bisa membaca sasaran dan mencoba lagi tanpa pendamping tersangkut. |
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
