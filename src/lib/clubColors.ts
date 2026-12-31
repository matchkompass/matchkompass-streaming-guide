// Je Verein Hauptfarbe, Zweitfarbe und bei Bedarf eine dritte, dazu das Kürzel von der Anzeigetafel.
// Die Zweitfarbe darf aus dem Wappen stammen, sonst sehen die vielen rot-weißen Vereine gleich aus.
// Ohne Kürzel gelten die ersten drei Buchstaben des Ortes oder Namens aus der Adresse.
// Die Farben in der Datenbank fehlen bei 180 Vereinen und stimmen zum Teil nicht (Gladbach: #00FF00).
export const PALETTE: Record<string, string> = {
  w: "#ffffff", k: "#16181d", r: "#c81e2d", R: "#7d1a2b", b: "#1b4fa3", n: "#14285a", h: "#7db8e4", g: "#127a40",
  y: "#ffd60a", o: "#f27a1a", p: "#5f2a8a", P: "#f4b5cf", m: "#5a3a22",
};

const CLUBS: Record<string, { colors: string; code?: string }> = Object.fromEntries(`
fc-bayern-münchen rn FCB, bayer-04-leverkusen rk B04, eintracht-frankfurt kr SGE, borussia-dortmund yk BVB, sc-freiburg rw SCF, 1-fsv-mainz-05 rw M05,
rb-leipzig wrn RBL, sv-werder-bremen gw SVW, vfb-stuttgart wrk VFB, borussia-mönchengladbach wgk BMG, fc-augsburg rg FCA, 1-fc-union-berlin ry FCU,
tsg-1899-hoffenheim bw TSG, 1-fc-köln wr KOE, hamburger-sv bk HSV, sv-elversberg kw SVE, sc-paderborn-07 kb SCP, fc-schalke-04 bw S04,
vfl-wolfsburg gw WOB, fc-st-pauli mw STP, 1-fc-heidenheim-1846 rb FCH, holstein-kiel br KSV, vfl-bochum-1848 bw, 1-fc-magdeburg bw FCM,
1-fc-kaiserslautern rw FCK, karlsruher-sc bw KSC, hannover-96 rk H96, 1-fc-nürnberg Rw FCN, hertha-bsc bw BSC, sv-darmstadt-98 bw D98,
spvgg-greuther-fürth gw SGF, eintracht-braunschweig yb EBS, arminia-bielefeld bk DSC, dynamo-dresden yk SGD, fc-energie-cottbus rw FCE, vfl-osnabrück pw,
msv-duisburg bw MSV, ssv-jahn-regensburg rw SSV, fortuna-düsseldorf rw F95, sg-sonnenhof-grossaspach rk SGS, sc-preußen-münster gk PRM, tsv-havelse rw,
1-fc-saarbrücken bk FCS, hansa-rostock bw HRO, fc-viktoria-köln rk, sc-verl kw SCV, rot-weiss-essen rw RWE, sv-wehen-wiesbaden rk WIE,
fc-ingolstadt-04 rk FCI, alemannia-aachen yk AAC, vfb-stuttgart-ii wr VFB, waldhof-mannheim bk WAL, tsg-1899-hoffenheim-ii bw TSG, fortuna-koeln rw FOK,
sv-meppen bw SVM, wuerzburger-kickers rw FWK, ssv-ulm-1846 kw, tsv-1860-münchen hw M60, fc-erzgebirge-aue pw AUE, borussia-dortmund-ii yk BVB,
hannover-96-ii rk H96, sv-sandhausen kw SVS, spvgg-unterhaching rb UHG,
liverpool rw, arsenal rw, manchester-city hw MCI, chelsea bw, newcastle-united kw, aston-villa Rh AVL, nottingham-forest rw NFO,
brighton-and-hove-albion bw BHA, afc-bournemouth rk, brentford rw, fulham wk, crystal-palace br, everton bw, manchester-united rk MUN,
tottenham-hotspur wn, ipswich-town bw, coventry-city hw, hull-city ok, leeds-united wb, sunderland rw, west-ham-united Rh WHU,
wolverhampton-wanderers yk, leicester-city bw, southampton rw,
fc-barcelona bR, real-madrid wy RMA, atlético-madrid rb ATM, athletic-bilbao rw, villarreal-cf yb, real-betis gw BET, real-sociedad bw RSO,
valencia-cf wk, deportivo-alavés bw ALA, ca-osasuna rn, fc-getafe bw, rc-celta-de-vigo hw, sevilla-fc wr, rayo-vallecano wr,
rcd-espanyol bw, deportivo-la-coruna bw, elche-cf wg, levante-ud bR, malaga-cf hw, racing-santander wg RAC, rcd-mallorca rk MLL,
ud-las-palmas yb LPA, cd-leganés bw, real-valladolid pw VLL, fc-girona rw,
genoa-cfc Rn, ssc-napoli hw, inter-milan bk, atalanta-bc bk, juventus kw, as-roma Ry, acf-fiorentina pw, ss-lazio hw, ac-milan rk,
bologna-fc rn, como-1907 bw, torino-fc Rw, udinese-calcio wk, cagliari-calcio rn, parma-calcio wk, us-lecce yr, venezia-fc ko,
ac-monza rw MNZ, frosinone-calcio yb, us-sassuolo gk, hellas-verona by VER, empoli-fc bw,
paris-saint-germain nr PSG, olympique-de-marseille wh OM, as-monaco rw ASM, ogc-nice rk OGC, losc-lille rn, olympique-lyonnais wb LYO,
rc-strasbourg bw, rc-lens yr, stade-brestois rw BRS, fc-toulouse pw, aj-auxerre wb, stade-rennais rk REN, angers-sco kw, le-havre-ac hn HAC,
paris-fc nw PFC, es-troyes-ac bw, le-mans-fc ry LEM, fc-lorient ok, fc-nantes yg, stade-de-reims rw REI, as-saint-étienne gw STE, montpellier-hsc no MHS,
galatasaray Ry, fenerbahce yn, samsunspor rw, besiktas kw BJK, istanbul-basaksehir on IBF, eyupspor py, trabzonspor Rb, goztepe yr,
caykur-rizespor gb RIZ, kasımpasa nw, konyaspor gw, gaziantep-fk rk, alanyaspor og, amed-sfk gr, corum-fk rk, erzurumspor-fk bw,
genclerbirligi rk, kocaelispor gk, kayserispor yr, antalyaspor rw, bodrumspor gw, sivasspor rw, hatayspor Rw, adana-demirspor hn ADS,
ajax wr, psv-eindhoven rw PSV, feyenoord rk, az-alkmaar rw AZ, fc-twente rw, fc-utrecht rw, sparta-rotterdam rw, nec-nijmegen rg NEC,
go-ahead-eagles ry GAE, fortuna-sittard yg, sc-heerenveen bw, pec-zwolle bw PEC, fc-groningen gw, willem-ii rb, ado-den-haag gy ADO,
sc-cambuur yb, excelsior-rotterdam kr, sc-telstar wk, heracles-almelo kw, rkc-waalwijk yb RKC, almere-city rk, nac-breda yk NAC,
sporting-cp gw SCP, sl-benfica rw SLB, fc-porto bw FCP, sc-braga rw, cd-santa-clara rw STC, vitória-sc wk, fc-famalicão wb, gd-estoril-praia yb,
casa-pia-ac kw, fc-moreirense gw, rio-ave-fc gw, fc-arouca yb, gil-vicente-fc rb, cd-nacional kw, estrela-da-amadora rg AMA,
academico-de-viseu kw VIS, fc-alverca rb, cs-maritimo gr, sc-farense kw, fc-avs rw, boavista-fc kw,
inter-miami-cf Pk MIA, fc-cincinnati on, columbus-crew yk CLB, orlando-city-sc py, charlotte-fc hk CLT, new-york-city-fc hn NYC,
new-york-red-bulls wr NYR, nashville-sc yn NSH, atlanta-united-fc rk, toronto-fc rw, chicago-fire-fc rn, new-england-revolution nr NER,
philadelphia-union ny, dc-united kr DCU, la-galaxy wn LAG, los-angeles-fc ky LAF, real-salt-lake rb RSL, colorado-rapids Rh, fc-dallas rn,
houston-dynamo ok, kansas-city hn SKC, minnesota-united-fc kh, portland-timbers gy, san-jose-earthquakes bk SJE, seattle-sounders-fc gb,
vancouver-whitecaps nh, austin-fc gk ATX, st-louis-city-sc rn STL, san-diego-fc bw SDG, montreal-impact bk MTL,
alittihad yk ITT, alhilal bw HIL, alnassr yb NAS, alqadsiah ry QAD, alahli gw AHL, alshabab wk SHB, alettifaq rg ETT, altaawoun yb TAA, alfateh bg FAT, alriyadh rk RIY,
alkhaleej yg KHA, alfayha ob FAY, al-faisaly Rw FAI, alwehda rw WEH, alraed rk RAE
`.trim().split(/,\s*/).map(entry => {
  const [slug, colors, code] = entry.split(" ");
  return [slug, { colors, code }];
}));

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

