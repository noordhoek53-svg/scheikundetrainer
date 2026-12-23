// Stoftrainer · registratie en docentoverzicht
// Vercel serverless function: /api/activiteit
//
//   POST {soort:"bezoek", browser}                                → bezoeken +1
//   POST {soort:"klas", klas:1|3|4|5, browser}                        → klasknop +1 voor die klas
//   POST {soort:"onderwerp", onderwerp, browser}                  → onderwerp geopend +1
//   POST {soort:"antwoord", goed:true|false, onderwerp, browser}  → goed of fout +1 (totaal en per onderwerp), browser actief
//   POST {soort:"batch", browser, items:[...]}                    → alles hierboven in één keer (zie BATCH hieronder)
//   GET  met kop "x-sessie" (of "x-docentcode")                   → de cijfers voor docent.html (alleen de eigen klassen)
//
// LOGINS (sinds 29-11-2026): elke collega heeft een eigen gebruikersnaam en wachtwoord, en ziet
// alleen de klassen (leerjaren) die de beheerder voor hem of haar aanzet.
//   POST {soort:"login", gebruiker, wachtwoord}                   → {sessie, rol, naam, klassen}
//   POST {soort:"uitlog"} met kop "x-sessie"                      → sessie weg
//   POST {soort:"beheer", actie, ...} met kop "x-sessie" van de beheerder (admin.html):
//        actie "lijst" | "voeg" {gebruiker, klassen, wachtwoord} | "klassen" {gebruiker, klassen}
//              | "wachtwoord" {gebruiker, wachtwoord} | "weg" {gebruiker} | "code" {aan}
// De beheerder logt in met ADMIN_GEBRUIKER en ADMIN_WACHTWOORD uit de omgevingsvariabelen van Vercel
// (staat dus niet in de code). Beheerder ziet alle klassen.
// Wachtwoorden van collega's worden alleen als scrypt-hash bewaard (met zout), nooit leesbaar.
// Een sessie is een willekeurige code van 256 bits; in de database staat alleen een hash ervan.
// Sessies vervallen vanzelf (docent na 12 uur, beheerder na 2 uur). Nieuw wachtwoord, klassen
// gewijzigd of collega verwijderd: werkt meteen, oude sessies van die collega vervallen direct.
// Foute logins tellen mee voor hetzelfde slot als de docentcode (zie 3. hieronder).
// De oude gedeelde DOCENTCODE werkt nog (ziet alles), tot de beheerder hem uitzet op admin.html.
// Nieuwe sleutels: stoftrainer:docenten (hash), stoftrainer:sessie:* (vervallen vanzelf),
// stoftrainer:instelling:docentcode-uit. Bestaande tellers veranderen niet.
//
// BATCH (sinds 26-11-2026, om de database te sparen): de app verzamelt meldingen en stuurt ze
// elke minuut samen op. items is een lijst met:
//   {s:"b"}                      bezoek
//   {s:"k", k:1|3}               klasknop
//   {s:"o", o:onderwerp}         onderwerp geopend
//   {s:"a", o:onderwerp, g:1|0, t:tijdstip in ms}   eerste antwoord, goed (1) of fout (0)
//   {s:"t", g:goed, f:fout}      oefentoets 1e klas voltooid (sinds 30-11-2026): g + f = 13. Telt alleen in
//                                stoftrainer:oefentoets1 (voltooid/goed/fout), NIET in de gewone tellers of de Wall of Fame.
//   {s:"z", g:goed, f:fout}      zelftest TP2 3e klas voltooid (sinds 2-12-2026): g + f = 11. Telt alleen in
//                                stoftrainer:zelftest3 (voltooid/goed/fout), zoals de oefentoets 1e klas.
// De server telt alles eerst bij elkaar op en schrijft dan per teller één keer
// (bijvoorbeeld 10 goede antwoorden = één keer +10 in plaats van tien keer +1).
// Hooguit BATCH_MAX meldingen per keer. De limieten hieronder gelden per melding,
// net als bij losse meldingen.
//
// Wall of Fame (118-elementenuitdaging):
//   GET  ?roem=1                                                  → de namen (openbaar, zonder code)
//   POST {soort:"roem", naam, browser}                            → naam erbij, alleen na de hele uitdaging
//   POST {soort:"roemweg", id} met kop "x-docentcode"             → naam verwijderen (docentenpagina)
//   POST {soort:"roemvoeg", naam, datum} met kop "x-docentcode"   → naam toevoegen (docentenpagina, zonder 118-controle)
// Een naam wordt alleen bewaard als deze browser in de afgelopen 24 uur minstens 118 eerste
// antwoorden bij de 118-uitdaging gaf. Alleen een voornaam of bijnaam: 2 tot 20 letters, geen
// cijfers, met een filter op scheldwoorden. Per IP-adres hooguit 20 namen per uur.
// Er worden maximaal 100 namen bewaard (de nieuwste). Naast de naam staat alleen de datum.
//
// Tijdlijn: elk antwoord telt ook mee in een teller per klas per uur en per onderwerp per
// uur (alleen aantallen, geen browser-ID). Zo kan docent.html de activiteit over tijd tonen,
// gekleurd per onderwerp. Uren ouder dan 400 dagen worden niet meer teruggestuurd.
// Voor "Afgelopen uur" is er ook een teller per vijf minuten. Die verdwijnt na twee uur vanzelf.
// Sinds 28-11-2026 telt elk GOED antwoord ook mee per onderwerp per uur (stoftrainer:tijd:goed,
// veld "<onderwerp>:<uurnummer>") en per vijf minuten (veld "<onderwerp>:g" in de vijfminutenteller).
// Fout = aantal antwoorden in dat uur − goed. Zo kan docent.html goed en fout per periode tonen
// (bijvoorbeeld vandaag). Dit zijn nieuwe sleutels/velden: bestaande tellers veranderen niet.
//
// "browser" en "onderwerp" mogen ontbreken, zodat oudere versies van de app blijven werken.
// De uitsplitsing per klas en onderwerp begint bij de eerste melding van de nieuwe app.
// Oudere gegevens tellen alleen mee in de algemene totalen.
//
// Omgevingsvariabelen (Vercel → Settings → Environment Variables):
//   DOCENTCODE                                  de oude gedeelde code voor docent.html (mag weg)
//   ADMIN_GEBRUIKER / ADMIN_WACHTWOORD          login van de beheerder (wachtwoord minstens 12 tekens)
//   UPSTASH_REDIS_REST_URL / _TOKEN             of (via de Vercel-koppeling)
//   KV_REST_API_URL / KV_REST_API_TOKEN
//
// Privacy: er worden geen namen of IP-adressen opgeslagen. Alleen tellers en,
// voor "Nu actief", een willekeurige browser-ID met het tijdstip van het
// laatst ingediende antwoord. Oude ID's worden automatisch opgeruimd.
// Het aantal verschillende browsers wordt geschat met een HyperLogLog. Daarin
// staat geen lijst met browser-ID's, alleen een statistische samenvatting.
//
// Beveiliging tegen misbruik (alles hieronder is in te stellen bij BEVEILIGING):
//   1. Limiet: per IP-adres maar een beperkt aantal meldingen per minuut, en per browser
//      maar een beperkt aantal antwoorden per minuut.
//      Meldingen boven de limiet worden stil genegeerd (wel status 200, maar ze tellen niet mee).
//      Het IP-adres wordt NIET bewaard: alleen een onomkeerbare hash met een geheime sleutel
//      die elke dag wisselt. Die tellertjes verdwijnen na twee minuten vanzelf.
//   2. Herkomst: meldingen tellen alleen mee als ze van de eigen website komen
//      (kop Origin of Referer). Extra adressen kan je toevoegen met de omgevingsvariabele
//      TOEGESTANE_HOSTS (komma-gescheiden, bijvoorbeeld "test.zlnode.nl").
//   3. Docentcode: na 3 foute pogingen vanaf hetzelfde IP-adres 1 minuut wachten,
//      daarna na elke 5 foute pogingen 5 minuten wachten. Dit geldt op de server zelf.
// Nieuwe sleutels staan onder "stoftrainer:limiet:" en "stoftrainer:slot:" en vervallen vanzelf.
// Bestaande tellers worden door deze beveiliging niet aangeraakt.

import { createHash, timingSafeEqual, randomBytes, scrypt as scryptCb } from "node:crypto";

