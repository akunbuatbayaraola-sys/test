# Plan: Profil Build Dev/Release dan Release Hardening

> **Catatan penyelarasan (2026-12-20):** Sesuai keputusan arsitektur terkunci di [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md) dan [ROADMAP.md](./ROADMAP.md), **backend produksi pertama** adalah bytecode ter-serialisasi berversi (`.flowc`) + VM mandiri (`Backend::BytecodeV1`). Arah executable native AOT (mis. Cranelift/LLVM) dan release hardening pada dokumen ini berlaku untuk **tahap lanjutan setelah konformansi**. `src/native_x64.rs` (`flow build --native`) hanya prototipe eksperimental Linux x86-64 terbatas, bukan backend produksi.

## Tujuan

Rancang dua profil build untuk compiler produksi FlowCode:

- **Dev** memudahkan pengembangan, diagnosis, dan debugging.
- **Release** menghasilkan artifact produksi yang efisien serta boleh memakai hardening terukur untuk menaikkan biaya reverse engineering dan mendeteksi modifikasi.

Tujuannya bukan membuat binary client mustahil dianalisis. Kode yang dikirim dan dijalankan pada perangkat pengguna harus dianggap dapat diamati.

## Keputusan produk saat ini

1. Profil build adalah kebijakan compiler, bukan sintaks/semantik baru dalam bahasa FlowCode.
2. `dev` mempertahankan source location, symbols, dan metadata yang diperlukan untuk debugging; obfuscation release tidak aktif secara default.
3. `release` mengaktifkan optimisasi produksi dan dapat mengurangi metadata debug yang dibagikan. Signing/integrity checks dan obfuscation tetap opsional sampai threat model, format artifact, dukungan platform, dan dampaknya dievaluasi.
4. Simpan symbol/source map penuh untuk build release di tempat privat. Kaitkan metadata tersebut dengan build ID atau hash artifact yang tidak ambigu agar crash dapat ditelusuri ke build tepat.
5. Jangan memasukkan debug metadata palsu, password, signing key, token, atau rahasia build ke artifact.
6. Parameter password/seed, bila suatu saat diperlukan, harus punya fungsi yang dijelaskan. Jangan menyebutnya enkripsi atau perlindungan kriptografis kecuali benar-benar memakai desain kriptografi yang ditinjau. Seed obfuscation bukan secret yang menjaga kerahasiaan kode.
7. Release hardening adalah defense-in-depth: dapat menaikkan biaya analisis atau membantu deteksi modifikasi, tetapi tidak mencegah reverse engineering secara mutlak dan tidak menggantikan server-side validation.
8. Algoritma, credentials, dan business logic yang sungguh harus rahasia sebaiknya tetap berada di server bila desain produk memungkinkan.
9. Jangan menganggap semua orang yang menjalankan debugger adalah penyerang; developer tetap harus dapat menghasilkan build dev yang layak dianalisis.
10. *(Tahap lanjutan pasca-konformansi)* Setelah backend produksi pertama (`Backend::BytecodeV1` `.flowc` + VM mandiri, dikunci 2026-12-19) tuntas, arah backend native jangka panjang adalah menghasilkan executable native yang berisi instruksi mesin target. Target awal yang akan dievaluasi adalah Linux x86_64; target final tetap perlu keputusan eksplisit.
11. Jangan menulis encoding byte instruksi CPU secara manual sebagai jalan pintas compiler pertama. Pertahankan typed IR, lalu evaluasi backend codegen yang matang (misalnya Cranelift atau LLVM), assembler/linker, runtime ABI, lisensi/dependency, ukuran artifact, dan kebutuhan distribusi sebelum memilih implementasi.
12. Native executable tetap memerlukan runtime/library FlowCode untuk fitur seperti string, koleksi, error, I/O, dan capability host. Native compilation dapat mengurangi overhead interpretasi, tetapi tidak otomatis menghapus semua runtime atau menjamin executable kecil/cepat untuk semua workload.
13. Output native tidak membuat aplikasi client kebal reverse engineering. Anggap instruksi mesin dapat dianalisis; release hardening dibahas terpisah dari klaim kerahasiaan.
14. Untuk aplikasi GUI/host yang harus tetap responsif, rencanakan runtime FlowCode sebagai worker process terpisah per aplikasi atau unit isolasi yang disepakati, di bawah supervisor host yang tetap responsif. Jangan membuat process baru untuk setiap fungsi secara default.
15. PID hanya identitas proses, bukan mekanisme isolasi. Isolasi memerlukan process boundary OS, IPC yang tidak memblokir event loop, policy kapabilitas, dan resource limits yang benar-benar diberlakukan OS (CPU/waktu, memori, proses/file descriptor sesuai platform).
16. Supervisor harus dapat mendeteksi worker yang crash atau tidak merespons, melaporkan kegagalan, meminta penghentian lalu memaksa penghentian setelah timeout, serta menerapkan kebijakan restart yang jelas. Restart tidak boleh mengulang efek samping secara membingungkan; operasi IPC perlu kontrak timeout, cancellation, backpressure, dan worker shutdown.
17. Process isolation mengurangi risiko satu program menjatuhkan UI/host, tetapi tidak menjamin seluruh OS bebas hang: kernel/driver, system-wide memory pressure, dan operasi host yang tidak dapat dibatalkan tetap di luar jaminan aplikasi. Isolasi juga menambah penggunaan memori, startup, dan biaya IPC.

