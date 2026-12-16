#!/bin/bash
# HinsTech Kiosk – Einmalige Einrichtung am Raspberry Pi
# Aufruf:  bash ~/kiosk/pi/setup.sh
set -e

KDIR="$HOME/kiosk"
USER_NAME=$(whoami)
AUTOSTART="$HOME/.config/labwc/autostart"

echo "== HinsTech Kiosk Setup =="

# 1) Skripte ausfuehrbar machen
chmod +x "$KDIR"/pi/*.sh

# 2) labwc-Autostart auf den neuen Kiosk umstellen (alte Datei wird gesichert)
mkdir -p "$HOME/.config/labwc"
if [ -f "$AUTOSTART" ]; then
  cp "$AUTOSTART" "$AUTOSTART.bak-$(date +%Y%m%d-%H%M)"
  echo "Alter Autostart gesichert."
fi
echo "bash $KDIR/pi/kiosk-start.sh &" > "$AUTOSTART"
echo "Autostart gesetzt."

# 3) Auto-Update alle 2 Minuten (systemd-Timer)
sudo tee /etc/systemd/system/kiosk-update.service > /dev/null <<EOF
[Unit]
Description=HinsTech Kiosk Auto-Update
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
User=$USER_NAME
Environment=HOME=$HOME
ExecStart=/bin/bash $KDIR/pi/kiosk-update.sh
EOF

sudo tee /etc/systemd/system/kiosk-update.timer > /dev/null <<EOF
[Unit]
Description=HinsTech Kiosk Auto-Update alle 2 Minuten

[Timer]
OnBootSec=1min
OnUnitActiveSec=2min

[Install]
WantedBy=timers.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now kiosk-update.timer
echo "Auto-Update aktiv."

# 4) Weitere Autostart-Eintraege anzeigen (falls der alte Kiosk noch woanders startet)
echo
echo "Weitere Autostart-Eintraege (zur Kontrolle):"
ls "$HOME/.config/autostart" 2>/dev/null || echo "  keine"

echo
echo "FERTIG. Jetzt neu starten mit:  sudo reboot"
