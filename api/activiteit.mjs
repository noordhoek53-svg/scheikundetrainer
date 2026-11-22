import { createHash, timingSafeEqual } from 'node:crypto';

const windowMs = 90_000;
const activityKey = 'stoftrainer:activity:v1';
const totalsKey = 'stoftrainer:totals:v1';
const breakdownKey = 'stoftrainer:breakdown:v1';
const classes = {
  1: { naam: 'Eerste klas', onderdelen: {
    elementen39: 'Elementnamen en symbolen',
    phases: 'Fasen en faseovergangen',
    atom: 'De bouw van een atoom',
    uitdaging: 'De 118-elementenuitdaging',
    reacties1: 'Reactievergelijkingen kloppend maken',
  }},
  3: { naam: 'Derde klas', onderdelen: {
    ontleedbaar: 'Ontleedbare stoffen',
    nietontleedbaar: 'Niet-ontleedbare stoffen',
    systematisch: 'Systematische naamgeving',
    reacties3: 'Reactievergelijkingen kloppend maken',
  }},
};
const browserId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const profilesKey = group => breakdownKey + ':profielen:' + group;
const classIds = Object.keys(classes);
const answerEvent = /^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})(?::(goed|fout))?$/;

function reply(data, status = 200) {
  return new Response(data === null ? null : JSON.stringify(data), {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

function canView(request, code) {
  const hash = value => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(request.headers.get('authorization') ?? ''), hash('Bearer ' + code));
}

async function execute(commands, url, token) {
  const response = await fetch(url.replace(/\/+$/, '') + '/multi-exec', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(3500),
  });
  if (!response.ok) throw new Error('Opslag onbereikbaar');
  const results = await response.json();
  if (!Array.isArray(results) || results.length !== commands.length || results.some(item => item.error)) {
    throw new Error('Opdracht niet uitgevoerd');
  }
  return results.map(item => item.result);
}

function readEvent(body) {
  if (body.length > 512) return null;
  if (body === 'bezoek') return { type: 'bezoek' };
  const legacy = answerEvent.exec(body);
  if (legacy?.[0] === body) return { type: 'antwoord', browser: legacy[1], resultaat: legacy[2] };

  let event;
  try { event = JSON.parse(body); } catch { return null; }
  if (!event || typeof event.browser !== 'string' || !browserId.test(event.browser)) return null;
  if (event.type === 'bezoek') return event;
  if (event.klas !== 1 && event.klas !== 3) return null;
  if (event.type === 'klas') return event;
  if (!Object.hasOwn(classes[event.klas].onderdelen, event.onderdeel)) return null;
  if (event.type === 'onderdeel') return event;
  if (event.type === 'antwoord' && ['goed', 'fout'].includes(event.resultaat)) return event;
  return null;
}

function readBreakdown(fields, profiles) {
  const counts = new Map();
  for (let i = 0; i < fields.length; i += 2) counts.set(fields[i], Number(fields[i + 1]));
  const howMany = new Map(classIds.map((group, i) => [group, Number(profiles[i])]));
  return Object.entries(classes).map(([klas, { naam, onderdelen }]) => ({
    klas: Number(klas),
    naam,
    keuzes: counts.get(klas + ':keuzes') ?? 0,
    profielen: howMany.get(klas),
    onderdelen: Object.entries(onderdelen).map(([id, titel]) => ({
      id,
      titel,
      keuzes: counts.get(id + ':keuzes') ?? 0,
      goed: counts.get(id + ':goed') ?? 0,
      fout: counts.get(id + ':fout') ?? 0,
    })),
  }));
}

export default {
  async fetch(request) {
    const env = process.env;
    const directUpstash = env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN;
    const url = directUpstash ? env.UPSTASH_REDIS_REST_URL : env.KV_REST_API_URL;
    const token = directUpstash ? env.UPSTASH_REDIS_REST_TOKEN : env.KV_REST_API_TOKEN;
    const code = env.DOCENTCODE;
    const isWrite = request.method === 'POST';
    if (!isWrite && request.method !== 'GET') return reply({ error: 'Methode onbekend' }, 405);
    if (!url || !token || !code || code.length < 24) return reply({ error: 'Teller nog niet ingesteld' }, 503);
    if (!isWrite && !canView(request, code)) return reply({ error: 'Ongeldige docentcode' }, 401);

    const now = Date.now();
    const commands = [['ZREMRANGEBYSCORE', activityKey, '-inf', now - windowMs]];
    if (isWrite) {
      if (request.headers.get('sec-fetch-site') === 'cross-site') return reply({ error: 'Ongeldige herkomst' }, 403);
      const event = readEvent(await request.text().catch(() => ''));
      if (!event) return reply({ error: 'Ongeldige melding' }, 400);
      if (event.type === 'bezoek') {
        commands.push(['HINCRBY', totalsKey, 'bezoeken', 1]);
      } else if (event.type === 'antwoord') {
        commands.push(['ZADD', activityKey, 'GT', now, event.browser], ['PEXPIRE', activityKey, windowMs]);
        if (event.resultaat) commands.push(['HINCRBY', totalsKey, event.resultaat, 1]);
        if (event.onderdeel) commands.push(['HINCRBY', breakdownKey, event.onderdeel + ':' + event.resultaat, 1]);
      } else {
        const group = event.type === 'klas' ? String(event.klas) : event.onderdeel;
        commands.push(['HINCRBY', breakdownKey, group + ':keuzes', 1]);
        if (event.type === 'klas') commands.push(['PFADD', profilesKey(group), event.browser]);
      }
    } else {
      commands.push(['ZCARD', activityKey], ['HMGET', totalsKey, 'goed', 'fout', 'bezoeken'],
        ['HGETALL', breakdownKey], ...classIds.map(group => ['PFCOUNT', profilesKey(group)]));
    }
    try {
      const results = await execute(commands, url, token);
      if (isWrite) return reply(null, 204);
      const [, actief, totals, fields, ...profiles] = results;
      const [goed, fout, bezoeken] = totals.map(value => Number(value ?? 0));
      return reply({ actief, antwoorden: goed + fout, goed, fout, bezoeken, klassen: readBreakdown(fields ?? [], profiles) });
    } catch {
      console.error('Stoftrainer: de Redis-opdracht voor ' + (isWrite ? 'het tellen' : 'het overzicht') + ' is mislukt.');
      return reply({ error: 'Teller tijdelijk onbereikbaar' }, 503);
    }
  },
};

