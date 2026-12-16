/* ============================================================
   HinsTech Kiosk – Gäste für "Today we welcome"
   Pro Gast eine Zeile. Angezeigt wird von "datum" bis "bis"
   (ohne "bis" nur an diesem Tag). Ohne passenden Eintrag läuft
   die normale Show mit "Herzlich willkommen".
   logo: optional, Bild im Ordner gaeste/
   fokus: "railway" = nach jeder Begrüßung die Railway-Seite
   partnerTeaser: true = Gast-Logo mit "?" auf der Partner-Seite
   ============================================================ */
window.KIOSK_WELCOME = {
  gaeste: [
    { datum: "2026-12-16", bis: "2026-12-17", name: "Thomas Hofer", firma: "PJ Motion", ort: "Schwaz", logo: "gaeste/pj-motion.png", fokus: "railway", partnerTeaser: true }
  ]
};
