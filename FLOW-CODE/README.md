# FlowCode

**A programming language in the making for Flowork OS.**

FlowCode is an indentation-based language and toolchain project. The goal is to make FlowCode a practical way to build Flowork applications, with a dependable language core, explicit runtime capabilities, and a compiler that can eventually rebuild itself.

Today, FlowCode is an actively developed **Rust-hosted toolchain** with an interpreter, verified Typed IR, versioned `.flowc` bytecode VM, standalone test runner, interactive debugger, and embedding API. `.flowc` artifacts still require the FlowCode runtime. A separate experimental backend emits a limited Linux x86-64 ELF64 executable; it is not the default or a production sandbox. The self-hosting compiler core reaches a Stage 2 → Stage 3 byte-identical fixed point, but full-language compilation is not yet self-hosting.

The shared compiler frontend is available as a Rust library API (`compiler::check_project`). `Backend::BytecodeV1` lowers checked projects through verified Typed IR to deterministic `.flowc` bytecode; `Backend::ExperimentalBytecode` remains a separate, limited subset. The opt-in `flow build --native` path targets a small Linux x86-64 subset and emits a standalone ELF64 executable; unsupported programs fail explicitly. The embedding API is versioned for its current milestone, but is not yet a stable external ABI.

## What works today

- **A readable language core:** functions, structs, local bindings, branching, loops, pipelines, and typed expressions. Minimal tagged-union enums with exhaustive `match` are available as a bootstrap extension; they are outside the v1 language contract.
- **Useful built-ins:** text and Unicode operations, checked integer math, explicit numeric conversions (`convert.int_to_float`, checked/truncating `convert.float_to_int`), lists with named-function map/filter/filter-map/for-each/fold callbacks, eager concatenation and flattening, reductions, min/max, search, boolean aggregation and owned slice-style algorithms, ordered maps and sets, immutable double-ended queues and max-priority queues, and structured `Option`/`Result` handling with typed defaults, status checks, propagation, lazy named-function combinators, and conversions.
- **Explicit debug tools:** `debug.format(value)` returns a stable type-and-field representation for structs and nested values; `debug.print(value)` writes it with source location to stderr; `debug.assert(condition)` checks boolean conditions, `debug.fail(message)` reports a source-positioned failure, and `debug.todo`, `debug.unimplemented`, and `debug.unreachable` mark fatal runtime paths.
- **A practical CLI:** tokenize, parse, type-check, run, format, and open a REPL.
- **Compiler tooling:** `flow build`/`flow exec`, `flow test`, and `flow debug` provide bytecode build/run, isolated test execution, and source-mapped stepping/backtraces.
- **Embedding prototype:** `FlowEngine` exposes opaque values, default-deny host capabilities, cancellation, and a manifest-based app entry point. The Slint example validates FlowCode-side app logic; it does not render a native window without a separate Slint host.
- **Explicit program arguments:** `flow run file.flow -- arg1 "two words"` passes only arguments after `--` to `sys.args`.
- **Target configuration:** `sys.target_os` reports the OS target compiled into the FlowCode runtime.
- **Project-aware modules and diagnostics:** local and standard modules can be imported with `use module as alias`; errors point to their source file, line, and column, and local modules are resolved and checked before execution.
- **Explicit host capabilities:** file access is confined to the project root for ordinary checked paths. Process execution is disabled unless explicitly enabled.
- **Stdout output:** `io.show` renders a value followed by a newline; `io.write` writes a string exactly as given, with no newline.
- **Separate diagnostics output:** `io.show_error(string)` writes a newline-terminated message to stderr, separately from program stdout.
- **Project-confined filesystem APIs:** UTF-8/raw-byte reads, writes, file copy/rename/removal, recursive directory creation/removal, sorted directory listings, metadata, path-kind checks, and path helpers. `io.flush` explicitly flushes the host output writer.
- **Bounded host execution:** source size, parser depth, module count/import depth, and subprocess wait/captured output have explicit limits. These do not make FlowCode a sandbox or cap total process memory.
- **Explicit memory boundaries:** ordinary values follow runtime ownership; immutable maps use internal copy-on-write. Manual allocation/free, stable memory-layout queries, and threading are not exposed as language features.
- **Regression and performance harnesses:** automated tests, runnable examples, and release-mode benchmarks compare outputs before timings.
- **Local developer workbench:** `dashboard/` provides a loopback-only repository explorer, example runner, and benchmark UI; it is not a hosted service or sandbox.

