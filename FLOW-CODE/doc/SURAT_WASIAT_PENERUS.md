# Surat Wasiat untuk Agent Penerus FlowCode

Dokumen ini adalah handoff kerja untuk agent yang melanjutkan FlowCode. Baca sampai selesai sebelum mengubah source. Tujuan akhirnya adalah membangun compiler FlowCode yang benar-benar menghasilkan program FlowCode mandiri—bukan sekadar memperluas interpreter atau menyebut VM eksperimental sebagai compiler produksi.

## Instruksi pembuka untuk agent

> Lanjutkan FlowCode dari repository dan dokumen yang diberikan. Periksa kondisi Git dan revisi aktual terlebih dahulu; jangan berasumsi bahwa isi handoff ini lebih baru daripada source. Baca semua dokumen prasyarat di bagian “Baca sebelum bekerja”, lalu audit implementasi dan acceptance tests yang relevan. Kerjakan bertahap sampai ada compiler, test runner, dan debugger sesuai gerbang roadmap. Jangan mencentang pekerjaan yang belum terbukti, jangan menimpa perubahan yang bukan pekerjaanmu, jangan mengarang hasil benchmark, dan jangan mengklaim siap produksi/self-hosting sebelum acceptance criteria benar-benar lulus. Jika scope produk atau ABI belum diputuskan, dokumentasikan opsi dan dampaknya, lalu jangan membakukan asumsi secara diam-diam.

Jika yang diberikan hanya folder `doc/`, minta pemilik proyek menyertakan repository source, tes, examples, dan scripts sebelum mencoba implementasi. Dokumen saja tidak cukup untuk mengubah atau memverifikasi compiler.

## Status saat handoff

- Baseline sebelum integrasi snapshot terbaru: commit `3432d1d` (`Integrate latest FlowCode self-hosting snapshot`), branch `main`. Selalu cek ulang `git status`, `git log`, branch, dan remote sebelum bekerja.
- Audit status seluruh 221 ID inventaris telah dilakukan. Matriks memiliki 221 baris data; ID yang sekadar ditunda atau parsial **bukan** fitur yang terimplementasi.
- #011 hanya menyediakan `stop` tanpa nilai hasil loop. #033 hanya menyediakan interpolasi `$identifier`; keduanya belum memenuhi cakupan penuh judul inventaris.
- Compiler memiliki Typed IR terverifikasi, backend bytecode `BytecodeV1`, `flow test`, `flow debug`, embedding `FlowEngine`, manifest `flowapp.toml`, dan `fs.write_bytes`; `.flowc` tetap memerlukan runtime FlowCode dan bukan native executable. Compiler Stage 1 kini mencapai fixed-point Stage 2/3 dan parity untuk 11 contoh Phase 1 serta 48 contoh Phase 2, tetapi belum memenuhi seluruh 137 fitur. Dashboard `dashboard/` adalah tooling lokal yang hanya bind ke loopback; tidak menjadikan FlowCode sandbox.
- Validasi setelah integrasi snapshot: **328 tes lulus, 0 gagal, 1 diabaikan**; formatter, strict Clippy, `cargo check --all-targets`, source-format checks, release self-hosting fixed-point test, dashboard build, dan empat API smoke tests lulus. Rincian perintah dan cakupan ada di `doc/TEST_RESULTS.md`; ulangi verifikasi setelah perubahan lanjutan.
- Dokumen `doc/` tracked di project, tetapi `doc/ROADMAP.md` tetap lokal dan tidak boleh dipush; `doc/plan.md` adalah catatan keputusan proyek. Periksa `git status` dan daftar staged files; jangan pernah mengirim `uploader.env`, `.env*`, atau konfigurasi privat.
- **Keputusan arsitektur terkunci (2026-12-19, lihat `doc/FLOWCODE_V1_SPEC.md` & `doc/ROADMAP.md`):**
  1. Batas parsial v1 (`#011`, `#033`, `#151`, `#155`, `#177`) dikunci di cakupan sekarang agar Safe Core v1 segera membuka Fase 3A; item tersebut tetap berstatus `PARTIAL` (bukan selesai penuh), dan hardening `sys.run` (`#177`) masuk Fase 5C.
  2. Backend produksi pertama (Fase 3B/3C) adalah **bytecode ter-serialisasi berversi + VM FlowCode mandiri** setelah Typed IR tervalidasi—bukan native codegen langsung dan bukan `FlowCode -> Rust -> rustc`.
  3. Kerjakan **3A–3E + dogfooding awal Slint (Fase 4)** sebelum memulai compiler self-hosted (3F), dan evaluasi penambahan minimal `enum` + `match` (`#015`, `#007`) sebelum menulis Stage 1 dalam FlowCode.

