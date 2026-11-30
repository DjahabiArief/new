# GAELLVERSE

## Status adegan halaman rumah — 28 November 2026

Pemilik memilih PowerShell dan Docker Desktop untuk menjalankan proyek. Adegan yang disetujui untuk uji pertama adalah Gaellry berjalan di halaman rumah dan menyapa Groot. PRD menjadi acuan produk dan Tech Design menjadi acuan implementasi.

Tinjauan visual memakai gambar *Gaellry and Groot’s Autumn Village Walk* sebagai acuan ciri yang terlihat saat bermain. Gaellry memakai mantel cokelat muda, syal merah anggur, rok kotak dan tas selempang, dengan rambut panjang pirang keperakan. Groot berbulu keemasan dengan telinga jatuh, kalung dan ekor lebat. Model 3D bergaya yang sekarang menunggu penilaian pemilik terhadap kemiripannya. Halaman menampilkan cottage berbingkai kayu, jalan batu, pagar, pepohonan musim gugur, camellia dan baby’s breath.

Di desktop, WASD atau panah menggerakkan Gaellry. E atau klik memicu sapaan. Di layar sentuh tersedia joystick dan tombol kontekstual. Penanda mengikuti posisi Groot dan berubah saat Gaellry berada dalam jangkauan. Setelah animasi menoleh, pemain dapat mengulangi sapaan. Status uji adegan masih bersifat sementara per sesi.

**Verifikasi.** Build produksi Vite berhasil. Chromium menjalankan build di desktop 1260 × 760 dan emulasi sentuh 393 × 852. Pemeriksaan meliputi kontrol sesuai perangkat, mendekati Groot, sapaan melalui E dan sentuhan, mengulang lewat tombol, dan tombol menghilang saat menjauh. Cuplikan permainan tersedia untuk [desktop](docs/preview/prolog-desktop.webp) dan [aksi di HP potret](docs/preview/prolog-sapa.webp).

**Langkah berikutnya.** Nilai rupa karakter dan kenyamanan kontrol dari gameplay di Windows melalui PowerShell dan Docker Desktop, lalu ukur performa pada HP fisik. Persetujuan visual dari pemilik dan hasil uji kedua perangkat belum tercatat.

## Tahap pertama yang dapat dimainkan — 30 November 2026

Pada awal tahap ini, preview lokal memakai tekstur wajah personal dan build publik memakai wajah bawaan. Pendekatan tersebut digantikan oleh keputusan gaya C di bawah. Riwayat ini tidak lagi menjadi instruksi menjalankan build terbaru.

Pemain mendekati Groot, menyapa, lalu memilih Elus Groot atau Lanjut berjalan. Sapaan dapat diulang. Saat disentuh, Gaellry menunduk dan tangannya mengikuti kepala Groot. Setelah sapaan, pemain dapat memeriksa pintu dan berbicara kepada penjaga kebun. Identitas penolong dan petunjuk bunga putih bersifat sementara untuk penilaian adegan. Status interaksi berlaku selama sesi.

Build produksi pribadi dan publik berhasil. Build publik dibuka di Chrome tanpa tekstur lokal. Di Windows Chrome, uji keyboard mencakup kedua pilihan Groot, interaksi ulang, pintu, dialog penolong dan kembalinya kontrol. Uji sentuh pada emulasi 393 × 852 mencakup joystick, tombol sapaan, perubahan ke orientasi lanskap saat pilihan terbuka, elusan dan kembali ke halaman. Docker Compose lolos validasi konfigurasi. Uji container di Docker Desktop Windows dan pengukuran pada HP fisik masih terbuka, begitu juga penilaian pemilik terhadap kemiripan Gaellry dan Groot.

## Acuan karakter C — 30 November 2026

