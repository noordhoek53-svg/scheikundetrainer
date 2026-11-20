import { createHash, timingSafeEqual } from 'node:crypto';

const windowMs = 90_000;
const activityKey = 'stoftrainer:activity:v1';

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
  return results.at(-1).result;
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

    let browserCode;
    if (isWrite) {
      // Only accept a UUID as the complete body. No names, answers, or IP metadata.
      browserCode = await request.text().catch(() => '');
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(browserCode)) {
        return reply({ error: 'Ongeldige browsercode' }, 400);
      }
    }

    const now = Date.now();
    const commands = [['ZREMRANGEBYSCORE', activityKey, '-inf', now - windowMs]];
    if (isWrite) commands.push(['ZADD', activityKey, 'GT', now, browserCode], ['PEXPIRE', activityKey, windowMs]);
    else commands.push(['ZCARD', activityKey]);

    try {
      const count = await execute(commands, url, token);
      return isWrite ? reply(null, 204) : reply({ actief: count });
    } catch {
      return reply({ error: 'Teller tijdelijk onbereikbaar' }, 503);
    }
  },
};

