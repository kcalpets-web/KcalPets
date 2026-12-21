#!/bin/bash
# สวนจิ๋ว v2 · รันเทสต์ครบชุด (32 ชุด ~1 ชม.) · ใช้: bash garden/test/runall.sh [OUTDIR]
# ผล: OUTDIR/summary.txt (ทุกบรรทัดต้อง exit=0) · log/ภาพ: OUTDIR/<ชุด>/
cd "$(dirname "$0")/../.." || exit 1
export NODE_PATH=$(npm root -g); O=${1:-/tmp/garden-test}; mkdir -p "$O"; : > "$O/summary.txt"
for t in "smoke th" "smoke en" "mine th" "npchomes th" "calendar th" "calendar en" "npclife th" "npclife en" "npcjobs th" "npcjobs en" "npctalk th" "npctalk en" "npcmarket th" "npcmarket en" "npcai th" "npcai en" "today th" "today en" "requests th" "requests en" "weekly th" "weekly en" "mailbox th" "mailbox en" "npcgift th" "npcgift en" "warp th" "warp en" "gmush th" "gmush en" "foodquest th" "foodquest en" "rodfix th" "rodfix en" "tentold th" "tentold en" "cookfix th" "cookfix en" "fishdock th" "fishdock en" "cropday th" "cropday en" "questfix th" "questfix en" "npcfix th" "npcfix en" "fairyheart th" "fairyheart en"; do
 set -- $t; timeout 1200 node garden/test/$1.js $2 "$O/$1" > "$O/$1-$2.log" 2>&1; echo "$1 $2 exit=$?" | tee -a "$O/summary.txt"; done
