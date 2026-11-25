// Stoftrainer · registratie en docentoverzicht
// Vercel serverless function: /api/activiteit
//
//   POST {soort:"bezoek", browser}                                → bezoeken +1
//   POST {soort:"klas", klas:1|3, browser}                        → klasknop +1 voor die klas
//   POST {soort:"onderwerp", onderwerp, browser}                  → onderwerp geopend +1
//   POST {soort:"antwoord", goed:true|false, onderwerp, browser}  → goed of fout +1 (totaal en per onderwerp), browser actief
//   GET  met kop "x-docentcode"                                   → de cijfers voor docent.html
//
// Tijdlijn: elk antwoord telt ook mee in een teller per klas per uur en per onderwerp per
// uur (alleen aantallen, geen browser-ID). Zo kan docent.html de activiteit over tijd tonen,
// gekleurd per onderwerp. Uren ouder dan 400 dagen worden niet meer teruggestuurd.
// Voor "Afgelopen uur" is er ook een teller per vijf minuten. Die verdwijnt na twee uur vanzelf.
//
// "browser" en "onderwerp" mogen ontbreken, zodat oudere versies van de app blijven werken.
// De uitsplitsing per klas en onderwerp begint bij de eerste melding van de nieuwe app.
// Oudere gegevens tellen alleen mee in de algemene totalen.
//
// Omgevingsvariabelen (Vercel → Settings → Environment Variables):
//   DOCENTCODE                                  de code voor docent.html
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

import { createHash, timingSafeEqual } from "node:crypto";

const ACTIEF_MS = 90 * 1000;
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
  vijf: slot => "stoftrainer:vijfmin:" + slot           // hash: onderwerp → aantal antwoorden in dit vijfminutenvak (vervalt na 2 uur)
};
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

// De onderwerpen per klas, zoals in de app
const KLASSEN = {
  "1": ["elem", "fasen", "atoom", "e118", "reac1", "dicht1", "begr1"],
  "3": ["ontl", "niet", "sys", "reac3", "dicht", "mv", "begr3"]
};
const ONDERWERPEN = Object.values(KLASSEN).flat();
const KLAS_VAN = Object.fromEntries(Object.entries(KLASSEN).flatMap(([k, l]) => l.map(o => [o, k])));

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

