# FlowCode v1 Threat Model

## Status and scope

This is a baseline threat model for the current FlowCode v1 interpreter, not a security certification. The supported initial target is a Rust stable CLI on Linux x86_64. The implementation uses safe Rust in the inspected `src` code, but memory safety of the host implementation does not make an executed FlowCode program resource-limited or sandboxed.

The model covers the current CLI commands, local module loading, runtime file operations, and the optional subprocess capability. The opt-in Linux x86-64 native backend is experimental; its generated executables are not sandboxed and are not covered by the VM's execution-step or memory bounds. FFI, networking, actors, JIT, and GPU execution remain out of scope.

## Assets and security goals

- Host files and process privileges outside a FlowCode project's directory.
- Integrity and confidentiality of project files, environment variables, and subprocess-accessible resources.
- Availability of the FlowCode process and host resources.
- Correct diagnostics and predictable failure instead of an interpreter crash.

The current security goal is limited: reject malformed/type-invalid programs before execution, confine ordinary file operations and local imports to the entry project's root for static path/symlink cases, and require an explicit CLI option before subprocess execution. These controls are defense-in-depth for trusted local development, not a hostile-code containment boundary.

## Trust boundaries and assumptions

- FlowCode source, imported module contents, and project files may be malformed or untrusted.
- The project root and its parent directories are assumed not to be concurrently modified by a hostile local user while the program runs. Canonicalize-then-use path checks are not race-free against symlink or directory replacement.
- The operating system, Rust standard library, executable loader, and caller-supplied environment are trusted.
- A user who selects `--allow-process` is deliberately granting the FlowCode program the ability to launch programs with the CLI user's OS permissions.

## Current controls

| Area | Implemented control | Limitation |
|---|---|---|
| Static program errors | Lexer/parser/type checking run before evaluation; checked arithmetic and runtime errors are used for covered operations. | No guarantee against bugs or all host-level failure modes; deterministic mutation smoke tests (`tests/fuzz_smoke.rs`) exist, but a full `cargo-fuzz`/libFuzzer campaign is still absent. |
| Parser input bounds | Source files are capped at `MAX_SOURCE_BYTES = 1 MiB` and parser nesting (`parse_type`, `parse_indented_block`, `parse_expression`) at `MAX_PARSE_DEPTH = 128` (`src/parser.rs`). | Does not bound total host heap usage during evaluation. |
| Function recursion | Runtime function call depth is capped at 256; each `standard_call` result is capped at `MAX_VALUE_MEMORY_BYTES = 16 MiB` across interpreter and VM (stops single-value/exponential string and collection bombs). | Aggregate live heap across many separate small bindings is not yet globally capped. |
| Runtime execution | An interpreter/VM budget stops after 1,000,000 steps (configurable per embed call via `HostCapabilities::with_step_budget` and cancellable via `CancelHandle`). | Not a wall-clock deadline or global RSS cap for single blocking host calls like `sys.wait` or large `fs.*` operations. |
| `.flowc` artifacts | Decoder checks framing/version/checksum and validates table references, local slots, jump bounds, entry function, and source-map lengths before VM execution; count-driven vectors grow only as input is parsed. | FNV-1a detects accidental corruption only and is not authentication; artifacts have no signature or total size/memory cap. Do not treat `.flowc` as trusted or tamper-proof. |
| Native executable output | `flow build --native` accepts only a verified IR subset and emits a Linux x86-64 ELF64 file with a read/execute, non-writable load segment. | Experimental only: generated code runs with caller privileges, without VM step/memory limits or a sandbox. Unsupported operations are rejected, but this is not a security boundary; do not execute output built from untrusted source. |
| File operations | `fs` paths reject absolute paths and parent traversal; canonicalized existing targets must remain under the project root. `fs.write`/`fs.write_bytes` refuse symlink targets in `safe_write_path` and open with `O_NOFOLLOW` on Linux (`write_file_no_follow`), returning `#IoError` structs. Local imports are also canonicalized and checked against the root. | Not a sandbox and not fully race-safe against concurrent parent-directory mutation (TOCTOU requires OS sandboxing/`openat2`). There are no per-file size or aggregate I/O limits. |
| Subprocesses | `sys.run` returns `CapabilityDenied` unless enabled (`--allow-process` or manifest+host grant); argv is passed directly without a shell. Spawned processes enforce a `10,000 ms` timeout (with `child.kill()`), caller-controlled cancellation via `CancelHandle` (`run_subprocess_with_limits_and_cancel`), and a `1 MiB` per-stream stdout/stderr capture limit (`read_pipe_capped`, returning `ProcessError`). | When enabled, the child runs with the host user's privileges using a cleared environment plus `SUBPROCESS_ENV_ALLOWLIST` (`PATH`, `LANG`, `LC_ALL`, `LC_CTYPE`, `TERM`, `TZ`, `TMPDIR`). Timeout/kill, env isolation, and caller cancellation are covered by automated tests in `tests/security_and_bytes.rs` and `tests/roadmap_hardening.rs`. |
| Waits | `sys.wait` rejects negative values and values above the supported integer range, and polls `CancelHandle` in 5 ms slices when attached. | Without a `CancelHandle`, a valid wait still blocks for its full duration. |
| Imports | Local module cycles, paths resolving outside the project root, import nesting beyond `MAX_IMPORT_DEPTH = 32`, and total module count beyond `MAX_MODULES = 128` (`src/modules.rs`) are rejected. | Aggregate source size across 128 modules can still reach 128 MiB in the worst case. |

