#!/bin/bash
# HinsTech Kiosk – Startskript (wird von labwc beim Login gestartet)
# Startet Chromium im Vollbild mit ~/kiosk/index.html und startet ihn neu,
# falls er abstuerzt oder vom Update-Skript beendet wird.

CHROME=$(command -v chromium || command -v chromium-browser)
URL="file://$HOME/kiosk/index.html"

sleep 5
while true; do
  "$CHROME" \
    --kiosk \
    --noerrdialogs \
    --disable-infobars \
    --disable-session-crashed-bubble \
    --disable-features=Translate,TranslateUI \
    --lang=de \
    --autoplay-policy=no-user-gesture-required \
    --password-store=basic \
    --check-for-update-interval=31536000 \
    --user-data-dir="$HOME/.config/kiosk-chromium" \
    "$URL"
  sleep 3
done
