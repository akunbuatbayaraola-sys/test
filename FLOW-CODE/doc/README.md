# FlowCode

Compiler workspace for FlowCode v1. The lexer, parser/AST, initial type checker, and evaluator are implemented.

Project documentation is organized in this directory. Start with this overview, then use the language specification, threat model, and feature matrix as the shared project references. The roadmap and contributor rules remain local-only; the legacy combined specification is retained as an archive.

The tracked v1 language contract is documented in [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md), the external runtime ABI and platform matrix in [RUNTIME_ABI_V1.md](./RUNTIME_ABI_V1.md), and the 221-entry audit in [FEATURE_MATRIX.csv](./FEATURE_MATRIX.csv). Starter programs are under `../examples/phase1`; the end-to-end task-summary example exercises standard modules, structs, typed functions, collections, branching, fallback, and I/O. Phase 2 feature examples are under `../examples/phase2`.

The standard library includes checked/saturating/wrapping integer arithmetic, checked integer/float powers, roots, radian trigonometry, rounding with range errors, clamping, NaN/infinity checks, and Unicode character classification. See the numeric and character API contracts in [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md).

The text standard library provides immutable Unicode-scalar editing, UTF-8 byte length/search indices and byte values, substring predicates, trimming, splitting/joining, replacement, and Unicode casing. See the text and Unicode API contract in [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md), with an executable example in `../examples/phase2/04-text.flow`.

The collections standard library now includes dynamic list construction with optional capacity reservation, immutable list edits, checked indexed insert/swap-remove, equality membership, reverse, sort, adjacent deduplication, concatenation, clearing, and double-ended queue operations over immutable lists. Maps have explicit key checks, default lookups, and key/value lists in sorted key order. Ordered immutable `Set<int>` and `Set<string>` values support insertion, removal, membership, union, intersection, difference, and ordered iteration. See [FLOWCODE_V1_SPEC.md](./FLOWCODE_V1_SPEC.md) and the phase 2 examples under `../examples/phase2`.

The map interpreter shares immutable map values and clones only when an edit must preserve an earlier version. The current AST interpreter still has measurable dispatch and evaluation overhead versus optimized native Rust; test-run records and benchmark comparisons are kept in [TEST_RESULTS.md](./TEST_RESULTS.md), separate from the local roadmap.

The optional React/Express workbench in `../dashboard` provides a repository explorer, example runner, and benchmark UI. It is local developer tooling only and binds to loopback; see [dashboard/README.md](../dashboard/README.md) for setup and API smoke tests.

An experimental bytecode backend is available through `flowcode::bytecode` for a deliberately small subset: integer locals, checked addition, fixed-count loops, and `io.show`. It fuses simple counted accumulator loops into one VM operation while preserving checked overflow and execution-step limits. It is not selected by the CLI and rejects unsupported syntax explicitly. The prototype remains a VM and is not a native-code compiler; benchmark results apply only to the supported subset and workload.

## Product direction

The first product target is FlowCode-powered desktop applications on Flowork OS, with Slint as the initial GUI integration path. The CLI remains the compiler/runtime development interface and bootstrap path. WebAssembly/browser or server deployment is a later portability target, not a prerequisite for the first GUI application. Background services remain deferred until their capability, process, and concurrency contracts are ready.

## Performance comparison policy

For each new logic or feature, compare an equivalent Rust implementation using the same algorithm, input, output, release-mode conditions, and correctness checks. Warm up and repeat measurements on the same machine/toolchain; record the Rust version, environment, workload size, median, and correctness result. If FlowCode is slower, profile and optimize, aiming to exceed Rust and otherwise reach parity. Record every test run, comparison, and optimization iteration in [TEST_RESULTS.md](./TEST_RESULTS.md), not in the roadmap. If a meaningful comparison is not possible, record why and mark it N/A rather than implying parity.

## Requirements

- Rust stable and Cargo
- Linux x86_64 is the initial target

## Run

Some environments set `RUSTUP_HOME` to a system-owned directory. Point it at your user toolchain if Cargo cannot find Rust:

```sh
export RUSTUP_HOME="$HOME/.rustup"
export CARGO_HOME="$HOME/.cargo"
```

Run the test suite:

```sh
cargo test
```

