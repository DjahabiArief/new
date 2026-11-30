# GAELLVERSE — acuan karakter C
Tanggal keputusan: 30 November 2026.

Pemilik memilih opsi **C — Ilustratif** pada gambar pembanding wajah, kemudian meminta model permainan mengikuti konsep *Gaellry and Groot at Home*. Gambar konsep adalah acuan desain, bukan bukti kualitas render atau kemampuan engine.

## Ciri yang dipertahankan

| Bagian | Acuan |
|---|---|
| Wajah Gaellry | Ekspresi ramah, mata biru abu-abu, rahang lembut meruncing, bibir merah muda dan tanda kecil di bawah bibir. Hindari mata gelap kosong dan proyeksi foto yang membuat wajah menyeramkan. |
| Rambut | Pirang keperakan hangat, belahan dekat tengah, gelombang panjang dan volume yang mengikuti kepala. Bukan helm atau garis-garis kawat. |
| Pakaian | Mantel camel, rajutan krem, syal burgundy, rok kotak cokelat, tas selempang dan sepatu bot bertali. |
| Groot | Golden retriever dengan wajah lembut, telinga jatuh, moncong lebar, kalung cokelat, bulu dada dan ekor mengembang. |
| Konsistensi | Potret dialog diambil dari model yang dimainkan. Semua build memakai aset wajah yang sama. |
| Panel interaksi | Latar krem, garis emas tipis, teks cokelat, tombol utama hijau. Tombol tetap terbaca dan dapat dioperasikan melalui keyboard dan sentuhan. |

## Implementasi dan batas saat ini

Tekstur wajah ilustrasi disimpan di game/assets/gaellry-c.webp dan digunakan pada permukaan kepala yang dibentuk di game/face.ts. Rambut, pakaian dan Groot masih berupa geometri yang dibuat dalam game/companions.ts. Tidak ada ketergantungan pada gambar wajah personal di luar repo untuk menjalankan versi ini.

Struktur animasi kepala, lengan, kaki, dan ekor dipertahankan. Geometri rambut dan bulu yang unik digabung per bagian yang bergerak agar tidak menambah satu draw call per helai. Kamera sapaan lebih mengarah ke wajah Gaellry. Tidak ada perubahan pada cerita, login atau sistem save dalam perubahan visual ini.

**Kemiripan akhir belum disetujui pemilik.** Model prosedural saat ini lebih sederhana daripada ilustrasi acuan, terutama pada anatomi, rambut, lipatan kain, bulu dan ekspresi. Untuk produksi, acuan ini harus menjadi dasar mesh karakter yang dipahat, UV/material yang ditata, serta rig dengan siku dan tangan yang dapat berpose. Jangan menyatakan hasil render sudah identik dengan gambar konsep.

Penilaian wajib memakai screenshot dari build yang berjalan pada kamera eksplorasi dan kamera interaksi, kemudian diuji pada HP fisik. Gambar hasil generasi baru tidak menggantikan pemeriksaan hasil permainan.

## Hasil build untuk ditinjau

![Tampilan permainan setelah penerapan gaya C](preview/concept-c-game.jpg)

Cuplikan ini berasal dari build permainan. Kemiripan terhadap konsep belum dianggap disetujui.
