# Sebas Works Late · Peta pengembangan enhanced

Acuan awal proyek ini adalah [sepuluh kajian mekanik](MECHANICS_MASTER.md). Nomor 01–10 mengikuti urutan daftar kajian agar gampang dilacak. Setelah 01D, semua tahap di halaman ini masih usulan. Sebagian mekanik dasar sudah ada di game asli. Tiap tahap menguji satu perbaikan di atasnya. Urutan ini bisa berubah mengikuti hasil bermain.

## 01 · NPC dan kehidupan kota

| Tahap | Perubahan yang bisa dicoba | Status |
| --- | --- | --- |
| [01A](IMPLEMENTASI_01_KEHIDUPAN_KOTA.md) | Tinggalkan kejadian di tengah jalan, baca arsip, bandingkan dengan menyaksikan langsung. | Sudah dikodekan, 6c43d74 |
| [01B](IMPLEMENTASI_01B_WARGA.md) | Coba kebiasaan 14 warga, termasuk menolak tumpangan dan menemukan barang lebih dulu. | Sudah dikodekan, b4801be |
| [01C](IMPLEMENTASI_01B_WARGA.md#01c--balasan-untuk-hamdan-dan-wening) | Tulis balasan untuk Hamdan atau Wening. Putus perjalanan Karim lalu kembali. | Sudah dikodekan, 85450eb |
| 01D | Dekati Yusri dan Pak Usman ketika keduanya sedang di tepi laut. Isi obrolan berubah sesudah pertengkaran, saat Pak Usman menjadi perantara, lalu setelah perdamaian. | Implementasi pertama pada satu pasangan |
| 01E | Uji Follow saat Pak Usman berpeluang ikut dua pasangan. Uji juga hujan, darurat, pergantian adegan dan save lama. | Usulan penutup bab |

**Cara memeriksa 01D.** Saat cuaca cerah, berjalanlah ke dekat kedua warga di tepi laut. Mereka perlu sedang berkunjung bersama. Jika pertemanan terbuka lebih awal lewat kepercayaan, percakapan baru tetap menunggu bagian pertama kisah Ten sticks selesai. Jauhi mereka sebelum kalimat terakhir lalu kembali pada kunjungan lain. Obrolan yang terputus boleh dicoba lagi. Setelah selesai, fase yang sama tidak diulang. Mendengar obrolan tidak otomatis mencatat Sebas sebagai saksi peristiwa asal.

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
