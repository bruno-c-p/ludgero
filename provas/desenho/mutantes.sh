#!/bin/sh
# Roda cada prova com cada --muta e confere que a verificação quebrada caiu como esperado (saída 0 = veredito bateu com o da mutação).
# Duas de cada vez, no máximo. Uso: sh provas/desenho/mutantes.sh
cd "$(dirname "$0")" || exit 1
rm -f /tmp/mutante.$$.falhou
roda() { if node "$@" > /dev/null 2>&1; then echo "ok    $*"; else echo "FALHA $*"; : > /tmp/mutante.$$.falhou; fi; }
for m in A1 A2 A3 A5 A6 A7 A8 A9; do roda ponte_abi.mjs --muta=$m; done
for m in S1 S2 S3 S4 S5 S6; do roda somas.mjs --muta=$m; done
for m in V1 V2 V3; do roda vistas.mjs --muta=$m; done
set -- R1 R2 R3 R4 R5 R6 R7 R8
while [ $# -gt 0 ]; do a=$1; shift; b=${1:-}; [ -n "$b" ] && shift
  roda relatos.mjs --muta=$a & [ -n "$b" ] && roda relatos.mjs --muta=$b & wait; done
set -- P0 P1 P2 P3 P4 P6 P7
while [ $# -gt 0 ]; do a=$1; shift; b=${1:-}; [ -n "$b" ] && shift
  roda programas.mjs celular --muta=$a & [ -n "$b" ] && roda programas.mjs celular --muta=$b & wait; done
set -- tira_dobrado apaga_dobrado ceu_sem_programa unidade_zero alvo_e_amostra usa_perdido desalinha passo_torto atributo_inteiro
while [ $# -gt 0 ]; do a=$1; shift; b=${1:-}; [ -n "$b" ] && shift
  roda estado.mjs celular --muta=$a & [ -n "$b" ] && roda estado.mjs celular --muta=$b & wait; done
if [ -e /tmp/mutante.$$.falhou ]; then rm -f /tmp/mutante.$$.falhou; exit 1; fi