## Threats and disposition

| Threat | Current disposition |
|---|---|
| Malformed source crashes or exhausts the interpreter | File size (`1 MiB`), parser nesting depth (`128`), module count (`128`), and import depth (`32`) are enforced and tested (`tests/security_and_bytes.rs`), plus deterministic mutation smoke tests across lexer/parser/checker/formatter/IR/decoders/LSP (`tests/fuzz_smoke.rs`). Coverage-guided fuzzing and global memory caps remain future work. |
| Malformed or modified `.flowc` crashes VM execution or bypasses artifact checks | Structural references and control-flow bounds are validated before VM indexing; count-controlled tables are decoded incrementally (`tests/fuzz_smoke.rs` exercises 1,200 randomized `.flowc`/`.flowpkg` payloads without panics). The checksum is forgeable, so artifact authenticity and size/resource limits are not guaranteed. |
| Infinite/very long computation or memory exhaustion | The execution-step budget bounds repeated FlowCode-level evaluation. Collection growth, blocking host calls, and total heap usage remain unbounded; run untrusted code only under OS-level resource limits or in an external sandbox. |
| Escaping the project directory through ordinary file paths or static symlinks | Basic traversal and canonicalized symlink checks are implemented and covered by tests (including `fs.write_bytes`). Concurrent local filesystem mutation (TOCTOU) is outside the guarantee. |
| Unintended host command execution | Disabled by default. Enabling `--allow-process` intentionally permits arbitrary child programs as the current OS user (and `flow app run` enforces `flowapp.toml` as a strict upper bound); do not enable for untrusted programs. |
| Child process hang or excessive captured output | Mitigated at the runtime boundary with a `10 s` timeout (`kill`), caller-controlled `CancelHandle` kill, `1 MiB` per-stream capture limit, and cleared env allowlist (verified in `tests/security_and_bytes.rs` and `tests/roadmap_hardening.rs`). OS sandboxing and global runtime memory caps remain future work. |
| Secret exposure from environment or accessible files | Not prevented by a sandbox. The interpreter and enabled subprocesses run with the caller's permissions. Do not execute untrusted programs in an account/workspace containing secrets. |
| Native-code execution, resource exhaustion, or memory-safety issues | Not contained: the experimental backend emits executable machine code for a limited subset, and the resulting binary is outside the Rust VM's resource limits. Use OS-level isolation for untrusted source and treat the native backend as a prototype. FFI remains unavailable. |

## Operational guidance

- Run untrusted programs in a disposable OS account/container with filesystem, process, memory, CPU, and wall-clock limits.
- Keep `--allow-process` off unless the program is trusted and process execution is needed.
- Do not treat project-root path checks as a substitute for OS isolation.
- Record the exact FlowCode revision, Rust version, OS/kernel, workload, and limits when reporting performance or memory measurements.

## Work required before stronger claims

Consider making execution/resource limits configurable; add caller-controlled cancellation for `sys.run`; make filesystem access resistant to concurrent path replacement or use OS sandbox primitives; fuzz artifact/source/module parsing; and review each claim against repeatable evidence. Native compilation remains experimental and requires separate platform, correctness, and security review before production use. Obfuscation and memory-management changes should not be justified by this baseline alone.