Tokenize a sample program:

```sh
cargo run -- lex examples/phase1/01-hello.flow
```

Parse a sample program and print its AST:

```sh
cargo run -- parse examples/phase1/01-hello.flow
```

Check a sample program's types and semantics:

```sh
cargo run -- check examples/phase1/01-hello.flow
```

Run a type-checked sample program:

```sh
cargo run -- run examples/phase1/01-hello.flow
```

Format a source file or check its formatting:

```sh
cargo run -- fmt examples/phase1/01-hello.flow
cargo run -- fmt examples/phase1/01-hello.flow --check
```

The formatter normalizes indentation to four spaces per block level, removes trailing whitespace, and ensures one final newline. Basic VS Code syntax highlighting and indentation support is provided under `../editors/vscode`. Open that folder as an extension development project and press F5 to test it in an Extension Development Host.

Start the interactive REPL:

```sh
cargo run -- repl
```

Enter FlowCode statements as a cell and submit with a blank line. Use `:help` or `:quit`. Cells are type-checked and run independently, so bindings do not persist between cells; REPL subprocess execution is disabled, and `io.ask` sees EOF because standard input is used for REPL commands.

Enable subprocess execution only when explicitly needed:

```sh
cargo run -- run <program.flow> --allow-process
```

The `lex` command prints token kinds and 1-based source positions. The `parse` command emits the linked project AST. Parse, type, and runtime diagnostics show the originating source file, line, and column with a code excerpt and caret; this also works for imported modules. `check` reports non-fatal warnings for unused bindings and new variable names close to existing names. `run` evaluates checked programs and reports the same warnings; `sys.run` is disabled unless `--allow-process` is passed, and launches argv directly without a shell. File operations and local module imports are confined to the entry file's directory, including symlink resolution. Local modules are loaded with `use name` from `name.flow`; their public functions and structures are addressed as `name.member`, while names beginning with `_` remain private. Module cycles and missing/private members are rejected. Runtime execution and type checking are still an MVP subset, not yet complete v1 conformance.

The `.flow` files in `../examples/phase1` are parser and type-checker regression fixtures; `11-task-summary.flow` is also exercised end-to-end.

The runtime stops after 1,000,000 evaluated expressions, executed statements, or loop iterations to prevent runaway FlowCode loops. This is a deterministic work budget, not a wall-clock timeout or memory limit; blocking host calls and untrusted programs still require OS-level isolation.

## Performance baseline

Run the following commands from the project root. Run the reproducible lexer, parser, type-checker, and runtime baseline with:

```sh
rustc --version
cargo bench --bench baseline
```

The harness reports median and mean microseconds per operation across seven samples after a warmup. By default, each sample runs 100 operations; set `FLOW_BENCH_ITERATIONS` to change this (runtime executes a 1,000-iteration FlowCode loop per operation). Record the Rust version, machine, and system load when comparing results. This is an execution-time baseline, not a memory/RSS measurement or a performance claim.

Compare the phase-one end-to-end application workload with equivalent Rust logic using:

```sh
rustc --version
cargo bench --bench phase1_app
```

The harness checks identical output before timing seven samples at 2- and 128-record sizes. Each sample covers at least 20,000 input rows; set `FLOW_APP_BENCH_ITERATIONS` to raise the minimum runs per sample. Parsing and type checking are outside the timed section. The FlowCode measurement includes interpreter setup, project-root resolution, and output; the Rust measurement includes equivalent dynamic-record construction, calculation, and output formatting. This is an application-path comparison, not a claim that interpreter and native-code execution have equal costs.

Compare the Phase 2 numeric standard-library operations with equivalent Rust math calls using `cargo bench --bench math_stdlib`. The harness validates identical output for 384 math calls per run before timing seven samples; the FlowCode measurement includes interpreter setup and output.

Compare Phase 2 Unicode classification and digit conversion with `cargo bench --bench char_stdlib`; it checks identical output for 640 character operations per run before timing seven samples.

Compare checked, saturating, and wrapping integer addition with `cargo bench --bench integer_overflow`; the harness checks identical output for 384 operations per run before timing seven samples.

Compare Unicode text editing and searching with `cargo bench --bench text_stdlib`; the harness checks identical output for 1,536 text operations per run before timing seven samples.

