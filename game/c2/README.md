# Preview karakter C2

Preview alternatif ini mempertahankan dunia 3D, posisi, tumbukan dan alur prolog, lalu memakai aset karakter ilustratif 2.5D agar bentuk wajah, rambut dan bulu mengikuti pilihan C. Ini belum menjadi pengganti versi utama.

## Menjalankan

Cara cepat: unduh `docs/preview/GAELLVERSE-C2.html`, lalu buka berkas tersebut di Chrome atau Edge yang mendukung WebGL. Seluruh aset tersimpan di dalam berkas; tidak memerlukan server, login, atau koneksi setelah diunduh.

PowerShell + Docker Desktop, dari folder repo pada branch `preview/character-c2`:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\start-c2.ps1
```

Alamat bawaan http://localhost:5184. Gunakan parameter `-Port 5185` bila diperlukan. Untuk menghentikan hanya preview ini: `docker compose -f compose.c2.yaml down`.

Pengembangan: dari `game/`, pasang dependensi, lalu `npm --prefix c2 run dev`. Build: `npm --prefix c2 run build`.

Untuk memperbarui HTML mandiri setelah mengubah kode, jalankan `npm --prefix c2 run standalone` dari `game/`. Skrip membangun versi produksi, lalu menyisipkan kode, CSS dan enam lembar karakter ke dalam `docs/preview/GAELLVERSE-C2.html`.

## Apa yang dapat dicoba

- WASD/panah dan joystick untuk berjalan; tampilan depan/belakang mengikuti arah.
- E/klik/sentuhan untuk menyapa Groot.
- Pilih Elus Groot atau Lanjut berjalan; sapaan dapat diulang.
- Periksa pintu dan bicara kepada penjaga kebun.
- Potret dialog diambil dari aset karakter yang sama.

Animasi berjalan memiliki dua pose per arah pada empat arah ilustrasi. Interaksi menggunakan dua pose pasangan yang sudah disiapkan. Ini bukan rig karakter 3D bebas 360 derajat. Penjaga kebun masih tokoh sementara dengan satu sudut ilustrasi. Latar tetap memakai geometri tahap sebelumnya. Save sesi, cerita, dan login belum berubah.

## Validasi

Build produksi dan pemeriksaan kontrak repo berhasil. Pemeriksaan HTML mandiri memastikan tidak ada `src`/`href` eksternal, sintaks JavaScript valid, enam aset tertanam identik dengan sumber, dan koordinat semua bingkai berada di dalam gambar. Pemeriksaan ini belum membuktikan render dan interaksi berjalan saat HTML dibuka langsung.

Pada preview Windows sebelum perpindahan lingkungan, eksplorasi, sapaan, elusan dan kembalinya kontrol sudah diuji. Perubahan terakhir memperbaiki petunjuk awal dan mengganti tampilan penolong. Browser QA Linux saat ini menonaktifkan WebGL, sehingga pengujian visual dan sentuhan versi terakhir belum selesai. Docker Desktop/PowerShell, HTML mandiri di browser, dan HP fisik belum diuji untuk paket ini.
