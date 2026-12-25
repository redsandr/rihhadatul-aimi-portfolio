# Aturan game "Sebas works late"

Satu aturan untuk setiap hal. Kalau kode atau cerita berlawanan dengan halaman ini, halaman ini yang benar.
Perubahan yang menyentuh inti cerita ditanyakan dulu ke Sebas.

## Siapa ada di mana
1. Setiap orang hanya ada satu. Urutan siapa yang mengatur posisinya: pertarungan, adegan, teman yang ikut berjalan, orang yang menunggu Sebas, lalu tempat biasanya. (`people()` di `Town.js`)
2. Orang yang dipasang oleh adegan dilepas otomatis saat adegan selesai. (`endCut()`)
3. Sesudah adegan, orang mulai dari tempat adegan berakhir. Kalau dia memang tinggal di situ, pakai `t.hand(id, x, y, { stays: true })`. Jangan mengembalikan orang ke tempat lama.
4. Tidak ada yang menembus tembok. Kalau jalannya tertutup, dia menunggu sampai di luar layar.
5. Orang yang sedang makan tetap makan sampai bantuan Sebas selesai, bukan sampai dia menawarkan.
6. Tidur, duduk, dan berbaring diatur lewat `base`, supaya tidak berubah saat Sebas keluar masuk.

## Kucing
1. Hanya ada satu Lyusha. Selama ikut Sebas, dia tidak ada di karpet rumah.
2. Dia berdiri di samping kaki Sebas, tidak pernah di atasnya. (`heel()`)
3. Kalau disuruh pulang, dia pulang dan tidak muncul lagi di tempat lain.

## Bahaya
1. Saat ada musuh, semua yang tidak ikut bertarung lari ke jalan keluar dan tidak kembali selama Sebas masih di sana.
2. Yang boleh tetap tinggal diberi `brave` (sekarang hanya Guts di kuburan).

## Urutan cerita Ciri
Peta selesai (`r2`), makan malam ramai "Move up" (`sp2`), baru jalan ke hutan (`r3`). Jalan keluar kota terkunci sampai `sp2` selesai.

## Cuaca
1. Musim dingin mulai saat penunggang datang (`r4-met`) dan berlaku di semua tempat luar sampai misi Ciri selesai (`r6`). Setelah itu baru mencair.
2. Dunia Theresa tidak ikut musim dingin.
3. Perubahan cuaca memudar, tidak pernah melompat.

## Gambar
1. Mulut netral saat diam, dari depan dan samping.
2. Wajah chatbox digambar di `<canvas>` (`Portrait.jsx`), jangan `<img>` yang sumbernya diganti-ganti.
3. Data gambar per orang punya nama sendiri: `p.trod` untuk jejak salju, `p.whole` untuk posisi piksel. Bentrok nama di sini pernah membuat semua orang hilang.
4. Kamera di luar cutscene tidak berubah. Cutscene harus sama persis dengan game.
