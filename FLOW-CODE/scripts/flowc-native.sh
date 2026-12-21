#!/usr/bin/env sh
set -eu

# Unified zero-Rust driver for the self-hosted FlowCode native toolchain.
# Requires prebuilt standalone binaries `flowc_native` and `flow_emit_x64`
# (defaults to the same directory as this script, or override via
# FLOWC_NATIVE_BIN / FLOW_EMIT_X64_BIN).
#
# Usage:
#   flowc-native.sh build <input.flow> -o <output> [--native]

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
FLOWC_BIN=${FLOWC_NATIVE_BIN:-"$SCRIPT_DIR/flowc_native"}
EMIT_BIN=${FLOW_EMIT_X64_BIN:-"$SCRIPT_DIR/flow_emit_x64"}

usage() {
    echo "usage: flowc-native.sh build <input.flow> -o <output.flowc|output> [--native]" >&2
    exit 2
}

[ $# -ge 4 ] || usage
[ "$1" = "build" ] || usage
shift

IN_PATH=""
OUT_PATH=""
NATIVE=0

while [ $# -gt 0 ]; do
    case "$1" in
        -o)
            shift
            [ $# -gt 0 ] || usage
            OUT_PATH="$1"
            ;;
        --native)
            NATIVE=1
            ;;
        -*)
            usage
            ;;
        *)
            if [ -z "$IN_PATH" ]; then
                IN_PATH="$1"
            else
                usage
            fi
            ;;
    esac
    shift
done

[ -n "$IN_PATH" ] && [ -n "$OUT_PATH" ] || usage

if [ ! -x "$FLOWC_BIN" ]; then
    echo "error: flowc_native binary not found or not executable: $FLOWC_BIN" >&2
    exit 1
fi

if [ "$NATIVE" -eq 0 ]; then
    exec "$FLOWC_BIN" "$IN_PATH" "$OUT_PATH"
fi

if [ ! -x "$EMIT_BIN" ]; then
    echo "error: flow_emit_x64 binary not found or not executable: $EMIT_BIN" >&2
    exit 1
fi

TMP_BC=$(mktemp "${TMPDIR:-/tmp}/flowc_native.XXXXXX.flowc")
trap 'rm -f "$TMP_BC"' EXIT INT TERM

"$FLOWC_BIN" "$IN_PATH" "$TMP_BC"
"$EMIT_BIN" "$TMP_BC" "$OUT_PATH"
chmod +x "$OUT_PATH"
