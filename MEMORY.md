# GAELLVERSE

## Status adegan halaman rumah — 28 November 2026

Pemilik memilih PowerShell dan Docker Desktop untuk menjalankan proyek. Adegan yang disetujui untuk uji pertama adalah Gaellry berjalan di halaman rumah dan menyapa Groot. PRD menjadi acuan produk dan Tech Design menjadi acuan implementasi.

Tinjauan visual memakai gambar *Gaellry and Groot’s Autumn Village Walk* sebagai acuan ciri yang terlihat saat bermain. Gaellry memakai mantel cokelat muda, syal merah anggur, rok kotak dan tas selempang, dengan rambut panjang pirang keperakan. Groot berbulu keemasan dengan telinga jatuh, kalung dan ekor lebat. Model 3D bergaya yang sekarang menunggu penilaian pemilik terhadap kemiripannya. Halaman menampilkan cottage berbingkai kayu, jalan batu, pagar, pepohonan musim gugur, camellia dan baby’s breath.

Di desktop, WASD atau panah menggerakkan Gaellry. E atau klik memicu sapaan. Di layar sentuh tersedia joystick dan tombol kontekstual. Penanda mengikuti posisi Groot dan berubah saat Gaellry berada dalam jangkauan. Setelah animasi menoleh, pemain dapat mengulangi sapaan. Status uji adegan masih bersifat sementara per sesi.

**Verifikasi.** Build produksi Vite berhasil. Chromium menjalankan build di desktop 1260 × 760 dan emulasi sentuh 393 × 852. Pemeriksaan meliputi kontrol sesuai perangkat, mendekati Groot, sapaan melalui E dan sentuhan, mengulang lewat tombol, dan tombol menghilang saat menjauh. Cuplikan permainan tersedia untuk [desktop](docs/preview/prolog-desktop.webp) dan [aksi di HP potret](docs/preview/prolog-sapa.webp).

**Langkah berikutnya.** Nilai rupa karakter dan kenyamanan kontrol dari gameplay di Windows melalui PowerShell dan Docker Desktop, lalu ukur performa pada HP fisik. Persetujuan visual dari pemilik dan hasil uji kedua perangkat belum tercatat.

## Tahap pertama yang dapat dimainkan — 30 November 2026

Potret terbaru pemilik menjadi acuan wajah Gaellry. Model menampilkan rahang meruncing, iris biru abu-abu, rambut perak dan tanda kecil di bawah bibir. Preview lokal pemilik memuat tekstur wajah personal. Build publik memakai wajah ilustrasi bawaan. Untuk mempertahankan tekstur lokal ketika memindahkan proyek, sertakan game/personal/gaellry.webp secara privat dan bangun ulang. Folder personal dan tangkapan layar dari preview lokal dikecualikan dari Git.

Pemain mendekati Groot, menyapa, lalu memilih Elus Groot atau Lanjut berjalan. Sapaan dapat diulang. Saat disentuh, Gaellry menunduk dan tangannya mengikuti kepala Groot. Setelah sapaan, pemain dapat memeriksa pintu dan berbicara kepada penjaga kebun. Identitas penolong dan petunjuk bunga putih bersifat sementara untuk penilaian adegan. Status interaksi berlaku selama sesi.

Build produksi pribadi dan publik berhasil. Build publik dibuka di Chrome tanpa tekstur lokal. Di Windows Chrome, uji keyboard mencakup kedua pilihan Groot, interaksi ulang, pintu, dialog penolong dan kembalinya kontrol. Uji sentuh pada emulasi 393 × 852 mencakup joystick, tombol sapaan, perubahan ke orientasi lanskap saat pilihan terbuka, elusan dan kembali ke halaman. Docker Compose lolos validasi konfigurasi. Uji container di Docker Desktop Windows dan pengukuran pada HP fisik masih terbuka, begitu juga penilaian pemilik terhadap kemiripan Gaellry dan Groot.