## Baca sebelum bekerja

Di repository, baca sekurangnya:

1. `ARCHITECT.md`
2. `doc/ROADMAP.md`
3. `doc/FLOWCODE_V1_SPEC.md`
4. `doc/FEATURE_MATRIX.csv`
5. `doc/TEST_RESULTS.md`
6. `doc/README.md`
7. `doc/THREAT_MODEL_V1.md`
8. parser, checker, runtime, module loader, bytecode/compiler API, tests, examples, benches, serta scripts terkait perubahan.

Periksa juga `.gitignore`, semua perubahan worktree, dan staged files. Jangan membersihkan atau mengembalikan perubahan yang bukan pekerjaan Anda.

## Urutan kerja wajib

### 1. Tetapkan baseline dan gerbang yang benar

- Catat commit, branch, status worktree, versi Rust/toolchain, OS, dan target.
- Verifikasi struktur CSV (221 ID unik berurutan dan 7 kolom) serta cocokkan status matriks dengan checklist dan implementasi.
- Bedakan tiga hal: **inventaris sudah diaudit**, **fitur tersedia**, dan **fase roadmap lulus**. Satu tidak otomatis membuktikan yang lain.
- Roadmap Fase 3 punya prasyarat implementasi Fase 2 yang lebih luas. Jangan menyimpulkan prasyarat itu lulus hanya karena 221 ID sudah diberi status. Audit kriteria Fase 2 satu per satu; jika fitur sengaja ditunda, catat alasan, cakupan yang tidak tersedia, bukti penolakan/ketiadaan API, dan dampaknya pada compiler.
- Jangan menandai #011 atau #033 sebagai penuh kecuali implementasi, spesifikasi, tes, contoh, dan bukti yang setara sudah menutup cakupan sisanya.

### 2. Bangun typed IR sebelum backend produksi

Kontrak desain ada di `doc/FLOWCODE_V1_SPEC.md`. Minimum typed IR harus:

- Menyimpan tipe konkret bagi setiap expression, binding, parameter, return, dan statement yang relevan.
- Menggunakan symbol ID ter-resolve, bukan mengandalkan pencarian ulang nama string saat lowering.
- Mempertahankan source span/source ID untuk diagnostic compile-time dan runtime.
- Menyatakan control flow, branch, loop, return, `stop`/`next`, dan error path secara eksplisit.
- Memvalidasi invariant IR sebelum backend menerimanya; kegagalan harus error yang jelas, bukan panic atau fallback sukses.
- Tidak menciptakan borrow, closure capture, pointer, layout native, concurrency, atau capability yang tidak dijanjikan semantik v1.
- Menjadi input wajib backend produksi. Jangan membuat backend produksi baru dengan menambah pencocokan AST ad hoc.

Periksa desain checker yang ada: tipe internal dan proses inference saat ini tidak otomatis menghasilkan anotasi typed IR. Rancang batas yang menjaga satu sumber kebenaran bagi pemeriksaan tipe dan konstruksi IR; hindari mengulang seluruh checker tanpa kebutuhan yang terbukti.

### 3. Putuskan target dan bentuk artefak sebelum menjanjikan distribusi

Linux x86_64 adalah target host spike awal, bukan keputusan final target produk atau format binary. Sebelum artefak produksi dibuat, tetapkan dan dokumentasikan:

- target triple/arsitektur awal dan dukungan platform;
- apakah backend awal berupa bytecode yang diserialisasi atau native code, serta alasan pilihan;
- format/versioning artefak, loader/VM atau runtime pendamping, dan kebijakan kompatibilitas;
- capability/runtime ABI, input program, filesystem/project root, stdin/stdout/stderr, error/exit behavior;
- determinisme build: canonical module order, tanpa timestamp, absolute build path, atau environment tersembunyi;
- toolchain build developer versus kebutuhan pengguna saat menjalankan artefak.

Pengguna akhir tidak boleh memerlukan `rustc` untuk mengompilasi/menjalankan program FlowCode produksi. Rust boleh menjadi host bootstrap sementara. Dilarang menyamarkan transpile FlowCode → Rust → `rustc` sebagai compiler FlowCode mandiri.

### 4. Buktikan konformansi sebelum optimasi

