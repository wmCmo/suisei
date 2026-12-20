/* Free Supabase projects pause after about a week without activity, and a
   paused project breaks every shared form link. Once a day this reads one
   published form id through the public REST API, which counts as activity.
   The key is the publishable one, already public in app.html. */
export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(ping(env));
  },
  // GET / runs it by hand and says what happened
  async fetch(_req, env) {
    const r = await ping(env);
    return new Response(JSON.stringify(r), { headers: { 'content-type': 'application/json' } });
  },
};

async function ping(env) {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/forms?select=id&published=eq.true&limit=1`, {
    headers: { apikey: env.SUPABASE_KEY, 'user-agent': 'suisei-keepalive' },
  });
  const out = { status: res.status, at: new Date().toISOString() };
  if (!res.ok) console.error('keepalive failed', out, await res.text());
  return out;
}
