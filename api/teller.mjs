// Stoftrainer · openbare teller voor een telefoonwidget
// Vercel serverless function: GET /api/teller   (14-12-2026)
//
// Geeft ALLEEN totalen terug: opdrachten (antwoorden) en unieke sessies (apparaten) per dag,
// in Nederlandse tijd (Europe/Amsterdam), voor vandaag en de laatste 7 dagen (oudste eerst).
// Geen namen, klassen, lesuren, codes of andere leerlinggegevens. Geen login nodig.
// Leest dezelfde Redis-sleutels als de docentenpagina; schrijft niets.
//   opdrachten: som van stoftrainer:tijd:klas<k> (antwoorden per uur per klas) over de uren van die dag
//   sessies:    PFCOUNT over alle stoftrainer:oefenaars:klas<k>[:p<n>]:<JJJJMMDD> van die dag
//               (elk apparaat telt één keer per dag, ook als het in meerdere klassen oefende; telling sinds 7-12-2026)
// Kosten: 4 + 7 = 11 database-opdrachten per keer. Vercel bewaart het antwoord 5 minuten,
// dus hooguit 11 opdrachten per 5 minuten, hoe vaak de widget ook vraagt.

const KLASSEN = ["1", "3", "4", "5"];
const PERIODES = [0, 1, 2, 3, 4];   // 0 = oudere app zonder lesperiode
const UUR_MS = 3600 * 1000, DAGEN = 7;
const TZ = "Europe/Amsterdam";

const DAG = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const dagNL = ms => DAG.format(new Date(ms));   // "2026-12-14"
const tijdDelen = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, hourCycle: "h23",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });

// "2026-12-14T15:00:00+01:00"
function isoNL(ms) {
  const p = Object.fromEntries(tijdDelen.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  const lokaal = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  const min = Math.round((lokaal - Math.floor(ms / 1000) * 1000) / 60000), a = Math.abs(min);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${min < 0 ? "-" : "+"}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
}

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

async function redis(opdrachten) {
  const cfg = redisConfig();
  if (!cfg) throw new Error("Database niet ingesteld");
  const r = await fetch(cfg.url + "/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + cfg.token, "Content-Type": "application/json" },
    body: JSON.stringify(opdrachten)
  });
  if (!r.ok) throw new Error("Database gaf status " + r.status);
  const data = await r.json();
  const lijst = Array.isArray(data) ? data : data.result;
  if (!Array.isArray(lijst)) throw new Error("Onverwacht antwoord van database");
  for (const x of lijst) if (x && x.error) throw new Error(x.error);
  return lijst.map(x => (x && "result" in x ? x.result : x));
}

const getal = w => { const n = parseInt(w, 10); return Number.isFinite(n) && n > 0 ? n : 0; };

// De 7 datums (oudste eerst) en alle uurnummers die op die datums vallen
export function plan(nu) {
  const datums = [];
  for (let t = nu, n = 0; datums.length < DAGEN && n < 40; t -= 12 * UUR_MS, n++) {   // stapjes van 12 uur: ook rond zomer-/wintertijd geen dag overgeslagen
    const d = dagNL(t);
    if (!datums.includes(d)) datums.push(d);
  }
  datums.reverse();
  const nuUur = Math.floor(nu / UUR_MS), uren = [];
  for (let u = nuUur - (DAGEN + 1) * 24; u <= nuUur; u++) {
    const d = dagNL(u * UUR_MS);
    if (datums.includes(d)) uren.push({ u: String(u), d });
  }
  return { datums, uren };
}

export function opdrachtenVoor(datums, uren, perKlas) {
  const som = Object.fromEntries(datums.map(d => [d, 0]));
  for (const waarden of perKlas) (waarden || []).forEach((n, i) => { som[uren[i].d] += getal(n); });
  return som;
}

function zend(res, status, data, cache) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", cache);
  if (status === 200) res.setHeader("Vercel-CDN-Cache-Control", "max-age=300");   // ook Vercel zelf bewaart het 5 minuten
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.end(JSON.stringify(data));
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return zend(res, 405, { fout: "Alleen GET is toegestaan." }, "no-store");
  }
  try {
    const nu = Date.now();
    const { datums, uren } = plan(nu);
    const velden = uren.map(x => x.u);
    const opdr = [
      ...KLASSEN.map(k => ["HMGET", "stoftrainer:tijd:klas" + k, ...velden]),
      ...datums.map(d => ["PFCOUNT", ...KLASSEN.flatMap(k => PERIODES.map(p =>
        "stoftrainer:oefenaars:klas" + k + (p ? ":p" + p : "") + ":" + d.replace(/-/g, "")))])
    ];
    const uit = await redis(opdr);
    const opdrachten = opdrachtenVoor(datums, uren, uit.slice(0, KLASSEN.length));
    const sessies = uit.slice(KLASSEN.length);
    const week = datums.map((d, i) => ({ datum: d, opdrachten: opdrachten[d], sessies: getal(sessies[i]) }));
    const v = week[week.length - 1];
    return zend(res, 200, {
      bijgewerkt: isoNL(nu),
      vandaag: { opdrachten: v.opdrachten, sessies: v.sessies },
      week
    }, "max-age=300");
  } catch (e) {
    return zend(res, 503, { fout: "Tellers nu niet beschikbaar." }, "no-store");
  }
}
