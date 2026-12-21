# Aturan Emas FlowCode

Dokumen ini menjadi panduan kerja bagi setiap AI atau kontributor yang melanjutkan pengembangan FlowCode. Pahami tujuan proyek dan ikuti aturan berikut agar pekerjaan tetap aman, terukur, dan konsisten.

## Sebelum mulai

- Baca `ARCHITECT.md`, `doc/ROADMAP.md`, `doc/FLOWCODE_V1_SPEC.md`, `doc/FEATURE_MATRIX.csv`, `doc/TEST_RESULTS.md`, serta `doc/README.md` sebelum mengubah implementasi. Periksa juga contoh, tes, dan pola kode yang sudah ada.
- Cek status Git dan perubahan terakhir. Jangan menghapus, menimpa, atau mengembalikan perubahan yang bukan pekerjaanmu.
- Buat backup/push sebelum memulai pekerjaan sesuai alur proyek. Gunakan hanya `scripts/push-github.sh`; jangan memakai autentikasi Copilot. Ikuti konfirmasi skrip dan periksa daftar berkas yang akan dikirim.
- Jangan pernah mengirim rahasia, token, kredensial, file environment, atau data privat ke GitHub. Pertahankan `doc/ROADMAP.md` dan `doc/GOLDENRULES.md` sebagai berkas lokal yang tidak dipush kecuali pengguna meminta sebaliknya.

## Saat mengerjakan fitur

- Kerjakan permintaan pengguna sampai tuntas; jangan berhenti pada rencana jika implementasi dan verifikasi bisa dilakukan.
- Ikuti kontrak bahasa FlowCode dan pola yang sudah digunakan. Sebelum menambah sintaks atau API, pastikan nama, tipe, perilaku error, batas, dan semantik immutability-nya jelas.
- Setiap kali menambah, mengubah, atau menghapus sistem, subsistem, modul, backend, batas host/capability, pola lintas sistem, representasi data penting, atau alur kerja, perbarui `ARCHITECT.md` dalam perubahan yang sama. Hapus keterangan yang sudah usang; jangan biarkan dokumen mengklaim komponen yang telah dihapus masih tersedia.
- Untuk setiap fitur baru atau perubahan logika, lengkapi implementasi, pemeriksaan tipe, tes yang sesuai, contoh yang dapat dijalankan, dokumentasi, pembaruan arsitektur bila berdampak, dan bukti pada baris inventaris yang relevan.
- Perbarui `doc/FEATURE_MATRIX.csv` dengan API/keputusan, status sebenarnya, dan bukti tes. Centang `doc/ROADMAP.md` hanya setelah kriteria penerimaan benar-benar lulus. Jangan menyatakan semua 221 item selesai jika sebagian masih ditunda.
- Jangan memperluas cakupan secara tidak perlu. Pertahankan perubahan kecil dan terarah; jangan merusak atau menghapus pekerjaan yang sudah ada.
- Utamakan keamanan dan perilaku yang dapat diprediksi. Error harus terlihat jelas; jangan menyembunyikan kegagalan dengan fallback yang seolah-olah berhasil.

## Tes dan performa

- Jalankan formatter, tes terfokus, seluruh tes yang relevan, dan Clippy ketat (`cargo clippy --all-targets -- -D warnings`) sebelum menyatakan pekerjaan selesai.
- Catat setiap hasil verifikasi yang bermakna di `doc/TEST_RESULTS.md`: tanggal, revisi, perintah persis, cakupan, dan status lulus/gagal. Catat tes penerimaan, formatter, lint, contoh, dan kegagalan yang memengaruhi pekerjaan; jangan hanya menyimpan hasil di percakapan atau roadmap.
- Untuk setiap logika atau fitur yang dapat diukur, bandingkan dengan implementasi Rust yang benar-benar setara: algoritma, input, output, build release, dan pemeriksaan kebenarannya harus sepadan.
- Lakukan pemanasan dan beberapa sampel pada mesin/toolchain yang sama. Catat versi Rust, lingkungan, ukuran workload, median/mean, hasil validasi output, serta setiap iterasi optimasi.
- Simpan tabel benchmark, analisis perbandingan, dan iterasi optimasi di `doc/TEST_RESULTS.md`. `doc/ROADMAP.md` hanya berisi tujuan, urutan kerja, dependensi, dan checklist; tautkan hasil dari sana tanpa menyalin angka atau laporan.
- Jika FlowCode lebih lambat dari Rust, cari penyebabnya dan optimalkan bagian yang terukur sebelum menyimpulkan. Usahakan lebih cepat; jika belum tercapai, laporkan selisih dengan jujur dan jadikan parity sebagai sasaran.
- Jangan menyamakan benchmark interpreter dengan compiler/native Rust. Jelaskan jalur yang diuji dan overhead yang tercakup; jangan mengklaim lebih cepat, setara, atau telah teroptimasi tanpa bukti yang dapat diulang.
- Jika pembandingan yang adil belum mungkin, catat alasannya sebagai N/A. Jangan mengarang angka atau menyembunyikan hasil yang buruk.

## Sebelum selesai

- Periksa diff, format, tes, lint, inventaris, dan status Git. Pastikan tidak ada rahasia atau berkas build dalam perubahan.
- Pastikan `ARCHITECT.md` sesuai dengan struktur, alur eksekusi, sistem/pola yang benar-benar masih ada, serta tes terkait.
- Catat hasil benchmark di `doc/TEST_RESULTS.md`. `doc/ROADMAP.md` dan `doc/GOLDENRULES.md` bersifat lokal dan tidak dipush; jangan mengubah statusnya menjadi bukti yang seolah-olah sudah tersimpan di remote.
- Setelah perubahan tervalidasi, push backup/update GitHub menggunakan `scripts/push-github.sh`. Tinjau daftar staged files dan pastikan hanya berkas yang memang boleh dibagikan yang dikirim.
- Laporkan ringkas apa yang berubah, tes dan benchmark yang dijalankan, hasil atau keterbatasan yang tersisa, serta commit/push jika dilakukan. Jangan mengaku berhasil jika verifikasi atau push gagal.

## Arah proyek

FlowCode sedang dikembangkan sebagai bahasa pemrograman mandiri untuk Flowork OS. Sasaran berikutnya mencakup runtime yang dapat di-embed dan integrasi GUI Slint; CLI tetap menjadi jalur pengembangan. Ikuti urutan roadmap dan jangan menganggap kebutuhan GUI, web, concurrency, atau compiler native sudah tersedia sebelum dirancang, diimplementasikan, dan diuji.
