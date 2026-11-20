import { createHash, timingSafeEqual } from 'node:crypto';

const windowMs = 90_000;
const activityKey = 'stoftrainer:activity:v1';
const totalsKey = 'stoftrainer:totals:v1';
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
      const body = await request.text().catch(() => '');
      if (body === 'bezoek') {
        commands.push(['HINCRBY', totalsKey, 'bezoeken', 1]);
      } else {
        const answer = answerEvent.exec(body);
        if (!answer || answer[0] !== body) return reply({ error: 'Ongeldige melding' }, 400);
        const [, browserCode, result] = answer;
        commands.push(['ZADD', activityKey, 'GT', now, browserCode], ['PEXPIRE', activityKey, windowMs]);
        // An older learner tab can still report activity without a result.
        if (result) commands.push(['HINCRBY', totalsKey, result, 1]);
      }
    } else {
      commands.push(['ZCARD', activityKey], ['HMGET', totalsKey, 'goed', 'fout', 'bezoeken']);
    }
    try {
      const results = await execute(commands, url, token);
      if (isWrite) return reply(null, 204);
      const [, actief, totals] = results;
      const [goed, fout, bezoeken] = totals.map(value => Number(value ?? 0));
      return reply({ actief, antwoorden: goed + fout, goed, fout, bezoeken });
    } catch {
      console.error('Stoftrainer: de Redis-opdracht voor ' + (isWrite ? 'het tellen' : 'het overzicht') + ' is mislukt.');
      return reply({ error: 'Teller tijdelijk onbereikbaar' }, 503);
    }
  },
};