Compare dynamic list creation and immutable list operations with `cargo bench --bench collections_list`; the harness verifies identical output for 1,664 operations per run before timing seven samples.

Compare ordered-map lookup, immutable updates, and key/value iteration with `cargo bench --bench collections_map`; the harness verifies identical output for 1,664 operations per run before timing seven samples.

Compare immutable-list operations at both queue ends with Rust `VecDeque` using `cargo bench --bench collections_queue`; the harness verifies identical output for eight 17-element queues before timing seven samples.

The same harness also compares equivalent 128-row AoS (list of records) and SoA (parallel lists) traversals in the current interpreter. It validates that both compute `24384` before timing. One run on rustc 1.100.1, x86_64 Linux 7.3.0, with 100 iterations and seven samples reported:

| Interpreter workload | Median |
|---|---:|
| AoS record-list traversal | 78.94 us/run |
| SoA parallel-list traversal | 168.07 us/run |

This only measures today's interpreter and its list indexing/record representation; it is not evidence about native layout, cache locality, SIMD, or hardware acceleration. In this specific workload, SoA is slower and offers no basis for adding a layout feature to v1.

For a native host-language comparison, run:

```sh
cargo bench --bench native_layout
```

This Rust release-mode microbenchmark sums matching `id + value` datasets in AoS and SoA layouts at 128, 16,384, and 1,000,000 rows. It verifies each checksum and uses at least 10 million rows per sample across seven samples; set `FLOW_NATIVE_BENCH_ITERATIONS` to increase the minimum repetitions. One run on rustc 1.100.1, x86_64 Linux 7.3.0, reported:

| Rows | Native AoS median | Native SoA median |
|---:|---:|---:|
| 128 | 0.03 us/run | 0.02 us/run |
| 16,384 | 3.07 us/run | 2.72 us/run |
| 1,000,000 | 453.94 us/run | 425.18 us/run |

This is a Rust-host layout experiment, not FlowCode-generated native code and not proof that LLVM emitted SIMD instructions. It suggests SoA can be beneficial for this particular native sequential kernel, but the interpreter measurement above shows the opposite for its current representation. No language-level SoA syntax or SIMD guarantee should be inferred from these measurements.

A standalone C ABI proof of concept documents a narrow scalar ownership/error contract in [the FFI note](./ffi-c/README.md) and can be run with `./examples/ffi-c/run.sh`. It is only an interoperability experiment between C and a Rust host; FlowCode itself still has no FFI or native backend. A FlowCode FFI feature remains deferred until a concrete product use case is identified.

Measure Linux CLI peak RSS while parsing, checking, and running a generated list workload:

```sh
FLOW_MEMORY_ITEMS=100000 scripts/measure-memory.sh
```

The script builds the release CLI and reports its peak RSS in KiB; choose a different positive item count up to 1,000,000 to compare workload sizes. This includes source loading, parsing, type checking, and execution, so it is an end-to-end process measurement, not an isolated heap measurement. Compare on the same host and toolchain. This metric is not a memory-safety guarantee. See [THREAT_MODEL_V1.md](./THREAT_MODEL_V1.md) for the current security scope and limitations; FlowCode v1 is not a sandbox for untrusted programs.

One sample run on 2026-12-20 with rustc 1.100.1, x86_64 Linux 7.3.0 reported:

| List elements | Peak RSS |
|---:|---:|
| 10,000 | 11,788 KiB |
| 100,000 | 18,432 KiB |
| 250,000 | 43,748 KiB |

These are single-run observations from one environment, not guarantees or comparative performance claims.

## Push to GitHub

Set `GITHUB_REPO_URL` and `GITHUB_TOKEN` in the ignored `uploader.env` file at the project root (or provide another path through `UPLOADER_ENV_FILE`). The script parses these values without sourcing the file, uses the token through a temporary Git askpass helper for HTTPS authentication, ignores environment files and `target/`, stages the project, and asks for explicit confirmation before committing and pushing. It does not put the token in the remote URL:

```sh
scripts/push-github.sh "Describe the change"
```

Review the staged paths before confirming. SSH remotes use the configured SSH credentials instead of `GITHUB_TOKEN`.
