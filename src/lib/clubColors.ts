// Je Verein die erste und die zweite Farbe.
// Die Farben in der Datenbank fehlen bei 180 Vereinen und stimmen zum Teil nicht (Gladbach: #00FF00).
export const PALETTE: Record<string, string> = {
  w: "#ffffff", k: "#16181d", r: "#c81e2d", R: "#7d1a2b", b: "#1b4fa3", n: "#14285a", h: "#7db8e4", g: "#127a40",
  y: "#ffd60a", o: "#f27a1a", p: "#5f2a8a", P: "#f4b5cf", m: "#5a3a22",
};

const CLUBS: Record<string, string> = Object.fromEntries(`
fc-bayern-münchen rw, bayer-04-leverkusen rk, eintracht-frankfurt kr, borussia-dortmund yk, sc-freiburg rw, 1-fsv-mainz-05 rw,
rb-leipzig wr, sv-werder-bremen gw, vfb-stuttgart wr, borussia-mönchengladbach wg, fc-augsburg rg, 1-fc-union-berlin rw,
tsg-1899-hoffenheim bw, 1-fc-köln rw, hamburger-sv bw, sv-elversberg kw, sc-paderborn-07 bk, fc-schalke-04 bw,
vfl-wolfsburg gw, fc-st-pauli mw, 1-fc-heidenheim-1846 rb, holstein-kiel bw, vfl-bochum-1848 bw, 1-fc-magdeburg bw,
1-fc-kaiserslautern rw, karlsruher-sc bw, hannover-96 rk, 1-fc-nürnberg Rw, hertha-bsc bw, sv-darmstadt-98 bw,
spvgg-greuther-fürth gw, eintracht-braunschweig yb, arminia-bielefeld bk, dynamo-dresden yk, fc-energie-cottbus rw, vfl-osnabrück pw,
msv-duisburg bw, ssv-jahn-regensburg rw, fortuna-düsseldorf rw, sg-sonnenhof-grossaspach rk, sc-preußen-münster gk, tsv-havelse rw,
1-fc-saarbrücken bk, hansa-rostock bw, fc-viktoria-köln rk, sc-verl kw, rot-weiss-essen rw, sv-wehen-wiesbaden rk,
fc-ingolstadt-04 rk, alemannia-aachen yk, vfb-stuttgart-ii wr, waldhof-mannheim bk, tsg-1899-hoffenheim-ii bw, fortuna-koeln rw,
sv-meppen bw, wuerzburger-kickers rw, ssv-ulm-1846 kw, tsv-1860-münchen hw, fc-erzgebirge-aue pw, borussia-dortmund-ii yk,
hannover-96-ii rk, sv-sandhausen kw, spvgg-unterhaching rb,
liverpool rw, arsenal rw, manchester-city hw, chelsea bw, newcastle-united kw, aston-villa Rh, nottingham-forest rw,
brighton-and-hove-albion bw, afc-bournemouth rk, brentford rw, fulham wk, crystal-palace br, everton bw, manchester-united rk,
tottenham-hotspur wn, ipswich-town bw, coventry-city hw, hull-city ok, leeds-united wb, sunderland rw, west-ham-united Rh,
wolverhampton-wanderers yk, leicester-city bw, southampton rw,
fc-barcelona bR, real-madrid wy, atlético-madrid rw, athletic-bilbao rw, villarreal-cf yb, real-betis gw, real-sociedad bw,
valencia-cf wk, deportivo-alavés bw, ca-osasuna rn, fc-getafe bw, rc-celta-de-vigo hw, sevilla-fc wr, rayo-vallecano wr,
rcd-espanyol bw, deportivo-la-coruna bw, elche-cf wg, levante-ud bR, malaga-cf hw, racing-santander wg, rcd-mallorca rk,
ud-las-palmas yb, cd-leganés bw, real-valladolid pw, fc-girona rw,
genoa-cfc Rn, ssc-napoli hw, inter-milan bk, atalanta-bc bk, juventus kw, as-roma Ry, acf-fiorentina pw, ss-lazio hw, ac-milan rk,
bologna-fc rn, como-1907 bw, torino-fc Rw, udinese-calcio wk, cagliari-calcio rn, parma-calcio wk, us-lecce yr, venezia-fc ko,
ac-monza rw, frosinone-calcio yb, us-sassuolo gk, hellas-verona by, empoli-fc bw,
paris-saint-germain nr, olympique-de-marseille wh, as-monaco rw, ogc-nice rk, losc-lille rn, olympique-lyonnais wb,
rc-strasbourg bw, rc-lens yr, stade-brestois rw, fc-toulouse pw, aj-auxerre wb, stade-rennais rk, angers-sco kw, le-havre-ac hn,
paris-fc nw, es-troyes-ac bw, le-mans-fc ry, fc-lorient ok, fc-nantes yg, stade-de-reims rw, as-saint-étienne gw, montpellier-hsc no,
galatasaray Ry, fenerbahce yn, samsunspor rw, besiktas kw, istanbul-basaksehir on, eyupspor py, trabzonspor Rb, goztepe yr,
caykur-rizespor gb, kasımpasa nw, konyaspor gw, gaziantep-fk rk, alanyaspor og, amed-sfk gr, corum-fk rk, erzurumspor-fk bw,
genclerbirligi rk, kocaelispor gk, kayserispor yr, antalyaspor rw, bodrumspor gw, sivasspor rw, hatayspor Rw, adana-demirspor hn,
ajax wr, psv-eindhoven rw, feyenoord rw, az-alkmaar rw, fc-twente rw, fc-utrecht rw, sparta-rotterdam rw, nec-nijmegen rg,
go-ahead-eagles ry, fortuna-sittard yg, sc-heerenveen bw, pec-zwolle bw, fc-groningen gw, willem-ii rw, ado-den-haag gy,
sc-cambuur yb, excelsior-rotterdam kr, sc-telstar wk, heracles-almelo kw, rkc-waalwijk yb, almere-city rk, nac-breda yk,
sporting-cp gw, sl-benfica rw, fc-porto bw, sc-braga rw, cd-santa-clara rw, vitória-sc wk, fc-famalicão wb, gd-estoril-praia yb,
casa-pia-ac kw, fc-moreirense gw, rio-ave-fc gw, fc-arouca yb, gil-vicente-fc rb, cd-nacional kw, estrela-da-amadora rg,
academico-de-viseu kw, fc-alverca rb, cs-maritimo gr, sc-farense kw, fc-avs rw, boavista-fc kw,
inter-miami-cf Pk, fc-cincinnati on, columbus-crew yk, orlando-city-sc py, charlotte-fc hk, new-york-city-fc hn,
new-york-red-bulls wr, nashville-sc yn, atlanta-united-fc rk, toronto-fc rw, chicago-fire-fc rn, new-england-revolution nr,
philadelphia-union ny, dc-united kr, la-galaxy wn, los-angeles-fc ky, real-salt-lake rb, colorado-rapids Rh, fc-dallas rn,
houston-dynamo ok, kansas-city hn, minnesota-united-fc kh, portland-timbers gy, san-jose-earthquakes bk, seattle-sounders-fc gb,
vancouver-whitecaps nh, austin-fc gk, st-louis-city-sc rn, san-diego-fc bw, montreal-impact bk,
alittihad yk, alhilal bw, alnassr yb, alqadsiah ry, alahli gw, alshabab wk, alettifaq rg, altaawoun yb, alfateh bg, alriyadh rk,
alkhaleej yg, alfayha ob, al-faisaly Rw, alwehda rw, alraed rk
`.trim().split(/,\s*/).map(entry => entry.split(" ")));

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

/** Erste und zweite Vereinsfarbe. Unbekannte Vereine bekommen ein neutrales Grau. */
export const clubColors = (slug: string): [string, string] => {
  const [first, second] = [...CLUBS[slug] ?? ""].map(letter => PALETTE[letter]);
  return first && second ? [first, second] : ["#d1d5db", "#e5e7eb"];
};

export const knownClubSlugs = Object.keys(CLUBS);
