#!/bin/bash
# HinsTech Kiosk – Startskript (wird von labwc beim Login gestartet)
# Startet Chromium im Vollbild mit ~/kiosk/index.html und startet ihn neu,
# falls er abstuerzt oder vom Update-Skript beendet wird.

CHROME=$(command -v chromium || command -v chromium-browser)
URL="file://$HOME/kiosk/index.html"

sleep 5

# 4K-Bildschirm: Seite mit Faktor 2 skalieren, damit sie wie auf Full HD aussieht
SCALE=1
W=$(wlr-randr 2>/dev/null | grep -m1 current | grep -oE "^[[:space:]]*[0-9]+" | tr -d " ")
if [ -n "$W" ] && [ "$W" -ge 3000 ]; then SCALE=2; fi
# Übersetzungs-Angebot in Chromium dauerhaft abschalten (Profil-Einstellung)
PROFILE="$HOME/.config/kiosk-chromium/Default"
mkdir -p "$PROFILE"
python3 - "$PROFILE/Preferences" <<'PY' 2>/dev/null
import json,sys,os
p=sys.argv[1]
try: d=json.load(open(p))
except Exception: d={}
d.setdefault("translate",{})["enabled"]=False
d["translate_blocked_languages"]=["de","en"]
json.dump(d,open(p,"w"))
PY

while true; do
  "$CHROME" \
    --kiosk \
    --noerrdialogs \
    --disable-infobars \
    --disable-session-crashed-bubble \
    --disable-features=Translate,TranslateUI \
    --disable-translate \
    --lang=de \
    --force-device-scale-factor=$SCALE \
    --autoplay-policy=no-user-gesture-required \
    --password-store=basic \
    --check-for-update-interval=31536000 \
    --user-data-dir="$HOME/.config/kiosk-chromium" \
    "$URL"
  sleep 3
done
