import type { PlanDay } from "@/components/WeekPlan";

export interface Guide {
  intro: string;
  /** Vergangene Tage fallen weg, wenn sie ein until haben */
  plan?: PlanDay[];
  free: { channel: string; text: string }[];
  /** Kommende Termine, vergangene fallen weg */
  dates?: { until: string; name: string; date: string }[];
  /** Tag der letzten Prüfung, JJJJ-MM-TT */
  checked: string;
  sources: { name: string; url: string }[];
}

const SKY = ["Sky", "WOW"];
const DAZN = ["DAZN"];
const PRIME = "Amazon Prime Video";
const DAZN_PACKAGES = "https://www.dazn.com/de-DE/news/fussball/abo-mitgliedschaften-ueberblick-livestream/bifjn1i7fega1c24o92py1eim";

// Sendepläne der Saison 2026/27. Beim Saisonwechsel oder bei neuen Rechten Texte und Datum der Prüfung anpassen.
// Preise und Spielzahlen kommen aus der Datenbank.
export const GUIDES: Record<string, Guide> = {
  bundesliga: {
    intro: "Freitag und Samstag laufen die Einzelspiele bei Sky und WOW, die Konferenz und der Sonntag bei DAZN.",
    plan: [
      { day: "Freitag", slots: [{ time: "20:30", what: "Einzelspiel", on: SKY }] },
      {
        day: "Samstag",
        slots: [
          { time: "15:30", what: "alle Einzelspiele", on: SKY },
          { time: "15:30", what: "Konferenz", on: DAZN },
          { time: "18:30", what: "Topspiel", on: SKY },
        ],
      },
      {
        day: "Sonntag",
        slots: [
          { time: "15:30", what: "Einzelspiel", on: DAZN },
          { time: "17:30", what: "Einzelspiel", on: DAZN },
          { time: "19:30", what: "Einzelspiel, 15-mal in der Saison", on: DAZN },
        ],
      },
      {
        day: "Dienstag, Mittwoch",
        note: "in englischen Wochen",
        slots: [
          { what: "alle Einzelspiele", on: SKY },
          { what: "Konferenz", on: DAZN },
        ],
      },
    ],
    free: [
      { channel: "SAT.1 und Joyn", text: "Einzelne Freitagsspiele, darunter das erste nach der Winterpause, und die Relegation." },
      { channel: "RTL", text: "Ausgewählte Spiele der Saison im Fernsehen. Der Stream bei RTL+ kostet Geld." },
      { channel: "ARD", text: "Zusammenfassungen: Freitag ab 23:00 Uhr, Samstag ab 18:30 Uhr, Sonntag ab 21:15 Uhr." },
      { channel: "ZDF", text: "Zusammenfassungen: Samstag ab 21:45 Uhr." },
    ],
    checked: "2026-12-31",
    sources: [
      { name: "bundesliga.com", url: "https://www.bundesliga.com/de/bundesliga/news/bundesliga-spiele-im-fernsehen-tv-sender-rtl-dazn-sky-prime-363" },
      { name: "Stiftung Warentest", url: "https://www.test.de/Fussball-live-im-TV-Diese-Sender-zeigen-Fussball-5767801-0/" },
    ],
  },
  champions_league: {
    intro: "Fast alle Spiele laufen bei DAZN. Am Dienstag zeigt Prime Video ein Topspiel exklusiv, und das Finale gibt es kostenlos im ZDF.",
    plan: [
      {
        day: "Dienstag",
        slots: [
          { time: "21:00", what: "ein Topspiel, nur hier", on: [PRIME] },
          { time: "18:45 und 21:00", what: "alle anderen Spiele, auch als Konferenz", on: DAZN },
        ],
      },
      { day: "Mittwoch", slots: [{ time: "18:45 und 21:00", what: "alle Spiele, auch als Konferenz", on: DAZN }] },
      { day: "Finale", note: "Samstag, 05.06.2027", slots: [{ what: "in Madrid", on: ["DAZN", PRIME, "ZDF"] }] },
    ],
    free: [{ channel: "ZDF", text: "Das Finale am 05.06.2027 live, auch im Stream. Während der Saison Zusammenfassungen." }],
    dates: [
      { until: "2027-01-20", name: "7. Spieltag", date: "19./20.01.2027" },
      { until: "2027-01-27", name: "Letzter Spieltag der Ligaphase", date: "27.01.2027" },
      { until: "2027-02-24", name: "Play-offs", date: "16./17.02. und 23./24.02.2027" },
      { until: "2027-03-17", name: "Achtelfinale", date: "09./10.03. und 16./17.03.2027" },
      { until: "2027-04-14", name: "Viertelfinale", date: "06./07.04. und 13./14.04.2027" },
      { until: "2027-05-05", name: "Halbfinale", date: "27./28.04. und 04./05.05.2027" },
      { until: "2027-06-05", name: "Finale in Madrid", date: "05.06.2027" },
    ],
    checked: "2026-12-31",
    sources: [
      { name: "uefa.com", url: "https://www.uefa.com/uefachampionsleague/news/02a6-20d57cfcd03e-407c22a7f465-1000--2026-27-champions-league-teams-dates-draws-format-final/" },
      { name: "heise.de", url: "https://www.heise.de/download/specials/TV-Stream-Die-Champions-League-im-In-und-Ausland-schauen-11265568" },
      { name: "pcwelt.de", url: "https://www.pcwelt.de/article/3228525/champions-league-so-sehen-sie-dortmund-gegen-den-inter-mailand-live.html" },
    ],
  },
  nations_league: {
    intro: "Die Spiele mit Deutschland laufen kostenlos bei ARD, ZDF und RTL. Alle anderen zeigt DAZN, auch im günstigeren Paket Super Sports. Die Gruppenphase ist vorbei: Ab dem 25.03.2027 stehen noch 28 Spiele an.",
    plan: [
      {
        day: "Donnerstag", note: "25.03.2027, Viertelfinale", until: "2027-03-25",
        slots: [
          { time: "20:45", what: "Belgien gegen Deutschland, in Brüssel", on: ["RTL"] },
          { time: "20:45", what: "Spanien gegen Frankreich", on: DAZN },
        ],
      },
      {
        day: "Samstag", note: "27.03.2027, Viertelfinale", until: "2027-03-27",
        slots: [
          { time: "18:00", what: "Norwegen gegen England", on: DAZN },
          { time: "20:45", what: "Niederlande gegen Portugal", on: DAZN },
        ],
      },
      {
        day: "Sonntag", note: "28.03.2027, Rückspiele", until: "2027-03-28",
        slots: [
          { time: "20:45", what: "Deutschland gegen Belgien, in Dortmund", on: ["ARD oder ZDF"] },
          { time: "20:45", what: "Frankreich gegen Spanien", on: DAZN },
        ],
      },
      {
        day: "Dienstag", note: "30.03.2027, Rückspiele", until: "2027-03-30",
        slots: [
          { time: "20:45", what: "England gegen Norwegen", on: DAZN },
          { time: "20:45", what: "Portugal gegen Niederlande", on: DAZN },
        ],
      },
      { day: "Finalturnier", note: "09. bis 13.06.2027", until: "2027-06-13", slots: [{ what: "Halbfinale, Spiel um Platz 3 und Finale", on: DAZN }] },
    ],
    free: [
      { channel: "ARD", text: "Heimspiele der deutschen Mannschaft, im Wechsel mit dem ZDF." },
      { channel: "ZDF", text: "Heimspiele der deutschen Mannschaft, im Wechsel mit der ARD." },
      { channel: "RTL", text: "Auswärtsspiele der deutschen Mannschaft im Fernsehen. Der Stream bei RTL+ kostet Geld." },
    ],
    checked: "2026-12-31",
    sources: [
      { name: "sky.de", url: "https://sport.sky.de/fussball/artikel/nations-league-live-uebertragung-im-tv-und-stream/13621506/33895" },
      { name: "dazn.com", url: DAZN_PACKAGES },
      { name: "ran.de", url: "https://ran.joyn.de/sports/fussball/nations-league-a/nations-league202627-live-uebertragungen-im-free-tv-stream-liveticker-alle-infos-zum-turnier-188666" },
    ],
  },
  em_qualifikation: {
    intro: "Zwölf Gruppen spielen von März bis November 2027 um die EM 2028. Die Spiele mit Deutschland laufen kostenlos im Fernsehen, alle anderen bei DAZN.",
    free: [{ channel: "ARD, ZDF und RTL", text: "Die Spiele der deutschen Mannschaft, im Wechsel. Welcher Sender welches Spiel zeigt, ist uns noch nicht bekannt." }],
    dates: [
      { until: "2027-06-15", name: "Fünfergruppen", date: "Spieltage 1 bis 4 vom 26.03. bis 15.06.2027" },
      { until: "2027-11-16", name: "Alle Gruppen", date: "23.09. bis 16.11.2027" },
      { until: "2027-03-28", name: "Deutschland", date: "Bei einem Sieg im Viertelfinale der Nations League gegen Belgien: Gruppe F mit Wales, Georgien und Zypern, Start am 25.09.2027. Sonst Gruppe I mit der Türkei, der Slowakei, San Marino und Aserbaidschan, Start am 12.06.2027." },
      { until: "2028-03-28", name: "Play-offs", date: "23. bis 28.03.2028" },
    ],
    checked: "2026-12-31",
    sources: [
      { name: "sky.de", url: "https://sport.sky.de/fussball/artikel/dfb-team-startet-em-qualifikation-2028-in-georgien-oder-aserbaidschan/13621188/34130" },
      { name: "dazn.com", url: DAZN_PACKAGES },
      { name: "digitalfernsehen.de", url: "https://www.digitalfernsehen.de/news/inhalte/streaming/dazn-sichert-sich-grosses-fussballrechtepaket-bis-2028-1167886/" },
    ],
  },
  frauen_wm: {
    intro: "MagentaTV zeigt alle 64 Spiele, in jedem MagentaTV-Tarif. Es geht erst am 24.06.2027 los, vorher brauchst du das Abo nicht. ARD und ZDF verhandeln noch über 30 Spiele (Stand Dezember 2026).",
    plan: [
      { day: "Sonntag", note: "27.06.2027, Gruppe E", until: "2027-06-27", slots: [{ what: "Deutschland gegen Haiti oder Ghana, in Recife", on: ["MagentaTV"] }] },
      { day: "Freitag", note: "02.07.2027, Gruppe E", until: "2027-07-02", slots: [{ what: "Deutschland gegen Südkorea, in Fortaleza", on: ["MagentaTV"] }] },
      { day: "Mittwoch", note: "07.07.2027, Gruppe E", until: "2027-07-07", slots: [{ what: "Norwegen gegen Deutschland, in Belo Horizonte", on: ["MagentaTV"] }] },
    ],
    free: [{ channel: "ARD und ZDF", text: "Noch offen. Die FIFA vergibt 30 Spiele an einen frei empfangbaren Sender." }],
    dates: [
      { until: "2027-06-24", name: "Eröffnungsspiel", date: "24.06.2027" },
      { until: "2027-07-13", name: "Achtelfinale", date: "10. bis 13.07.2027" },
      { until: "2027-07-17", name: "Viertelfinale", date: "16./17.07.2027" },
      { until: "2027-07-21", name: "Halbfinale", date: "20./21.07.2027" },
      { until: "2027-07-25", name: "Finale in Rio", date: "25.07.2027" },
    ],
    checked: "2026-12-31",
    sources: [
      { name: "fifa.com", url: "https://inside.fifa.com/de/news/fussball-weltmeisterschaft-2026-frauen-weltmeisterschaft-2027-medienrechte-deutschland-telekom-magenta" },
      { name: "telekom.de", url: "https://www.telekom.de/sport/magenta-tv-fussball" },
      { name: "turi2.de", url: "https://www.turi2.de/aktuell/boykott-szenario-laesst-verhandlungen-ueber-free-tv-rechte-der-frauen-fussball-wm-2027-stocken/" },
      { name: "Wikipedia", url: "https://en.wikipedia.org/wiki/2027_FIFA_Women%27s_World_Cup" },
    ],
  },
};
