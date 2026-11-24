import { createHash, timingSafeEqual } from 'node:crypto';

const windowMs = 90_000;
const hourMs = 3_600_000;
const timelineHours = 400 * 24;
const timelineKey = group => 'stoftrainer:tijd:klas' + group;
const topicTimelineKey = group => timelineKey(group) + ':onderwerpen';
const timelineSinceKey = 'stoftrainer:tijd-sinds';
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
    begr1: 'Begrippentrainer',
  }},
  3: { naam: 'Derde klas', onderdelen: {
    ontleedbaar: 'Ontleedbare stoffen',
    nietontleedbaar: 'Niet-ontleedbare stoffen',
    systematisch: 'Systematische naamgeving',
    reacties3: 'Reactievergelijkingen kloppend maken',
    dicht: 'Volume en massa omrekenen',
    mv: 'Rekenen met massaverhoudingen',
    begr3: 'Begrippentrainer',
  }},
};
const browserId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const profilesKey = group => breakdownKey + ':profielen:' + group;
const classIds = Object.keys(classes);
const classByTopic = Object.fromEntries(Object.entries(classes)
  .flatMap(([group, { onderdelen }]) => Object.keys(onderdelen).map(topic => [topic, group])));
const browserCountKey = 'stoftrainer:browsers';
const newTopicIds = {
  elem: 'elementen39', fasen: 'phases', atoom: 'atom', e118: 'uitdaging', reac1: 'reacties1',
  ontl: 'ontleedbaar', niet: 'nietontleedbaar', sys: 'systematisch', reac3: 'reacties3', dicht: 'dicht', mv: 'mv', begr1: 'begr1', begr3: 'begr3',
};
const topicIdByKey = Object.fromEntries(Object.entries(newTopicIds).map(([id, key]) => [key, id]));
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
  const supplied = request.headers.get('x-docentcode');
  if (supplied !== null) return timingSafeEqual(hash(supplied), hash(code));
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
  if (!event || typeof event !== 'object' || Array.isArray(event)) return null;
  if (event.soort) return readUpdatedEvent(event);
  if (typeof event.browser !== 'string' || !browserId.test(event.browser)) return null;
  if (event.type === 'bezoek') return event;
  if (event.klas !== 1 && event.klas !== 3) return null;
  if (event.type === 'klas') return event;
  if (!Object.hasOwn(classes[event.klas].onderdelen, event.onderdeel)) return null;
  if (event.type === 'onderdeel') return event;
  if (event.type === 'antwoord' && ['goed', 'fout'].includes(event.resultaat)) return event;
  return null;
}

function readUpdatedEvent(event) {
  const browser = typeof event.browser === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(event.browser)
    ? event.browser : undefined;
  if (event.soort === 'bezoek') return { type: 'bezoek', browser };
  if (event.soort === 'klas') {
    if (![1, 3].includes(event.klas)) return null;
    return { type: 'klas', klas: event.klas, browser };
  }
  const onderdeel = Object.hasOwn(newTopicIds, event.onderwerp) ? newTopicIds[event.onderwerp] : undefined;
  if (event.soort === 'onderwerp' && onderdeel) return { type: 'onderdeel', onderdeel };
  if (event.soort === 'antwoord' && typeof event.goed === 'boolean') {
    return { type: 'antwoord', browser, onderdeel, resultaat: event.goed ? 'goed' : 'fout' };
  }
  return null;
}

function hashEntries(fields) {
  const counts = new Map();
  if (Array.isArray(fields)) {
    for (let i = 0; i < fields.length; i += 2) counts.set(fields[i], Number(fields[i + 1]));
  } else if (fields) {
    for (const [key, value] of Object.entries(fields)) counts.set(key, Number(value));
  }
  return counts;
}

