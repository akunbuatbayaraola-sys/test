# FlowCode Stage 1 Self-Hosting & `enum`/`match` Plan

> **Status:** **VM fixed-point AND native x86-64 zero-Rust fixed-point ACHIEVED (`flowc_native_2 == flowc_native_3` `213,700` B; `flow_emit_x64_2 == flow_emit_x64_3` `519,188` B).** Pure-FlowCode `compiler_fc/main.flow` (supporting `#Enum`/`match`, match exhaustiveness & duplicate-arm checks, recursive local multi-module loading with `use ... as ...`, standalone `stdmod.mem <arg...>`, and backward-compatible `.flowc` v1/v2 emission) and `compiler_fc/native_x64.flow` (two-pass `en_field_tys` + `fn_ret_tys` + `fn_param_tys`, callback opcodes `32..=37`, `fs.{exists,is_file,is_dir,join,parent,file_name,extension}` via `sys_stat`, queue/list-algo/PQ/`set<T>` helpers, `option.expect`/`result.expect`, and `debug.print`) compile themselves in a clean environment (`env -i PATH=/usr/bin:/bin`, zero `rustc`/`cargo`/`libc`/`ld`), wrapped by `scripts/flowc-native.sh` (`build <in.flow> -o <out> [--native]`). Zero-Rust native execution passes **11/11 Phase 1 examples** and **37/49 Phase 2 examples exact** (**38/49** built; stdout + exit code parity vs `flowcode run`) plus helper-before-constructor `#Enum`/`match` with standalone `io.show <arg>`. Verification details are recorded in [TEST_RESULTS.md](./TEST_RESULTS.md). Remaining gaps: exact source-column spans, struct `Display` (`29-human-display`), and the last 11 Phase 2 examples (`float`, Unicode `char`/case-folding, `fs.metadata`, `debug.format`, struct ordering, struct sets) in `compiler_fc/native_x64.flow`.

## 1. Decision: Are `enum` + `match` Required Before Stage 1?

**Recommendation:** **Yes — specify and implement a minimal tagged-union `enum` + exhaustive `match` subset before writing the Stage 1 FlowCode compiler.**

### Why
A compiler pipeline needs at least five core sum types:
1. `TokenKind` (~40 variants with `int`/`float`/`string` payloads)
2. `Expression` / `Statement` AST nodes (~30 recursive variants)
3. `Type` (primitives, `list<T>`, `map<string, T>`, `Struct`, `Option<T>`, `Result<T, E>`)
4. `IrExpr` / `IrStmt`
5. `Opcode` (~35 VM instructions)

Without `enum` + `match`:
- Every node must be encoded as a flat `#Struct` with an integer `tag` field and unused dummy fields for unrelated variants (high memory waste, zero exhaustiveness checking).
- Adding a new AST/IR variant silently misses branches across lexer, parser, checker, IR verifier, and bytecode emitter.

With minimal `enum` + `match`:
- Exhaustiveness is verified statically by `checker.rs` and `ir::verify`.
- Variant payloads are typed safely without fake sentinel fields.
- Stage 1 source code stays readable and maintainable enough to bootstrap Stage 2 cleanly.

## 2. Proposed Minimal Syntax & Contract Draft (v2-bootstrap)

*(Implemented as a constrained bootstrap extension; this does not change the v1 language contract.)*

```flow
// Declaration: unit variants and positional tuple-like payloads (no named variant fields in v2-bootstrap)
#Token
    Int value:int
    Text value:string
    Eof

// Construction: variant constructor call
Token.Int 42 -> tok
Token.Eof -> end_tok

// Exhaustive match statement / expression
tok -> match
    Int v ->
        v -> io.show
    Text s ->
        s -> io.show
    Eof ->
        "eof" -> io.show
```

**Scope guardrails (keep small for bootstrap):**
- Exhaustiveness required (missing variant = compile error; wildcard `_ ->` allowed).
- No nested patterns, no guards, no `ref` patterns, no generics on user enums in the initial bootstrap pass.
- Equality (`==`/`!=`) generated structurally by `(tag, payload)`.
- Artifact format: bump `FORMAT_VERSION` only if a new `MakeEnum`/`MatchTag` opcode is introduced in `src/artifact.rs` (never silently break v1 `.flowc`).

## 3. Minimal Self-Hosted Compiler Scope (Stage 1)

What **must** be written in FlowCode for Stage 1 → Stage 2:

