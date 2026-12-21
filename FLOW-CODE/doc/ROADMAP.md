# FlowCode Roadmap

Roadmap aktif FlowCode menuju bahasa utama untuk aplikasi dan komponen Flowork OS. Dokumen ini memuat tujuan, urutan kerja, dependensi antar-fase, keputusan terbuka, dan checklist penerimaan.

Aturan status checkbox (selaras dengan [SURAT_WASIAT_PENERUS.md](./SURAT_WASIAT_PENERUS.md) dan [GOLDENRULES.md](./GOLDENRULES.md)):

- `[x]` hanya untuk item yang **implementasi, dokumentasi, dan tes penerimaannya benar-benar lulus** (termasuk detail internal runtime yang ditandai `[IMPL-DETAIL]`).
- `[ ]` digunakan untuk item yang masih **parsial (`[PARTIAL]`)**, **ditunda (`[DEFERRED]`)**, atau **belum diimplementasikan/diverifikasi**. Audit inventaris yang sudah selesai **tidak** sama dengan fitur terimplementasi penuh.
- Hasil tes, tabel benchmark, dan iterasi optimasi disimpan terpisah di [TEST_RESULTS.md](./TEST_RESULTS.md); roadmap tidak menyalin angka benchmark.

## Sasaran Akhir

- [ ] FlowCode menjadi bahasa aplikasi untuk Flowork OS, dengan toolchain yang dapat dibangun dan dipaketkan secara mandiri.
- [ ] Seluruh 221 entri pada inventaris historis memiliki disposisi dan bukti penerimaan yang jelas; setiap fitur yang diterima berjalan dan dites, sedangkan entri duplikat/berbahaya/belum dispesifikasikan terdokumentasi eksplisit tanpa klaim palsu.
- [ ] FlowCode memiliki compiler, test runner, dan debugger mandiri; compiler dapat membangun ulang dirinya sendiri tanpa memakai `rustc` sebagai compiler program FlowCode.
- [ ] Aplikasi FlowCode dapat terhubung ke GUI Slint melalui API embedding/runtime stabil tanpa mengekspos AST atau layout internal `Value`.
- [ ] Aplikasi FlowCode dapat ditargetkan ke web melalui runtime WebAssembly di browser dan/atau backend server dengan batas kapabilitas yang terdokumentasi.
- [ ] Fitur native, FFI, concurrency, jaringan, GPU, atau memori mentah hanya diaktifkan dengan kontrak keamanan, izin kapabilitas, dan pengujian platform yang eksplisit.

## Peta Dependensi Antar-Fase

```text
Fase 1: Spesifikasi Produk, Inventaris 221, & Bahasa Inti [SELESAI]
   |
   v
Fase 2: Safe Core v1, Celah Parsial & Disposisi 221 Entri [AUDIT SELESAI; PENUTUPAN & KEPUTUSAN PARSIAL TERBUKA]
   |
   +--> (Prasyarat: Exit Gate Fase 2 Safe Core v1 + Keputusan Arsitektur 3B)
   v
Fase 3: Typed IR -> Backend Mandiri -> Test Runner -> Debugger -> Self-Hosting
   |-- 3A: Typed IR & Verifier (wajib sebelum backend produksi)
   |-- 3B: Target Triple, Format Artefak, & Runtime ABI
   |-- 3C: Backend Compiler Produksi & Differential Testing
   |-- 3D: FlowCode Test Runner Mandiri (`flow test`)
   |-- 3E: Protokol Debug & Debugger Interaktif (`flow debug`)
   +-- 3F: Bootstrap Berjenjang (Stage 0 -> Stage 1 -> Stage 2)
   |
   v
Fase 4: Runtime Embedding Stabil & Integrasi GUI Slint (4A–4D)
   |
   v
Fase 5: Toolchain Produksi Flowork OS, Keamanan, & Distribusi Aplikasi (5A–5D)
   |
   v
Fase 6: WebAssembly, FFI Produk, Portabilitas, & Penutupan Roadmap (6A–6D)
   |
   v
Fase 7: Native Self-Hosting & Pemutusan Ketergantungan Rust Toolchain (7A–7D)

Jalur Paralel Opsional (memerlukan desain & persetujuan terpisah; tidak memblokir Safe Core v1):
- Ekspansi Bahasa v2+: enum/match, generics/traits, closures, tuple, file handles, concurrency, jaringan, raw/FFI
```

## Aturan Pelaksanaan dan Syarat Checklist

- [x] Audit semua 221 entri inventaris lama dan catat nama kanonis, kategori (operator, sintaks, pustaka, runtime, atau toolchain), dependensi, status, serta tes penerimaannya di [FEATURE_MATRIX.csv](./FEATURE_MATRIX.csv).
- [x] Pertahankan nomor inventaris asal `001–221` dalam matriks pelacakan agar tidak ada fitur yang terlewat.
- [ ] Untuk setiap entri yang masih `[PARTIAL]` atau `[DEFERRED]` sebelum dibuka ke implementasi: tetapkan sintaks/API FlowCode resmi, tipe dan error, efek samping/kapabilitas, contoh program, serta tes sukses dan gagal.
- [x] Jangan menganggap token yang berhasil diparse sebagai fitur selesai; perilaku harus lolos type-check/runtime atau jalur toolchain yang relevan.
- [x] Jika entri berbahaya, bertentangan, duplikat, atau tidak portabel, dokumentasikan keputusan dan padanan aman; jangan mencentang diam-diam atau mengklaim tersedia tanpa perilaku yang dapat diuji.
- [ ] Setiap logic atau fitur baru wajib dibandingkan performanya dengan implementasi Rust yang setara: gunakan algoritma, input, output, dan kondisi pengukuran yang sepadan, lalu verifikasi hasilnya sama sebelum membandingkan waktu. Jika performanya memang tidak dapat diukur secara bermakna, catat alasan dan status N/A di [TEST_RESULTS.md](./TEST_RESULTS.md).
- [ ] Ukur build release dengan warmup dan beberapa sampel pada mesin/toolchain yang sama; catat versi Rust, lingkungan, ukuran workload, median, dan hasil kebenaran di [TEST_RESULTS.md](./TEST_RESULTS.md). Pisahkan waktu compile, startup, dan eksekusi jika relevan.
- [ ] Jika FlowCode lebih lambat dari Rust, profilkan dan optimalkan lalu ukur ulang tanpa mengubah kebenaran atau keamanan; targetkan lebih cepat, sekurangnya setara bila belum tercapai. Jangan nyatakan target performa fitur selesai sebelum hasil dan setiap selisih yang belum teratasi dicatat.
- [ ] Catat setiap hasil tes, benchmark, dan iterasi optimasi di [TEST_RESULTS.md](./TEST_RESULTS.md); jangan menyamakan benchmark yang berbeda workload atau metodologi sebagai perbandingan langsung.
- [ ] Jalankan `cargo fmt --check`, `cargo test`, `cargo clippy --all-targets -- -D warnings`, dan tes penerimaan fitur yang berubah sebelum setiap milestone dinyatakan selesai.
- [ ] Selama Rust masih dipakai sebagai host bootstrap, pisahkan secara jelas kebutuhan membangun toolchain dari kebutuhan mengompilasi/menjalankan program FlowCode; target mandiri berarti pengguna tidak perlu Rust untuk membangun aplikasi FlowCode.

## Catatan Hasil

Hasil tes, benchmark, dan iterasi optimasi disimpan terpisah dari roadmap di [TEST_RESULTS.md](./TEST_RESULTS.md). Ringkasan arsitektur aktual disimpan di [../ARCHITECT.md](../ARCHITECT.md), dan aturan keamanan runtime di [THREAT_MODEL_V1.md](./THREAT_MODEL_V1.md).

## Rekap Audit & Status 221 Entri Inventaris

Sinkronisasi langsung dengan [FEATURE_MATRIX.csv](./FEATURE_MATRIX.csv) (221 ID unik berurutan `001–221`):

| Status | Tag | Jumlah | Checkbox | Keterangan |
|---|---|---:|---|---|
| Supported (MVP / Phase 2 / v1 / subset bernama / bootstrap) | `SUPPORTED` | 137 | `[x]` | Terimplementasi dengan bukti kode, contoh, dan tes pada matriks |
| Supported (runtime implementation detail) | `IMPL-DETAIL` | 1 | `[x]` | `#161`: copy-on-write internal `Arc<BTreeMap>` untuk map immutable; bukan API bahasa publik |
| Partial MVP | `PARTIAL` | 5 | `[ ]` | `#011`, `#033`, `#151`, `#155`, `#177`; sebagian cakupan belum selesai/deferred |
| Deferred (by design / not in MVP / public API) | `DEFERRED` | 78 | `[ ]` | Belum memiliki sintaks/API v1; memerlukan kontrak baru sebelum diimplementasikan |
| **Total** | | **221** | | **138 `[x]` · 83 `[ ]`** |

### Rekap per Domain

| Domain | Rentang ID | Total | Supported | Impl Detail | Partial | Deferred |
|---|---|---:|---:|---:|---:|---:|
| language/syntax/type | `001–030` | 30 | 15 | 0 | 1 | 14 |
| I/O/diagnostics/compile-time | `031–047` | 17 | 11 | 0 | 1 | 5 |
| numeric/character | `048–062` | 15 | 15 | 0 | 0 | 0 |
| text/Unicode | `063–077` | 15 | 15 | 0 | 0 | 0 |
| collections/iterators | `078–118` | 41 | 35 | 0 | 0 | 6 |
| Option/Result/errors | `119–131` | 13 | 12 | 0 | 0 | 1 |
| filesystem/path/terminal | `132–148` | 17 | 12 | 0 | 0 | 5 |
| conversion/ownership/memory | `149–161` | 13 | 2 | 1 | 2 | 8 |
| concurrency/synchronization | `162–173` | 12 | 0 | 0 | 0 | 12 |
| system/process/network | `174–184` | 11 | 2 | 0 | 1 | 8 |
| type behaviors/compiler attributes | `185–203` | 19 | 10 | 0 | 0 | 9 |
| slice/collection/text | `204–210` | 7 | 7 | 0 | 0 | 0 |
| OS strings/FFI/raw memory/fatal diagnostics | `211–221` | 11 | 1 | 0 | 0 | 10 |

## Checklist 221 Entri Inventaris

Daftar berikut mempertahankan seluruh judul 221 konsep dari inventaris historis. Ini bukan klaim bahwa semuanya operator bahasa; beberapa adalah sintaks, pustaka, runtime, atribut, atau fitur toolchain. Status checkbox telah disinkronkan dengan [FEATURE_MATRIX.csv](./FEATURE_MATRIX.csv) sehingga entri `PARTIAL` dan `DEFERRED` tidak ditandai selesai.