function readBreakdown(fields, profiles) {
  const counts = hashEntries(fields);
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

function updatedDashboard(klassen, actief, browsers, tijd) {
  const breakdown = new Map(klassen.flatMap(klas => klas.onderdelen.map(item => [item.id, item])));
  return {
    nuActief: Number(actief),
    browsers: Number(browsers ?? 0),
    tijd,
    uitsplitsingSinds: Date.parse('2026-11-22T18:29:42Z'),
    perKlas: Object.fromEntries(klassen.map(({ klas, keuzes, profielen }) => [klas, { keuzes, browsers: profielen }])),
    perOnderwerp: Object.fromEntries(Object.entries(newTopicIds).map(([id, key]) => {
      const { keuzes, goed, fout } = breakdown.get(key);
      return [id, { geopend: keuzes, goed, fout }];
    })),
  };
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
    const currentHour = Math.floor(now / hourMs);
    const commands = [['ZREMRANGEBYSCORE', activityKey, '-inf', now - windowMs]];
    if (isWrite) {
      if (request.headers.get('sec-fetch-site') === 'cross-site') return reply({ error: 'Ongeldige herkomst' }, 403);
      const event = readEvent(await request.text().catch(() => ''));
      if (!event) return reply({ error: 'Ongeldige melding' }, 400);
      if (event.type === 'bezoek') {
        commands.push(['HINCRBY', totalsKey, 'bezoeken', 1]);
        if (event.browser) commands.push(['PFADD', browserCountKey, event.browser]);
      } else if (event.type === 'antwoord') {
        if (event.browser) {
          commands.push(['ZADD', activityKey, 'GT', now, event.browser], ['PEXPIRE', activityKey, windowMs]);
        }
        if (event.resultaat) commands.push(['HINCRBY', totalsKey, event.resultaat, 1]);
        if (event.onderdeel) {
          commands.push(['HINCRBY', breakdownKey, event.onderdeel + ':' + event.resultaat, 1],
            ['HINCRBY', timelineKey(classByTopic[event.onderdeel]), currentHour, 1],
            ['HINCRBY', topicTimelineKey(classByTopic[event.onderdeel]), currentHour + ':' + event.onderdeel, 1],
            ['SETNX', timelineSinceKey, now]);
        }
      } else {
        const group = event.type === 'klas' ? String(event.klas) : event.onderdeel;
        commands.push(['HINCRBY', breakdownKey, group + ':keuzes', 1]);
        if (event.type === 'klas' && event.browser) commands.push(['PFADD', profilesKey(group), event.browser]);
      }
    } else {
      commands.push(['ZCARD', activityKey], ['HMGET', totalsKey, 'goed', 'fout', 'bezoeken'],
        ['HGETALL', breakdownKey], ['PFCOUNT', browserCountKey],
        ...classIds.map(group => ['PFCOUNT', profilesKey(group)]),
        ...classIds.map(group => ['HGETALL', timelineKey(group)]),
        ...classIds.map(group => ['HGETALL', topicTimelineKey(group)]), ['GET', timelineSinceKey]);
    }
    try {
      const results = await execute(commands, url, token);
      if (isWrite) return reply({ ok: true });
      const [, actief, totals, fields, browsers, ...details] = results;
      const profiles = details.slice(0, classIds.length);
      const tijdlijn = Object.fromEntries(classIds.map((group, i) => {
        const entries = [...hashEntries(details[classIds.length + i])];
        return [group, Object.fromEntries(entries.filter(([hour, count]) => {
          const n = Number(hour);
          return Number.isInteger(n) && n > currentHour - timelineHours && n <= currentHour && count > 0;
        }))];
      }));
      const tijdlijnPerOnderwerp = {};
      for (const [i, group] of classIds.entries()) {
        for (const [field, count] of hashEntries(details[2 * classIds.length + i])) {
          const [hour, topic] = field.split(':');
          const n = Number(hour);
          if (!Object.hasOwn(classByTopic, topic) || classByTopic[topic] !== group ||
              !Number.isInteger(n) || n <= currentHour - timelineHours || n > currentHour || !(count > 0)) continue;
          (tijdlijnPerOnderwerp[topicIdByKey[topic]] ??= {})[hour] = count;
        }
      }
      const tijdlijnSinds = Number(details.at(-1)) || null;
      const [goed, fout, bezoeken] = totals.map(value => Number(value ?? 0));
      const klassen = readBreakdown(fields, profiles);
      return reply({
        actief, antwoorden: goed + fout, totaal: goed + fout, goed, fout, bezoeken, klassen, tijdlijn, tijdlijnSinds, tijdlijnPerOnderwerp,
        ...updatedDashboard(klassen, actief, browsers, now),
      });
    } catch {
      console.error('Stoftrainer: de Redis-opdracht voor ' + (isWrite ? 'het tellen' : 'het overzicht') + ' is mislukt.');
      return reply({ error: 'Teller tijdelijk onbereikbaar' }, 503);
    }
  },
};