| Subsystem | Required Safe Core v1 Features | Gap vs Current v1 |
|---|---|---|
| CLI & I/O | `sys.args`, `fs.read`, `fs.write`, `io.show_error` | None (exists) |
| Lexer | `text.bytes`, `char.*`, `list<T>`, `loop`, structs | The compiler tokenizes the syntax exercised by the Phase 1 and Phase 2 parity suites; full grammar conformance remains open |
| Parser | Recursive functions, `list<T>`, `Result<T, E>`, `| propagate` | The tested subset covers all top-level Phase 1 and Phase 2 examples; full source-language conformance remains open |
| Modules | `map<string, T>`, `Set<string>`, `fs.join`/`parent` | None (exists) |
| Type Checker & IR | Maps, lists, structs, recursion | Full type checker/IR implementation remains open |
| Bytecode Emitter (`.flowc`) | `text.bytes` / `list<int>` byte packing + `fs.write_bytes` | Complete `.flowc` v1/v2 emitter in `compiler_fc/main.flow` (multi-function, interning, `local_names`, `spans`, caps, chunked output + `collections.flatten`, FNV-1a 64-bit); emits `FLWC v2` (`enums` table + opcodes `39`/`40`/`41`) only when enums are declared, keeping enum-free programs `FLWC v1` |
| Determinism Verification | Byte-for-byte comparison of Stage 2 vs Stage 3 `.flowc` | **Verified** (`stage2.flowc == stage3.flowc` in `tests/stage1_compiler.rs::self_hosting_stage1_to_stage2_to_stage3_fixed_point`, `--release -- --ignored`; see [TEST_RESULTS.md](./TEST_RESULTS.md)) |

> **Resolved milestone:** `compiler_fc/main.flow` (5,724 lines) is a pure-FlowCode compiler subset; the compiler source itself does not use `#Enum`, `#Struct`, `match`, interpolation, or `| fail` (so it continues to emit `FLWC v1` when compiling itself). It compiles itself on the `BytecodeV1` VM with `HostCapabilities::with_step_budget(25_000_000)` and natively with zero Rust. Acceptance tests verify a byte-identical Stage 2/Stage 3 fixed point and clean-environment execution without Rust/Cargo. The compiled Stage 1 matches all 11 Phase 1 examples against the interpreter, all 48 Phase 2 examples against the host bytecode VM (five diagnostic cases normalize column spans), and end-to-end `#Enum`/`match` (`.flow` → `.flowc v2` → ELF64) against both VM and interpreter. The tested implementation includes structs, field access, enums/match, direct calls, float literals, condition loops, map literals, interpolation, error fallbacks, and list callback pipelines. Remaining compiler gaps include exhaustiveness checking, multi-module loading, exact column positions, enum payload field types in `.flowc` v2, and reducing VM step/clone overhead.

## 4. Stage 0 → Stage 1 → Stage 2 Acceptance Gate

1. **Pre-Stage 1 prerequisites:**
   - [x] Implement & test `fs.write_bytes` (with project-root confinement, 0–255 byte validation, and typed `#IoError`).
   - [x] Implement & test minimal `enum` + exhaustive `match` (`#015`, `#007`) + recursive variant heap boxing (`Value::Enum` `Vec<Value>`) across parser, modules, checker, interpreter, Typed IR, optimizer, VM, `EmbedValue::Enum`, and backward-compatible v1/v2 `.flowc` codec (`tests/enums_and_match.rs`, `examples/phase3/01-enum-match.flow`).
   - [x] Verify no regression across the full test suite and `vm_differential` (results in `TEST_RESULTS.md`).
2. [x] **Stage 0 → Stage 1:** Rust bootstrap toolchain compiles `compiler_fc/main.flow` to a valid `FLWC v1` artifact.
3. [x] **Stage 1 → Stage 2:** Stage 1 compiles `compiler_fc/main.flow` to Stage 2 without invoking `rustc`.
4. [x] **Fixed-Point Determinism Check:** Stage 2 compiles `compiler_fc/main.flow` to Stage 3, and **`stage2.flowc == stage3.flowc` byte-for-byte**.
5. [ ] **Full Clean-Environment Conformance:** Run the full 137-feature conformance suite, `flow test`, and `flow debug` against Stage 2 without Rust on `PATH`. Zero-Rust native currently passes **11/11 Phase 1 examples** (exact parity) and **37/49 Phase 2 examples exact** (**38/49** built, including `05`, `07`, `08`, `09`, `17`, `19`, `22`, `24`, `33`, `34`, `36`, `46`, `47`, `48`, and `50-module-import-alias/main.flow`; `22-read-bytes.flow` & `24-path-utilities.flow` match `flowcode run` identically from `examples/phase2/`, while `24` prints `true` from `FLOW-CODE/` via real `sys_stat`; `48-debug-print.flow` writes `[1, 2, 3]\n` to stderr with empty stdout & exit `0`; `41–44` match empty stdout + exit `1` with differing stderr text; `29-human-display` prints struct address; remaining 11 failed to build on `float`/Unicode `char`/case-folding/`fs.metadata`/`debug.format`/struct ordering/struct sets). VM Stage 1 covers 11/11 Phase 1 and 48/48 Phase 2 top-level examples.

## 5. Native x86-64 Zero-Rust Bootstrap, Reproduction & *Trusting-Trust* Mitigation

The native pipeline eliminates `rustc`, `cargo`, `libc`, and `ld` completely after Stage 1:

```text
Stage 0 (Rust host CLI, historical bootstrap only)
  flowcode build compiler_fc/main.flow -o flowc_native_1 --native
  flowcode build compiler_fc/native_x64.flow -o flow_emit_x64_1 --native
        │
        ▼ (clean env: env -i PATH=/usr/bin:/bin — ZERO Rust)
Stage 1 → Stage 2
  flowc_native_1  compiler_fc/main.flow       main_2.flowc
  flow_emit_x64_1 main_2.flowc                flowc_native_2
  flowc_native_1  compiler_fc/native_x64.flow emit_2.flowc
  flow_emit_x64_1 emit_2.flowc                flow_emit_x64_2
        │
        ▼ (clean env: env -i PATH=/usr/bin:/bin — ZERO Rust)
Stage 2 → Stage 3
  flowc_native_2  compiler_fc/main.flow       main_3.flowc
  flow_emit_x64_2 main_3.flowc                flowc_native_3
  flowc_native_2  compiler_fc/native_x64.flow emit_3.flowc
  flow_emit_x64_2 emit_3.flowc                flow_emit_x64_3
```

### Verified Fixed-Point Sizes & SHA-256 Hashes (2026-12-20, Linux x86-64)

| Artifact | Size (bytes) | SHA-256 |
|---|---:|---|
| `main_2.flowc` == `main_3.flowc` | `390,179` | `0850d74edb2fdfb81149840a235f468b358e8e60b33ed39f9dbd472acb7606ae` |
| `emit_2.flowc` == `emit_3.flowc` | `911,512` | `663d33f58b345d3ea28117211ea5e169d08490f97f4b57991427cb45f2e7a6c8` |
| `flowc_native_2` == `flowc_native_3` | `213,700` | `ee6aadc00f0361dda554936e2d9254b34bb2c12fd90ec031051c6e5e24345b16` |
| `flow_emit_x64_2` == `flow_emit_x64_3` | `519,188` | `29a1cd4f5646451de769ba4538855b0e5f7107ac7ab87f8a6fd6196719ddba4b` |

Both `flowc_native_2` and `flow_emit_x64_2` are static 2-segment W^X ELF64 executables (`readelf -l -d`: `LOAD R E` + `LOAD RW`, entry `0x4000b0`, `There is no dynamic section in this file`). The unified zero-Rust CLI wrapper `scripts/flowc-native.sh build <input.flow> -o <output> [--native]` chains `flowc_native_2` and `flow_emit_x64_2` without invoking Rust/Cargo.

Why Stage 1 binaries are slightly smaller than Stage 2/3: Rust's `src/native_x64.rs` applies `UsedHelpers` tree-shaking and IR optimization, whereas pure-FlowCode `compiler_fc/native_x64.flow` currently emits all runtime helpers unconditionally. Both emit deterministic artifacts that converge at Stage 2 == Stage 3.

### Stage 0 Rust Archival & *Trusting-Trust* Mitigation

1. **Keep Stage 0 auditable and separated (do not delete yet):** Stage 0 Rust (`Cargo.toml`, `src/`) remains required as the independent reference compiler, `flow test`/`flow debug`/`flow lsp` host, and independent checker until `compiler_fc/` reaches full language parity. When releasing standalone native builds, tag the Stage 0 Rust source commit as the historical bootstrap seed (e.g., `bootstrap-rust-stage0`) and ship the SHA-256 manifest above alongside `flowc_native_2` and `flow_emit_x64_2`.
2. **Diverse Double-Compiling (DDC) check:** To defend against a compromised Stage 1 binary (*trusting-trust* attack), compile `compiler_fc/main.flow` and `compiler_fc/native_x64.flow` through **two independent bootstrap paths**:
   - Path A (Rust host): `flowcode build --native` (produces `flowc_native_1`, `flow_emit_x64_1`) → Stage 2 → Stage 3.
   - Path B (Independent interpreter/VM or archived prior Stage 2 binary): execute `compiler_fc/main.flow` on `BytecodeV1` VM (or an earlier verified `flowc_native_2`) to emit `main_2b.flowc` and `emit_2b.flowc`, and verify `sha256sum` matches `main_2.flowc` / `emit_2.flowc` bit-for-bit.
3. **Never trust self-reported binaries alone:** Verify ELF segment flags (`PF_R|PF_X` vs `PF_R|PF_W`, no `DT_NEEDED`), run Stage 2→3 under `env -i PATH=/usr/bin:/bin`, and compare SHA-256 digests against a clean rebuild from committed source.
4. **Honest status of Stage 0 removal:** Full archival/removal of Rust Stage 0 is **NOT** complete yet — native `flow test`, `flow debug`, exact source-column spans, standalone `io.show <arg>` calls (piped `<arg> -> io.show` works), single-pass `en_field_tys` (constructors must precede match sites for non-`int` enum payload printing), and the remaining 25/49 Phase 2 examples (`float`, `char`, `Set`, `PriorityQueue`, callbacks, `fs.metadata`, `path`) remain open.