- [x] `SUPPORTED` 001 — Mendeklarasikan fungsi (`@name` dengan parameter bertipe)
- [x] `SUPPORTED` 002 — Membuat variabel (immutable secara default; `-> name`)
- [x] `SUPPORTED` 003 — Membuat variabel atau referensi bisa diubah (mutable; `-> set name`)
- [ ] `DEFERRED` 004 — Membuat konstanta tetap (ditunda: grammar constant expression, dependency/cycle, dan diagnostic waktu kompilasi belum ditentukan)
- [ ] `DEFERRED` 005 — Membuat variabel global dengan alamat memori tetap sepanjang program berjalan (ditunda: ABI/alamat tetap dan lifetime lintas target tidak cocok dengan value runtime portable)
- [x] `SUPPORTED` 006 — Percabangan kondisi (`yes ->` dan opsional `no ->`)
- [ ] `PARTIAL` 007 — Pattern matching (bootstrap subset: exhaustive `expr -> match` untuk user-defined `#Enum` dengan payload posisional & wildcard `_` terverifikasi di interpreter + IR + `.flowc` v2 VM; guard/nested pattern/pattern pada `Option`/`Result` belum didukung)
- [x] `SUPPORTED` 008 — Perulangan tak terbatas (`loop true`, dibatasi execution-step limit)
- [x] `SUPPORTED` 009 — Perulangan selama kondisi bernilai true (`loop bool`)
- [x] `SUPPORTED` 010 — Perulangan untuk menelusuri iterator/koleksi (`collection -> loop item`)
- [ ] `PARTIAL` 011 — Menghentikan perulangan (valueless `stop` tersedia; hasil loop ditunda karena loop v1 adalah statement dan aturan tipe/label/nested-loop belum ditentukan)
- [x] `SUPPORTED` 012 — Melompati sisa iterasi saat ini dan lanjut ke iterasi berikutnya (`next`)
- [x] `SUPPORTED` 013 — Mengembalikan nilai dari fungsi lebih awal (`back`)
- [x] `SUPPORTED` 014 — Mendefinisikan tipe data kustom berbasis field (`#Struct`)
- [ ] `PARTIAL` 015 — Mendefinisikan tipe data dengan beberapa varian pilihan (bootstrap subset: `#Enum` unit & payload posisional rekursif + `Enum.Variant` + `EmbedValue::Enum` + dual `.flowc` v1/v2 codec + anotasi tipe lintas modul `#mod.Enum`/`#mod.Struct` terverifikasi; konstruksi `mod.Enum.Variant` lintas modul belum diimplementasikan)
- [ ] `DEFERRED` 016 — Mengimplementasikan method atau kontrak perilaku pada tipe data kustom (ditunda: tidak ada method lookup/receiver atau impl coherence semantics)
- [ ] `DEFERRED` 017 — Mendefinisikan kontrak perilaku bersama (ditunda: trait/interface identity, bounds, dan dispatch model belum ditentukan)
- [ ] `DEFERRED` 018 — Membuat alias untuk tipe data lain (ditunda: type identity, recursive alias, dan diagnostic policy belum ditentukan)
- [ ] `DEFERRED` 019 — Menulis batasan tipe generik agar lebih rapi (ditunda: v1 hanya memiliki generic built-in; generic user declaration/bounds belum ditentukan)
- [ ] `DEFERRED` 020 — Mendeklarasikan modul (ditunda: modul v1 berbasis file `use`; inline module tree/visibility belum memiliki kontrak)
- [x] `SUPPORTED` 021 — Mengimpor item/modul ke dalam scope saat ini (`use module`)
- [x] `SUPPORTED` 022 — Membuat item bisa diakses dari luar modul (public; nama `_` tetap private)
- [ ] `DEFERRED` 023 — Merujuk ke akar proyek, modul induk, atau modul/objek saat ini (ditunda: modul v1 berbasis file datar, tanpa module tree/qualifier root-parent-current)
- [x] `SUPPORTED` 024 — Melakukan konversi tipe data primitif (`convert.to_int`, `convert.to_float`) atau mengganti nama module import (`use name as alias`)
- [ ] `DEFERRED` 025 — Memaksa fungsi anonim (closure) mengambil alih kepemilikan variabel dari luar (ditunda: function value, capture dan ownership semantics belum ada)
- [ ] `DEFERRED` 026 — Mengambil referensi di dalam pattern matching (ditunda: pattern matching/ref-binding contract belum tersedia)
- [ ] `DEFERRED` 027 — Membuka akses operasi memori tingkat rendah yang tidak dicek pemeriksaan memori otomatis (ditunda: raw memory tidak disediakan; runtime menjaga akses memori aman)
- [ ] `DEFERRED` 028 — Mendefinisikan dan menunggu eksekusi fungsi asinkron (ditunda: belum ada scheduler/future/cancellation semantics)
- [ ] `DEFERRED` 029 — Menghubungkan kode dengan bahasa pemrograman lain (FFI, misal C) (ditunda: ABI dan host capability boundary belum ditentukan)
- [ ] `DEFERRED` 030 — Menandai objek perilaku untuk dynamic dispatch (ditunda: belum ada trait object/dynamic dispatch model)
- [x] `SUPPORTED` 031 — Cetak teks ke stdout dengan/tanpa newline (`io.write(string)` dan `io.show(value)`)
- [x] `SUPPORTED` 032 — Cetak pesan ke stderr terpisah (`io.show_error(string)`)
- [ ] `PARTIAL` 033 — Membuat teks (string) baru dari format teks (parsial: `$identifier` tersedia; format-specifier/expression umum ditunda sampai grammar dan escaping ditentukan)
- [ ] `DEFERRED` 034 — Menulis teks terformat ke buffer atau file (ditunda: belum ada format-specifier contract atau string-builder/buffer output API)
- [x] `SUPPORTED` 035 — Membuat daftar/array dinamis dengan isi awal secara instan (`[value, ...]`)
- [x] `SUPPORTED` 036 — Mencetak nilai dengan lokasi proyek, baris, dan kolom melalui `debug.print(value)` ke stderr tanpa mencampur stdout
- [x] `SUPPORTED` 037 — Menghentikan eksekusi FlowCode dengan pesan error (`debug.fail(string)`; host Rust tetap berjalan)
- [x] `SUPPORTED` 038 — Penanda fungsi belum selesai (`debug.todo`; berhenti dengan runtime error berlokasi sumber)
- [x] `SUPPORTED` 039 — Penanda bagian yang belum diimplementasikan (`debug.unimplemented`; berhenti dengan runtime error berlokasi sumber)
- [x] `SUPPORTED` 040 — Penanda cabang yang tak mungkin dicapai (`debug.unreachable`; berhenti dengan runtime error berlokasi sumber)
- [x] `SUPPORTED` 041 — Memastikan kondisi boolean bernilai benar (`debug.assert`; gagal menghasilkan runtime error berlokasi sumber)
- [x] `SUPPORTED` 042 — Memastikan dua nilai sama / tidak sama (`==` / `!=`, structural equality)
- [ ] `DEFERRED` 043 — Mengecek apakah suatu nilai cocok dengan pola tertentu (hasil boolean) (ditunda: bergantung pada grammar pola dan aturan kesetaraan pattern yang belum tersedia)
- [x] `SUPPORTED` 044 — Mengecek target OS runtime (`sys.target_os`; mengembalikan target compile, bukan probe host)
- [ ] `DEFERRED` 045 — Menyisipkan isi file eksternal langsung ke dalam binary saat compile (ditunda: belum ada evaluator compile-time; perlu aturan project-root, ukuran, dan reproducibility)
- [ ] `DEFERRED` 046 — Membaca environment variable saat waktu kompilasi (ditunda: belum ada build-config/cache contract dan kebijakan environment allowlist)
- [ ] `DEFERRED` 047 — Menggabungkan literal teks saat waktu kompilasi (ditunda: belum ada constant-expression evaluator; concatenation runtime tidak disamakan dengan compile-time)
- [x] `SUPPORTED` 048 — Mengembalikan nilai kosong jika terjadi overflow (tidak crash)
- [x] `SUPPORTED` 049 — Jika overflow, mentok di nilai maksimum/minimum tipe datanya
- [x] `SUPPORTED` 050 — Jika overflow, memutar balik ke nilai awal
- [x] `SUPPORTED` 051 — Nilai absolut (positif)
- [x] `SUPPORTED` 052 — Pangkat bilangan bulat / desimal
- [x] `SUPPORTED` 053 — Akar kuadrat / akar pangkat tiga (bilangan desimal)
- [x] `SUPPORTED` 054 — Pembulatan ke bawah, atas, terdekat, atau buang desimal
- [x] `SUPPORTED` 055 — Trigonometri (dalam radian)
- [x] `SUPPORTED` 056 — Nilai terkecil / terbesar
- [x] `SUPPORTED` 057 — Membatasi angka dalam rentang tertentu
- [x] `SUPPORTED` 058 — Cek apakah bilangan desimal bukan angka (NaN) atau tak hingga
- [x] `SUPPORTED` 059 — Cek jenis karakter (huruf, angka, atau keduanya)
- [x] `SUPPORTED` 060 — Cek apakah spasi, tab, atau newline
- [x] `SUPPORTED` 061 — Cek huruf besar atau kecil
- [x] `SUPPORTED` 062 — Mengubah karakter angka menjadi nilai numerik
- [x] `SUPPORTED` 063 — Membuat teks (string) baru
- [x] `SUPPORTED` 064 — Menambah karakter / teks di belakang
- [x] `SUPPORTED` 065 — Menghapus dan mengambil karakter terakhir
- [x] `SUPPORTED` 066 — Menyisipkan / menghapus karakter di indeks tertentu
- [x] `SUPPORTED` 067 — Mengosongkan isi teks (string)
- [x] `SUPPORTED` 068 — Mengganti semua kecocokan teks
- [x] `SUPPORTED` 069 — Panjang dalam byte / cek kosong
- [x] `SUPPORTED` 070 — Cek apakah mengandung subteks
- [x] `SUPPORTED` 071 — Cek awalan / akhiran teks
- [x] `SUPPORTED` 072 — Mencari indeks byte pertama dari kecocokan (nilai opsional)
- [x] `SUPPORTED` 073 — Hapus spasi di pinggir teks
- [x] `SUPPORTED` 074 — Memecah teks menjadi iterator
- [x] `SUPPORTED` 075 — Iterasi per karakter Unicode / per byte mentah
- [x] `SUPPORTED` 076 — Ubah kapitalisasi huruf
- [x] `SUPPORTED` 077 — Ubah teks jadi tipe data lain (misal bilangan bulat atau desimal)
- [x] `SUPPORTED` 078 — Buat daftar/array dinamis kosong / dengan kapasitas memori awal
- [x] `SUPPORTED` 079 — Tambah / ambil elemen paling belakang
- [x] `SUPPORTED` 080 — Sisip / hapus di indeks tertentu (menggeser elemen lain)
- [x] `SUPPORTED` 081 — Hapus di indeks tertentu dengan cepat (tukar dengan elemen terakhir)
- [x] `SUPPORTED` 082 — Akses elemen secara aman (nilai opsional)
- [x] `SUPPORTED` 083 — Info panjang & pengosongan
- [x] `SUPPORTED` 084 — Cek keberadaan nilai
- [x] `SUPPORTED` 085 — Mengurutkan / membalik urutan
- [x] `SUPPORTED` 086 — Menghapus duplikat yang bersebelahan
- [x] `SUPPORTED` 087 — Hanya mempertahankan elemen yang memenuhi kondisi (named predicate callback: `| filter call predicate args...`; menjaga urutan list, tanpa closure)
- [x] `SUPPORTED` 088 — Menggabungkan isi koleksi lain
- [x] `SUPPORTED` 089 — Buat struktur key-value (map) kosong (versi terurut otomatis)
- [x] `SUPPORTED` 090 — Tambah atau timpa pasangan key-value
- [ ] `DEFERRED` 091 — Ambil referensi / referensi yang bisa diubah dari value (ditunda: runtime tidak memiliki reference type atau lifetime tracking)
- [x] `SUPPORTED` 092 — Hapus berdasarkan key
- [x] `SUPPORTED` 093 — Cek keberadaan key
- [x] `SUPPORTED` 094 — Ambil value jika ada, atau masukkan nilai default jika belum
- [x] `SUPPORTED` 095 — Iterasi key, value, atau keduanya
- [x] `SUPPORTED` 096 — Tambah, hapus, dan cek data unik (`Set<int|string>` dan struct orderable; operasi immutable)
- [x] `SUPPORTED` 097 — Operasi himpunan (gabungan, irisan, selisih; `Set<int|string>` dan struct orderable)
- [x] `SUPPORTED` 098 — Tambah elemen dari depan / belakang antrean
- [x] `SUPPORTED` 099 — Ambil elemen dari depan / belakang antrean
- [x] `SUPPORTED` 100 — Priority Queue (selalu mengeluarkan elemen terbesar dulu)
- [ ] `DEFERRED` 101 — Pinjam, pinjam & ubah, atau ambil alih kepemilikan elemen (ditunda: borrow checker, move rules, dan borrow lifetime belum didefinisikan)
- [x] `SUPPORTED` 102 — Mengubah setiap elemen (named function callback: `| map call function args...`; mempertahankan urutan hasil)
- [x] `SUPPORTED` 103 — Menyaring elemen yang lolos kondisi (named predicate callback: `| filter call predicate args...`; lihat juga #087)
- [x] `SUPPORTED` 104 — Gabungan penyaringan dan transformasi menggunakan nilai opsional (`| filter_map call function args...`, menerima `Option<T>`)
- [x] `SUPPORTED` 105 — Meratakan koleksi bersarang menjadi satu tingkat (`collections.flatten(list<list<T>>) -> list<T>`, mempertahankan urutan)
- [ ] `DEFERRED` 106 — Menambahkan indeks (0, a), (1, b), ... (ditunda: tidak ada tipe pair/tuple v1 untuk nilai `(index, item)`; checker menolak API yang belum didefinisikan)
- [ ] `DEFERRED` 107 — Menggabungkan dua iterator secara berpasangan (ditunda: tidak ada tipe pair/tuple v1 dan kebijakan panjang tidak sama belum ditetapkan; checker menolak API yang belum didefinisikan)
- [x] `SUPPORTED` 108 — Menyambung dua list secara eager melalui `collections.extend(list<T>, list<T>)`; bukan iterator lazy
- [x] `SUPPORTED` 109 — Ambil n elemen pertama / lewati n elemen pertama
- [x] `SUPPORTED` 110 — Membalik arah iterasi melalui `collections.reverse` lalu loop
- [ ] `DEFERRED` 111 — Memungkinkan mengintip elemen berikutnya tanpa mengambilnya (ditunda: iterator v1 belum menjadi value dan tidak memiliki cursor/state contract)
- [ ] `DEFERRED` 112 — Mengubah iterator menjadi koleksi (daftar, teks, map, dll) (ditunda: tidak ada first-class iterator atau lazy pipeline untuk dikonsumsi)
- [x] `SUPPORTED` 113 — Menjalankan aksi pada setiap elemen (`| for_each call action`; callback unit, berurutan, tanpa closure)
- [x] `SUPPORTED` 114 — Mengakumulasi list berurutan melalui `| fold call reducer initial args...`; seed dan argumen sekali, reducer bertipe sama, list kosong mengembalikan seed
- [x] `SUPPORTED` 115 — Total jumlah, hasil kali, atau banyak elemen
- [x] `SUPPORTED` 116 — Mencari nilai terkecil / terbesar
- [x] `SUPPORTED` 117 — Mencari elemen pertama / indeks pertama yang cocok
- [x] `SUPPORTED` 118 — Cek apakah minimal satu / semua elemen cocok (agregasi `list<bool>`; predicate callback deferred)
- [x] `SUPPORTED` 119 — Ambil nilai langsung (berhenti paksa/error fatal jika kosong atau error)
- [x] `SUPPORTED` 120 — Ambil nilai langsung dengan pesan error fatal kustom jika gagal
- [x] `SUPPORTED` 121 — Ambil nilai, atau pakai default jika gagal
- [x] `SUPPORTED` 122 — Ambil nilai, atau jalankan fungsi alternatif jika gagal
- [x] `SUPPORTED` 123 — Pakai nilai default bawaan tipe data (primitif int/float/bool/string)
- [x] `SUPPORTED` 124 — Lanjut ambil isi jika berhasil/ada nilai, atau langsung keluar dari fungsi jika error/kosong
- [x] `SUPPORTED` 125 — Cek status keberadaan nilai atau error (boolean)
- [x] `SUPPORTED` 126 — Ubah nilai di dalam pembungkus opsional/hasil tanpa membongkarnya
- [x] `SUPPORTED` 127 — Ubah tipe error di dalam hasil operasi ber-error
- [x] `SUPPORTED` 128 — Merangkai operasi yang juga mengembalikan nilai opsional atau hasil ber-error
- [x] `SUPPORTED` 129 — Mengubah hasil operasi ber-error menjadi nilai opsional (membuang detail error)
- [x] `SUPPORTED` 130 — Mengubah nilai opsional menjadi hasil operasi ber-error
- [ ] `DEFERRED` 131 — Meminjam isi di dalam nilai opsional/hasil (ditunda sampai tersedia model reference/borrow)
- [x] `SUPPORTED` 132 — Baca seluruh file menjadi teks atau kumpulan byte
- [x] `SUPPORTED` 133 — Buat atau timpa file dengan data
- [x] `SUPPORTED` 134 — Salin / pindah & ganti nama file
- [x] `SUPPORTED` 135 — Hapus file / hapus folder beserta isinya
- [x] `SUPPORTED` 136 — Buat folder (beserta folder induknya)
- [x] `SUPPORTED` 137 — Membaca daftar isi direktori
- [x] `SUPPORTED` 138 — Cek ukuran file, izin akses, waktu modifikasi
- [ ] `DEFERRED` 139 — Buka file untuk dibaca / ditulis (ditunda: model handle dan resource lifetime belum ditentukan)
- [ ] `DEFERRED` 140 — Buka file dengan opsi spesifik (misal append) (ditunda bersama kontrak handle)
- [ ] `DEFERRED` 141 — Baca/tulis file secara efisien pakai buffer (ditunda: belum ada streaming/handle API)
- [x] `SUPPORTED` 142 — Baca input keyboard dari terminal
- [x] `SUPPORTED` 143 — Paksa cetak buffer terminal sekarang juga (`io.flush`)
- [ ] `DEFERRED` 144 — Membuat referensi path (ditunda: path v1 tetap string; belum ada tipe path nominal)
- [x] `SUPPORTED` 145 — Cek keberadaan & jenis path (`fs.exists`, `fs.is_file`, `fs.is_dir`)
- [x] `SUPPORTED` 146 — Menggabungkan path sesuai pemisah OS (`fs.join`)
- [x] `SUPPORTED` 147 — Ambil folder induk, nama file, atau ekstensi (`fs.parent`, `fs.file_name`, `fs.extension`)
- [ ] `DEFERRED` 148 — Duplikasi penuh data di memori (ditunda: ownership/value semantics telah ditentukan; API deep-clone yang observable belum dibutuhkan)
- [x] `SUPPORTED` 149 — Konversi standar antar tipe data (`convert.to_str`, `convert.int_to_float`, dan `convert.float_to_int`; konversi float memotong ke arah nol dan mengembalikan `RangeError` bila di luar rentang)
- [x] `SUPPORTED` 150 — Konversi yang bisa gagal (mengembalikan hasil operasi ber-error) (`convert.to_int`, `convert.to_float`)
- [ ] `PARTIAL` 151 — Membuat nilai default suatu tipe (parsial: default primitive Option/Result pada #123; generic/collection defaults belum memiliki trait/type-default contract)
- [ ] `DEFERRED` 152 — Hapus nilai dari memori secara eksplisit lebih awal (ditunda: umur nilai dikelola runtime/Rust; tidak ada jaminan pelepasan deterministik sumber-level)
- [ ] `DEFERRED` 153 — Tukar isi dua variabel langsung di memori (ditunda: API mutasi dua binding/reference belum ditentukan)
- [ ] `DEFERRED` 154 — Ganti isi variabel dan kembalikan nilai lamanya (ditunda: kontrak replace atomik dan binding mutable belum ada)
- [ ] `PARTIAL` 155 — Ambil nilai variabel dan ganti isinya dengan nilai default (parsial: hanya primitive Option/Result default #123; take/reset binding belum ada)
- [ ] `DEFERRED` 156 — Cek ukuran memori tipe data dalam byte (ditunda: layout heap/runtime tidak stabil atau portable)
- [ ] `DEFERRED` 157 — Alokasi data di Heap (ditunda: alokasi merupakan detail implementasi; belum ada tipe allocator/handle aman)
- [ ] `DEFERRED` 158 — Reference Counting untuk banyak pemilik (single-thread) (ditunda sebagai API; runtime memakai shared Arc internal untuk map, bukan Rc bahasa)
- [ ] `DEFERRED` 159 — Atomic Reference Counting untuk banyak pemilik (multi-thread) (ditunda sebagai API; tidak ada kepemilikan lintas-thread)
- [ ] `DEFERRED` 160 — Interior mutability yang dicek saat runtime (ditunda: belum ada shared mutable-reference semantics)
- [x] `IMPL-DETAIL` 161 — Clone on Write (hanya clone memori jika data diubah) (didukung internal untuk map immutable melalui Arc::make_mut)
- [ ] `DEFERRED` 162 — Menjalankan kode di thread baru (mengembalikan handle thread) (ditunda: belum ada kontrak ownership, hasil, cancellation, atau shutdown)
- [ ] `DEFERRED` 163 — Menunggu thread selesai bekerja dan mengambil hasilnya (deferred; audit dan prasyarat lifecycle dicatat)
- [ ] `DEFERRED` 164 — Menjeda thread saat ini (deferred; audit dan prasyarat scheduler dicatat)
- [ ] `DEFERRED` 165 — Cek jumlah core CPU yang tersedia (deferred; audit dan prasyarat capability dicatat)
- [ ] `DEFERRED` 166 — Mengunci data agar hanya satu thread yang mengaksesnya (deferred; audit ownership/poisoning dicatat)
- [ ] `DEFERRED` 167 — Banyak pembaca bersamaan, atau satu penulis eksklusif (deferred; audit ownership/reentrancy dicatat)
- [ ] `DEFERRED` 168 — Saluran komunikasi antar thread (deferred; audit backpressure/cancellation dicatat)
- [ ] `DEFERRED` 169 — Operasi variabel lock-free yang aman untuk multi-thread (deferred; audit memory ordering dicatat)
- [ ] `DEFERRED` 170 — Variabel global thread-safe yang hanya bisa diisi satu kali (deferred; audit initialization/failure dicatat)
- [ ] `DEFERRED` 171 — Variabel global thread-safe yang baru dihitung saat pertama diakses (deferred; audit cycle/failure dicatat)
- [ ] `DEFERRED` 172 — Menahan banyak thread sampai semuanya tiba di titik yang sama (deferred; audit barrier lifecycle dicatat)
- [ ] `DEFERRED` 173 — Membuat thread tidur sampai menerima sinyal dari thread lain (deferred; audit lost-wakeup/cancellation dicatat)
- [x] `SUPPORTED` 174 — Membaca argumen baris perintah (CLI) (`sys.args`, parsial: argumen UTF-8 setelah `--`)
- [ ] `DEFERRED` 175 — Baca / atur environment variable (deferred; audit allowlist/snapshot/names dicatat)
- [ ] `DEFERRED` 176 — Cek direktori kerja saat ini (deferred; runtime tetap memakai project root)
- [ ] `PARTIAL` 177 — Menjalankan perintah OS/program eksternal & tangkap outputnya (partial; opt-in argv tanpa shell)
- [ ] `DEFERRED` 178 — Menghentikan program dengan kode keluar tertentu (deferred; audit exit/flush/embedding dicatat)
- [ ] `DEFERRED` 179 — Mengukur durasi eksekusi kode (monotonik) (deferred; audit clock/overflow/cancellation dicatat)
- [x] `SUPPORTED` 180 — Mengambil waktu jam sistem (timestamp) (`sys.now`, Unix epoch milliseconds wall clock)
- [ ] `DEFERRED` 181 — Membuat objek durasi waktu (deferred; audit unit/overflow/monotonic clock dicatat)
- [ ] `DEFERRED` 182 — Membuat server TCP (deferred; audit socket/capability/resource contract dicatat)
- [ ] `DEFERRED` 183 — Membuat koneksi klien TCP (deferred; audit timeout/address/policy contract dicatat)
- [ ] `DEFERRED` 184 — Komunikasi soket UDP (deferred; audit loss/retry/socket contract dicatat)
- [x] `SUPPORTED` 185 — Memungkinkan tipe data dicetak dalam format debug (`debug.format` menerima nilai FlowCode dan menghasilkan representasi stabil bertipe)
- [x] `SUPPORTED` 186 — Memungkinkan tipe data dicetak dalam format ramah-manusia (`io.show` menampilkan struct dengan nama field; string tetap raw dan `debug.format` terpisah)
- [x] `SUPPORTED` 187 — Mengaktifkan operator perbandingan == dan != (structural equality MVP)
- [x] `SUPPORTED` 188 — Mengaktifkan operator perbandingan urutan dan pengurutan (operator serta `collections.sort` mendukung struct dengan urutan leksikografis field declaration; tanpa comparator kustom)
- [x] `SUPPORTED` 189 — Memungkinkan tipe data dipakai sebagai key di map atau isi set (`Set<#T>` menerima struct yang field-nya mendukung structural ordering; map tetap ber-key string)
- [x] `SUPPORTED` 190 — Membuat nilai otomatis disalin (value-copy semantics untuk binding dan argumen fungsi; tidak ada move API atau jaminan deep-copy fisik)
- [ ] `DEFERRED` 191 — Menjalankan kode pembersihan otomatis (destructor) saat keluar dari scope (ditunda: belum ada ownership/drop-order/panic contract)
- [ ] `DEFERRED` 192 — Mengatur perilaku operator dereference (dipakai oleh Smart Pointers) (ditunda: tidak ada pointer/reference type atau smart-pointer API)
- [ ] `DEFERRED` 193 — Menandai tipe data aman dipindahkan ke thread lain (ditunda: v1 tidak memiliki thread execution atau Send-like type contract)
- [ ] `DEFERRED` 194 — Menandai tipe data aman diakses referensinya secara bersamaan dari banyak thread (ditunda: v1 tidak memiliki concurrency atau shared-reference contract)
- [ ] `DEFERRED` 195 — Operator overloading untuk +, -, *, /, dan [] pada tipe kustom (ditunda: belum ada user-defined operator resolution/coherence contract)
- [x] `SUPPORTED` 196 — Otomatis menghasilkan implementasi perilaku standar (struct mendapat equality/debug/display otomatis, dan ordering struktural untuk field yang mendukungnya; tanpa syntax derive)
- [ ] `DEFERRED` 197 — Kompilasi kondisional (hanya dikompilasi di OS/arsitektur tertentu) (ditunda: belum ada target/configuration predicate atau cache key contract)
- [x] `SUPPORTED` 198 — Membungkam peringatan (warning) compiler (`flow check` dan `flow run --no-warnings`; error tetap ditampilkan)
- [ ] `DEFERRED` 199 — Meminta compiler menyisipkan isi fungsi langsung ke pemanggilnya (ditunda: optimization hint milik backend; belum ada optimizer/compiler backend yang dapat memenuhinya)
- [x] `SUPPORTED` 200 — Memunculkan warning jika nilai kembalian fungsi diabaikan (warning untuk hasil fungsi user/stdlib yang dibuang langsung pada akhir statement)
- [ ] `DEFERRED` 201 — Menandai fungsi sebagai unit test (ditunda: test runner FlowCode belum tersedia; harness Rust bukan pengganti API bahasa)
- [ ] `DEFERRED` 202 — Memaksa tata letak memori struktur data mengikuti standar bahasa C (ditunda: belum ada foreign ABI, target alignment, atau padding contract)
- [ ] `DEFERRED` 203 — Mencegah compiler mengubah nama fungsi agar bisa dipanggil dari bahasa lain (ditunda: belum ada foreign ABI atau symbol naming contract)
- [x] `SUPPORTED` 204 — Memecah list menjadi potongan berukuran n (`collections.chunks`; hasil berupa list owned dan ukuran wajib positif)
- [x] `SUPPORTED` 205 — Menggeser jendela berukuran n elemen demi elemen (`collections.windows`; hasil berupa list owned)
- [x] `SUPPORTED` 206 — Membelah list menjadi dua di indeks tertentu (`collections.split_at`; indeks batas termasuk)
- [x] `SUPPORTED` 207 — Pencarian cepat O(log n) pada list terurut (`collections.binary_search`; int/string, indeks pertama)
- [x] `SUPPORTED` 208 — Menyalin seluruh elemen list (`collections.copy`; owned value copy, tanpa reference/slice)
- [x] `SUPPORTED` 209 — Mengisi list dengan satu nilai (`collections.fill`; panjang tetap, sumber immutable)
- [x] `SUPPORTED` 210 — Menggabungkan slice berisi teks menjadi satu teks (string) (`text.join`)
- [ ] `DEFERRED` 211 — Teks berakhiran null-byte (\0) yang kompatibel dengan string C (deferred; FFI ABI belum tersedia)
- [ ] `DEFERRED` 212 — Teks native OS (untuk nama file yang tidak selalu valid UTF-8) (deferred; fs menerima UTF-8)
- [ ] `DEFERRED` 213 — Tipe data primitif yang cocok dengan ABI bahasa C (deferred; C ABI bukan FFI FlowCode)
- [ ] `DEFERRED` 214 — Membuat raw pointer kosong (deferred; raw pointer dilarang pada safe v1)
- [ ] `DEFERRED` 215 — Membaca/menulis langsung ke alamat memori mentah (deferred; raw memory dilarang)
- [ ] `DEFERRED` 216 — Setara memmove dan memcpy di bahasa C (deferred; raw memory dilarang)
- [ ] `DEFERRED` 217 — Mengubah interpretasi bit mentah dari satu tipe ke tipe lain (deferred; transmute bukan API safe v1)
- [ ] `DEFERRED` 218 — Mengunci lokasi data di memori agar tidak bisa dipindahkan (deferred; pinning basis async belum ada)
- [ ] `DEFERRED` 219 — Menangkap error fatal agar tidak langsung mematikan seluruh program (deferred; runner belum memiliki catch_fatal contract)
- [ ] `DEFERRED` 220 — Mengganti perilaku/format pesan bawaan saat terjadi error fatal (deferred; diagnostics belum dapat dikustomisasi)
- [x] `SUPPORTED` 221 — Mengambil jejak tumpukan panggilan fungsi (stack trace) untuk debugging (`flow debug backtrace` dan structured frames pada error `flow exec`/`flow debug`; belum menjadi API bahasa)

## Keputusan Prioritas Produk

- Target produk pertama: aplikasi desktop Flowork OS yang menggunakan FlowCode untuk logika aplikasi dan Slint untuk GUI.
- CLI tetap menjadi antarmuka pengembangan/compiler dan jalur bootstrap; bukan target aplikasi utama pertama.
- Target web (WebAssembly/browser dan/atau server) dikerjakan setelah jalur GUI awal terbentuk dan tidak menjadi prasyarat integrasi Slint.
- Layanan latar ditunda sampai kontrak kapabilitas, proses, dan concurrency siap serta diuji.

## Fase 1 — Spesifikasi Produk, Inventaris 221, dan Bahasa Inti

- [x] Tetapkan prioritas produk Flowork OS: aplikasi desktop/GUI, CLI sistem, layanan latar, dan target distribusi pertama.
- [x] Bentuk matriks pelacakan 221 entri dari inventaris lama dan tandai implementasi v1 yang sudah ada dengan bukti file serta tes di `FEATURE_MATRIX.csv`.
- [x] Kelompokkan 221 entri menjadi sintaks/operator, tipe/data, pustaka standar, filesystem/sistem, concurrency/jaringan, FFI/memori, dan atribut/tooling.
- [x] Tentukan ejaan resmi bahasa Inggris untuk MVP; petakan fitur yang didukung ke API kanonis dan catat fitur yang ditunda tanpa API v1.
- [x] Tetapkan keputusan eksplisit untuk fitur berisiko atau platform-spesifik: raw pointer, akses memori, proses, filesystem, thread, socket, environment, dan kompilasi kondisional.
- [x] Lengkapi spesifikasi formal operator dan ekspresi: precedence, associativity, overflow, short-circuit, error, serta kompatibilitas tipe.
- [x] Tetapkan tipe inti MVP yang diterima; catat enum/variant, alias, generics, trait/contract, dan fitur lainnya yang belum punya semantik v1 sebagai pekerjaan fase 2+.
- [x] Lengkapi acceptance tests dan runtime untuk fitur inti MVP, termasuk operator/associativity, field access, scope, errors, serta control flow.
- [x] Buat contoh aplikasi FlowCode end-to-end yang menjalankan fungsi, modul standar, tipe struktur, koleksi, fallback error/absence, branching, dan I/O (`examples/phase1/11-task-summary.flow`).
- [x] Selesaikan fase ini setelah seluruh fitur inti MVP memiliki spesifikasi, bukti implementasi, tes penerimaan, serta keputusan eksplisit untuk fitur yang ditunda.

## Fase 2 — Audit, Safe Core v1, Celah Parsial, dan Disposisi 221 Entri

Status saat ini: **seluruh 221 entri sudah diaudit** (`137 SUPPORTED`, `1 IMPL-DETAIL`, `5 PARTIAL`, `78 DEFERRED`), dan batch inti yang aman untuk v1 sudah terimplementasi. Checklist utama di bawah membedakan bagian yang sudah lulus, bagian yang masih parsial, dan ekspansi bahasa yang sengaja ditunda agar gerbang ke Fase 3 tidak samar.

### Ringkasan Jalur Kerja Fase 2

- [x] Implementasikan dan uji seluruh entri matematika serta angka (`048–062`): overflow checked/saturating/wrapping, pangkat/akar, pembulatan, trigonometri, rentang, NaN, dan klasifikasi/konversi karakter.
- [x] Implementasikan dan uji seluruh operasi teks dan Unicode (`063–077`), termasuk indeks byte/scalar, pencarian, pemotongan, mutasi immutable, dan error batas.
- [x] Implementasikan dan uji seluruh operasi slice/text-join (`204–210`), `Option`/`Result` aman (`119–130`), filesystem project-confined yang aman (`132–138`, `142–143`, `145–147`), serta debug/display/ordering/warning (`031–032`, `036–042`, `044`, `185–190`, `196`, `198`, `200`).
- [x] **Bahasa/operator & alur kontrol tersisa (`001–047`) — keputusan v1 dikunci (2026-12-19)**: `#011` (tetap `stop` tanpa nilai) dan `#033` (tetap `$identifier`) dikunci di batas parsial v1. `#007`/`#015` tetap di luar kontrak v1, tetapi subset tagged-union `enum` + exhaustive `match` untuk bootstrap Fase 3F kini diimplementasikan; sisanya tetap deferred hingga v2+ (lihat [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md) dan [SELF_HOSTING_PLAN.md](./SELF_HOSTING_PLAN.md)).
- [ ] **Koleksi/iterator tersisa (`106–107`, `111–112`, `118` predicate callback)**: rancang kontrak tuple/pair (prasyarat `enumerate`/`zip`), first-class iterator (`peekable`/`collect`), dan closure/lambda (prasyarat predicate generik `any`/`all`) pada rencana v2+.
- [ ] **Filesystem lanjutan & tipe `Path` (`139–141`, `144`)**: rancang model file handle, mode append, buffered streaming, resource-lifetime/close deterministik, serta apakah `Path` menjadi tipe nominal.
- [x] **Konversi, default, ownership & memori (`151`, `155`, `148`, `152–154`, `156–160`) — keputusan v1 dikunci (2026-12-19)**: `#151` dan `#155` dikunci di default primitive `Option`/`Result` pada v1; larangan ekspos layout/heap/raw RC/interior mutability tetap berlaku.
- [ ] **Concurrency & sinkronisasi (`162–173`)**: rancang model scheduler/executor, ownership lintas-thread (`Send`/`Sync`-like), cancellation, backpressure, deadlock/re-entrancy, poisoning, dan shutdown sebelum membuka satu pun API.
- [ ] **Sistem, proses, clock & jaringan (`175–179`, `181–184`)**: `#177` (`sys.run`) tetap partial capability-gated; timeout, batas output, dan allowlist environment dasar sudah diuji, tetapi cancellation caller tetap belum tersedia; `env`, monotonic `Instant`/`Duration`, `exit` aman-flush/test-runner, dan TCP/UDP tetap deferred.
- [x] **Atribut test (`#201`)**: `#[test]` didukung di parser dan `flow test`, dengan validasi atribut tak dikenal/salah posisi dan kompatibilitas `@test_*`; bukti di `tests/track_a_hardening.rs`.
- [x] **Atribut test (`#201`)**: `#[test]` didukung di parser dan `flow test`, dengan validasi atribut tak dikenal/salah posisi dan kompatibilitas `@test_*`; bukti di `tests/track_a_hardening.rs`.
- [ ] **Perilaku tipe & compiler controls tersisa (`191–195`, `197`, `199`, `202–203`)**: tunda drop/destructor, deref, Send/Sync, operator overloading, cfg/conditional compilation, inline hint, layout C, dan exported symbol hingga kontrak terkait siap.
- [ ] **OS strings, C ABI/raw memory, fatal error (`211–220`)**: jaga raw pointer/memcpy/transmute/pinning tetap di luar safe v1; evaluasi `#219–220` (`catch_fatal`/fatal hook) untuk kebutuhan Test Runner Fase 3D. `#221` didukung untuk tool debugger Fase 3E, bukan sebagai API bahasa.
- [x] **Suite kompatibilitas & regresi menyeluruh**: seluruh contoh resmi (`examples/phase1/`, `examples/phase2/`, termasuk `50-module-import-alias/main.flow`) diparse dan di-type-check dalam `tests/examples.rs`, negative tests API deferred ditambahkan, serta matriks `doc/FEATURE_MATRIX.csv` tetap sinkron 1:1 dengan `doc/ROADMAP.md`.
- [x] **Gerbang Keluar (Exit Gate) Fase 2 — Safe Core v1**: syarat (a) keputusan tertulis batas v1 di `FLOWCODE_V1_SPEC.md`, (b) negative tests fitur deferred, (c) formatter, full test suite, dan `cargo clippy --all-targets -- -D warnings` tercatat di [TEST_RESULTS.md](./TEST_RESULTS.md), serta (d) matriks 1–221 bersih tanpa klaim palsu.

### Batch awal Fase 2 — Matematika float/int (inventaris 051–058)

- [x] Verifikasi API `math.abs`, `math.min`, dan `math.max` yang sudah tersedia (051, 056); sinkronkan runtime error `math.abs` dengan deklarasi `OverflowError`.
- [x] Tambahkan `math.pow` untuk int/float dengan tipe campuran ditolak, overflow pangkat integer terlapor, dan pangkat float mengikuti IEEE-754 (052).
- [x] Tambahkan akar kuadrat/kubik dan trigonometrik radian (053, 055).
- [x] Lengkapi pembulatan floor/ceil/nearest/trunc dan error rentang konversi integer (054).
- [x] Tambahkan clamp bertipe dengan validasi batas dan pemeriksaan NaN/infinity/finite (057–058).
- [x] Tambahkan tes runtime/type checker positif dan negatif serta benchmark Rust setara; hasil dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).
- [x] Perbaiki parsing argumen fungsi berurutan yang berupa nama variabel agar tidak tergabung sebagai pemanggilan fungsi bersarang.
- [x] Tambahkan `math.checked_add/sub/mul/div/rem/neg -> Option<int>` dengan `None` untuk overflow atau pembagian nol (048).
- [x] Tambahkan `math.saturating_*`; overflow berhenti pada batas signed 64-bit, sementara div/rem melaporkan pembagian nol sebagai `MathError` (049).
- [x] Tambahkan `math.wrapping_*`; overflow membungkus signed 64-bit, sementara div/rem melaporkan pembagian nol sebagai `MathError` (050).
- [x] Uji type checker, overflow batas, operasi MIN/-1, nol, fallback/error, contoh resmi, serta benchmark Rust setara; hasil dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).
- [x] Selesaikan batch angka/karakter 048–062; pekerjaan teks berlanjut di inventaris 063–077.

### Batch Fase 2 — Klasifikasi karakter (inventaris 059–062)

- [x] Tambahkan API `char` berbasis satu Unicode scalar untuk klasifikasi alfabetik, numerik, alfanumerik, whitespace, uppercase, dan lowercase.
- [x] Tambahkan `char.digit_value -> Option<int>` untuk digit ASCII; nilai kosong, multi-scalar, dan non-ASCII menghasilkan `None`.
- [x] Dokumentasikan perilaku Unicode dan batasan string karakter tunggal; tambahkan contoh Fase 2 dan tes positif/negatif.
- [x] Bandingkan benchmark 640 operasi dengan Rust yang setara; hasil dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).
- [x] Validasi seluruh batch dengan format, suite tes, dan Clippy strict.
- [x] Selesaikan entri numerik overflow checked/saturating/wrapping (048–050); lanjutkan ke batch numerik/karakter berikutnya yang belum selesai.