## Try it

You need Rust stable and Cargo. From the project root:

```sh
cargo test
cargo run -- run examples/phase1/11-task-summary.flow
cargo run -- check examples/phase2/08-queues.flow
cargo run -- check examples/phase2/08-queues.flow --no-warnings
cargo run -- test
cargo run -- debug examples/phase1/11-task-summary.flow
cargo run -- app check examples/phase4/task_counter/flowapp.toml
cargo run -- app run examples/phase4/task_counter/flowapp.toml
cargo run -- repl
cargo run -- build examples/phase1/01-hello.flow -o /tmp/flowcode-hello --native
```

`--no-warnings` suppresses non-fatal checker warning diagnostics for `check`, `run`, and `build`; type errors and runtime errors are still reported.

Other useful commands:

```sh
cargo run -- lex examples/phase1/01-hello.flow
cargo run -- parse examples/phase1/01-hello.flow
cargo run -- fmt examples/phase1/01-hello.flow --check
cargo clippy --all-targets -- -D warnings
```

Process execution is off by default. Only enable it for trusted programs that need it:

```sh
cargo run -- run path/to/program.flow --allow-process
```

`sys.run` has a 10-second timeout and a 1 MiB capture limit per output stream, but still runs with the host user's privileges when enabled. The embedding app manifest further restricts host grants.

## A taste of FlowCode

```flow
use io

@greet name:string
    "Hello, $name!" -> io.show

@main
    "FlowCode" -> greet
```

## Project direction

The work is deliberately staged: complete the language/runtime inventory, build a general FlowCode compiler and test runner, then stabilize embedding and the first Flowork OS/Slint application path. A constrained compiler core now reaches a Stage 2 → Stage 3 fixed point; full-language self-hosting remains a goal.

Performance is an engineering target, not a slogan. Current interpreter workloads can be substantially slower than optimized native Rust. Comparisons are meaningful only when the algorithm, data, output, build mode, and correctness checks match; a small bytecode benchmark does not establish general compiler performance.

## Repository map

[Architecture and subsystem responsibilities](./ARCHITECT.md) are documented separately and should be updated alongside structural changes.

```text
src/          lexer, parser, checker, runtime, Typed IR, bytecode VM, debugger, runner, embedding API
tests/        language/runtime, VM differential, debugger, runner, embedding, and resource-bound tests
examples/     runnable FlowCode programs, a Slint-hosted app manifest example, and a C ABI experiment
benches/      release-mode correctness-checked comparisons and baselines
editors/      basic VS Code syntax highlighting and indentation support
dashboard/    localhost-only repository explorer, example runner, and benchmark UI
scripts/      project push helper and memory measurement helper
ARCHITECT.md  system architecture and module responsibilities
```

## Safety note

FlowCode v1 is **not a sandbox for untrusted programs**. Input/module and subprocess output/time bounds exist, but total memory, filesystem I/O volume, blocking host operations, and processes enabled by the user are not comprehensively contained. The experimental `--native` executable also runs with the host user's permissions and has no FlowCode VM step/memory limits. Use OS-level isolation for untrusted input; do not execute native output from untrusted source.

## Contributing

Keep changes evidence-driven: define behavior, implement it consistently across parsing/type-checking/runtime, add positive and negative tests, update examples and project architecture, and run the relevant checks. Report benchmark methodology and limitations alongside results.
