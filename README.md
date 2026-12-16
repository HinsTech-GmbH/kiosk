# HinsTech Kiosk — Willkommensscreen

Willkommensscreen für den Samsung-Bildschirm im Büro Schwaz, abgespielt auf dem Raspberry Pi 5 (`HinsTechPi`).

## Ablauf
1. Änderung an `index.html` wird auf `main` gepusht.
2. Der Pi prüft alle 2 Minuten (systemd-Timer `kiosk-update.timer`), ob es einen neuen Stand gibt.
3. Wenn ja: `git reset --hard origin/main`, Chromium wird neu gestartet und zeigt die neue Version.

Die aktuelle Version steht klein rechts oben am Screen (z. B. `v1.0 · 16.12.2026`).

## Dateien
- `index.html` — die Show (eine Datei, Three.js und Schriften eingebettet)
- `sound.js` — Gong zum Show-Start + leises Vogelgezwitscher (Lautstärke, Uhrzeit von/bis oben in der Datei)
- `welcome.js` — Gast für „Today we welcome“ (`aktiv: true/false`, `name`)
- `pi/setup.sh` — einmalige Einrichtung am Pi
- `pi/kiosk-start.sh` — startet Chromium im Kiosk-Modus (Autostart über labwc)
- `pi/kiosk-update.sh` — holt Updates von GitHub

## Einrichtung am Pi (einmalig)
```bash
git clone https://github.com/HinsTech-GmbH/kiosk ~/kiosk
bash ~/kiosk/pi/setup.sh
sudo reboot
```

## Nützlich
- Update-Protokoll: `cat ~/kiosk-update.log`
- Timer-Status: `systemctl status kiosk-update.timer`
- Sofort aktualisieren: `bash ~/kiosk/pi/kiosk-update.sh`