### Batch Fase 2 — Manipulasi dan pencarian teks (inventaris 063–077)

- [x] Dokumentasikan kontrak teks immutable, UTF-8 byte length/search indices, Unicode scalar indices, batas insert/remove, dan perilaku empty input.
- [x] Tambahkan `text.append`, `last`, `remove_last`, `insert`, `remove`, dan `clear`; edit indeks scalar invalid mengembalikan `BoundsError`.
- [x] Tambahkan `text.byte_length`, `is_empty`, `contains`, `starts_with`, `ends_with`, dan `find -> Option<int>` dengan byte offset UTF-8.
- [x] Tambahkan `text.bytes -> list<int>` untuk iterasi byte UTF-8 sebagai nilai 0–255; bukan raw pointer atau akses memori tak aman.
- [x] Lengkapi contoh teks yang mencakup string literal, replace, trim, split/join, casing, dan konversi yang sudah tersedia.
- [x] Uji type checker, fallback/error, empty string, batas indeks, beberapa byte per scalar, byte offset pencarian, serta contoh resmi.
- [x] Bandingkan benchmark operasi teks dengan Rust yang setara; verifikasi keluaran identik sebelum timing, termasuk scalar dan byte extraction.
- [x] Validasi seluruh batch dengan format, suite tes, dan Clippy strict.
- [x] Selesaikan inventaris teks 063–077 dengan API immutable; hasil benchmark dan iterasi optimasi dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Operasi list (inventaris 078–088, 102–105)

