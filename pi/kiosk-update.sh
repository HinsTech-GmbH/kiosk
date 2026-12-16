#!/bin/bash
# HinsTech Kiosk – Auto-Update
# Laeuft alle 2 Minuten (systemd-Timer). Gibt es auf GitHub einen neuen Stand,
# wird er geholt und Chromium neu gestartet (kiosk-start.sh startet ihn wieder).

KDIR="$HOME/kiosk"
LOG="$HOME/kiosk-update.log"

cd "$KDIR" || exit 0
git fetch -q origin main || exit 0

LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse origin/main)

if [ "$LOCAL" != "$REMOTE" ]; then
  git reset -q --hard origin/main
  echo "$(date '+%F %T')  Update ${LOCAL:0:7} -> ${REMOTE:0:7}" >> "$LOG"
  pkill -f kiosk-chromium || true
fi
