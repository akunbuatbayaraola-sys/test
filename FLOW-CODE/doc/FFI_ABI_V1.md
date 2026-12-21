# FlowCode C FFI ABI v1 (`src/ffi.rs`)

Defines the versioned opaque-handle C ABI (`FLOW_FFI_ABI_VERSION = 1`, header: [ffi-c/flowcode_ffi.h](./ffi-c/flowcode_ffi.h)).

## Contract Rules

1. **Opaque handles only:** Callers hold `FlowEngineHandle *` and never inspect AST, internal `Value`, `IrModule`, or VM stack layouts.
2. **Ownership & lifetimes:**
   - `flow_engine_new_from_artifact` allocates an engine handle and stores it in `*out_handle` on `FLOW_STATUS_OK`. Callers release it exactly once via `flow_engine_free(handle)`.
   - `flow_engine_call_main` populates caller-provided `FlowCBuffer` structs (`stdout`/`stderr`). Callers release each buffer exactly once via `flow_buffer_free(buf)`.
   - `flow_engine_last_error` returns a borrowed NUL-terminated UTF-8 string valid until the next call on `handle` or `flow_engine_free(handle)`.
3. **Default-deny capabilities:** Process execution (`sys.run`) is not exposed through this v1 C ABI entry point. `stdout`, `stderr`, `clock`, and `filesystem` are individually opt-in booleans, and `step_budget == 0` defaults to `1_000_000`.
4. **Error mapping:** All invalid pointers, invalid UTF-8 paths, malformed `.flowc` artifacts, capability denials, runtime errors, cancellations, and step-budget exhaustion map to `FlowCStatus` without unwinding across the C boundary.
5. **Threading & re-entrancy:** A single `FlowEngineHandle *` must not be invoked concurrently from multiple threads without external synchronization. Hosts may safely create separate handles per worker thread.
6. **Relation to inventory items (`#202`, `#203`, `#211–213`):**
   - Language-level `#[repr(C)]`, `#[no_mangle]`, `CStr`, `OsStr`, and raw C primitive declarations remain outside safe FlowCode v1 syntax.
   - External C/Slint/OS hosts consume compiled `.flowc` programs through this opaque ABI instead.