- [x] Tambahkan list kosong/capacity reservation dengan `CapacityError` eksplisit untuk kapasitas negatif, tidak terwakili, atau gagal alokasi.
- [x] Tambahkan last/remove-last, insert dengan pergeseran, dan swap-remove dengan batas teruji serta daftar sumber tetap immutable.
- [x] Tambahkan clear/extend, structural contains, reverse/sort, dan dedup bersebelahan.
- [x] Dokumentasikan sambungan dua list melalui API immutable `collections.extend` beserta urutan, tipe, kasus kosong, dan benchmark Rust.
- [x] Dukung transformasi list dengan named function callback melalui `| map call function args...`; callback ditipekan dan output menjadi list bertipe baru.
- [x] Dukung filter-map melalui named callback bertipe `Option<T>`; hanya `Some` menjadi output.
- [x] Pertahankan `collections.at`/`count`; uji Option untuk akses aman dan tipe yang tetap terinferensi setelah operasi list.
- [x] Tambahkan contoh CLI, checker/runtime edge tests, spesifikasi kompleksitas/urutan, dan benchmark setara Rust yang memeriksa output sama.
- [x] Catat perbandingan 1,664 operasi list dan selisih interpreter/native di [TEST_RESULTS.md](./TEST_RESULTS.md).
- [x] Dukung filter list memakai named predicate callback (`| filter call predicate args...`); tipe predicate wajib bool dan elemen/urutan sumber tetap aman.
- [x] Uji predicate valid/tidak valid, parameter tambahan, list kosong, callback dari modul lokal, dan contoh runnable.
- [x] Bandingkan filter 128 integer dengan `Vec::into_iter().filter` Rust; hasil identik, selisih interpreter/native dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).
- [x] Uji transformasi list, inferensi tipe hasil, list kosong, callback modul, dan bandingkan workload setara dengan iterator `map` Rust.
- [x] Tambahkan `collections.flatten(list<list<T>>)`, jaga urutan nested iteration, dan uji outer/inner empty, checker, contoh, serta benchmark `Vec::into_iter().flatten` Rust.

### Batch Fase 2 — Konstruktor dan lookup map (inventaris 089–090, 092–094)

- [x] Pertahankan map terurut dan immutable; tambahkan `contains_key` serta `get_or` bertipe dengan checker dan tes mismatch.
- [x] Dokumentasikan urutan key lexicographic dan semantik default yang tidak mengubah map.
- [x] Tambahkan contoh map dan tes CLI/runtime untuk key tersedia/hilang, default, dan map unchanged.
- [x] Jalankan benchmark map lookup/default/update setara Rust; hasil dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Iterasi map (inventaris 095)

- [x] Tambahkan `collections.keys` dan `collections.values`; keduanya mengikuti urutan key lexicographic yang sama dan dapat ditelusuri bersamaan berdasarkan indeks.
- [x] Uji signatures, tipe tak sesuai, map kosong, urutan key/value, contoh resmi, dan pemakaian loop.
- [x] Jalankan benchmark setara Rust untuk lookup, update, dan iterasi key/value; hasil dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Set terurut (inventaris 096–097)

- [x] Tambahkan `Set<int>` dan `Set<string>` immutable dengan urutan deterministik; duplikat diabaikan dan tipe lain ditolak.
- [x] Tambahkan tambah/hapus/cek keanggotaan, union/intersection/difference, konversi terurut ke list, count/clear, dan loop langsung.
- [x] Uji type annotation, inference set kosong, mixed/unsupported type, duplicate, missing removal, operasi aljabar, urutan, immutability, contoh CLI, dan output benchmark.
- [x] Benchmark set ukuran 16 melawan Rust `BTreeSet`, validasi keluaran identik, serta catat optimasi clone; hasil dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).
- [x] Implementasikan operasi antrean immutable pada `list<T>`: `prepend`/`add` untuk kedua ujung dan `remove_first`/`remove_last` untuk mengambil ujung; operasi pada list kosong tidak mengubah hasil.
- [x] Tambahkan checker/runtime tests, contoh, dokumentasi kompleksitas, serta entri matriks untuk inventaris 098–099.
- [x] Jalankan benchmark setara Rust `VecDeque` dengan warmup dan 7 sampel x 1,000 iterasi; hasil dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md); priority queue tetap batch tersendiri (100).

### Batch Fase 2 — Prefix dan suffix list (inventaris 109)

- [x] Tambahkan `collections.take` dan `collections.skip` pada list immutable; jumlah negatif menghasilkan `BoundsError`, jumlah yang melewati panjang list dipotong aman ke batas.
- [x] Uji signatures, tipe parameter, list kosong, nol, batas lebih panjang dari list, input negatif, immutability, dan contoh.
- [x] Bandingkan dengan Rust `Vec` iterator yang mengambil/melewati prefix setara; validasi output sebelum timing dan simpan hasil di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Reduksi integer list (inventaris 115)

- [x] Tambahkan `collections.sum` dan `collections.product` untuk `list<int>` dengan hasil `Result<int, OverflowError>`; identitas list kosong adalah 0 dan 1. `collections.count` yang sudah ada memenuhi bagian jumlah item.
- [x] Uji signatures, tipe tak sesuai, list kosong, hasil normal, serta overflow penjumlahan dan perkalian.
- [x] Benchmark checked reductions terhadap Rust `Vec` dengan output tervalidasi sebelum timing; hasil disimpan di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Nilai minimum dan maksimum (inventaris 116)

- [x] Tambahkan `collections.min` dan `collections.max` untuk list integer/string, dengan hasil `Option<T>` agar list kosong ditangani eksplisit.
- [x] Tolak tipe yang tidak memiliki urutan total pada kontrak API ini; uji anotasi, urutan numeric/lexicographic, list kosong, dan tipe tidak didukung.
- [x] Bandingkan pemindaian min/max setara Rust dan catat validasi output serta benchmark di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Pencarian nilai dan indeks (inventaris 117)

- [x] Tambahkan `collections.find` dan `collections.index_of` untuk mengambil kecocokan nilai pertama atau indeks nol-based sebagai `Option`; pencarian memakai structural equality.
- [x] Uji type-check, ketidakcocokan tipe, duplikat, nilai hilang, list immutable, dan contoh.
- [x] Bandingkan pencarian FlowCode dengan Rust `Vec::find`/`position` dan catat hasil terverifikasi di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Agregasi any/all boolean (inventaris 118)

- [x] Tambahkan `collections.any` dan `collections.all` untuk `list<bool>`, dengan identitas list kosong false/true.
- [x] Uji list kosong dan tak kosong, nilai true/false, type-check positif/negatif, serta contoh.
- [x] Benchmark setara Rust `any`/`all` atas slice bool dan catat output serta pengukuran di [TEST_RESULTS.md](./TEST_RESULTS.md).
- [ ] Callback predicate untuk elemen generik tetap ditunda sampai closure/lambda dan kontrak peminjaman tersedia.

### Batch Fase 2 — Iterasi dalam urutan terbalik (inventaris 110)

- [x] Gunakan `collections.reverse(list<T>)` yang sudah tersedia, lalu loop pada list hasil untuk traversal terbalik tanpa mengubah sumber.
- [x] Tambahkan acceptance test dan contoh yang memverifikasi urutan traversal serta immutability.
- [x] Gunakan hasil benchmark list yang sudah mencakup operasi reverse; output Rust/FlowCode divalidasi di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Ekstraksi langsung Option/Result (inventaris 119)

- [x] Tambahkan `option.unwrap(Option<T>) -> T` dan `result.unwrap(Result<T, E>) -> T`; `None`/`Err` menghentikan run dengan runtime error berposisi, bukan panic host.
- [x] Uji type-check positif/negatif, nilai sukses, kegagalan `None`/`Err`, posisi error, dan contoh runnable.
- [x] Pesan gagal kustom ditangani terpisah pada inventaris 120.

### Batch Fase 2 — Pesan error kustom untuk Option/Result (inventaris 120)