- Tambahkan tes differential interpreter/compiler untuk program subset yang sama: stdout, nilai, error, source location, dan efek samping yang diizinkan harus cocok.
- Bangun suite konformansi dari acceptance tests dan examples; catat subset yang belum didukung backend dengan error eksplisit.
- Pertahankan semantics v1 dan batas capability. Tambahkan negative tests untuk syntax/API yang ditunda agar tidak diterima diam-diam.
- Implementasikan FlowCode test runner sebagai alat pengguna yang memiliki discovery, isolasi hasil, assertion, expected error/diagnostic, ringkasan pass/fail, exit status, serta determinisme. Tes Rust internal tidak menggantikannya.
- Implementasikan debugger sebagai deliverable tersendiri: breakpoint, continue, stepping, stack frame, inspeksi lokal, runtime error, dan source mapping setelah lowering. `debug.print` bukan debugger.
- Baru optimalkan setelah paritas correctness jelas. Bandingkan Rust native hanya pada workload/algoritma/input/output yang sungguh sepadan; pisahkan compile time, startup, dan steady-state; lakukan warm-up dan beberapa sampel, validasi output, serta laporkan hasil buruk dengan jujur. Untuk hal yang tidak bermakna diukur, catat N/A beserta alasannya.

### 5. Buktikan bootstrap dan klaim kesiapan

Jalankan compiler bootstrap host untuk membuat compiler FlowCode tahap 1, lalu gunakan tahap 1 untuk membangun tahap 2. Bandingkan determinisme artefak/hasil, jalankan suite konformansi, dan ulangi dari clean checkout. Kurangi ketergantungan bootstrap hanya setelah hasil dapat diulang.

Jangan menyebut compiler produksi/self-hosted siap sampai gerbang roadmap mencakup compile, run, test, dan debug pada clean environment tanpa `rustc` sebagai compiler program; suite test runner dan acceptance debugger lulus; serta bootstrap berjenjang dapat diulang. “Bytecode dapat dijalankan oleh VM Rust” bukan bukti gerbang ini.

## Aturan perubahan dan bukti

- Ikuti kontrak FlowCode v1 dan pola kode/diagnostic yang ada. Jangan memperluas bahasa/API tanpa keputusan nama, tipe, error, batas, dan immutability.
- Untuk perubahan subsystem, backend, ABI, representasi penting, capability, atau alur lintas sistem: perbarui `ARCHITECT.md` dalam perubahan yang sama.
- Untuk setiap perubahan fitur/logika: implementasi, type-checking, tes positif dan negatif, edge cases, runnable example, dokumentasi, matriks, serta roadmap hanya jika acceptance criteria lulus.
- Catat verifikasi di `doc/TEST_RESULTS.md`: tanggal, commit/revisi, perintah persis, cakupan, status, benchmark/N/A, dan iterasi yang gagal lalu diperbaiki.
- Jalankan setidaknya `cargo +stable fmt --check`, `cargo +stable test`, `cargo +stable clippy --all-targets -- -D warnings`, dan `cargo +stable check --all-targets`; tambahkan tes penerimaan/examples/bench yang relevan.
- Jangan memperlakukan keberhasilan build, AST checker, benchmark interpreter, atau API eksperimental sebagai bukti compiler production.
- Jangan memasukkan token, credentials, `.env`, file privat, atau build output ke commit maupun unggahan. Sebelum mengunggah workspace ke layanan eksternal, tinjau daftar file yang dibagikan.
- Jika melakukan push ke remote proyek, ikuti prosedur proyek yang ada, gunakan `scripts/push-github.sh`, tinjau daftar staged files, dan jangan sertakan `doc/` kecuali pemilik proyek meminta secara eksplisit.

## Referensi utama

- `ARCHITECT.md` — arsitektur source yang benar-benar berjalan.
- `doc/ROADMAP.md` — sasaran, dependensi, checklist dan gerbang fase.
- `doc/FLOWCODE_V1_SPEC.md` — bahasa v1 dan kontrak pipeline compiler.
- `doc/FEATURE_MATRIX.csv` — status dan bukti per ID inventaris.
- `doc/TEST_RESULTS.md` — hasil tes, benchmark, serta keterbatasan yang tercatat.
- `doc/THREAT_MODEL_V1.md` — batas keamanan runtime dan kapabilitas host.

Jika ada konflik antara wasiat ini dan source/tes terbaru, investigasi, perbarui handoff, dan ikuti bukti implementasi terkini—jangan mempertahankan informasi usang hanya karena tertulis di sini.
