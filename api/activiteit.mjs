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
      if (!codeKlopt(req.headers["x-docentcode"])) return stuur(res, 401, { fout: "Deze docentcode klopt niet." });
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