- [x] Tambahkan `option.expect(Option<T>, string)` dan `result.expect(Result<T, E>, string)` dengan pesan yang disertakan pada runtime error berposisi saat gagal.
- [x] Uji type-check, nilai sukses, pesan custom pada `None`/`Err`, detail error Result, dan posisi kegagalan; sertakan contoh runnable.
- [x] Catat kontrak API dan hasil validasi pada spesifikasi, matriks fitur, dan [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Fallback nilai Option/Result (inventaris 121)

- [x] Verifikasi `value | fallback` mengambil nilai pada `Some`/`Ok` dan default pada `None`/`Err`, dengan tipe fallback yang sama seperti nilai sukses.
- [x] Tambahkan tes checker positif/negatif dan runtime untuk keempat cabang serta contoh runnable; fallback hanya dievaluasi ketika nilai tidak tersedia/gagal.
- [x] Dokumentasikan perilaku dan perbedaan dari `| fail name`; catat validasi pada [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Fallback fungsi Option/Result (inventaris 122)

- [x] Tambahkan `value | call function_name args...` untuk memanggil fungsi bernama secara lazy pada `None`/`Err`; fungsi hanya menerima argumen eksplisit dan harus mengembalikan tipe sukses yang sama.
- [x] Uji type-check argumen/hasil, cabang sukses yang tidak menjalankan fungsi alternatif, serta pemanggilan alternatif pada kegagalan Option dan Result.
- [x] Dokumentasikan batasan tanpa closure/function values dan bedanya dengan `| fail name`; catat validasi pada [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Default, propagasi, dan combinator Option/Result (inventaris 123–130)

- [x] Tambahkan default scalar bertipe untuk Option/Result (`int`, `float`, `bool`, `string`), status boolean, dan propagasi `| propagate` keluar dari fungsi non-main.
- [x] Tambahkan transformasi lazy dengan fungsi bernama: `| map call`, `| map_err call`, serta `| and_then call`, termasuk checker untuk tipe payload, error, dan hasil callback.
- [x] Tambahkan konversi `result.to_option` dan `option.ok_or`; uji sukses, gagal, callback types, dan early return.
- [x] Tambahkan acceptance example dan sinkronkan kontrak spesifikasi/matriks serta hasil di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Keputusan aman — Borrowed Option/Result (inventaris 131)

- [x] Tunda API peminjaman isi: bahasa v1 belum memiliki reference type atau borrow/lifetime checker, sehingga klaim peminjaman aman tidak dapat dijamin oleh runtime yang menyimpan nilai owned. Matriks mencatat prasyarat sebelum implementasi.

### Batch Fase 2 — Baca teks dan bytes file (inventaris 132)

- [x] Pertahankan `fs.read` untuk teks UTF-8 dan tambahkan `fs.read_bytes` yang mengembalikan `Result<list<int>, IoError>` dengan byte unsigned, memakai path confinement yang sama.
- [x] Uji byte non-UTF-8 dan batas 0/255, tipe hasil, contoh runnable, serta output untuk file yang ada; sinkronkan matriks dan spesifikasi.

### Batch Fase 2 — Filesystem dan terminal (inventaris 133–142)

- [x] Verifikasi `fs.write`, `fs.remove`, dan `io.ask`; tambahkan `fs.copy`, `fs.rename`, `fs.remove_dir_all`, `fs.create_dir_all`, `fs.read_dir`, dan `fs.metadata`.
- [x] Jaga seluruh operasi dalam project root, cegah penghapusan root/symlink rekursif, urutkan nama direktori, dan tolak nama entri yang bukan UTF-8 alih-alih mengubahnya secara lossy.
- [x] Uji API positif/negatif, metadata, hasil file system, batas path/symlink, dan terminal EOF/UTF-8; perbarui contoh serta catatan validasi.
- [x] Tunda file handles, mode append berbasis handle, dan streaming buffer (#139–141) sampai semantik ownership, penutupan/resource lifetime, dan antarmuka streaming didefinisikan.

### Batch Fase 2 — Path utilities, conversions, dan memory boundaries (inventaris 143–152)

- [x] Tambahkan `io.flush`; path-kind checks `fs.is_file`/`fs.is_dir`; pure path helpers `fs.join`, `fs.parent`, `fs.file_name`, dan `fs.extension`.
- [x] Verifikasi kontrak konversi yang sudah ada: `convert.to_str` untuk primitive display dan `convert.to_int`/`to_float` sebagai `Result` untuk parsing string.
- [x] Tambahkan tes checker/runtime, pemeriksaan flushing host writer, dan contoh runnable untuk path helpers.
- [x] Tunda nominal Path, deep clone yang teramati, default generic/collection, dan pelepasan memori eksplisit karena kontrak tipe, ownership, dan lifetime belum tersedia; tandai dukungan konversi/default sebagai parsial.

### Keputusan aman — Mutable memory dan concurrency (inventaris 153–162)

- [x] Catat swap/replace/take-reset binding sebagai deferred: v1 belum menentukan API mutasi binding berbasis reference atau aturan pengembalian nilai lama/default.
- [x] Jangan memublikasikan ukuran layout/alokasi/free/RC/interior-mutability sebagai bahasa API; runtime mengelola owned values dan kapasitas sendiri.
- [x] Verifikasi copy-on-write map: edit menghasilkan versi baru dan mempertahankan map versi lama; implementation detail memakai `Arc::make_mut`, bukan jaminan memori lintas platform.
- [x] Tunda thread API, atomics yang dapat diakses bahasa, dan shared mutable state sampai kontrak ownership, hasil, cancellation, dan shutdown siap.

### Keputusan aman — Sinkronisasi antar-thread (inventaris 163–173)

- [x] Tunda join/result, yield, park/unpark, dan jumlah core CPU: belum ada model thread/scheduler atau kontrak hasil, error, cancellation, dan shutdown.
- [x] Tunda mutex dan read-write lock: belum ada aturan ownership lintas-thread, deadlock/re-entrancy, maupun semantik lock poisoning.
- [x] Tunda channel dan atomics: belum ada batas tipe yang aman dikirim antar-thread, backpressure, penutupan/cancellation, atau kontrak memory ordering.
- [x] Tunda once/lazy global dan barrier: belum ada aturan inisialisasi bersamaan, siklus/failure initializer, participant count, atau pembatalan barrier.
- [x] Pertahankan semua entri 163–173 sebagai deferred di matriks; buka kembali hanya bersama desain scheduler dan tes lifecycle, shutdown, error, deadlock, serta batas resource.

### Batch Fase 2 — Argumen CLI dan batas kapabilitas sistem (inventaris 174–184)

- [x] Tambahkan `sys.args -> list<string>` dari argumen UTF-8 eksplisit setelah `--` pada `flow run file.flow`; flag CLI sebelum pemisah tetap milik CLI, argumen setelahnya diteruskan apa adanya, dan argumen non-UTF-8 ditolak eksplisit.
- [x] Tunda baca/ubah environment (#175) sampai tersedia opt-in/allowlist host, kebijakan snapshot, dan kontrak nama/value non-Unicode.
- [x] Tunda pembacaan working directory (#176): runtime memakai project root untuk filesystem dan `sys.run`, tetapi tidak mengekspos path host/proses sebagai cwd aplikasi.
- [x] Pertahankan `sys.run` sebagai partial (#177): opt-in CLI dan argv tanpa shell tetap dipertahankan; timeout, batas output, dan environment child yang dibersihkan dengan allowlist sudah diuji, sedangkan cancellation caller belum didukung.
- [x] Tunda penghentian proses dengan kode (#178) sampai exit semantics tidak melewati flush/cleanup/test-runner dan dapat diuji pada host embedding.
- [x] Pertahankan `sys.now` (#180) sebagai timestamp Unix epoch milidetik; ini wall clock, bukan sumber elapsed-time yang monotonik.
- [x] Tunda elapsed timer (#179) dan tipe Duration (#181) sampai unit, overflow, monotonic clock, dan interaksi teruji dengan wait/cancellation ditetapkan.
- [x] Tunda TCP server/client dan UDP (#182–184) sampai izin jaringan, resolusi alamat, timeout, buffer, resource limit, dan socket ownership/close semantics dirancang.

### Batch Fase 2 — Priority queue, iterasi callback, dan algoritma slice (inventaris 100, 113–114, 204–210)

- [x] Tambahkan `PriorityQueue<int>` dan `PriorityQueue<string>` immutable (`collections.priority_queue_new/push/peek/remove_max/values`) dengan urutan descending saat iterasi (`examples/phase2/09-priority-queue.flow`).
- [x] Tambahkan `| for_each call action extra_args...` (`#113`, `examples/phase2/46-list-for-each.flow`) dan `| fold call reducer initial extra_args...` (`#114`, `examples/phase2/47-list-fold.flow`) memakai named functions tanpa closure.
- [x] Tambahkan algoritma slice owned `collections.chunks`, `windows`, `split_at`, `binary_search`, `copy`, dan `fill` (`#204–209`, `examples/phase2/27-list-algorithms.flow`) serta `text.join` (`#210`).
- [x] Verifikasi benchmark setara Rust untuk masing-masing batch dan catat hasilnya di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — I/O, debug tools, display, ordering, alias, dan warning (inventaris 024, 031–032, 036–042, 044, 149–150, 185–190, 196, 198, 200)

- [x] Verifikasi `io.write` (`#031`, `examples/phase2/38-io-write.flow`), `io.show_error` ke stderr terpisah (`#032`, `examples/phase2/39-io-stderr.flow`), dan `sys.target_os` (`#044`, `examples/phase2/45-sys-target-os.flow`).
- [x] Tambahkan `debug.format` (`#185`, `examples/phase2/26-debug-format.flow`), `debug.print` (`#036`, `examples/phase2/48-debug-print.flow`), `debug.assert` (`#041`, `examples/phase2/40-debug-assert.flow`), `debug.fail` (`#037`, `examples/phase2/41-debug-fail.flow`), serta marker fatal `debug.todo`, `debug.unimplemented`, dan `debug.unreachable` (`#038–040`, `examples/phase2/42–44`).
- [x] Tambahkan human-readable struct Display (`#186`, `examples/phase2/29-human-display.flow`), generated structural ordering (`#188`, `examples/phase2/31-struct-ordering.flow`), `Set<#Struct>` (`#189`, `examples/phase2/32-struct-sets.flow`), dokumentasi value-copy (`#190`, `examples/phase2/28-value-copy.flow`), dan behavior bawaan struct (`#196`).
- [x] Tambahkan alias impor modul `use name as alias` (`#024`, `examples/phase2/50-module-import-alias/`), konversi numerik eksplisit `convert.int_to_float`/`float_to_int` (`#149–150`, `examples/phase2/49-numeric-conversions.flow`), warning ignored-return (`#200`, `examples/phase2/30-ignored-return-warning.flow`), dan flag `--no-warnings` (`#198`).
- [x] Pastikan setiap batch di atas memiliki benchmark perbandingan Rust atau alasan N/A yang dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).

### Batch Fase 2 — Penutupan Celah Parsial & Prasyarat Ekspansi v2+ (inventaris 011, 033, 151, 155, 177, 219–221)

- [x] Putuskan nasib `#011` (`stop <value>`): **dikunci (2026-12-19)** — tetap `stop` tanpa nilai di v1; loop-result expression ditunda ke v2+ (lihat [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md)).
- [x] Putuskan nasib `#033` (string formatting): **dikunci (2026-12-19)** — cukup interpolasi `$identifier` di v1; format specifier/buffer output (`#034`) ditunda ke v2+.
- [x] Putuskan nasib `#151` dan `#155`: **dikunci (2026-12-19)** — tetap hanya primitive `Option`/`Result` defaults di v1; default generik dan binding take-reset ditunda ke v2+.
- [x] Rancang penguatan kapabilitas `sys.run` (`#177`): tetap partial capability-gated di v1; timeout wall-clock, batas capture stdout/stderr, dan allowlist environment child process sudah diuji; cancellation caller dan perlindungan OS-level tetap terbuka sebelum distribusi kode tak tepercaya (Fase 5C).
- [x] Tambahkan negative acceptance tests eksplisit yang memverifikasi fitur `DEFERRED` (sintaks di `tests/parser.rs`/`tests/checker.rs` serta API stdlib seperti `enumerate`, `zip`, `fs.open`, `sys.env`, `net.tcp_listen`, `thread.spawn` di `tests/examples.rs`) ditolak dengan diagnostic bersih.
- [x] Tetapkan dukungan minimum Test Runner/Debugger: `#201` tersedia sebagai `#[test]`; `#221` tersedia sebagai backtrace tooling. `#219–220` fatal hook/catch tetap deferred karena runner menyediakan expected runtime error tanpa mekanisme fatal global.

## Fase 3 — Typed IR, Compiler Mandiri, Test Runner, Debugger, dan Self-Hosting

Fase ini mengubah FlowCode dari AST-first interpreter (`src/runtime.rs`) + eksperimen in-memory (`src/bytecode.rs`) menjadi **toolchain mandiri**. Rust boleh menjadi host bootstrap sementara (Stage 0), tetapi dilarang menyamarkan transpile `FlowCode → Rust → rustc` sebagai compiler FlowCode mandiri.

Prasyarat yang sudah tersedia:
- [x] Selesaikan audit seluruh 221 entri inventaris Fase 2 dan catat disposisi jujur di `FEATURE_MATRIX.csv` (137 didukung, 1 detail runtime internal, 5 parsial, 78 ditunda).
- [x] Tetapkan kontrak pipeline compiler di [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md): input/project, diagnostics, module resolution, persyaratan typed IR, batas optimasi, target artifact, capability/runtime ABI, reproducibility, dan compatibility/versioning.
- [x] Pisahkan frontend project-check ke API library `compiler::check_project` (`src/compiler.rs`); CLI `check`/`run` memakai loader, checker, warning, dan source metadata yang sama (`CheckedProject`).
- [x] Jadikan `ExperimentalBytecode` backend eksplisit di `compiler::Backend`, hanya menerima `CheckedProject`, memvalidasi ulang tipe di batas compile publik, dan melaporkan syntax yang tidak didukung dengan source position.

### 3A — Typed IR & Validasi Invariant

- [x] Definisikan modul Typed IR (`src/ir.rs`) sebagai satu-satunya input wajib bagi backend produksi (`Backend::BytecodeV1`).
- [x] Pastikan setiap expression, binding, parameter, struct field, call target, return value, dan statement pada IR menyimpan **tipe konkret** (tanpa tipe unresolved/unknown; `IrType::Uninhabited` hanya diizinkan bersarang di dalam container/wrapper kosong dan ditolak pada posisi top-level).
- [x] Gunakan **symbol ID ter-resolve** untuk variabel, parameter, fungsi, struct, field, dan modul—tidak bergantung pada pencarian ulang nama string saat lowering/eksekusi.
- [x] Pertahankan `source_id` dan `span` (baris/kolom awal–akhir) di setiap node IR agar diagnostic compile-time, runtime error, dan debug info tetap akurat setelah lowering.
- [x] Nyatakan alur kontrol secara eksplisit: struktur kontrol tervalidasi untuk branch (`yes`/`no`), loop (`loop n`, `loop bool`, `collection -> loop`), `stop`, `next`, `back`, `| propagate`, dan error paths (`| fail`).
- [x] Jaga satu sumber kebenaran antara `src/checker.rs` dan konstruksi Typed IR (`checker::resolve_module_types` dan `Checker::check_expression`/`standard_call` digunakan ulang langsung).
- [x] Bangun **IR verifier** (`ir::verify`) yang memvalidasi invariant tipe, symbol scope, `loop_depth` untuk `stop`/`next`, mutabilitas `Assign`, kelengkapan/tipe `back` (termasuk konteks `fail`), dan ID target sebelum backend menerima IR.
- [x] Pastikan IR tidak menyelundupkan semantik di luar kontrak v1 (borrow, closure capture, raw pointer, native layout, concurrency tersembunyi).
- [x] Tambahkan unit/integration tests lowering + verifier (`tests/ir.rs`: kasus sukses, determinisme, top-level `Uninhabited`, korupsi invariant IR, dan cakupan modul multi-file + pipeline callback bernama di `tests/vm_differential.rs`).

### 3B — Keputusan Target, Format Artefak, & Runtime ABI

- [x] Tetapkan target triple/arsitektur awal produk (Linux `x86_64-unknown-linux-gnu` Tier 1, bytecode `.flowc` portabel Tier 2, `native_x64` eksperimental, `wasm32-*` Fase 6) dan dokumentasikan matriks platform didukung di [RUNTIME_ABI_V1.md](./RUNTIME_ABI_V1.md).
- [x] Putuskan arsitektur backend produksi pertama (**dikunci 2026-12-19**, lihat [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md)): **bytecode ter-serialisasi berversi + VM FlowCode mandiri** terlebih dahulu (portabel ke desktop & WebAssembly, deterministik, source map mudah untuk `flow debug`, tanpa `rustc`). Spike native x86-64 yang terbatas tetap eksperimental dan bukan pengganti backend produksi atau gerbang conformance.
- [x] Rancang & implementasikan format artefak `.flowc` yang berversi (`src/artifact.rs`): magic header `FLWC`, `FORMAT_VERSION = 1`, `ABI_VERSION = 1`, tabel konstanta/string/struct/fungsi, opcode, bitflag kapabilitas, source map span, decoding count secara incremental, validasi referensi/index/jump/local sebelum VM, serta checksum FNV-1a 64-bit (deteksi korupsi tak sengaja, bukan autentikasi).
- [x] Definisikan runtime ABI & kontrak kapabilitas eksplisit sebagai spesifikasi eksternal stabil di [RUNTIME_ABI_V1.md](./RUNTIME_ABI_V1.md): pemetaan `sys.args`, `sys.target_os`, project root, `stdin`/`stdout`/`stderr`, `io.flush`, `fs.*`, `sys.run` (opt-in), error format, dan exit status.
- [x] Tetapkan & terapkan aturan **build deterministik & reproducible**: urutan modul/simbol kanonis, tanpa timestamp, tanpa absolute build path, tanpa environment host tersembunyi, dan checksum artefak yang stabil untuk input identik (teruji di `tests/ir.rs` & `tests/vm_differential.rs`).
- [x] Rancang batas toolchain: bedakan dengan tegas dependensi developer bootstrap (Rust/Cargo) dari kebutuhan pengguna akhir (tidak memerlukan `rustc` untuk compile/run/test/debug) di [RUNTIME_ABI_V1.md](./RUNTIME_ABI_V1.md).

### 3C — Backend Compiler Produksi, Conformance, & Optimasi

- [x] Implementasikan backend produksi (`Backend::BytecodeV1` di `src/compiler.rs`) yang hanya mengonsumsi Typed IR tervalidasi dan menghasilkan artefak mandiri (CLI `flow build <entry.flow> -o <out.flowc>`).
- [x] Pertahankan `ExperimentalBytecode` terisolasi sebagai referensi eksperimen sambil `BytecodeV1` melengkapi conformance penuh.
- [x] Implementasikan loader/executor artefak (`flow exec <program.flowc>`, `artifact::decode`, `vm::run`) yang memvalidasi magic header, versi format/ABI, checksum FNV-1a payload, tabel referensi, local slot, jump bounds, source-map lengths, dan batas eksekusi (`MAX_CALL_DEPTH = 256`, `MAX_EXECUTION_STEPS = 1_000_000`) sebelum/saat eksekusi. FNV mendeteksi kerusakan tak sengaja, bukan autentikasi.
- [x] Bangun **differential test suite** (`tests/vm_differential.rs`) yang menjalankan program identik di interpreter (`src/runtime.rs`) dan `BytecodeV1` VM (59/59 contoh Phase 1/2 tanpa skip, termasuk fixture `07-read-fallback.flow` & `22-read-bytes.flow`, 7 kasus inline, dan CLI multi-module), membandingkan stdout, stderr, error message, dan source position.
- [x] Bangun **conformance suite** penuh untuk seluruh 59 contoh resmi `examples/phase1/` dan `examples/phase2/` tanpa skip pada `BytecodeV1` VM vs interpreter.
- [x] Tambahkan negative tests eksplisit (`backend_rejects_deferred_and_unverified_inputs`) untuk memastikan fitur `DEFERRED` dan IR tak terverifikasi tetap ditolak sebelum bytecode generation.
- [x] Pass optimasi **semantics-preserving** awal (`ir::optimize`: overflow-safe constant folding, safe identity simplification, constant-branch pruning, empty-loop & unreachable-statement elimination) diaktifkan pada `Backend::BytecodeV1` dengan pre/post `ir::verify` serta lulus suite `tests/ir.rs` (termasuk uji overflow/div0 tidak ter-fold) dan `vm_differential`.
- [x] Ukur performa `BytecodeV1` VM vs AST interpreter vs Rust native pada workload, algoritma, input, dan output yang sepadan (`benches/vm_vs_interp.rs`); hasil terpisah compile/decode/steady-state dicatat di [TEST_RESULTS.md](./TEST_RESULTS.md).

### 3D — FlowCode Test Runner Mandiri (`flow test`)

- [x] Rancang & implementasikan kontrak `flow test` (`src/test_runner.rs`): discovery deterministik file `test_*.flow`/`*_test.flow`, fungsi nol-argumen `#[test]` dan `@test_*`, flag `--filter`, `--backend vm|interp`, `--json`, dan `--allow-process` (default deny).
- [x] Sinkronkan keputusan dengan inventaris `#201` (atribut/penanda fungsi test pada bahasa FlowCode): sintaks resmi `#[test]` kini didukung di `parser.rs` (`FunctionDecl::is_test`) dan `test_runner.rs` (backward-compatible dengan konvensi `@test_*`; atribut tak dikenal/`#[test]` tanpa `@function` ditolak eksplisit).
- [x] Implementasikan isolasi per test: state runtime/VM bersih, direktori sementara terisolasi per test (`TempSandbox`) untuk `fs.*`, kapabilitas `sys.run` default deny, serta batas langkah/kedalaman panggilan standar.
- [x] Dukung assertion standar (`debug.assert`), serta API runner untuk **expected compile error** dan **expected runtime error** (`ExpectedOutcome`, teruji di `tests/test_runner.rs`).
- [x] Keluarkan ringkasan pass/fail/skipped dan exit status deterministik (0 hanya jika semua lolos tanpa kegagalan) dalam format human-readable maupun `--json`.
- [x] Uji `flow test` terhadap file tes FlowCode sendiri (`tests/test_runner.rs`), termasuk kegagalan disengaja, error compile, isolasi filesystem, default-deny `sys.run`, filter/JSON, dan paritas `vm` vs `interp`.

### 3E — Protokol Debug & Debugger Interaktif Mandiri (`flow debug`)

- [x] Gunakan metadata sumber/debug stabil pada artefak `.flowc` (`FunctionCode.local_names`, `spans`, `instructions` di `src/artifact.rs`) untuk pemetaan instruction pointer ke file, baris/kolom, nama fungsi, dan nama/nilai lokal.
- [x] Tambahkan opsi build dengan/tanpa simbol debug (`--debug` default, `--release` / `--strip-debug` di `flow build` dan `flow app build` lewat `artifact::strip_debug_info`/`strip_debug_bytes`, dengan fallback `_localN` di `flow debug`).
- [x] Integrasikan fondasi stack frame runtime (`vm::run_traced`, `debugger::format_stack_trace`) pada `flow exec` dan `flow debug` (fondasi inventaris `#221`; API bahasa `#221` tetap deferred).
- [x] Definisikan protokol kontrol debug berbasis baris interaktif dan `--json` (`src/debugger.rs`) agar siap dipakai integrasi editor Fase 5B.
- [x] Implementasikan kontrol eksekusi pada `BytecodeV1` VM: breakpoint baris, `file:line`, dan fungsi (sekali per entry frame), `continue`, `step`, `next` (step-over), `out` (step-out), `delete`, dan `quit`/`abort`.
- [x] Implementasikan inspeksi state: `backtrace` (call stack frames) dan `locals [frame]` memakai representasi `debug.format` stabil.
- [x] Tambahkan acceptance tests debugger (`tests/debugger.rs`): breakpoint fungsi, stepping/step-over, protokol `--json`, inspeksi lokal & backtrace, stack trace runtime error bersarang, dan sesi CLI `flow debug` pada artefak `.flowc`.

### 3F — Bootstrap Berjenjang & Self-Hosting

Urutan yang dikunci (2026-12-19): selesaikan **3A–3E** dan jalankan *dogfooding* awal lewat **integrasi Slint (Fase 4A–4C)** terlebih dahulu agar kebutuhan bahasa nyata terlihat sebelum menulis compiler tahap 1 dalam FlowCode.

- [x] Evaluasi, implementasikan, dan verifikasi prasyarat Stage 1: `fs.write_bytes`, `enum` + exhaustive `match` minimal (`#015`, `#007`) dengan dual codec `.flowc` v1/v2, serta helper bitwise `math.bit_xor`/`math.bit_and`/`math.shr_u` (lihat [SELF_HOSTING_PLAN.md](./SELF_HOSTING_PLAN.md) & [TEST_RESULTS.md](./TEST_RESULTS.md)).
- [x] Rancang cakupan bahasa minimal untuk compiler self-hosted (lexer, parser, modules, checker/IR, backend, CLI) dan petakan celah terhadap Safe Core v1 di [SELF_HOSTING_PLAN.md](./SELF_HOSTING_PLAN.md).
- [x] **Stage 0 → Stage 1**: compiler bootstrap host (Rust) membangun `stage1.flowc` dari `compiler_fc/main.flow` (`tests/stage1_compiler.rs`, parity 11/11 Phase 1 dan 48/48 Phase 2 contoh top-level; `#Enum`/`match`, multi-modul, `.flowc v2`, dan kolom diagnostik eksak masih terbuka).
- [x] **Stage 1 → Stage 2**: Stage 1 mengompilasi ulang dirinya sendiri menjadi Stage 2 di VM FlowCode tanpa memanggil `rustc` (`tests/stage1_compiler.rs::self_hosting_stage1_to_stage2_to_stage3_fixed_point`, profil release, budget `25_000_000`).
- [x] Bandingkan hasil Stage 2 vs Stage 3: byte-for-byte identik (`stage2.flowc == stage3.flowc`) pada subset self-hosting core (lihat [TEST_RESULTS.md](./TEST_RESULTS.md)).
- [ ] Jalankan seluruh conformance suite 137 fitur, `flow test`, dan acceptance tests `flow debug` menggunakan binary/artefak compiler Stage 2 pada clean environment tanpa Rust terpasang (uji clean-env `exec`/`debug --json`/`test` untuk subset Stage 1 sudah lulus di `tests/roadmap_hardening.rs`; konformansi penuh 137 fitur masih terbuka).
- [x] Dokumentasikan dependensi bootstrap minimum dan rencana pengurangan ketergantungan host di [RUNTIME_ABI_V1.md](./RUNTIME_ABI_V1.md) dan [SELF_HOSTING_PLAN.md](./SELF_HOSTING_PLAN.md).

### Gerbang Keluar (Exit Gate) Fase 3

- [ ] Compile (`flow build`), run, test (`flow test`), dan debug (`flow debug`) FlowCode berhasil pada clean environment tanpa `rustc` sebagai compiler program.
- [ ] Differential suite dan conformance suite lulus antara interpreter dan backend produksi untuk seluruh cakupan v1 yang didukung; item unsupported/deferred ditolak eksplisit.
- [ ] Debugger memenuhi seluruh acceptance tests pada artefak terkompilasi (bukan hanya `debug.print` atau interpreter).
- [ ] Bootstrap berjenjang Stage 0 → Stage 1 → Stage 2 dapat diulang dari clean checkout dan tercatat di [TEST_RESULTS.md](./TEST_RESULTS.md).

## Fase 4 — Runtime yang Bisa Di-embed dan Integrasi GUI Slint

### 4A — Pemisahan Library Runtime & ABI Embedding Stabil

- [x] Orkestrasi `flow run`, REPL (`src/repl.rs`), dan `test_runner` (`src/test_runner.rs`) sudah disatukan melalui `FlowEngine` (`from_checked_project`, `from_checked_project_with_runtime_process_gate`, `run_checked_interpreter`), sejajar dengan `flow exec`, `flow debug`, dan `flow app` (`tests/cli.rs`, `tests/repl.rs`, `tests/test_runner.rs`, `tests/embed.rs`, `tests/modules.rs` lulus).
- [x] Rancang API embedding bertipe dan berversi (`src/embed.rs`, `EMBED_API_VERSION = 1`): `FlowEngine::from_artifact_bytes`, `from_source_file`, `from_manifest`, `required_capabilities`, `exported_functions`, `call` dengan `EmbedValue` DTO, `call_main`, dan `HostOutput`/`EmbedError` terstruktur.
- [x] Tetapkan kontrak eksplisit untuk ownership, thread-safety (`Send`), cooperative cancellation (`CancelHandle` lintas thread), step budget per pemanggilan, dan batas error terstruktur (`EmbedError` + `EmbedStackFrame`); callback host->FlowCode re-entrant dua arah di luar `call` belum diaktifkan.
- [x] Pastikan AST, `Value`, struct Rust privat, dan layout memori internal **tidak** diekspos sebagai ABI publik (`FlowEngine` opaque handle + `EmbedValue` DTO).

### 4B — Capability Bridge & Isolasi Host

- [x] Rancang capability bridge berbasis default-deny (`HostCapabilities::deny_all` + interseksi batas atas manifest `AppManifest.capabilities`) untuk `filesystem`, `process`, `stdin`, `stdout`, `stderr`, `clock`, dan `cli_args`.
- [x] Sediakan injeksi stream I/O terpisah (`HostOutput { stdout, stderr }`, stdin terisolasi per panggilan), batas langkah/budget eksekusi (`with_step_budget`), dan pembatalan terstruktur (`CancelHandle`) agar thread UI tidak macet.
- [x] Uji skenario penolakan izin (`CapabilityDenied`), loop melampaui budget (`BudgetExceeded`), pembatalan lintas thread (`Cancelled`), dan kegagalan runtime dengan stack trace tanpa panic (`tests/embed.rs`).

### 4C — Integrasi Host Rust + Slint & Format Proyek Aplikasi

- [x] Definisikan format project/manifest aplikasi FlowCode untuk Flowork OS (`AppManifest` di `src/embed.rs`, subset `flowapp.toml`: `name`, `version`, `entry`, `ui`, `capabilities`) dengan path confinement terhadap traversal/absolute path.
- [ ] Bangun jembatan event dua arah hidup antara widget/event crate `slint` dan fungsi publik FlowCode pada host GUI Rust eksternal (kontrak DTO skalar/string/list/map/struct sudah siap di `src/embed.rs`, tetapi crate `slint` sengaja tidak ditambahkan ke `Cargo.toml` zero-dependency FlowCode).
- [ ] Uji pemanggilan berulang, penanganan error/diagnostik di UI Slint asli, responsiveness thread UI, dan shutdown bersih pada build bersih (jalur headless/logic multi-thread sudah lulus di `tests/embed.rs`).
- [x] Sediakan workflow developer terpadu untuk `check`, `run`, `build` (`--debug`/`--release`), `test`, dan `debug` aplikasi manifest FlowCode (`flowapp.toml`) lewat CLI `flow app <subcommand>` (`tests/embed.rs`). Kompilasi/run jendela Slint native tetap memerlukan crate host Rust eksternal yang bergantung pada `slint`.

### 4D — Aplikasi Contoh End-to-End & Gerbang Keluar Fase 4

- [x] Sediakan contoh aplikasi logika + skema UI Slint end-to-end (`examples/phase4/task_counter/`: `flowapp.toml`, `main.flow`, `ui/app.slint`, `README.md`) di mana logika state bisnis ditulis dalam FlowCode dan diverifikasi headlessly lewat `FlowEngine::from_manifest`.
- [ ] Uji acceptance otomatis **beserta** rendering window Slint native dan checklist manual berulang pada build bersih (automated headless acceptance sudah lulus; uji window Slint native memerlukan host crate Rust dengan dependensi `slint`).
- [ ] Tutup Fase 4 hanya setelah demo Slint native berjalan dan lulus uji manual berulang serta CLI/REPL/test runner seragam menggunakan `FlowEngine`.

## Fase 5 — Toolchain Produksi Flowork OS dan Distribusi Aplikasi

### 5A — Target ABI, Format Paket, Manifest, & Reproducible Build

- [x] Definisikan target ABI, OS, arsitektur CPU, versi runtime, dan kebijakan kompatibilitas maju/mundur aplikasi Flowork OS di [RUNTIME_ABI_V1.md](./RUNTIME_ABI_V1.md).
- [x] Rancang & implementasikan format paket deterministik `.flowpkg` (`FLPK` v1, `src/package.rs`, `flow pkg pack/verify/info/diff`): metadata, aset UI opsional, pengurutan kanonis, checksum FNV-1a per-file & payload, dan tanpa timestamp/absolute path (tanda tangan kriptografis masih terbuka).
- [x] Uji skenario upgrade/downgrade paket, eskalasi kapabilitas, ketidakcocokan versi runtime ABI, dan deteksi paket rusak/dimodifikasi (`tests/package.rs`).

### 5B — DevTools & Integrasi Editor (`editors/vscode`)

- [x] Implementasikan server LSP zero-dependency (`src/lsp.rs`, `flow lsp`) dengan diagnostics real-time (error + warning), formatting, document symbols, go-to-definition, hover, dan autocomplete (`textDocument/completion` untuk keyword, stdlib, fungsi lokal, struct, enum, dan varian; `tests/lsp.rs`); ekstensi TypeScript penuh masih terbuka.
- [x] Daftarkan integrasi perintah `flowcode lsp`, `flowcode fmt`, `flowcode test`, dan `flowcode debug --json` di `editors/vscode/package.json`.
- [x] Sediakan template proyek baru (`flow new cli <dir>` dan `flow new app <dir>`) beserta README alur run/test/build/pack (diverifikasi end-to-end di `tests/package.rs`).

### 5C — Model Keamanan Produksi & Mitigasi `THREAT_MODEL_V1.md`

- [ ] Terapkan deklarasi izin kapabilitas per aplikasi (file, proses, environment, jaringan, UI) dengan kebijakan **default deny** untuk kapabilitas sensitif.
- [ ] Tutup gap yang tercatat di [THREAT_MODEL_V1.md](./THREAT_MODEL_V1.md): batas ukuran/kedalaman parser (`1 MiB` / `128`), jumlah/kedalaman modul (`128` / `32`), batas capture `1 MiB`, timeout `10 s` subprocess (`sys.run`), allowlist env subprocess (`SUBPROCESS_ENV_ALLOWLIST`), uji otomatis slow-child timeout, **batas memori nilai runtime (`MAX_VALUE_MEMORY_BYTES = 16 MiB` pada interpreter & VM)**, dan **penolakan tulis symlink + `O_NOFOLLOW` di Linux (`safe_write_path` / `write_file_no_follow`)** sudah diimplementasikan & lulus; isolasi OS sandbox penuh & batas agregat lintas nilai masih terbuka.
- [ ] Perkuat isolasi filesystem terhadap race symlink/TOCTOU (atau integrasikan primitive OS sandbox / containerisasi) bila target distribusi mencakup kode tak tepercaya (**`O_NOFOLLOW` pada `fs.write`/`fs.write_bytes` & penolakan leaf symlink sudah aktif di Linux**; race komponen direktori induk tetap memerlukan primitive OS sandbox/`openat2`).
- [ ] Lakukan pengujian adversarial penuh (ukuran/kedalaman parser, jumlah/kedalaman modul, path escape `fs.write`/`fs.write_bytes`, banjir output subprocess, slow-child timeout, kebocoran env subprocess, bom alokasi string eksponensial, dan tulis lewat symlink sudah lulus di `tests/security_and_bytes.rs` & `tests/track_a_hardening.rs`, ditambah deterministic mutation/fuzz smoke suite di `tests/fuzz_smoke.rs`; coverage-guided `cargo-fuzz`/libFuzzer & sandbox OS masih terbuka) dan sinkronkan `THREAT_MODEL_V1.md`.

### 5D — Packaging Target, Optimasi Native Terukur, & Gerbang Keluar Fase 5

- [ ] Gunakan backend compiler produksi Fase 3 untuk membangun paket rilis; simpan benchmark interpreter sebagai baseline historis dan dokumentasikan trade-off ukuran/kecepatan/startup.
- [ ] Evaluasi SIMD/SoA **hanya** pada kode native yang benar-benar dihasilkan backend FlowCode (dengan inspeksi instruksi dan verifikasi output identik), bukan dari microbenchmark host Rust semata.
- [ ] Paketkan jalur GUI Slint dan runtime FlowCode untuk target Flowork OS yang dipilih (clean install tanpa Rust toolchain).
- [ ] Uji aplikasi nyata dan seluruh suite konformansi/disposisi 221 entri pada clean build dan environment distribusi.
- [ ] Tutup Fase 5 setelah aplikasi FlowCode dapat dibuat, diuji, dijalankan, di-debug, diamankan dengan izin eksplisit, dan dipasang pada target Flowork OS.

## Fase 6 — WebAssembly, FFI Produk, Ekosistem, dan Portabilitas

### 6A — Portabilitas Stdlib & Keputusan Target Web

- [x] Pisahkan secara eksplisit klasifikasi stdlib portabel murni dari layanan spesifik OS lewat `CapabilitySet::is_pure_portable` dan `CapabilitySet::is_portable_std_call` di `src/ir.rs` (diuji di `tests/roadmap_hardening.rs`).
- [ ] Sediakan kontrak error kapabilitas yang konsisten untuk API OS yang tidak tersedia pada target web/sandboxed.
- [ ] Evaluasi secara terukur apakah target web utama adalah **browser WebAssembly**, **backend server**, atau **keduanya** (ukuran artefak, startup, latency, dan kebutuhan kapabilitas); catatan: `flowcode` lib kini lolos `cargo check --lib --release --target wasm32-unknown-unknown` tanpa error/warning.

### 6B — Target WebAssembly & Aplikasi Web Contoh

- [x] Bangun target WebAssembly untuk runtime/VM (`examples/wasm/`, crate `cdylib` terpisah agar `Cargo.toml` inti tetap zero-dependency; `1.113.804` byte `release`) dengan batas memori linear/step, penangkapan stdout/stderr di memori, dan penolakan kapabilitas OS/host eksplisit (`CapabilityDenied`); diverifikasi di Node.js v22 (`node FLOW-CODE/examples/wasm/run.mjs`).
- [ ] Dokumentasikan dan uji model bridge data UI ↔ runtime (serialization, error, pembatalan, dan pemulihan state; adapter Node.js dasar sudah ada di `examples/wasm/run.mjs`, contoh UI browser penuh masih terbuka).
- [ ] Buat aplikasi web contoh yang menjalankan logika FlowCode nyata dan uji pertukaran data, batas kapabilitas, serta ukuran bundle/performa di [TEST_RESULTS.md](./TEST_RESULTS.md) (harness Node.js sudah lulus; halaman UI browser belum dibuat).

### 6C — Kontrak FFI Produk & Stabilitas ABI

- [ ] Evaluasi kebutuhan FFI produk nyata (C / Slint / komponen sistem Flowork OS) melampaui PoC skalar di [ffi-c/README.md](./ffi-c/README.md).
- [x] Tetapkan spesifikasi ABI FFI berversi v1 (`FLOW_FFI_ABI_VERSION = 1`) di [FFI_ABI_V1.md](./FFI_ABI_V1.md) dan header C11 [ffi-c/flowcode_ffi.h](./ffi-c/flowcode_ffi.h) (lolos `gcc -std=c11 -fsyntax-only -Wall -Wextra -Wpedantic`).
- [x] Ekspos FFI hanya melalui handle opaque (`FlowEngineHandle`) dan tipe ABI stabil (`FlowCStatus`, `FlowCBuffer`) di `src/ffi.rs` dengan tes lintas boundary NULL/UTF-8/artefak rusak/penolakan kapabilitas (`tests/ffi.rs`), lolos `cargo clippy --all-targets -- -D warnings` (0 warnings); sanitasi memori (ASan/Valgrind) tetap terbuka.

### 6D — Evaluasi Backend Lanjutan, Matriks Portabilitas, & Penutupan Roadmap

- [ ] Evaluasi backend GPU dan komputasi terdistribusi hanya jika sudah ada perangkat target, use case nyata, workload terukur, dan tolok ukur pembanding.
- [ ] Uji portabilitas compiler, runtime, test runner, dan debugger di seluruh target OS/arsitektur yang dipilih; dokumentasikan fitur yang memang platform-specific (`sys.target_os`, path, proses, dsb.).
- [ ] Verifikasi silang seluruh Sasaran Akhir roadmap, matriks 221 entri, `ARCHITECT.md`, `THREAT_MODEL_V1.md`, dan `TEST_RESULTS.md`.
- [ ] Tutup roadmap hanya setelah seluruh target yang disepakati (compiler/test runner/debugger mandiri, self-hosting, embedding GUI Slint, paket Flowork OS, dan target web terpilih) lolos acceptance tests pada clean environment.

## Fase 7 — Native Self-Hosting & Pemutusan Ketergantungan Rust Toolchain

Tujuan fase ini adalah memutus ketergantungan **FlowCode / Flowork** terhadap `rustc`, `cargo`, dan runtime VM berbasis Rust secara bertahap dan jujur. Basis awal yang sudah tersedia adalah compiler inti self-hosted (`compiler_fc/`, masih berjalan di VM Rust) dan emitter ELF64 eksperimental (`src/native_x64.rs`, subset kecil). Seluruh item baru dimulai sebagai `[ ]` sampai bukti implementasi dan pengujiannya lulus.

### 7A — Ekspansi Backend Native (`native_x64`) menuju Cakupan Compiler

- [x] Tetapkan spesifikasi ABI internal native x86-64 (calling convention, stack alignment, layout nilai `int`/`bool`/`unit`/`string`/`struct`/`enum`, arena `sys_mmap`, dan aturan trap overflow/div0 tanpa runtime Rust) di [NATIVE_ABI_V1.md](./NATIVE_ABI_V1.md).
- [x] Runtime mini freestanding cakupan compiler (tanpa `libc` dan tanpa Rust std): arena bump allocator berbasis `sys_mmap` (`_rt_alloc`), string/text (`byte_length`/`is_empty`/`append`/`starts_with`/`ends_with`/`contains`/`find`/`trim` [ASCII]/`bytes`/`split`/`replace`/`remove` [UTF-8]/`remove_last` [UTF-8]), `list<T>` (`count`/`add` [O(1)-amortized immutable `[cap, filled_len]` prefix]/`at`/`last`/`remove_last`/`extend`/`flatten`/`contains`/`clear`, `loop each`), `map<string, T>` immutable terurut (`map_new`/`put`/`get`/`get_or`/`contains_key`/`count`/`clear`), `Option`/`Result` (`unwrap`/`is_some`/`is_none`/`is_ok`/`is_err`, lazy `| fallback`), `convert.to_str`/`to_int`, `fs.read`/`read_bytes`/`write`/`write_bytes`, `debug.fail`, serta emisi helper berbasis kapabilitas & `UsedHelpers`.
- [x] Perluas emitter machine code (`src/native_x64.rs`) untuk cakupan compiler Batch 1–4: mampu mengompilasi langsung `compiler_fc/main.flow` (5.212 baris) ke ELF64 standalone W^X (`158.883` B) yang mem-build dirinya sendiri menjadi `.flowc` (`318.150` B dalam `215 ms`), serta mengompilasi `compiler_fc/native_x64.flow` ke `114.038` B (`flow_emit_x64`).
- [ ] Ekstra bahasa umum non-compiler (di luar kebutuhan `compiler_fc/`): allocator reclaiming/bebas-bocor (saat ini masih bump arena), `Set`/priority queue, varian pipeline/callback (`FallbackCall`, `OptionResultCall`, `FilterCall`, dll.), `float`, dan `fs.*` lanjutan (`read_dir`/`exists`).
- [x] Tambahkan differential test suite native ELF64 vs `BytecodeV1` VM (18/18 tes di `tests/native_x64.rs` mencakup string, stderr, struct, recursive enum/match, bitwise/`wrapping_mul`, `list` helpers termasuk immutability branching/`remove_last` + `add`, `loop each`, `Option`/`Result`/predicates/fallback, `map` immutability, `FormatString`, `convert.to_str`/`to_int` edge cases, `text.*` helpers termasuk UTF-8 scalar `split`/`remove`/`remove_last`, `collections.contains`/`flatten`, `debug.fail`, `sys.args`, `fs.read`/`read_bytes`/`write`/`write_bytes`, W^X segment, overflow/div0, self-compile `compiler_fc/main.flow`, serta pipeline nol-Rust Slice 1 & Slice 2 termasuk `examples/phase1/11-task-summary.flow`).
- [x] Pertahankan klaim keamanan secara jujur: W^X segment (`PF_R|PF_X` + `PF_R|PF_W`), trap bounds/overflow/div0 eksplisit, dan peringatan non-sandbox sudah didokumentasikan di [NATIVE_ABI_V1.md](./NATIVE_ABI_V1.md) dan diuji di `tests/native_x64.rs`.

### 7B — Compiler Self-Hosted Native (`compiler_fc/` → Native ELF64)

- [x] **Slice 1 emitter x86-64 murni FlowCode (`compiler_fc/native_x64.flow`):** dikompilasi menjadi binary standalone W^X `flow_emit_x64`, membaca artefak `.flowc` v1/v2 lewat `fs.read_bytes`, memverifikasi magic/versi/ABI/checksum FNV-1a, dan memancarkan ELF64 W^X langsung tanpa `rustc`/`libc`/`ld`/VM Rust (teruji penuh: `app.flow` → `flowc_native` → `app.flowc` → `flow_emit_x64` → `app` `4.662` B, paritas stdout/stderr vs interpreter & VM, serta trap `division by zero` exit `1` di `tests/native_x64.rs`).
- [x] **Slice 2 emitter x86-64 murni FlowCode (`compiler_fc/native_x64.flow` `114.038` B):** arena bump `sys_mmap` 1 MiB, frame loop 3-qword (`24` B), `#Struct` ctor & `GetField`, `MakeList` + `collections.add` (O(1)-amortized immutable `[cap, filled_len]` prefix)/`at`/`last`/`remove_last`/`clear`/`count`, `loop each` (`stop`/`next`/list kosong), `Option`/`Result` (`unwrap`/`is_some`/`is_none`/`is_ok`/`is_err`, `Propagate`, `BindError`, lazy `| fallback` dengan merge tipe lompatan maju), `FormatString` (deskriptor tabel string + `"true"`/`"false"`/`""`), `text.append`, dan `convert.to_str`. Teruji nol-Rust penuh: `examples/phase1/11-task-summary.flow` (`3.361` B), fitur Slice 2 (`5.897` B, paritas eksak vs interp & VM), serta trap unwrap `None` exit `1`.
- [x] **Slice 3 & Slice 4 emitter x86-64 murni FlowCode (`compiler_fc/native_x64.flow` `241.657` B dari Stage 1 Rust, `263.133` B hasil self-compile Stage 2/3):** menambahkan `MakeMap` (`tag == 6`), `collections.{map_new,put,get,get_or,contains_key,extend,flatten,contains}`, `text.{starts_with,ends_with,contains,find,trim,bytes,split,replace,remove_last,remove}`, `convert.to_int`, penyimpanan `argc`/`argv` di `_start` (`.bss+16`/`+24`), `sys.args`, `fs.{read,read_bytes,write,write_bytes}` (`O_NOFOLLOW`), optimasi patcher `list<int>` ter-pack O(P log P + N) (merge sort iteratif stabil + dedup + merge pass), serta pemeriksaan tipe string kedua sisi (`lbase == 3 or rbase == 3`) untuk parameter tanpa anotasi tipe di `.flowc`. Teruji nol-Rust penuh: `slice3_features` (`14.556` B), `makemap` (`9.155` B), dan `slice4` `sys.args`+`fs` (`9.840` B).
- [ ] Porting sisa fitur umum di `compiler_fc/native_x64.flow`: `#Enum`/`match` (`MakeEnum` `39`, `GetEnumTag` `40`, `GetEnumField` `41`, `CallTarget::EnumCtor` `3`) dan pelacakan tipe field `#Struct` (`st_field_tys`, meloloskan `10-record.flow`) **selesai & teruji nol-Rust penuh** dari `.flow` → `.flowc v2` → ELF64 (`examples/phase3/01-enum-match.flow` `9.145` B, output `27`; `enum_unit_pair_wildcard` `8.863` B) serta wrapper CLI nol-Rust terpadu `scripts/flowc-native.sh` (`build <in.flow> -o <out> [--native]`); yang masih terbuka adalah tipe field varian enum di `.flowc` v2 (saat ini payload `GetEnumField` default ke `int`) dan penyatuan binary CLI tunggal tanpa script wrapper.
- [ ] Lengkapi frontend `compiler_fc/` agar mendukung seluruh fitur bahasa yang diperlukan aplikasi produksi (`#Enum`/`match` + `.flowc` v1/v2, exhaustiveness check `match` + penolakan duplicate arm, multi-modul rekursif dengan `use ... as ...`, standalone `stdmod.mem <arg...>` termasuk `io.show s` di dalam arm `match`, serta pre-pass dua putaran `en_field_tys` + `fn_ret_tys` + `fn_param_tys` dan opcode callback `32..=37` + `fs.{exists,is_file,is_dir,join,parent,file_name,extension}` di `compiler_fc/native_x64.flow` **sudah selesai**; yang masih terbuka adalah kolom eksak pada diagnostic dan penyatuan binary CLI tunggal tanpa script wrapper).
- [ ] Bangun **VM / runner FlowCode native** (opsional untuk tetap menjalankan artefak `.flowc` portabel dan `flow test`/`flow debug` tanpa runtime Rust).

### 7C — Native Fixed-Point Bootstrap & Penghapusan Stage 0 Rust

- [x] **Bootstrap terakhir dari Rust (Stage 0 → Native Stage 1):** kompilasi `compiler_fc/main.flow` (`flowc_native_1`, `174.607` B) dan `compiler_fc/native_x64.flow` (`flow_emit_x64_1`, `244.933` B) ke ELF64 mandiri W^X (nol dependensi `rustc`/`libc`/library Rust).
- [x] **Self-compile native (Native Stage 1 → Stage 2 → Stage 3):** diuji otomatis di `tests/native_x64.rs::native_x64_fase7c_native_fixed_point_zero_rust` dengan environment bersih (`env_clear()`, `PATH=/usr/bin:/bin`, tanpa `rustc`/`cargo`/`$HOME/.cargo`): `flowc_native_1`+`flow_emit_x64_1` membangun Stage 2 (`main_2.flowc` `363 ms` `352.474` B, `flowc_native_2` `584 ms` `186.267` B, `emit_2.flowc` `274 ms` `465.945` B, `flow_emit_x64_2` `348 ms` `266.748` B), lalu Stage 2 membangun Stage 3 (`main_3.flowc` `375 ms`, `flowc_native_3` `541 ms` `186.267` B, `emit_3.flowc` `297 ms`, `flow_emit_x64_3` `385 ms` `266.748` B).
- [x] Verifikasi **native fixed point**: `main_2.flowc == main_3.flowc`, `emit_2.flowc == emit_3.flowc`, **`flowc_native_2 == flowc_native_3`** (`186.267` B, identik byte-for-byte), dan **`flow_emit_x64_2 == flow_emit_x64_3`** (`266.748` B, identik byte-for-byte).
- [ ] Jalankan conformance suite penuh (137+ fitur terdukung), `flow test`, `flow debug`, dan build aplikasi Flowork OS menggunakan `flowc-native-2` pada mesin bersih tanpa Rust terpasang. Sweep nol-Rust saat ini (`env -i PATH=/usr/bin:/bin`): **11/11 `examples/phase1/*.flow` lulus** (paritas eksak vs `flowcode run`), dan **`examples/phase2`: 37/49 `EXACT_PASS` (38/49 berhasil di-build**, termasuk batch terbaru `05`, `07`, `08`, `09`, `17`, `48`, selain `19`, `22`, `24`, `33`, `34`, `36`, `46`, `47`, dan `50-module-import-alias/main.flow`; catatan: `22-read-bytes.flow` & `24-path-utilities.flow` cocok identik dengan `flowcode run` dari `examples/phase2/`, sedangkan `24` mencetak `true` dari `FLOW-CODE/` lewat `sys_stat` nyata; `48-debug-print.flow` stdout kosong + stderr `[1, 2, 3]\n` + exit `0`; `41–44` cocok stdout kosong + exit `1` dengan format teks stderr berbeda; 1 diff ter-build adalah `29-human-display.flow`; 11 lainnya gagal di-build pada `float`, `char`, `fs.metadata`, atau `debug.format`/struct ordering/struct sets).
- [ ] Pisahkan/arsipkan jalur host Rust Stage 0 sebagai catatan bootstrap historis (`bootstrap-rust/` atau branch/tag rilis). Prosedur reproduksi build native, SHA-256 fixed point, audit `readelf` W^X, dan mitigasi *trusting-trust* (DDC) sudah didokumentasikan di [SELF_HOSTING_PLAN.md](./SELF_HOSTING_PLAN.md); pengarsipan/pemutusan penuh Stage 0 Rust belum selesai karena masih diperlukan untuk `flow test`/`flow debug`/`flow lsp` dan cakupan penuh bahasa.

### 7D — Mode Freestanding & Pondasi Kernel FloworkOS (Jalur Lanjutan Pasca-7C)

- [ ] Definisikan kontrak mode `--freestanding` / `@no_std` yang **terpisah tegas** dari Safe Core aplikasi: tanpa syscall OS, tanpa heap otomatis, dan hanya aktif secara eksplisit lewat flag compiler. Draf desain awal sudah ditulis di [FREESTANDING_SPEC_DRAFT.md](./FREESTANDING_SPEC_DRAFT.md); implementasi compiler & boot QEMU belum dimulai (`qemu-system-x86_64` dan `nasm` tidak terpasang di container ini).
- [ ] Tambahkan tipe lebar-tetap & layout deterministik (`u8`, `u16`, `u32`, `u64`, `usize`, array statis, dan struct dengan tata letak byte eksplisit/packed tanpa padding tersembunyi).
- [ ] Definisikan operasi hardware terisolasi (mis. blok `unsafe`/`kernel`): *volatile* MMIO read/write, port I/O (`in`/`out`), aritmatika alamat/pointer terketik, dan *inline assembly* minimal (`cli`, `sti`, `hlt`, `lgdt`, `lidt`, `cr3`, `iretq`, `syscall`/`sysret`).
- [ ] Tambahkan format output bare-metal (flat binary / ELF64 freestanding / UEFI PE32+) tanpa header Linux syscall.
- [ ] **Milestone boot pertama (QEMU):** kompilasi kernel FlowCode mini (tanpa Rust, tanpa C) yang berhasil boot dan menulis `"FloworkOS"` ke serial port `COM1 (0x3F8)` atau buffer VGA (`0xB8000`) di QEMU.
- [ ] Setelah boot mini lulus, rancang bertahap lapisan inti microkernel: GDT/IDT & interrupt → physical page allocator (bitmap) → paging → scheduler task → syscall; sementara driver user-space, filesystem, shell, dan aplikasi tetap berjalan di atas **FlowCode Safe Core** berbasis kapabilitas.

### Gerbang Keluar (Exit Gate) Fase 7

- [x] Binary compiler `flowc-native` dapat membangun ulang dirinya sendiri secara deterministik (`stage2 == stage3`) di environment bersih tanpa Rust/Cargo (`env -i PATH=/usr/bin:/bin`: `flowc_native_2 == flowc_native_3` `213.700` B, `flow_emit_x64_2 == flow_emit_x64_3` `519.188` B; SHA-256 tercatat di [SELF_HOSTING_PLAN.md](./SELF_HOSTING_PLAN.md)).
- [ ] Build, eksekusi, test, dan debug program FlowCode sehari-hari berjalan penuh di toolchain native tanpa memanggil `rustc` atau VM berbasis Rust.
- [ ] (Untuk klaim kemandirian kernel) Kernel FlowCode freestanding lulus uji boot otomatis di QEMU dengan dokumentasi arsitektur, batas `unsafe`, dan hasil verifikasi di [TEST_RESULTS.md](./TEST_RESULTS.md).

## Daftar Keputusan Arsitektur & Keputusan Terbuka

Keputusan yang sudah **dikunci (2026-12-19)** dicatat resmi di [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md); item yang masih **terbuka** tidak boleh diasumsikan diam-diam sebelum ditetapkan secara tertulis.

| Topik | Referensi | Status | Keputusan / Pertanyaan yang Harus Diputuskan | Blokir Fase |
|---|---|---|---|---|
| Nilai hasil loop (`stop <value>`) | `#011` | **Diputuskan (2026-12-19)** | Tetap `stop` tanpa nilai di v1; loop-result expression deferred ke v2+ | Tidak lagi memblokir 3A |
| Format string umum & output ke buffer | `#033–034` | **Diputuskan (2026-12-19)** | Cukup `$identifier` di v1; format specifier/buffer output deferred ke v2+ | Tidak lagi memblokir 3A |
| Default generik & binding take/reset | `#151`, `#155` | **Diputuskan (2026-12-19)** | Tetap hanya primitive `Option`/`Result` defaults di v1; generik/take-reset deferred | Tidak lagi memblokir 3A |
| Penguatan `sys.run` | `#177` | **Diputuskan (2026-12-19)** | Tetap partial capability-gated di v1; timeout/output-cap/env allowlist baseline sudah diuji, cancellation caller/OS isolation masih perlu desain | Fase 5C |
| Backend produksi & format artefak | Fase 3B | **Diputuskan (2026-12-19)** | Bytecode ter-serialisasi berversi + VM mandiri terlebih dahulu (bukan native langsung, bukan `rustc`) | Tidak lagi memblokir 3B/3C |
| Urutan self-hosting & prasyarat `enum`/`match` | Fase 3F, `#007`, `#015` | **Diputuskan; subset bootstrap diimplementasikan (2026-12-20)** | Enum bertag dan exhaustive `match` dipakai untuk Stage 1; tetap di luar kontrak v1 | Stage 1 |
| Atribut test & fatal error untuk `flow test` | `#201`, `#219–220` | **Sebagian diputuskan** | `#[test]` didukung; fatal hook/catch global tetap deferred karena runner menyediakan expected runtime error | Fase 3D |
| Stack trace terstruktur | `#221` | Terbuka | Skema frame, pemetaan sumber pasca-lowering, dan batas ukuran trace | Fase 3E |
| Target triple & distribusi awal | Fase 3B / 5A | Terbuka | Linux x86_64 saja vs multi-target sejak rilis awal Flowork OS | Fase 3B / 5A |
| File handles & streaming buffer | `#139–141`, `#144` | Terbuka | Resource lifetime/close deterministik & apakah `Path` menjadi tipe nominal | Ekspansi v2+ |
| Tuple/pair, iterator lazy, closures, generics/traits | `#016–019`, `#025`, `#106–107`, `#111–112` | Terbuka | Urutan prioritas dan desain type system v2+ | Ekspansi v2+ |
| Concurrency & jaringan | `#162–173`, `#182–184` | Terbuka | Model scheduler/ownership/cancellation & izin socket | Ekspansi v2+ |
| Target web utama | Fase 6A | Terbuka | Browser WebAssembly, backend server, atau keduanya | Fase 6B |
| Lepas dari Rust sebagai toolchain (native self-hosting & freestanding) | Fase 7 | Terbuka | Strategi allocator runtime native, batas keamanan backend native vs VM, pemisahan mode `safe` vs `--freestanding` untuk kernel FloworkOS, serta target boot awal (Multiboot2 ELF64 vs UEFI PE32+) | Fase 7A–7D |

## Pekerjaan yang Sudah Selesai

- [x] Lexer, parser/AST, evaluator awal, type checker MVP, CLI (`lex`, `parse`, `check`, `run`, `fmt`, `repl`), pustaka standar MVP + Fase 2 (133 entri didukung, 1 detail runtime internal), dan tes regresi tersedia.
- [x] Audit 221 entri inventaris tercatat di [FEATURE_MATRIX.csv](./FEATURE_MATRIX.csv) dengan status terverifikasi dan disinkronkan dengan checklist roadmap ini.
- [x] Shared frontend API (`compiler::check_project` → `CheckedProject`) dan boundary `Backend::ExperimentalBytecode` tersedia di `src/compiler.rs` (belum menjadi Typed IR atau backend produksi).
- [x] Sistem modul lokal (`use name as alias`, isolasi project root, privasi `_`), diagnostik berlokasi, formatter, dukungan bahasa dasar VS Code (`editors/vscode`), dan REPL tersedia.
- [x] Runtime menggunakan interpreter Rust safe untuk v1; batas rekursi 256 dan batas kerja runtime 1.000.000 langkah memiliki tes.
- [x] Threat model v1 ([THREAT_MODEL_V1.md](./THREAT_MODEL_V1.md)), baseline benchmark di [TEST_RESULTS.md](./TEST_RESULTS.md), dan script pengukuran peak RSS (`scripts/measure-memory.sh`) tersedia.
- [x] Eksperimen AoS-vs-SoA interpreter dan native Rust tersedia (`benches/native_layout.rs`); hasilnya secara eksplisit bukan klaim SIMD/native FlowCode.
- [x] PoC C ABI terpisah (`examples/ffi-c/`, [ffi-c/README.md](./ffi-c/README.md)) menguji ownership pointer output dan pemetaan status error antara C shared library dan host Rust; ini belum menjadi FFI FlowCode.