const ACTIEF_MS = 150 * 1000;   // "Nu actief": antwoord in de laatste 2,5 minuut (de app stuurt elke minuut)
const BATCH_MAX = 100, BATCH_TERUG_MS = 7 * 86400000;   // max. meldingen per batch; tijdstippen ouder dan 7 dagen worden "nu"
const K = {
  bezoeken: "stoftrainer:bezoeken",
  goed: "stoftrainer:goed",
  fout: "stoftrainer:fout",
  actief: "stoftrainer:actief",   // sorted set: browser-ID → tijdstip laatste antwoord (ms)
  sinds: "stoftrainer:sinds",     // start van de registratie
  browsers: "stoftrainer:browsers",                     // HyperLogLog: verschillende browsers (schatting)
  klassen: "stoftrainer:klassen",                       // hash: "1" en "3" → aantal keer op de klasknop
  klasBrowsers: klas => "stoftrainer:browsers:klas" + klas, // HyperLogLog per klas
  onderwerpen: "stoftrainer:onderwerpen",               // hash: "<onderwerp>:geopend|goed|fout" → aantal
  uitsplitsing: "stoftrainer:uitsplitsing-sinds",       // start van de tellers per klas en onderwerp
  tijd: klas => "stoftrainer:tijd:klas" + klas,         // hash: uurnummer (ms / 3.600.000) → aantal antwoorden
  tijdSinds: "stoftrainer:tijd-sinds",                   // start van de tijdlijn
  tijdOw: o => "stoftrainer:tijd:ow:" + o,              // hash: uurnummer → aantal antwoorden voor dit onderwerp
  tijdOwSinds: "stoftrainer:tijd-ow-sinds",             // start van de tijdlijn per onderwerp
  vijf: slot => "stoftrainer:vijfmin:" + slot,          // hash: onderwerp → aantal antwoorden in dit vijfminutenvak (vervalt na 2 uur); "<onderwerp>:g" → waarvan goed
  tijdGoed: "stoftrainer:tijd:goed",                    // hash: "<onderwerp>:<uurnummer>" → aantal goede antwoorden (sinds 28-11-2026)
  tijdGoedSinds: "stoftrainer:tijd-goed-sinds",         // start van de telling goed per uur
  roem: "stoftrainer:roem",                             // lijst: Wall of Fame, nieuwste eerst, JSON {id, naam, t}
  roemTel: b => "stoftrainer:roem:tel:" + b,            // antwoorden bij de 118-uitdaging per (gehashte) browser, vervalt na 24 uur (was 3 uur)
  roemIp: (ip, uur) => "stoftrainer:roem:ip:" + ip + ":" + uur,  // namen per (gehashte) IP per uur, vervalt vanzelf
  docenten: "stoftrainer:docenten",                     // hash: gebruikersnaam → JSON {k: klassen, h: wachtwoord-hash, v: versie, t: aangemaakt}
  sessie: h => "stoftrainer:sessie:" + h,               // JSON {g: gebruiker, r: "docent"|"admin", v: versie}, vervalt vanzelf
  codeUit: "stoftrainer:instelling:docentcode-uit",     // bestaat = de oude gedeelde docentcode werkt niet meer
  toets1: "stoftrainer:oefentoets1",                    // hash: voltooid, goed, fout van de oefentoets 1e klas (sinds 30-11-2026)
  toets3: "stoftrainer:zelftest3",                      // hash: voltooid, goed, fout van de zelftest TP2 3e klas (sinds 2-12-2026)
  lesperiode: "stoftrainer:instelling:lesperiode",      // tekst "1" t/m "4": de lesperiode die de docent aanzet (testontwerp 3-12-2026)
  // HyperLogLog: verschillende apparaten die op deze dag (JJJJMMDD, Nederlandse tijd) een antwoord gaven in deze klas (sinds 7-12-2026),
  // per lesperiode die de leerling in de app open had (p 1-4). Zonder p (oudere app): sleutel zonder ":p<n>".
  oefenaars: (klas, dag, p) => "stoftrainer:oefenaars:klas" + klas + (p ? ":p" + p : "") + ":" + dag,
  oefenaarsSinds: "stoftrainer:oefenaars-sinds",        // start van de telling leerlingen per dag
  oefenaars5: (klas, vak, p) => "stoftrainer:oefenaars5:klas" + klas + (p ? ":p" + p : "") + ":" + vak,   // zelfde, per vijf minuten (vervalt na 2 dagen)
  oefenaars5Sinds: "stoftrainer:oefenaars5-sinds"       // start van de telling leerlingen per vijf minuten
};
const TOEGANG = { docentUren: 12, adminUren: 2, maxDocenten: 100, wachtwoordMin: 10, adminWachtwoordMin: 12 };
const ROEM = { nodig: 118, telSeconden: 24 * 3600, perIpPerUur: 20, max: 100 };   // sinds 10-12-2026 24 uur (was 3 uur), zodat een hervatte poging ook telt
// ---- Beveiliging: pas hier de getallen aan ----
const BEVEILIGING = {
  perIpPerMinuut: 1500,       // alle meldingen samen vanaf één IP-adres (één klas van 30 × 45, plus marge)
  perBrowserPerMinuut: 45,    // antwoorden van één apparaat per minuut
  // Docentcode, foute pogingen vanaf één IP-adres:
  eersteSlotNa: 3,            // na 3 fouten ...
  eersteSlotSeconden: 60,     // ... 1 minuut wachten
  volgendSlotNa: 5,           // daarna na elke 5 fouten ...
  volgendSlotSeconden: 300,   // ... 5 minuten wachten
  vergeetFoutenNaSeconden: 3600,  // een uur zonder foute poging: teller weer op nul
  hosts: ["zlnode.nl", "www.zlnode.nl", "scheikundige-elementen-en-molecuulf.vercel.app"]   // waar meldingen vandaan mogen komen
};
const PREFIX_LIMIET = "stoftrainer:limiet:", PREFIX_SLOT = "stoftrainer:slot:";

const VIJF_MS = 5 * 60 * 1000, VIJF_VAKKEN = 12;
const UUR_MS = 3600 * 1000, TIJD_DAGEN = 400;
const TOETS1 = { vragen: 13, maxPerBatch: 2 };
const TOETS3 = { vragen: 11, maxPerBatch: 2 };   // zelftest TP2 3e klas, zelfde regels   // oefentoets 1e klas: aantal vragen, en hooguit 2 voltooide toetsen per batch (één per minuut is al veel)

// De onderwerpen per klas, zoals in de app
const KLASSEN = {
  "1": ["elem", "fasen", "atoom", "e118", "reac1", "dicht1", "begr1", "oml1", "omo1", "omi1", "gev1", "bbeg1", "borg1", "bcel1", "bmic1", "bbac1", "bfot1", "moef1"],   // moef1: Oefenen in 3D, nieuwe sleutel; sinds 10-12-2026: biologie periode 1 (bbeg1 borg1 bcel1 bmic1 bbac1 bfot1), alleen nieuwe sleutels; sinds 8-12-2026: omrekenen (oml1 omo1 omi1) en gevarensymbolen (gev1), alleen nieuwe sleutels
  "3": ["ontl", "niet", "sys", "reac3", "iso", "dicht", "mv", "begr3", "pct", "verbr", "ontlr", "mm", "opst"],   // mm: molecuulmassa, opst: reactievergelijkingen opstellen (P2, 3-12-2026, nieuwe sleutels); iso: periode 2 (3-12-2026); pct, verbr, ontlr: periode 3 (testontwerp 3-12-2026), alleen nieuwe sleutels
  "4": ["ion4", "zout4", "kws4", "ener4", "snel4"],   // sinds 29-11-2026: ionen (klas 4 en 5); sinds 30-11-2026: zouten. Alleen nieuwe sleutels, bestaande tellers veranderen niet.
  "5": ["ion5", "zb5", "zout5", "zbr5", "redox5", "half5", "elys5", "cel5"]   // sinds 30-11-2026: zuur-basereacties (zbr5); sinds 7-12-2026: periode 3 bovenbouw (kws4 ener4 snel4 / redox5 half5 elys5 cel5)
};
const KLASNRS = Object.keys(KLASSEN);
const ONDERWERPEN = Object.values(KLASSEN).flat();
const KLAS_VAN = Object.fromEntries(Object.entries(KLASSEN).flatMap(([k, l]) => l.map(o => [o, k])));

// Lesperiode (P1 t/m P4). Zolang de docent nog niets heeft gekozen, geldt de standaard.
const LESPERIODE = { max: 4, standaard: 2 };