Pemilik memilih **C — Ilustratif**, meminta preview versi game, lalu mengizinkan penerapannya agar semirip mungkin dengan gambar konsep. Acuan terbaru adalah *Gaellverse Character Face Style Comparison* (kolom C) dan *Gaellry and Groot at Home*. Rincian ciri dan batas implementasi ada dalam [Art Direction C](docs/ArtDirection-Character-C.md). Jangan mengganti pilihan ini dengan desain baru tanpa arahan pemilik.

Wajah memakai tekstur ilustrasi baru di repo dan permukaan kepala yang dibentuk ulang. Semua build memakai tekstur yang sama; folder personal lama tidak digunakan. Rambut memakai permukaan terhubung bergelombang dan bagian depan yang membingkai wajah. Groot mendapat moncong, telinga jatuh, bulu dada dan ekor yang diperjelas. Mantel camel, syal burgundy, rok kotak, tas dan sepatu bertali mengikuti konsep. Kamera sapaan bergeser agar wajah Gaellry terlihat. Panel dialog memakai krem, cokelat dan hijau, dengan potret dari model yang dimainkan.

**Status visual:** implementasi masih berupa pendekatan 3D prosedural. Anatomi, rambut, lipatan kain, bulu dan ekspresi belum menyamai ilustrasi konsep dan belum mendapat persetujuan visual pemilik. Jangan menyebut screenshot game sebagai identik dengan konsep. Jangan mengganti screenshot game dengan gambar generatif ketika melaporkan hasil implementasi.

**Lingkup:** perubahan ini mengubah karakter, material, kamera sapaan dan tampilan panel. Cerita, tujuan prolog, kontrol dan status sesi dipertahankan. Login dan save permanen belum menjadi bagian adegan ini.

**Verifikasi versi C.** Build produksi Vite berhasil. Pengujian pada Chrome Windows dengan keyboard dan emulasi sentuh 393 × 852 lulus: mendekati Groot, kedua pilihan dialog, mengulangi sapaan, elusan, kembali berjalan, perubahan orientasi, pintu, dan penjaga kebun. Tidak ditemukan page error pada alur tersebut. Docker Compose lolos validasi konfigurasi. Pengujian container dan HP fisik belum dilakukan. Tekstur wajah dikodekan ke WebP (83 KB) agar lebih cepat dimuat; screenshot akhir berasal dari build produksi.

## Penolakan model dan preview C2 — 30 November 2026

Pemilik menolak hasil model C pada 89fc6fc dan meminta dibuat ulang. Acuan ilustrasi C tetap berlaku. Preview alternatif memakai karakter ilustratif 2.5D di dunia 3D, dengan aset diam, berjalan dan elusan. Pemilik meminta pekerjaan ini dilanjutkan; persetujuan visual final belum dicatat. Versi ini disimpan pada branch preview/character-c2 agar tidak mengganti main tanpa penilaian.

Lihat docs/Preview-C2.md dan game/c2/README.md untuk sumber, kontrol, batas animasi, preview HTML mandiri, serta PowerShell + Docker. Build produksi berhasil. Uji alur dasar C2 pernah lulus di Windows sebelum perpindahan lingkungan. Browser QA Linux menonaktifkan WebGL; uji visual perubahan terakhir, sentuhan, Docker Desktop dan HP fisik belum selesai. Jangan melaporkan pengujian tersebut lulus.

Preview mandiri `docs/preview/GAELLVERSE-C2.html` selesai, sekitar 4,8 MB. `node scripts/build-c2-preview.mjs` membangun ulang file tersebut dari sumber. Validasi statis memastikan enam aset WebP tertanam identik dengan sumber, tidak ada src/href eksternal, sintaks JavaScript valid, dan bingkai sprite tidak keluar dari gambar. Seluruh 14 pemeriksaan kontrak repo lulus. Pemeriksaan ini tidak menggantikan uji browser; pembukaan HTML mandiri di komputer pemilik masih perlu diuji. Langkah berikutnya adalah menilai hasil C2 dan memutuskan apakah pendekatan ilustrasi 2.5D sesuai sebelum mengubah versi utama.
