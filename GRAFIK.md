# Revamp grafik

Pasangan `STORY.md` (cerita) dan `ADEGAN.md` (adegan). Dokumen ini berisi keputusan tampilan. Tidak ada yang digambar ulang sebelum bagian "Belum diputuskan" dijawab.

## Sudah diputuskan

- Sebas di `art/sebas/build.py` adalah dasar bentuk dan ukuran untuk semua orang.
- Satu orang dewasa 58 piksel, atau 1,70 meter. Satu meter 34 piksel. Pintu 74 piksel, lantai 88, lampu jalan 126.
- Jarak kamera saat bermain tidak berubah. Hanya cutscene yang boleh berbeda.
- Latar cutscene diambil dari tempat yang sama di game. Tidak ada benda tambahan.
- Wajah diam selalu netral.
- Ada parallax, partikel, dan cahaya sinematik.
- Tidak ada lampu yang berkedip cepat. Pilihan "kurangi gerakan" di perangkat pemain selalu diikuti.

## Yang terlihat kurang sekarang

- Sebas dan warga belum terlihat dari tangan yang sama. Sebas lebih halus, warga lebih lama dan lebih sederhana.
- Jalan, persimpangan, dan hutan terlalu gelap, sehingga bangunan dan orang mudah hilang.
- Bangunan terasa seperti kota Eropa: bata, atap segitiga, trotoar batu.
- Lantai ruangan punya pola yang ramai dan bersaing dengan orang di atasnya.
- Kincir di siang hari terlihat datar dibanding tempat lain.
- Deretan delapan tombol di atas menutupi ruangan.

## Jawaban putaran 1

- **Gaya peta:** padat dan kaya bahan, seperti referensi 8, 9, 10.
- **Arsitektur:** campuran kota kecil Indonesia dan kota Asia malam seperti referensi 9.
- **Tata letak:** tempat lama tetap ada, boleh ditambah gang, lantai dua, dan laut di kejauhan.
- **Sudut pandang bangunan:** depan, dengan sedikit atap terlihat.
- **Malam:** gelap, dengan kolam cahaya yang jelas. Warnanya biru kelabu yang pudar. Di dalam ruangan cokelat hangat.
- **Warga dan tamu:** penampilannya boleh diperkaya, asal masih dikenali. Bentuk badan berbeda secara wajar.
- **Tamu:** sedetail mungkin menurut referensi aslinya: rambut, bekas luka, baju, senjata, postur. Digambar sendiri dari nol, bukan menyalin gambar dari game atau manganya.
- **Garis tepi:** garis gelap hanya di orang dan benda yang bisa dipakai.
- **Detail:** lantai tenang, detail di dinding dan perabot.
- **Parallax:** sedang, termasuk daun dan kabel di depan kamera.
- **Cahaya:** sinematik dengan berkas cahaya, pantulan jalan basah, dan debu. Versi lebih ringan di HP.
- **Dunia di dalam konsol:** masing-masing punya warna dan bahan sendiri, dan tetap sangat sinematik.
- **Tombol:** satu tombol menu kecil.
- **Setelah ending:** warna sama, lampu dan bendanya berkurang.
- **Contoh pertama:** satu sudut jalan dengan Sebas, tukang sate, dan Ciri, saat malam dan hujan.

## Jawaban putaran 2

- **Guts:** pendekar hitam, dengan jubah, pedang raksasa, dan tangan besi.
- **Sebastian:** baju dari game pertama (rompi, dasi merah, sarung pistol), wajah lelah dari game kedua.
- **Tenma:** buronan, dengan rambut panjang, janggut tipis, dan tas.
- **Ciri:** The Witcher 3.
- **Tinggi badan:** mengikuti aslinya. Guts jauh lebih tinggi, Fran jauh lebih pendek.
- **Hujan dan dingin:** baju asli ditambah tudung, jaket pinjaman, atau payung.
- **Potret:** wajah lebih dekat ke gaya game atau manga asalnya. Cara mewarnai dan ukuran piksel sama dengan Sebas.
- **Baju warga:** baju lokal sesuai kerja (kaus dan celemek, daster atau kebaya, sarung, jaket ojek, seragam satpam).
- **Ciri khas warga:** masing-masing punya satu benda yang selalu dikenali.
- **Tempat tinggal Sebas:** kamar kos di lantai atas ruko tua, jendelanya menyala terlihat dari jalan.
- **Arsip:** bangunan tua zaman Belanda dengan cat mengelupas.
- **Papan toko:** bahasa Indonesia. Penjelasannya bahasa Inggris saat diklik.
- **Neon:** tiga atau empat papan di seluruh jalan, tidak berkedip.
- **Kondisi jalan:** tua tapi dirawat, dengan cat pudar, tambalan, dan pot tanaman.
- **Rasa gerakan:** halus, tetapi langkahnya masih terasa piksel. Rambut dan jaket ikut bergerak.
- **Prioritas animasi:** jalan, diam, duduk, mengobrol. Lalu adegan berdua. Lalu bertarung.

## Yang harus dibetulkan pada rancangan tamu

Hasil membandingkan `art/cast/cast.png` dengan aslinya:

- **Ashley:** rambut diikat di belakang, bukan terurai. Kalung hitam berbandul, atasan hitam, celana pendek denim abu-abu, kaus kaki hitam. Atasannya dibuat tertutup.
- **Andrew:** sweter hitam agak kebesaran dengan kerah rajut, bukan kerah tinggi. Celana abu-abu sobek dan sepatu abu-abu.
- **Theresa:** rambut cokelat dibelah dan diikat ke belakang tanpa pita krem, mata hijau, gaun cokelat di atas blus terang bersulam.
- **Fran:** rambut bob berponi, cokelat keemasan, lebih terang dari rancangan sekarang.
- **Cahara, Ciri, Sebastian, Guts, Tenma:** gambarnya belum dibandingkan. Harus dilihat dulu sebelum digambar.

## Tambahan setelah contoh pertama

- Bentuk badan tetap seperti rancangan awal (kepala besar, badan pendek). Versi ramping sudah dicoba dan ditolak.
- Yang ditingkatkan adalah wajah: lebih ganteng, lebih cantik, dan lebih berkarakter. Mata harus terbuka jelas dan tidak tertutup poni.
- Semua gerakan memakai ease in dan ease out (`art/kota/gerak.py`): mulai pelan, berhenti pelan, dan benda yang menggantung menyusul sesaat kemudian.
- Rambut selalu punya animasi: bergerak halus saat diam, tertinggal saat berjalan, dan tertiup angin.
- Cahaya dan pemanis visual wajib ada: berkas lampu, gerimis di dalam cahaya, kabut tipis, percikan bara, cipratan langkah, daun dan kabel di depan kamera. Tanpa kedipan cepat, dan lebih ringan di HP.

## Contoh pertama

`art/kota/`: `tempat.py` (bangunan dan jalan), `orang.py` (Sebas berpayung, Bang Zul, Ciri), `gerak.py` (ease), `pojok.py` (gerobak, cahaya, air, hujan, urutan kejadian), `dekat.py` (tiga orang dari dekat). Jalankan `python pojok.py gerak` untuk membuat animasi WebP. DISETUJUI 2026-12-25 ("Sudah pas, lanjut"): gaya ini dipakai untuk seluruh game. Belum dipasang ke game.

- Pintu, lampu, papan, penyeberangan, warung, dan gerobak tetap di titik peta yang sama.
- Pohon di x 774 dihilangkan dari contoh, karena tempatnya menjadi mulut gang ke laut.
- Belum ada di contoh: motor.

## Jawaban putaran 3 (nomor tempat: `art/kota/iterations/ruangan-sekarang.png`)

- Kamar kos sekitar 8 meter, padat. Awalnya berantakan, makin terawat saat Sebas punya teman, lalu sepi lagi di akhir. Jendelanya memperlihatkan jalan di bawah dengan cuaca, lampu, dan jam yang sama.
- Arsip: gedung Belanda, langit-langit tinggi, jendela krepyak besar, debu di cahaya, lorong rak yang makin sesak di belakang.
- Warung: warung kopi lama, ubin bermotif, meja marmer, stoples kerupuk, kipas gantung, kalender. Lebih sempit dari sekarang.
- Galeri: ruko kosong, dinding putih kusam, satu lampu sorot per karya.
- Dunia dari karya Sebas (kamar mandi, ruang rapi, ruang penyihir, lorong, rumah): semirip mungkin dengan render aslinya. Bingkai emas hanya saat masuk dan keluar.
- Kantor yang salah: terang tapi janggal, benda berpindah sedikit saat tidak dilihat. Flat 302 dan kuburan: gelap, cahaya hanya di sekitar Sebas. Tanpa jumpscare dan kedipan cepat.
- Dunia konsol: tanda layar TV hanya saat masuk dan keluar. Kincir sore keemasan lalu malam berapi unggun. Bangsal dua wajah, lembut. Penjara hampir gelap total, obor menentukan yang terlihat, tetap terbaca di HP.
- Sebas tetap berjaket hitam, ditambah satu benda: jubah lusuh di kincir, gelang pasien di bangsal, obor di penjara.
- Persimpangan dan bukit terasa Indonesia (sawah, kelapa, bambu, gubuk, kabut). Hutan tetap pinus tinggi yang asing.
- Bukit memperlihatkan kota kecil, lampu kos Sebas, dan laut di belakangnya.

## Urutan kerja

1. Satu sudut jalan sebagai contoh, saat malam dan hujan.
2. Warga dan tamu.
3. Jalan utama, lalu ruangan, lalu alam luar, lalu dunia di dalam konsol.
4. Cahaya, partikel, parallax.
5. Cutscene besar, lalu cutscene kejadian.
6. Musik dan efek suara.

## Warga dan tamu: rancangan (2026-12-25, menunggu persetujuan)

- Gambar: `art/warga/semua-orang.png` (depan dan samping) dan `art/warga/semua-jalan.webp` (berjalan).
- Kode: `art/warga/rig.py` (kerangka), `tamu.py` (sembilan tamu), `kota.py` (sembilan belas warga), `lembar.py` (lembar bersama Sebas).
- Benda khas: Bang Zul kipas sate, Hamdan headphone, Fikri kotak paket, Kak Mutia stetoskop, Pak Ramli senter, Pak Usman joran, Nenek Salmah keranjang, Yusri helm, Laila kamera, Naufal skripsi, Wening kunci, Rosna tongkat berlonceng, Dian gulungan peta bintang, Karim tas pos, Ayah Fikri tongkat.
- Benda di tangan harus bisa dilepas saat orangnya duduk, membawa barang lain, atau memegang payung.
- Belum ada: jalan ke depan dan belakang, duduk, naik motor, ekspresi, kedip, bicara, gerak rambut penuh, potret besar, pemasangan ke game.