// Leerlingen per dag (sinds 7-12-2026): per klas per dag een HyperLogLog met de (willekeurige) browser-ID's die een
// antwoord gaven. Een HyperLogLog bewaart geen lijst met ID's, alleen een schatting van het aantal (fout ongeveer 1%).
// Elke sleutel is een paar honderd bytes; ze blijven staan (net als de andere tellers), dus later kun je terugkijken.
// De docentenpagina vraagt per klas aantallen op voor dagen of reeksen dagen: ?lln=20261207,20261201-20261207
// Een reeks telt elk apparaat één keer, ook als het op meerdere dagen oefende (één database-opdracht per klas per reeks).
// Met &llnp=1..4 alleen leerlingen die in die lesperiode oefenden; zonder llnp alle periodes samen (ook oudere app zonder periode).
// Sinds 7-12-2026 ook per vijf minuten (voor "Afgelopen uur" en "Vandaag"): reeks "v<a>-<b>" = vijfminutenvakken a t/m b
// (vak = Math.floor(tijd / 5 min)), hooguit 12 vakken (een uur) per reeks en niet ouder dan de bewaartijd (2 dagen).
const OEFENAARS = { maxReeksen: 60, maxDagenPerReeks: 400, vijfBewaarS: 2 * 86400, maxVakkenPerReeks: 12 };
const DAG_NL = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit" });
function dagNL(ms) { return DAG_NL.format(new Date(ms)).replace(/-/g, ""); }   // "20261207"
// Alle dagen van a t/m b (JJJJMMDD), of null bij een ongeldige reeks
function dagenTussen(a, b) {
  const d = s => { const m = /^(\d{4})(\d{2})(\d{2})$/.exec(s); if (!m) return null; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]); return dagUTC(t) === s ? t : null; };
  const ta = d(a), tb = d(b);
  if (ta == null || tb == null || tb < ta || (tb - ta) / 86400000 >= OEFENAARS.maxDagenPerReeks) return null;
  const uit = []; for (let t = ta; t <= tb; t += 86400000) uit.push(dagUTC(t));
  return uit;
}
function dagUTC(t) { const x = new Date(t); return x.getUTCFullYear() + String(x.getUTCMonth() + 1).padStart(2, "0") + String(x.getUTCDate()).padStart(2, "0"); }
// "20261207,20261201-20261207" → [{naam, dagen}], hooguit maxReeksen, ongeldige stukken worden overgeslagen
function leesReeksen(tekst, nu = Date.now()) {
  const uit = [], nuVak = Math.floor(nu / VIJF_MS), oudsteVak = nuVak - OEFENAARS.vijfBewaarS * 1000 / VIJF_MS;
  for (const stuk of String(tekst || "").split(",").slice(0, OEFENAARS.maxReeksen)) {
    const v = /^v(\d{1,9})(?:-(\d{1,9}))?$/.exec(stuk.trim());
    if (v) {
      const a = +v[1], b = v[2] ? +v[2] : a;
      if (b >= a && b - a < OEFENAARS.maxVakkenPerReeks && a >= oudsteVak && b <= nuVak)
        uit.push({ naam: a === b ? "v" + a : "v" + a + "-" + b, vakken: Array.from({ length: b - a + 1 }, (_, i) => a + i) });
      continue;
    }
    const [a, b = a] = stuk.trim().split("-");
    const dagen = dagenTussen(a, b);
    if (dagen) uit.push({ naam: a === b ? a : a + "-" + b, dagen });
  }
  return uit;
}
function lesperiodeVan(w) { const p = parseInt(w, 10); return p >= 1 && p <= LESPERIODE.max ? p : LESPERIODE.standaard; }

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

// Voert meerdere Redis-opdrachten in één verzoek uit (Upstash REST-pipeline).
// Gewone pipeline, geen transactie (multi-exec): dat is hier niet nodig en spaart opdrachten.
async function redis(opdrachten) {
  const cfg = redisConfig();
  if (!cfg) throw Object.assign(new Error("Database niet ingesteld"), { code: "GEEN_DB" });
  const r = await fetch(cfg.url + "/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + cfg.token, "Content-Type": "application/json" },
    body: JSON.stringify(opdrachten)
  });
  if (!r.ok) throw Object.assign(new Error("Database gaf status " + r.status), { code: "DB_FOUT" });
  const data = await r.json();
  const lijst = Array.isArray(data) ? data : data.result;
  if (!Array.isArray(lijst)) throw Object.assign(new Error("Onverwacht antwoord van database"), { code: "DB_FOUT" });
  for (const x of lijst) if (x && x.error) throw Object.assign(new Error(x.error), { code: "DB_FOUT" });
  return lijst.map(x => (x && "result" in x ? x.result : x));
}

// ---- Beveiliging: hulpfuncties ----

// IP-adres van de bezoeker (Vercel zet dit zelf in de kop, een bezoeker kan het niet vervalsen)
function ipAdres(req) {
  const h = req.headers || {};
  const x = h["x-real-ip"] || h["x-vercel-forwarded-for"] || h["x-forwarded-for"] || "";
  return String(Array.isArray(x) ? x[0] : x).split(",")[0].trim() || (req.socket && req.socket.remoteAddress) || "onbekend";
}

// Onomkeerbare, korte hash van het IP-adres. De geheime sleutel komt uit de
// omgevingsvariabelen en wisselt elke dag, zodat hashes van verschillende dagen
// niet aan elkaar te koppelen zijn. Het IP-adres zelf wordt nergens opgeslagen.
function ipHash(req) {
  const geheim = process.env.LIMIET_SLEUTEL || process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || process.env.DOCENTCODE || "";
  const dag = Math.floor(Date.now() / 86400000);
  return createHash("sha256").update(geheim + "|" + dag + "|" + ipAdres(req)).digest("base64url").slice(0, 22);
}

