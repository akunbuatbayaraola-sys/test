# FlowCode `--freestanding` Mode Specification (DRAFT — Fase 7D)

> **Status:** **DRAFT / DESIGN ONLY — NOT IMPLEMENTED.** No `--freestanding` compiler flag, bare-metal backend, inline assembly, or QEMU boot test exists yet. In the current build container, `qemu-system-x86_64` and `nasm` are not installed, so boot verification cannot be executed until a QEMU toolchain is provided.

## 1. Strict Separation from Safe Core

Applications, user-space drivers, filesystems, and shells continue to run under **FlowCode Safe Core** (no raw pointers, no ambient syscalls, explicit capability modules). Freestanding hardware access is **opt-in only** and strictly isolated:

- Activated solely by explicit CLI flag: `flowc_native --freestanding <entry.flow> -o <kernel.elf|kernel.bin>`.
- Default builds (`flow build`, `flow build --native`) reject all freestanding keywords/intrinsics at parse/check time.
- In `--freestanding` mode:
  - **No OS syscalls** (`sys_openat`, `sys_read`, `sys_write`, `sys_mmap`, `sys_exit` are forbidden unless explicitly routed to a serial/VGA backend).
  - **No automatic heap/bump arena** unless the kernel registers a custom allocator after initializing physical memory.
  - **No implicit runtime traps relying on `stderr`** — traps call a required `@kernel_panic` hook or halt with `cli; hlt`.

## 2. Fixed-Width Types & Deterministic Layout (Planned)

- Scalar primitives: `u8`, `u16`, `u32`, `u64`, `i8`, `i16`, `i32`, `i64`, `usize`, `isize`, `bool`.
- Fixed-size inline arrays: `[T; N]` (no heap header, exact stride `N * size_of(T)`).
- Explicit packed structs (`@packed` / `@align(N)`): fields laid out strictly in declaration order with zero hidden padding; compiler computes and verifies exact byte offsets statically.

## 3. Isolated Hardware Primitives (Planned)

Only permitted inside explicitly tagged `@kernel` / `unsafe` blocks:

- **Port I/O:** `port.in_u8(port:u16) -> u8`, `port.out_u8(port:u16, val:u8)` (and `u16`/`u32` variants) for `COM1` (`0x3F8`), PIC, PIT, PS/2.
- **Volatile MMIO:** `mmio.read_u8/u16/u32/u64(addr:usize)`, `mmio.write_u8/u16/u32/u64(addr:usize, val)` (never dead-store eliminated or reordered).
- **Minimal x86-64 control intrinsics:** `cpu.cli()`, `cpu.sti()`, `cpu.hlt()`, `cpu.lgdt(addr)`, `cpu.lidt(addr)`, `cpu.write_cr3(pml4)`, `cpu.read_cr2()`, `cpu.iretq()`, `cpu.syscall()`/`sysret()`.

## 4. Bare-Metal Output Formats (Planned)

| Target | Entry | Notes |
|---|---|---|
| Multiboot2 ELF64 | `_start` (32-bit protected → 64-bit long mode trampoline or GRUB2/QEMU `-kernel`) | Simplest first milestone for QEMU `COM1 (0x3F8)` / VGA (`0xB8000`) |
| Flat binary | Fixed physical load address (`-Ttext=0x100000`) | Optional for custom bootloader experiments |
| UEFI PE32+ | `efi_main(image_handle, system_table)` | Later milestone for modern x86-64 firmware boot |

## 5. First Kernel Boot Milestone (Exit Gate for 7D)

1. Zero-Rust FlowCode kernel (`kernel/boot.flow`) writes `"FloworkOS\n"` to `COM1 (0x3F8)` and loops on `hlt`.
2. Automated test boots the emitted image via:
   ```sh
   qemu-system-x86_64 -kernel kernel.elf -nographic -serial stdio -no-reboot -monitor none
   ```
   and asserts stdout contains `"FloworkOS"`.
3. Only after that milestone passes should GDT/IDT, bitmap physical page allocator, paging, task scheduler, and capability syscalls be implemented incrementally.