## Mengapa tidak menggunakan debug info palsu

Metadata palsu mengaburkan diagnosis crash untuk tim sendiri, dapat memberi hasil berbeda di tooling, dan tidak menciptakan security boundary. Untuk release, hilangkan metadata yang tidak dibutuhkan secara konsisten dari artifact publik; simpan metadata asli secara privat untuk proses diagnosis yang sah.

## Urutan implementasi

Jangan implementasikan atau menambahkan flag build release-hardening pada interpreter atau bytecode eksperimental sekarang. Urutannya:

1. Selesaikan typed IR dan invariant-nya.
2. Evaluasi backend native (Cranelift, LLVM, atau toolchain assembler/linker yang sesuai) pada prototype kecil; tetapkan target, ABI, runtime/dependency, lisensi, dan biaya pemeliharaan sebelum memilih.
3. Implementasikan backend produksi serta format artifact/versioning/runtime ABI yang menghasilkan executable native mandiri dengan runtime FlowCode yang diperlukan.
4. Tetapkan source-map/debug metadata dan build ID yang deterministik.
5. Implementasikan baseline dev/release dengan output yang dapat diuji dan artifact yang reproducible.
6. Tambahkan signing/integrity verification sesuai threat model.
7. Evaluasi obfuscation opsional pada level representasi/code yang didukung backend; jangan mengubah semantics, error contracts, atau source mapping dev.
8. Rancang batas supervisor/worker dan protokol IPC untuk host GUI/runtime embedding: lifecycle, timeout, cancellation, backpressure, crash, shutdown, restart, capability, serta OS-enforced resource limits. Pertahankan UI/event loop di luar worker.
9. Implementasikan dan uji supervisor dengan worker crash/hang, resource exhaustion yang dibatasi, IPC terputus/timeout, cancellation, serta kebijakan restart yang aman; uji bahwa UI host tetap responsif.
10. Uji kebenaran/paritas interpreter/native, ukuran executable/runtime, startup, performa, kompatibilitas, crash diagnosis, serta false-positive/detection behavior per target. Ukur biaya worker dan IPC; pisahkan compile time dari startup dan steady-state; Rust native hanya pembanding bila workload dan output setara.

## Acceptance criteria

- Dev dan release dibedakan secara eksplisit, terdokumentasi, dan punya acceptance tests.
- Jalur release menghasilkan executable native pada target yang dipilih dan dapat berjalan tanpa interpreter/VM eksperimental atau `rustc` pada mesin pengguna; runtime FlowCode yang dibutuhkan ikut ditautkan atau didistribusikan dengan kontrak yang jelas.
- Correctness native dibandingkan dengan interpreter lewat differential tests untuk program subset yang sama sebelum klaim performa dibuat.
- Backend codegen dipilih dengan alasan tertulis mencakup target, lisensi, dependency, ABI, dukungan debug, reproduksibilitas, ukuran, dan pemeliharaan.
- Dev menyediakan source mapping/symbols yang berguna; release tidak membocorkan metadata debug yang tidak diperlukan ke artifact publik.
- Symbol/source map privat cocok tepat dengan artifact melalui build ID/hash dan berhasil dipakai untuk mendiagnosis crash release pada tes.
- Signing/integrity check memverifikasi artifact yang sah dan mendeteksi perubahan; dokumentasi menyebut batasnya.
- Obfuscation—jika diimplementasikan—opsional, mempertahankan perilaku, dapat diukur overhead ukuran/performa, dan tidak mengklaim anti-RE mutlak.
- Native executable tetap didokumentasikan sebagai dapat dianalisis; tidak ada klaim bahwa format machine code menyembunyikan algoritma secara absolut.
- Crash atau hang worker tidak menjatuhkan supervisor/UI pada tes integrasi; timeout, cancellation, penghentian paksa, resource limits OS, dan kebijakan restart terverifikasi untuk target yang didukung.
- IPC tidak memblokir event loop supervisor, dan lifecycle/shutdown worker tidak membocorkan proses atau descriptor.
- Dokumentasi menyebut batas isolasi: PID bukan sandbox, dan kegagalan kernel/driver atau tekanan resource sistem bukan sesuatu yang dapat dijamin diisolasi oleh runtime.
- Tidak ada password, seed sensitif, key, credential, atau source map privat di binary publik.
- Penggunaan debug yang sah tidak diblokir atau diperlakukan sebagai bukti serangan.
- Keputusan dan hasil implementasi dicatat di spesifikasi, threat model, arsitektur, roadmap, matriks bila terkait, dan test results.

## Relasi dokumen

- Kontrak produk/compiler: [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md)
- Threat model: [THREAT_MODEL_V1.md](./THREAT_MODEL_V1.md)
- Urutan milestone: [ROADMAP.md](./ROADMAP.md)
- Handoff implementasi compiler: [SURAT_WASIAT_PENERUS.md](./SURAT_WASIAT_PENERUS.md)