function toegestaneHosts() {
  const extra = (process.env.TOEGESTANE_HOSTS || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
  return new Set([...BEVEILIGING.hosts, ...extra]);
}

// Komt de melding van de eigen website? Browsers sturen bij een POST altijd de kop Origin mee.
function vanEigenSite(req) {
  const h = req.headers || {};
  const bron = h.origin && h.origin !== "null" ? h.origin : h.referer;
  if (!bron || typeof bron !== "string") return false;
  try { return toegestaneHosts().has(new URL(bron).hostname.toLowerCase()); } catch { return false; }
}

// Telt de melding mee voor de limiet. Geeft "ok", "ip" (boven de limiet per IP) of "browser" (boven de limiet per browser).
async function limiet(req, id, isAntwoord) {
  const uit = await limietTel(req, id, 1, isAntwoord ? 1 : 0);
  if (uit.ip) return "ip";
  if (id && isAntwoord && uit.antwoordenToegestaan < 1) return "browser";
  return "ok";
}
// Telt n meldingen (waarvan nA antwoorden) in één keer mee voor de limiet.
// Geeft {ip: true} als dit IP-adres boven de limiet zit, en anders hoeveel van de nA antwoorden
// nog binnen de limiet per browser vallen.
async function limietTel(req, id, n, nA) {
  const minuut = Math.floor(Date.now() / 60000);
  const sleutel = PREFIX_LIMIET + ipHash(req) + ":" + minuut;
  const opdr = [["HINCRBY", sleutel, "ip", String(n)]];
  if (id && nA) opdr.push(["HINCRBY", sleutel, "b:" + createHash("sha256").update(id).digest("base64url").slice(0, 12), String(nA)]);
  opdr.push(["EXPIRE", sleutel, "120"]);
  const uit = await redis(opdr);
  if (getal(uit[0]) > BEVEILIGING.perIpPerMinuut) return { ip: true, antwoordenToegestaan: 0 };
  if (!id || !nA) return { ip: false, antwoordenToegestaan: nA };
  const eerder = getal(uit[1]) - nA;   // antwoorden van deze browser in deze minuut vóór deze melding
  return { ip: false, antwoordenToegestaan: Math.max(0, Math.min(nA, BEVEILIGING.perBrowserPerMinuut - eerder)) };
}
function browserHash(id) { return createHash("sha256").update(id).digest("base64url").slice(0, 16); }

// ---- Wall of Fame: naam controleren ----
// Alleen letters (ook met accent), spatie, koppelteken, apostrof en punt. 2 tot 20 tekens. Geen cijfers.
function schoneNaam(w) {
  const s = String(w ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
  if (s.length < 2 || s.length > 20) return null;
  if (!/^\p{L}[\p{L} '\-.]*$/u.test(s)) return null;
  return s;
}
// Scheldwoorden: lange woorden ook als deel van de naam, korte alleen als los woord.
const VERBODEN_DEEL = ["kanker", "kenker", "tering", "tyfus", "typhus", "klootzak", "hoer", "slet", "neuk", "flikker", "mongool", "debiel", "pedo", "nazi", "hitler", "fuck", "shit", "bitch", "cunt", "nigg", "neger", "porn", "penis", "vagina", "piemel", "kutje", "eikel", "poep", "sperma", "lesbo", "retard", "whore", "slut", "kkk"];
const VERBODEN_WOORD = ["kut", "lul", "pik", "kak", "pis", "kont", "tiet", "tieten", "homo", "gay", "sex", "seks", "anus", "dick", "kkr", "aids", "tbc", "mof", "ass", "fag", "lel", "bil", "billen", "jezus", "allah"];
function ongepast(naam) {
  const kaal = naam.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const woorden = kaal.split(/[^a-z]+/).filter(Boolean);
  const plat = woorden.join(""), enkel = plat.replace(/(.)\1+/g, "$1");   // "kaaanker" → "kanker"
  if (VERBODEN_DEEL.some(w => plat.includes(w) || enkel.includes(w))) return true;
  return woorden.some(w => VERBODEN_WOORD.includes(w) || VERBODEN_WOORD.includes(w.replace(/(.)\1+/g, "$1")));
}
function roemLijst(ruw, metId) {
  return (Array.isArray(ruw) ? ruw : []).map(x => { try { return JSON.parse(x); } catch { return null; } })
    .filter(x => x && typeof x.naam === "string")
    .sort((a, b) => getal(b.t) - getal(a.t))
    .map(x => metId ? { id: String(x.id || ""), naam: x.naam, t: getal(x.t) } : { naam: x.naam, t: getal(x.t) });
}

async function leesBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  let tekst = typeof req.body === "string" ? req.body : Buffer.isBuffer(req.body) ? req.body.toString("utf8") : null;
  if (tekst === null) {
    tekst = await new Promise((ok, nee) => {
      let s = "";
      req.on("data", c => { s += c; if (s.length > 20000) nee(new Error("te groot")); });
      req.on("end", () => ok(s));
      req.on("error", nee);
    });
  }
  try { return JSON.parse(tekst || "{}"); } catch { return {}; }
}

function teVaak(res, seconden, fouten) {
  res.setHeader("Retry-After", String(seconden));
  const tijd = seconden > 90 ? Math.ceil(seconden / 60) + " minuten" : seconden + " seconden";
  return stuur(res, 429, { fout: `Te veel foute pogingen. Wacht ${tijd}.`, wachtSeconden: seconden, fouten });
}

function stuur(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

function browserId(waarde) {
  return typeof waarde === "string" && /^[A-Za-z0-9-]{8,64}$/.test(waarde) ? waarde : null;
}

// Zet een getal uit Redis om (ontbrekend of ongeldig wordt 0)
function getal(waarde) {
  const n = parseInt(waarde ?? "0", 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

// HGETALL komt via REST terug als [veld, waarde, veld, waarde, ...]
function hashNaarObject(waarde) {
  if (Array.isArray(waarde)) {
    const obj = {};
    for (let i = 0; i + 1 < waarde.length; i += 2) obj[waarde[i]] = waarde[i + 1];
    return obj;
  }
  return waarde && typeof waarde === "object" ? waarde : {};
}

// ---- Slot na te veel foute pogingen vanaf dit IP-adres (docentcode en logins samen) ----
// slotVrij geeft het slot terug, of null als er gewacht moet worden (dan is het antwoord 429 al verstuurd).
async function slotVrij(req, res, extra = []) {
  const slot = PREFIX_SLOT + ipHash(req), slotTot = slot + ":tot";
  const [fouten, tot, ...rest] = await redis([["GET", slot], ["GET", slotTot], ...extra]);
  const wacht = Math.ceil((getal(tot) - Date.now()) / 1000);
  if (wacht > 0) { teVaak(res, wacht, getal(fouten)); return null; }
  return { slot, slotTot, fouten: getal(fouten), rest };
}
async function slotFout(res, s, melding) {
  const B = BEVEILIGING;
  const [n] = await redis([["INCR", s.slot], ["EXPIRE", s.slot, String(B.vergeetFoutenNaSeconden)]]);
  const f = getal(n);
  const sec = f === B.eersteSlotNa ? B.eersteSlotSeconden
    : f > B.eersteSlotNa && (f - B.eersteSlotNa) % B.volgendSlotNa === 0 ? B.volgendSlotSeconden : 0;
  if (sec) {
    await redis([["SET", s.slotTot, String(Date.now() + sec * 1000), "EX", String(sec)]]);
    return teVaak(res, sec, f);
  }
  const over = f < B.eersteSlotNa ? B.eersteSlotNa - f : B.volgendSlotNa - ((f - B.eersteSlotNa) % B.volgendSlotNa);
  return stuur(res, 401, { fout: melding, pogingenOver: over });
}
async function slotGoed(s) { if (s.fouten > 0) await redis([["DEL", s.slot, s.slotTot]]); }   // goed: foute pogingen vergeten

// ---- Logins: wachtwoorden, sessies en toegang ----
const sha = s => createHash("sha256").update(String(s)).digest("base64url");
function gelijk(a, b) {   // vergelijken zonder dat de tijd iets verraadt
  return timingSafeEqual(createHash("sha256").update(String(a)).digest(), createHash("sha256").update(String(b)).digest());
}
const scrypt = (pw, zout) => new Promise((ok, nee) =>
  scryptCb(String(pw).normalize("NFC"), zout, 32, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => e ? nee(e) : ok(k)));
async function maakHash(pw) {
  const zout = randomBytes(16);
  return "s1$" + zout.toString("base64url") + "$" + (await scrypt(pw, zout)).toString("base64url");
}
const NEP_HASH = "s1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
async function hashKlopt(pw, opgeslagen) {
  const [soort, zout, hash] = String(opgeslagen || NEP_HASH).split("$");
  if (soort !== "s1" || !zout || !hash) return false;
  const uit = await scrypt(pw, Buffer.from(zout, "base64url")), juist = Buffer.from(hash, "base64url");
  return uit.length === juist.length && timingSafeEqual(uit, juist) && !!opgeslagen;
}
function adminInfo() {
  const g = String(process.env.ADMIN_GEBRUIKER || "").trim().toLowerCase(), w = process.env.ADMIN_WACHTWOORD || "";
  if (!g || w.length < TOEGANG.adminWachtwoordMin) return null;
  return { g, w, v: sha("admin|" + g + "|" + w).slice(0, 12) };   // v verandert als de beheerder het wachtwoord in Vercel wijzigt
}
function schoneGebruiker(w) {
  const s = String(w ?? "").trim().toLowerCase();
  return /^[a-z0-9][a-z0-9._-]{2,29}$/.test(s) ? s : null;
}
function schoneKlassen(lijst) {
  return Array.isArray(lijst) ? KLASNRS.filter(k => lijst.map(String).includes(k)) : [];
}
function leesDocent(json) {
  try { const d = JSON.parse(json); return d && typeof d.h === "string" ? { ...d, k: schoneKlassen(d.k) } : null; } catch { return null; }
}
async function maakSessie(g, r, v) {
  const sessie = randomBytes(32).toString("base64url");
  const uren = r === "admin" ? TOEGANG.adminUren : TOEGANG.docentUren;
  await redis([["SET", K.sessie(sha(sessie)), JSON.stringify({ g, r, v, t: Date.now() }), "EX", String(uren * 3600)]]);
  return sessie;
}
// Geeft {rol, naam, klassen} bij een geldige sessie, anders null
async function leesSessie(sessie) {
  if (typeof sessie !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(sessie)) return null;
  const [ruw] = await redis([["GET", K.sessie(sha(sessie))]]);
  let s; try { s = JSON.parse(ruw); } catch { return null; }
  if (!s || typeof s.g !== "string") return null;
  if (s.r === "admin") {
    const a = adminInfo();
    return a && a.g === s.g && a.v === s.v ? { rol: "admin", naam: s.g, klassen: KLASNRS } : null;
  }
  const [d] = await redis([["HGET", K.docenten, s.g]]);
  const doc = leesDocent(d);
  return doc && doc.v === s.v && doc.k.length ? { rol: "docent", naam: s.g, klassen: doc.k } : null;
}

// Toegang tot de docentenpagina: met een sessie (eigen login) of met de oude gedeelde docentcode.
// Geeft {rol, naam, klassen}. Anders is het antwoord (401, 403, 429 of 500) al verstuurd en geeft hij null.
async function docentToegang(req, res, { alleenAdmin = false } = {}) {
  const h = req.headers || {};
  if (h["x-sessie"]) {
    const s = await leesSessie(h["x-sessie"]);
    if (!s) { stuur(res, 401, { fout: "Je bent uitgelogd. Log opnieuw in.", uitgelogd: true }); return null; }
    if (alleenAdmin && s.rol !== "admin") { stuur(res, 403, { fout: "Dit kan alleen de beheerder." }); return null; }
    return s;
  }
  if (alleenAdmin) { stuur(res, 401, { fout: "Log in als beheerder.", uitgelogd: true }); return null; }
  if (!process.env.DOCENTCODE && !adminInfo()) { stuur(res, 500, { fout: "Er is nog geen DOCENTCODE ingesteld in Vercel." }); return null; }
  const s = await slotVrij(req, res, [["GET", K.codeUit]]);
  if (!s) return null;
  if (!process.env.DOCENTCODE || s.rest[0]) {
    stuur(res, 401, { fout: "De gedeelde docentcode werkt niet meer. Log in met je eigen gebruikersnaam en wachtwoord.", codeUit: true }); return null;
  }
  const c = h["x-docentcode"];
  if (typeof c !== "string" || !c || !gelijk(c, process.env.DOCENTCODE)) { await slotFout(res, s, "Deze docentcode klopt niet."); return null; }
  await slotGoed(s);
  return { rol: "code", naam: null, klassen: KLASNRS };
}

async function login(req, res, body) {
  const s = await slotVrij(req, res);
  if (!s) return;
  const g = String(body.gebruiker ?? "").trim().toLowerCase().slice(0, 60), pw = String(body.wachtwoord ?? "").slice(0, 200);
  const a = adminInfo();
  let ok = null;
  if (a && g && pw && gelijk(g, a.g) && gelijk(pw, a.w)) ok = { g: a.g, r: "admin", v: a.v, klassen: KLASNRS };
  else {
    const naam = schoneGebruiker(g);
    const [d] = naam ? await redis([["HGET", K.docenten, naam]]) : [null];
    const doc = leesDocent(d);
    // Ook bij een onbekende naam wordt een hash berekend, zodat de tijd niet verraadt welke namen bestaan
    if ((await hashKlopt(pw, doc && doc.h)) && doc.k.length) ok = { g: naam, r: "docent", v: doc.v, klassen: doc.k };
  }
  if (!ok) return slotFout(res, s, "Gebruikersnaam of wachtwoord klopt niet.");
  await slotGoed(s);
  const sessie = await maakSessie(ok.g, ok.r, ok.v);
  return stuur(res, 200, { ok: true, sessie, rol: ok.r, naam: ok.g, klassen: ok.klassen });
}

// ---- Beheer (admin.html): collega's toevoegen, klassen kiezen, wachtwoord, verwijderen ----
async function beheerLijst(res, melding) {
  const [ruw, uit, lp] = await redis([["HGETALL", K.docenten], ["GET", K.codeUit], ["GET", K.lesperiode]]);
  const docenten = Object.entries(hashNaarObject(ruw)).map(([g, j]) => { const d = leesDocent(j); return d ? { gebruiker: g, klassen: d.k, t: getal(d.t) } : null; })
    .filter(Boolean).sort((x, y) => x.gebruiker.localeCompare(y.gebruiker));
  return stuur(res, 200, { ok: true, ...melding, docenten, klassen: KLASNRS, codeIngesteld: !!process.env.DOCENTCODE, codeAan: !!process.env.DOCENTCODE && !uit, lesperiode: lesperiodeVan(lp) });
}
async function beheer(req, res, body) {
  const wie = await docentToegang(req, res, { alleenAdmin: true });
  if (!wie) return;
  const actie = body.actie;
  if (actie === "lijst") return beheerLijst(res);
  if (actie === "lesperiode") {   // sinds 7-12-2026: alleen de beheerder zet de lesperiode voor de hele app om
    const p = Number(body.periode);
    if (!Number.isInteger(p) || p < 1 || p > LESPERIODE.max) return stuur(res, 400, { fout: "Kies periode 1 tot en met 4." });
    await redis([["SET", K.lesperiode, String(p)]]);
    return beheerLijst(res, { gedaan: "lesperiode" });
  }
  if (actie === "code") {
    await redis([body.aan ? ["DEL", K.codeUit] : ["SET", K.codeUit, "1"]]);
    return beheerLijst(res);
  }
  const g = schoneGebruiker(body.gebruiker);
  if (!g) return stuur(res, 400, { fout: "Gebruikersnaam: 3 tot 30 tekens, alleen kleine letters, cijfers, punt, streepje of liggend streepje." });
  const klassen = schoneKlassen(body.klassen), pw = typeof body.wachtwoord === "string" ? body.wachtwoord : "";
  const pwFout = pw.length < TOEGANG.wachtwoordMin ? `Het wachtwoord moet minstens ${TOEGANG.wachtwoordMin} tekens hebben.` : pw.length > 200 ? "Het wachtwoord is te lang." : null;
  if ((actie === "voeg" || actie === "klassen") && !klassen.length) return stuur(res, 400, { fout: "Kies minstens één klas." });
  if (actie === "voeg") {
    if (pwFout) return stuur(res, 400, { fout: pwFout });
    const a = adminInfo();
    if (a && g === a.g) return stuur(res, 400, { fout: "Deze gebruikersnaam is van de beheerder. Kies een andere." });
    const [n] = await redis([["HLEN", K.docenten]]);
    if (getal(n) >= TOEGANG.maxDocenten) return stuur(res, 400, { fout: `Er kunnen maximaal ${TOEGANG.maxDocenten} collega's in.` });
    const d = { k: klassen, h: await maakHash(pw), v: randomBytes(6).toString("base64url"), t: Date.now() };
    const [nieuw] = await redis([["HSETNX", K.docenten, g, JSON.stringify(d)]]);
    if (!nieuw) return stuur(res, 400, { fout: "Deze gebruikersnaam bestaat al." });
    return beheerLijst(res, { gedaan: "voeg", gebruiker: g });
  }
  if (actie === "klassen" || actie === "wachtwoord") {
    if (actie === "wachtwoord" && pwFout) return stuur(res, 400, { fout: pwFout });
    const [ruw] = await redis([["HGET", K.docenten, g]]);
    const d = leesDocent(ruw);
    if (!d) return stuur(res, 404, { fout: "Deze collega bestaat niet (meer)." });
    if (actie === "klassen") d.k = klassen;
    else { d.h = await maakHash(pw); d.v = randomBytes(6).toString("base64url"); }   // nieuwe versie: oude sessies vervallen
    await redis([["HSET", K.docenten, g, JSON.stringify(d)]]);
    return beheerLijst(res, { gedaan: actie, gebruiker: g });
  }
  if (actie === "weg") {
    await redis([["HDEL", K.docenten, g]]);
    return beheerLijst(res, { gedaan: "weg", gebruiker: g });
  }
  return stuur(res, 400, { fout: "Onbekende actie." });
}

// ---- Batch: meerdere meldingen in één keer ----
async function batch(req, res, body, id, nu) {
  const ruw = Array.isArray(body.items) ? body.items.slice(0, BATCH_MAX) : [];
  // Alleen geldige meldingen; de rest wordt overgeslagen
  const items = [];
  for (const x of ruw) {
    if (!x || typeof x !== "object") continue;
    if (x.s === "b") items.push({ s: "b" });
    else if (x.s === "k" && KLASSEN[String(x.k)]) items.push({ s: "k", k: String(x.k) });
    else if (x.s === "o" && ONDERWERPEN.includes(x.o)) items.push({ s: "o", o: x.o });
    else if (x.s === "a" && (x.g === 1 || x.g === 0 || typeof x.g === "boolean")) {
      const t = Number(x.t);
      items.push({ s: "a", o: ONDERWERPEN.includes(x.o) ? x.o : null, g: !!x.g, p: Number.isInteger(x.p) && x.p >= 1 && x.p <= LESPERIODE.max ? x.p : 0,
        t: Number.isFinite(t) && t >= nu - BATCH_TERUG_MS && t <= nu ? Math.round(t) : nu });
    }
    else if (x.s === "t" && Number.isInteger(x.g) && Number.isInteger(x.f) && x.g >= 0 && x.f >= 0 && x.g + x.f === TOETS1.vragen
      && items.filter(y => y.s === "t").length < TOETS1.maxPerBatch) items.push({ s: "t", g: x.g, f: x.f });
    else if (x.s === "z" && Number.isInteger(x.g) && Number.isInteger(x.f) && x.g >= 0 && x.f >= 0 && x.g + x.f === TOETS3.vragen
      && items.filter(y => y.s === "z").length < TOETS3.maxPerBatch) items.push({ s: "z", g: x.g, f: x.f });
  }
  if (!items.length) return stuur(res, 200, { ok: true, verwerkt: 0 });
  const antwoorden = items.filter(x => x.s === "a");
  const lim = await limietTel(req, id, items.length, antwoorden.length);
  if (lim.ip) return stuur(res, 200, { ok: true });   // boven de limiet per IP: stil negeren

  // Boven de limiet per browser tellen de overige antwoorden niet mee (net als bij losse meldingen).
  // Voor de Wall of Fame tellen alle antwoorden bij de 118-uitdaging wel mee.
  const telt = antwoorden.slice(0, lim.antwoordenToegestaan);
  const e118 = id ? antwoorden.filter(x => x.o === "e118").length : 0;

  // Eerst alles optellen, dan per teller één opdracht
  const plus = new Map();   // "sleutel\u0000veld" (of alleen sleutel) → aantal
  const tel = (sleutel, veld, n = 1) => { const k = veld == null ? sleutel : sleutel + "\u0000" + veld; plus.set(k, (plus.get(k) || 0) + n); };
  const vijfSleutels = new Set();
  let bezoeken = 0, laatsteAntwoord = 0;
  const klassen = new Set(), oefenDagen = new Set(), oefenVakken = new Set();
  for (const x of items) {
    if (x.s === "b") { bezoeken++; tel(K.bezoeken); }
    else if (x.s === "k") { tel(K.klassen, x.k); klassen.add(x.k); }
    else if (x.s === "o") tel(K.onderwerpen, x.o + ":geopend");
    else if (x.s === "t") { tel(K.toets1, "voltooid"); if (x.g) tel(K.toets1, "goed", x.g); if (x.f) tel(K.toets1, "fout", x.f); }
    else if (x.s === "z") { tel(K.toets3, "voltooid"); if (x.g) tel(K.toets3, "goed", x.g); if (x.f) tel(K.toets3, "fout", x.f); }
  }
  for (const x of telt) {
    tel(x.g ? K.goed : K.fout);
    laatsteAntwoord = Math.max(laatsteAntwoord, x.t);
    if (!x.o) continue;
    if (id) oefenDagen.add(K.oefenaars(KLAS_VAN[x.o], dagNL(x.t), x.p));
    if (id && x.t > nu - OEFENAARS.vijfBewaarS * 1000) oefenVakken.add(K.oefenaars5(KLAS_VAN[x.o], Math.floor(x.t / VIJF_MS), x.p));
    const uur = String(Math.floor(x.t / UUR_MS));
    tel(K.onderwerpen, x.o + (x.g ? ":goed" : ":fout"));
    tel(K.tijd(KLAS_VAN[x.o]), uur);
    tel(K.tijdOw(x.o), uur);
    if (x.g) tel(K.tijdGoed, x.o + ":" + uur);
    if (x.t > nu - 2 * UUR_MS) { const v = K.vijf(Math.floor(x.t / VIJF_MS)); tel(v, x.o); if (x.g) tel(v, x.o + ":g"); vijfSleutels.add(v); }
  }
  const opdr = [];
  for (const [k, n] of plus) {
    const [sleutel, veld] = k.split("\u0000");
    opdr.push(veld === undefined ? ["INCRBY", sleutel, String(n)] : ["HINCRBY", sleutel, veld, String(n)]);
  }
  for (const v of vijfSleutels) opdr.push(["EXPIRE", v, "7200"]);
  if (bezoeken) {
    // Eén keer per bezoek: de startdatums vastleggen (als ze er nog niet zijn) en oude browser-ID's opruimen
    opdr.push(["SETNX", K.sinds, String(nu)], ["SETNX", K.uitsplitsing, String(nu)],
      ["SETNX", K.tijdSinds, String(nu)], ["SETNX", K.tijdOwSinds, String(nu)], ["SETNX", K.tijdGoedSinds, String(nu)],
      ["ZREMRANGEBYSCORE", K.actief, "0", String(nu - ACTIEF_MS * 10)]);
    if (id) opdr.push(["PFADD", K.browsers, id]);
  }
  if (id) for (const k of klassen) opdr.push(["PFADD", K.klasBrowsers(k), id]);
  for (const s of oefenDagen) opdr.push(["PFADD", s, id]);   // leerlingen per dag: meestal één opdracht per batch
  for (const s of oefenVakken) opdr.push(["PFADD", s, id], ["EXPIRE", s, String(OEFENAARS.vijfBewaarS)]);   // per vijf minuten: meestal twee opdrachten
  if (bezoeken) opdr.push(["SETNX", K.oefenaarsSinds, String(nu)], ["SETNX", K.oefenaars5Sinds, String(nu)]);
  if (id && laatsteAntwoord > nu - ACTIEF_MS) opdr.push(["ZADD", K.actief, String(laatsteAntwoord), id]);
  if (e118) opdr.push(["INCRBY", K.roemTel(browserHash(id)), String(e118)], ["EXPIRE", K.roemTel(browserHash(id)), String(ROEM.telSeconden)]);
  if (opdr.length) await redis(opdr);
  return stuur(res, 200, { ok: true, verwerkt: items.length });
}

export default async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const body = await leesBody(req);
      const nu = Date.now();
      const id = browserId(body.browser);

      // Logins en beheer: geen tellers, dus ook geen herkomstcontrole (de sessie gaat in een kop mee, niet in een cookie)
      if (body.soort === "login") return await login(req, res, body);
      if (body.soort === "uitlog") {
        const sessie = req.headers && req.headers["x-sessie"];
        if (typeof sessie === "string" && /^[A-Za-z0-9_-]{43}$/.test(sessie)) await redis([["DEL", K.sessie(sha(sessie))]]);
        return stuur(res, 200, { ok: true });
      }
      if (body.soort === "beheer") return await beheer(req, res, body);

      // Beveiliging: niet van de eigen site, of boven de limiet → stil negeren.
      // De app krijgt gewoon "ok" terug, zodat oudere versies niet in de war raken.
      if (!vanEigenSite(req)) return stuur(res, 200, { ok: true });
      if (body.soort === "batch") return await batch(req, res, body, id, nu);
      const onderwerp = ONDERWERPEN.includes(body.onderwerp) ? body.onderwerp : null;
      const lim = await limiet(req, id, body.soort === "antwoord");
      if (lim === "ip") return stuur(res, 200, { ok: true });
      // Boven de limiet per browser: het antwoord telt niet mee, maar voor de Wall of Fame wordt het
      // wel bijgehouden (een snelle leerling haalt bij de 118-uitdaging soms meer dan 45 per minuut).
      if (lim === "browser") {
        if (body.soort === "antwoord" && onderwerp === "e118" && id)
          await redis([["INCR", K.roemTel(browserHash(id))], ["EXPIRE", K.roemTel(browserHash(id)), String(ROEM.telSeconden)]]);
        return stuur(res, 200, { ok: true });
      }

      if (body.soort === "bezoek") {
        const opdr = [
          ["INCR", K.bezoeken],
          ["SETNX", K.sinds, String(nu)],
          ["ZREMRANGEBYSCORE", K.actief, "0", String(nu - ACTIEF_MS * 10)]
        ];
        if (id) opdr.push(["PFADD", K.browsers, id]);
        await redis(opdr);
        return stuur(res, 200, { ok: true });
      }
      if (body.soort === "klas") {
        const klas = String(body.klas);
        if (!KLASSEN[klas]) return stuur(res, 400, { fout: "Onbekende klas." });
        const opdr = [["HINCRBY", K.klassen, klas, "1"], ["SETNX", K.uitsplitsing, String(nu)]];
        if (id) opdr.push(["PFADD", K.klasBrowsers(klas), id]);
        await redis(opdr);
        return stuur(res, 200, { ok: true });
      }
      if (body.soort === "onderwerp") {
        if (!onderwerp) return stuur(res, 400, { fout: "Onbekend onderwerp." });
        await redis([["HINCRBY", K.onderwerpen, onderwerp + ":geopend", "1"], ["SETNX", K.uitsplitsing, String(nu)]]);
        return stuur(res, 200, { ok: true });
      }
      if (body.soort === "antwoord" && typeof body.goed === "boolean") {
        const opdr = [["INCR", body.goed ? K.goed : K.fout]];
        if (onderwerp) opdr.push(
          ["HINCRBY", K.onderwerpen, onderwerp + (body.goed ? ":goed" : ":fout"), "1"],
          ["HINCRBY", K.tijd(KLAS_VAN[onderwerp]), String(Math.floor(nu / UUR_MS)), "1"],
          ["SETNX", K.tijdSinds, String(nu)],
          ["HINCRBY", K.tijdOw(onderwerp), String(Math.floor(nu / UUR_MS)), "1"],
          ["SETNX", K.tijdOwSinds, String(nu)],
          ["HINCRBY", K.vijf(Math.floor(nu / VIJF_MS)), onderwerp, "1"],
          ["EXPIRE", K.vijf(Math.floor(nu / VIJF_MS)), "7200"]
        );
        if (onderwerp && body.goed) opdr.push(
          ["HINCRBY", K.tijdGoed, onderwerp + ":" + Math.floor(nu / UUR_MS), "1"],
          ["HINCRBY", K.vijf(Math.floor(nu / VIJF_MS)), onderwerp + ":g", "1"],
          ["SETNX", K.tijdGoedSinds, String(nu)]
        );
        if (id) opdr.push(["ZADD", K.actief, String(nu), id]);
        if (id && onderwerp) opdr.push(["PFADD", K.oefenaars(KLAS_VAN[onderwerp], dagNL(nu)), id], ["SETNX", K.oefenaarsSinds, String(nu)]);
        if (id && onderwerp === "e118") opdr.push(["INCR", K.roemTel(browserHash(id))], ["EXPIRE", K.roemTel(browserHash(id)), String(ROEM.telSeconden)]);
        await redis(opdr);
        return stuur(res, 200, { ok: true });
      }
      if (body.soort === "roem") {
        const naam = schoneNaam(body.naam);
        if (!naam) return stuur(res, 400, { ok: false, fout: "Gebruik 2 tot 20 letters, zonder cijfers." });
        if (ongepast(naam)) return stuur(res, 400, { ok: false, fout: "Kies een andere naam." });
        if (!id) return stuur(res, 400, { ok: false, fout: "Dit lukt alleen vanuit de app." });
        const tel = K.roemTel(browserHash(id)), uur = Math.floor(nu / UUR_MS), ipKey = K.roemIp(ipHash(req), uur);
        const [n, perIp] = await redis([["GET", tel], ["GET", ipKey]]);
        if (getal(n) < ROEM.nodig) return stuur(res, 403, { ok: false, fout: "Speel eerst de hele uitdaging uit.", geteld: getal(n) });
        if (getal(perIp) >= ROEM.perIpPerUur) return stuur(res, 429, { ok: false, fout: "Er zijn net veel namen toegevoegd. Probeer het later nog eens." });
        const item = { id: createHash("sha256").update(id + "|" + nu + "|" + Math.random()).digest("hex").slice(0, 12), naam, t: nu };
        await redis([
          ["LPUSH", K.roem, JSON.stringify(item)], ["LTRIM", K.roem, "0", String(ROEM.max - 1)],
          ["DEL", tel],                                   // één naam per uitgespeelde uitdaging
          ["INCR", ipKey], ["EXPIRE", ipKey, "3700"]
        ]);
        return stuur(res, 200, { ok: true, opgeslagen: true, naam, t: nu });
      }
      // Lesperiode voor de hele app (P1 t/m P4): sinds 7-12-2026 alleen de beheerder (Devin)
      if (body.soort === "lesperiode") {
        const wie = await docentToegang(req, res, { alleenAdmin: true });
        if (!wie) return;
        const p = Number(body.periode);
        if (!Number.isInteger(p) || p < 1 || p > LESPERIODE.max) return stuur(res, 400, { ok: false, fout: "Kies periode 1 tot en met 4." });
        await redis([["SET", K.lesperiode, String(p)]]);
        return stuur(res, 200, { ok: true, lesperiode: p });
      }
      if (body.soort === "roemvoeg") {
        const wie = await docentToegang(req, res);
        if (!wie) return;
        if (!wie.klassen.includes("1")) return stuur(res, 403, { ok: false, fout: "De Wall of Fame hoort bij klas 1." });
        const naam = schoneNaam(body.naam);
        if (!naam) return stuur(res, 400, { ok: false, fout: "Gebruik 2 tot 20 letters, zonder cijfers." });
        if (ongepast(naam)) return stuur(res, 400, { ok: false, fout: "Deze naam houdt het filter tegen." });
        // Datum mag in het verleden liggen (leerlingen die het al eerder haalden), niet in de toekomst
        const d = Number(body.datum), t = Number.isFinite(d) && d > nu - 400 * 86400000 && d <= nu + 86400000 ? Math.round(d) : nu;
        const item = { id: createHash("sha256").update("docent|" + naam + "|" + nu + "|" + Math.random()).digest("hex").slice(0, 12), naam, t };
        await redis([["LPUSH", K.roem, JSON.stringify(item)], ["LTRIM", K.roem, "0", String(ROEM.max - 1)]]);
        return stuur(res, 200, { ok: true, toegevoegd: true, item });
      }
      if (body.soort === "roemweg") {
        const wie = await docentToegang(req, res);
        if (!wie) return;
        if (!wie.klassen.includes("1")) return stuur(res, 403, { ok: false, fout: "De Wall of Fame hoort bij klas 1." });
        const doel = typeof body.id === "string" ? body.id : "";
        const [ruw] = await redis([["LRANGE", K.roem, "0", "-1"]]);
        const raak = (Array.isArray(ruw) ? ruw : []).find(x => { try { return JSON.parse(x).id === doel; } catch { return false; } });
        if (raak) await redis([["LREM", K.roem, "1", raak]]);
        return stuur(res, 200, { ok: true, verwijderd: !!raak });
      }
      return stuur(res, 400, { fout: "Onbekende melding." });
    }

    if (req.method === "GET") {
      // Wall of Fame: openbaar, zonder docentcode. Mag 20 seconden in de cache van Vercel blijven.
      if (/[?&]roem=/.test(req.url || "") || (req.query && req.query.roem)) {
        const [ruw] = await redis([["LRANGE", K.roem, "0", String(ROEM.max - 1)]]);
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=0, s-maxage=20, stale-while-revalidate=60");
        return res.end(JSON.stringify({ roem: roemLijst(ruw, false) }));
      }
      // Lesperiode: openbaar, de app vraagt hem bij het starten op. Mag 60 seconden in de cache van Vercel blijven,
      // dan kost het hooguit één database-opdracht per minuut, hoeveel leerlingen er ook zijn.
      if (/[?&]lesperiode=/.test(req.url || "") || (req.query && req.query.lesperiode)) {
        const [p] = await redis([["GET", K.lesperiode]]);
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
        return res.end(JSON.stringify({ lesperiode: lesperiodeVan(p) }));
      }
      const wie = await docentToegang(req, res);
      if (!wie) return;
      // Alleen de klassen (en hun onderwerpen) waar deze docent toegang toe heeft. Wat niet mag, wordt ook niet opgehaald.
      const KLS = wie.klassen, OWS = KLS.flatMap(k => KLASSEN[k]), beperkt = KLS.length < KLASNRS.length, metRoem = KLS.includes("1");
      const nu = Date.now();
      const nuVak = Math.floor(nu / VIJF_MS);
      const vakken = Array.from({ length: VIJF_VAKKEN }, (_, i) => nuVak - VIJF_VAKKEN + 1 + i);
      // Oude browser-ID's in "Nu actief" worden bij elk bezoek opgeruimd, niet hier: dat spaart een schrijfopdracht per keer verversen.
      const opdr = [
        ["ZCOUNT", K.actief, String(nu - ACTIEF_MS), "+inf"],
        ["GET", K.goed], ["GET", K.fout], ["GET", K.bezoeken], ["GET", K.sinds],
        ["PFCOUNT", K.browsers],
        ["HGETALL", K.klassen],
        ["HGETALL", K.onderwerpen],
        ["GET", K.uitsplitsing],
        ["GET", K.tijdSinds],
        ["GET", K.tijdOwSinds],
        ["HGETALL", K.tijdGoed], ["GET", K.tijdGoedSinds]
      ];
      const plek = {};   // waar elk deel in het antwoord staat
      const zet = (naam, lijst) => { plek[naam] = opdr.length; opdr.push(...lijst); };
      zet("kb", KLS.map(k => ["PFCOUNT", K.klasBrowsers(k)]));
      zet("kt", KLS.map(k => ["HGETALL", K.tijd(k)]));
      zet("ow", OWS.map(o => ["HGETALL", K.tijdOw(o)]));
      zet("vijf", vakken.map(v => ["HGETALL", K.vijf(v)]));
      if (metRoem) zet("roem", [["LRANGE", K.roem, "0", String(ROEM.max - 1)]]);
      if (metRoem) zet("toets1", [["HGETALL", K.toets1]]);   // oefentoets 1e klas: alleen voor wie klas 1 ziet
      const met3 = KLS.includes("3");
      if (met3) zet("toets3", [["HGETALL", K.toets3]]);      // zelftest TP2: alleen voor wie klas 3 ziet
      zet("lesperiode", [["GET", K.lesperiode]]);
      // Leerlingen per dag: alleen de reeksen die de pagina vraagt (?lln=...), één PFCOUNT per klas per reeks
      const llnTekst = (req.query && req.query.lln) || (/[?&]lln=([0-9v,\-]*)/.exec(req.url || "") || [])[1] || "";
      const reeksen = leesReeksen(llnTekst, nu);
      const llnpM = /[?&]llnp=([1-9])/.exec(req.url || ""), llnpW = parseInt((req.query && req.query.llnp) || (llnpM && llnpM[1]) || "0", 10);
      const llnp = llnpW >= 1 && llnpW <= LESPERIODE.max ? llnpW : 0;
      const pers = llnp ? [llnp] : [0, ...Array.from({ length: LESPERIODE.max }, (_, i) => i + 1)];   // 0 = zonder periode (oudere app)
      zet("lln", [["GET", K.oefenaarsSinds], ["GET", K.oefenaars5Sinds], ...reeksen.flatMap(r => KLS.map(k => ["PFCOUNT", ...(r.dagen
        ? r.dagen.flatMap(d => pers.map(p => K.oefenaars(k, d, p)))
        : r.vakken.flatMap(v => pers.map(p => K.oefenaars5(k, v, p))))]))]);
      const alles = await redis(opdr);
      const [actief, goed, fout, bezoeken, sinds, browsers, klassenRuw, onderwerpenRuw, uitsplitsing, tijdSinds, tijdOwSinds, tijdGoedRuw, tijdGoedSinds] = alles;
      const deel = (naam, n) => alles.slice(plek[naam], plek[naam] + n);
      const kb = deel("kb", KLS.length), kt = deel("kt", KLS.length), owUren = deel("ow", OWS.length), vijfRuw = deel("vijf", vakken.length).map(hashNaarObject);
      // Tijdlijn: alleen geldige uren van de laatste 400 dagen
      const vanaf = Math.floor(nu / UUR_MS) - TIJD_DAGEN * 24;
      const uren = ruw => Object.fromEntries(Object.entries(hashNaarObject(ruw))
        .filter(([u, n]) => /^\d+$/.test(u) && +u >= vanaf && getal(n) > 0).map(([u, n]) => [u, getal(n)]));
      const kl = hashNaarObject(klassenRuw), ow = hashNaarObject(onderwerpenRuw);
      const perOnderwerp = Object.fromEntries(OWS.map(o => [o, {
        geopend: getal(ow[o + ":geopend"]),
        goed: getal(ow[o + ":goed"]),
        fout: getal(ow[o + ":fout"])
      }]));
      // Totalen: alle klassen samen, of bij een beperkte login alleen de eigen onderwerpen
      const g = beperkt ? OWS.reduce((a, o) => a + perOnderwerp[o].goed, 0) : parseInt(goed || "0", 10);
      const f = beperkt ? OWS.reduce((a, o) => a + perOnderwerp[o].fout, 0) : parseInt(fout || "0", 10);
      // Goed per onderwerp per uur: "<onderwerp>:<uur>" → aantal, omgezet naar onderwerp → uur → aantal
      const goedPerUur = Object.fromEntries(OWS.map(o => [o, {}]));
      for (const [veld, n] of Object.entries(hashNaarObject(tijdGoedRuw))) {
        const m = /^([a-z0-9]+):(\d+)$/.exec(veld);
        if (m && goedPerUur[m[1]] && +m[2] >= vanaf && getal(n) > 0) goedPerUur[m[1]][m[2]] = getal(n);
      }
      return stuur(res, 200, {
        wie: { rol: wie.rol, naam: wie.naam },     // wie er is ingelogd (rol "code" = oude gedeelde docentcode)
        klassen: KLS,                                // de klassen die deze docent mag zien
        beperkt,
        nuActief: parseInt(actief || "0", 10),       // hele app
        totaal: g + f,               // altijd gelijk aan goed + fout
        goed: g,
        fout: f,
        bezoeken: parseInt(bezoeken || "0", 10),     // hele app
        sinds: sinds ? parseInt(sinds, 10) : null,
        tijd: nu,
        browsers: getal(browsers),   // schatting, hele app
        uitsplitsingSinds: uitsplitsing ? parseInt(uitsplitsing, 10) : null,
        perKlas: Object.fromEntries(KLS.map((k, i) => [k, { keuzes: getal(kl[k]), browsers: getal(kb[i]) }])),
        tijdlijnSinds: tijdSinds ? parseInt(tijdSinds, 10) : null,
        tijdlijn: Object.fromEntries(KLS.map((k, i) => [k, uren(kt[i])])),   // uurnummer → aantal antwoorden
        tijdlijnPerOnderwerpSinds: tijdOwSinds ? parseInt(tijdOwSinds, 10) : null,
        tijdlijnPerOnderwerp: Object.fromEntries(OWS.map((o, i) => [o, uren(owUren[i])])),
        vijfMinuten: Object.fromEntries(vakken.map((v, i) => {
          const x = vijfRuw[i];
          return [String(v), Object.fromEntries(OWS.filter(o => getal(x[o]) > 0).map(o => [o, getal(x[o])]))];
        })),                                          // vijfminutenvak (ms / 300.000) → onderwerp → aantal
        goedSinds: tijdGoedSinds ? parseInt(tijdGoedSinds, 10) : null,
        goedPerUur,                                   // onderwerp → uurnummer → aantal goede antwoorden
        vijfMinutenGoed: Object.fromEntries(vakken.map((v, i) => {
          const x = vijfRuw[i];
          return [String(v), Object.fromEntries(OWS.filter(o => getal(x[o + ":g"]) > 0).map(o => [o, getal(x[o + ":g"])]))];
        })),                                          // vijfminutenvak → onderwerp → aantal goede antwoorden
        perOnderwerp,
        roem: metRoem ? roemLijst(alles[plek.roem], true) : null,  // Wall of Fame (hoort bij klas 1), met id om te kunnen verwijderen
        oefentoets1: metRoem ? (x => ({ voltooid: getal(x.voltooid), goed: getal(x.goed), fout: getal(x.fout) }))(hashNaarObject(alles[plek.toets1])) : null,
        lesperiode: lesperiodeVan(alles[plek.lesperiode]),   // P1 t/m P4, zoals de docent hem heeft aangezet
        leerlingenPeriode: llnp || null,   // null = alle lesperiodes samen
        leerlingenSinds: (x => x ? parseInt(x, 10) : null)(alles[plek.lln]),   // start van de telling leerlingen per dag
        leerlingen5Sinds: (x => x ? parseInt(x, 10) : null)(alles[plek.lln + 1]),   // start van de telling per vijf minuten
        leerlingen: Object.fromEntries(reeksen.map((r, i) => [r.naam,
          Object.fromEntries(KLS.map((k, j) => [k, getal(alles[plek.lln + 2 + i * KLS.length + j])]))])),   // reeks → klas → aantal apparaten
        zelftest3: met3 ? (x => ({ voltooid: getal(x.voltooid), goed: getal(x.goed), fout: getal(x.fout) }))(hashNaarObject(alles[plek.toets3])) : null
      });
    }

    res.setHeader("Allow", "GET, POST");
    return stuur(res, 405, { fout: "Methode niet toegestaan." });
  } catch (e) {
    if (e.code === "GEEN_DB") return stuur(res, 500, { fout: "De database is nog niet gekoppeld (Upstash Redis-variabelen ontbreken)." });
    return stuur(res, 502, { fout: "De database is tijdelijk niet bereikbaar." });
  }
}