// Voert meerdere Redis-opdrachten in één keer uit (Upstash REST-pipeline)
async function redis(opdrachten) {
  const cfg = redisConfig();
  if (!cfg) throw Object.assign(new Error("Database niet ingesteld"), { code: "GEEN_DB" });
  const r = await fetch(cfg.url + "/multi-exec", {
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

function codeKlopt(gegeven) {
  const juist = process.env.DOCENTCODE;
  if (!juist || typeof gegeven !== "string" || !gegeven) return false;
  const a = createHash("sha256").update(gegeven).digest();
  const b = createHash("sha256").update(juist).digest();
  return timingSafeEqual(a, b);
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

// Telt de melding mee voor de limiet. Geeft true als de melding binnen de limiet valt.
async function binnenLimiet(req, id, isAntwoord) {
  const minuut = Math.floor(Date.now() / 60000);
  const sleutel = PREFIX_LIMIET + ipHash(req) + ":" + minuut;
  const opdr = [["HINCRBY", sleutel, "ip", "1"]];
  if (id && isAntwoord) opdr.push(["HINCRBY", sleutel, "b:" + createHash("sha256").update(id).digest("base64url").slice(0, 12), "1"]);
  opdr.push(["EXPIRE", sleutel, "120"]);
  const uit = await redis(opdr);
  if (getal(uit[0]) > BEVEILIGING.perIpPerMinuut) return false;
  if (id && isAntwoord && getal(uit[1]) > BEVEILIGING.perBrowserPerMinuut) return false;
  return true;
}

async function leesBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  let tekst = typeof req.body === "string" ? req.body : Buffer.isBuffer(req.body) ? req.body.toString("utf8") : null;
  if (tekst === null) {
    tekst = await new Promise((ok, nee) => {
      let s = "";
      req.on("data", c => { s += c; if (s.length > 2000) nee(new Error("te groot")); });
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

export default async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const body = await leesBody(req);
      const nu = Date.now();
      const id = browserId(body.browser);

      // Beveiliging: niet van de eigen site, of boven de limiet → stil negeren.
      // De app krijgt gewoon "ok" terug, zodat oudere versies niet in de war raken.
      if (!vanEigenSite(req)) return stuur(res, 200, { ok: true });
      if (!(await binnenLimiet(req, id, body.soort === "antwoord"))) return stuur(res, 200, { ok: true });
      const onderwerp = ONDERWERPEN.includes(body.onderwerp) ? body.onderwerp : null;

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
        if (id) opdr.push(["ZADD", K.actief, String(nu), id]);
        await redis(opdr);
        return stuur(res, 200, { ok: true });
      }
      return stuur(res, 400, { fout: "Onbekende melding." });
    }

    if (req.method === "GET") {
      if (!process.env.DOCENTCODE) return stuur(res, 500, { fout: "Er is nog geen DOCENTCODE ingesteld in Vercel." });
      // Beveiliging: na te veel foute pogingen vanaf dit IP-adres eerst even wachten
      const slot = PREFIX_SLOT + ipHash(req), slotTot = slot + ":tot";
      const [fouten, tot] = await redis([["GET", slot], ["GET", slotTot]]);
      const wacht = Math.ceil((getal(tot) - Date.now()) / 1000);
      if (wacht > 0) return teVaak(res, wacht, getal(fouten));
      if (!codeKlopt(req.headers["x-docentcode"])) {
        const B = BEVEILIGING;
        const [n] = await redis([["INCR", slot], ["EXPIRE", slot, String(B.vergeetFoutenNaSeconden)]]);
        const f = getal(n);
        const sec = f === B.eersteSlotNa ? B.eersteSlotSeconden
          : f > B.eersteSlotNa && (f - B.eersteSlotNa) % B.volgendSlotNa === 0 ? B.volgendSlotSeconden : 0;
        if (sec) {
          await redis([["SET", slotTot, String(Date.now() + sec * 1000), "EX", String(sec)]]);
          return teVaak(res, sec, f);
        }
        const over = f < B.eersteSlotNa ? B.eersteSlotNa - f : B.volgendSlotNa - ((f - B.eersteSlotNa) % B.volgendSlotNa);
        return stuur(res, 401, { fout: "Deze docentcode klopt niet.", pogingenOver: over });
      }
      if (getal(fouten) > 0) await redis([["DEL", slot, slotTot]]);   // goede code: foute pogingen vergeten
      const nu = Date.now();
      const nuVak = Math.floor(nu / VIJF_MS);
      const vakken = Array.from({ length: VIJF_VAKKEN }, (_, i) => nuVak - VIJF_VAKKEN + 1 + i);
      const alles = await redis([
        ["ZREMRANGEBYSCORE", K.actief, "0", String(nu - ACTIEF_MS * 10)],
        ["ZCOUNT", K.actief, String(nu - ACTIEF_MS), "+inf"],
        ["GET", K.goed], ["GET", K.fout], ["GET", K.bezoeken], ["GET", K.sinds],
        ["PFCOUNT", K.browsers],
        ["HGETALL", K.klassen],
        ["PFCOUNT", K.klasBrowsers("1")], ["PFCOUNT", K.klasBrowsers("3")],
        ["HGETALL", K.onderwerpen],
        ["GET", K.uitsplitsing],
        ["HGETALL", K.tijd("1")], ["HGETALL", K.tijd("3")], ["GET", K.tijdSinds],
        ["GET", K.tijdOwSinds],
        ...ONDERWERPEN.map(o => ["HGETALL", K.tijdOw(o)]),
        ...vakken.map(v => ["HGETALL", K.vijf(v)])
      ]);
      const [, actief, goed, fout, bezoeken, sinds, browsers, klassenRuw, b1, b3, onderwerpenRuw, uitsplitsing, t1, t3, tijdSinds, tijdOwSinds] = alles;
      const extra = alles.slice(16);   // eerst de uren per onderwerp, dan de vijfminutenvakken
      // Tijdlijn: alleen geldige uren van de laatste 400 dagen
      const vanaf = Math.floor(nu / UUR_MS) - TIJD_DAGEN * 24;
      const uren = ruw => Object.fromEntries(Object.entries(hashNaarObject(ruw))
        .filter(([u, n]) => /^\d+$/.test(u) && +u >= vanaf && getal(n) > 0).map(([u, n]) => [u, getal(n)]));
      const g = parseInt(goed || "0", 10), f = parseInt(fout || "0", 10);
      const kl = hashNaarObject(klassenRuw), ow = hashNaarObject(onderwerpenRuw);
      return stuur(res, 200, {
        nuActief: parseInt(actief || "0", 10),
        totaal: g + f,               // altijd gelijk aan goed + fout
        goed: g,
        fout: f,
        bezoeken: parseInt(bezoeken || "0", 10),
        sinds: sinds ? parseInt(sinds, 10) : null,
        tijd: nu,
        browsers: getal(browsers),   // schatting
        uitsplitsingSinds: uitsplitsing ? parseInt(uitsplitsing, 10) : null,
        perKlas: {
          "1": { keuzes: getal(kl["1"]), browsers: getal(b1) },
          "3": { keuzes: getal(kl["3"]), browsers: getal(b3) }
        },
        tijdlijnSinds: tijdSinds ? parseInt(tijdSinds, 10) : null,
        tijdlijn: { "1": uren(t1), "3": uren(t3) },   // uurnummer → aantal antwoorden
        tijdlijnPerOnderwerpSinds: tijdOwSinds ? parseInt(tijdOwSinds, 10) : null,
        tijdlijnPerOnderwerp: Object.fromEntries(ONDERWERPEN.map((o, i) => [o, uren(extra[i])])),
        vijfMinuten: Object.fromEntries(vakken.map((v, i) => {
          const x = hashNaarObject(extra[ONDERWERPEN.length + i]);
          return [String(v), Object.fromEntries(ONDERWERPEN.filter(o => getal(x[o]) > 0).map(o => [o, getal(x[o])]))];
        })),                                          // vijfminutenvak (ms / 300.000) → onderwerp → aantal
        perOnderwerp: Object.fromEntries(ONDERWERPEN.map(o => [o, {
          geopend: getal(ow[o + ":geopend"]),
          goed: getal(ow[o + ":goed"]),
          fout: getal(ow[o + ":fout"])
        }]))
      });
    }

    res.setHeader("Allow", "GET, POST");
    return stuur(res, 405, { fout: "Methode niet toegestaan." });
  } catch (e) {
    if (e.code === "GEEN_DB") return stuur(res, 500, { fout: "De database is nog niet gekoppeld (Upstash Redis-variabelen ontbreken)." });
    return stuur(res, 502, { fout: "De database is tijdelijk niet bereikbaar." });
  }
}
