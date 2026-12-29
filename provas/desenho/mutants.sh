#!/bin/sh
cd "$(dirname "$0")" || exit 1
rm -f /tmp/mutant.$$.failed
run() { if node "$@" > /dev/null 2>&1; then echo "ok    $*"; else echo "FAILED $*"; : > /tmp/mutant.$$.failed; fi; }
for m in A1 A2 A3 A5 A6 A7 A8 A9; do run bridge_abi.mjs --muta=$m; done
for m in S1 S2 S3 S4 S5 S6; do run hashes.mjs --muta=$m; done
for m in V1 V2 V3; do run views.mjs --muta=$m; done
set -- R1 R2 R3 R4 R5 R6 R7 R8
while [ $# -gt 0 ]; do a=$1; shift; b=${1:-}; [ -n "$b" ] && shift
  run relatos.mjs --muta=$a & [ -n "$b" ] && run relatos.mjs --muta=$b & wait; done
set -- P0 P1 P2 P3 P4 P6 P7
while [ $# -gt 0 ]; do a=$1; shift; b=${1:-}; [ -n "$b" ] && shift
  run programs.mjs celular --muta=$a & [ -n "$b" ] && run programs.mjs celular --muta=$b & wait; done
set -- double_release double_delete sky_without_program unit_zero target_and_sampler lost_use misalign crooked_stride integer_attribute
while [ $# -gt 0 ]; do a=$1; shift; b=${1:-}; [ -n "$b" ] && shift
  run state.mjs celular --muta=$a & [ -n "$b" ] && run state.mjs celular --muta=$b & wait; done
if [ -e /tmp/mutant.$$.failed ]; then rm -f /tmp/mutant.$$.failed; exit 1; fi