const soften = (hex: string) => `#${[1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.45 + 255 * 0.55).toString(16).padStart(2, "0")).join("")}`;

/**
 * Farbe des Kürzels und des Rands, beides auf Weiß. Das Kürzel nimmt die erste Vereinsfarbe, die man dort lesen kann,
 * sonst Schwarz. Der Rand nimmt die andere. Ist die andere Weiß, bleibt die Farbe des Kürzels, nur heller.
 */
export const clubColors = (slug: string): [text: string, edge: string] => {
  const [first, second, third] = [...CLUBS[slug]?.colors ?? ""].map(letter => PALETTE[letter]);
  if (!first || !second) return ["#4b5563", "#9ca3af"];
  const visible = [third, first, second].filter(color => color && color !== PALETTE.w);
  const text = visible.find(color => contrast(color, PALETTE.w) >= 4.5) ?? PALETTE.k;
  return [text, visible.find(color => color !== text) ?? soften(text)];
};

// Vereinsformen, die in Kürzel und Kurznamen nichts verloren haben
export const CLUB_FORMS = new Set(`
fc sc sv vfl vfb tsg fsv spvgg ssv msv tsv sg cf afc ac as ss ssc acf us rc rcd ud cd ca ogc losc hsc sco aj es cp sl gd sfk fk calcio bc cfc club cs al
`.trim().split(" "));

/** Kürzel von der Anzeigetafel, zwei oder drei Zeichen */
export const clubCode = (slug: string): string => {
  const word = slug.split("-").find(part => !CLUB_FORMS.has(part) && !/^\d+$/.test(part)) ?? slug;
  return CLUBS[slug]?.code ?? word.normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 3).toUpperCase();
};

export const knownClubSlugs = Object.keys(CLUBS);
