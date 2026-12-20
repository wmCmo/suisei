/* Suisei's agent API: make forms from markdown and read what comes back,
   with a token instead of a Google sign-in.

     GET  /agent                          this help, the markdown format included
     POST /agent/forms                    body: the markdown (text) or {"markdown", "draft"}
     GET  /agent/forms                    your forms, newest first, with response counts
     GET  /agent/forms/<id>               one form, as markdown
     GET  /agent/forms/<id>/responses     its responses, answers keyed by question

   Every call but the help needs  Authorization: Bearer <token>,  where the
   token was made in Suisei's account panel. Only its SHA-256 is stored, in
   api_tokens; the function looks it up with the service role and from then
   on acts strictly as that token's owner, filtering every query by owner
   itself, because the service role skips row level security.

   Deployed with verify_jwt off (supabase/config.toml): the token is not a
   Supabase JWT, and this function checks it itself. */
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { toMarkdown, mergeForm, MARKDOWN_GUIDE } from '../_shared/markdown.js';
import { formFromMarkdown, readableAnswers } from '../_shared/form.js';

const SITE = (Deno.env.get('SUISEI_SITE') || 'https://wmcmo.github.io/suisei/').replace(/\/?$/, '/');
/* The project uses the new API keys, which arrive as SUPABASE_SECRET_KEYS
   (JSON, name -> sb_secret_...). The legacy JWT service_role key is still
   injected but may be switched off, so it is only the fallback. */
function secretKey(){
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    const k = keys.default || Object.values(keys)[0];
    if (typeof k === 'string' && k) return k;
  } catch { /* fall through */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
}
const db = createClient(Deno.env.get('SUPABASE_URL')!, secretKey(), {auth: {persistSession: false}});
const MAX_BODY = 64 * 1024;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, OPTIONS',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body, null, 2),
  {status, headers: {...CORS, 'Content-Type': 'application/json; charset=utf-8'}});
const fail = (status: number, error: string) => json({error}, status);

const links = (id: string) => ({form_url: `${SITE}app.html?form=${id}`, results_url: `${SITE}app.html?results=${id}`});

const HELP = `Suisei agent API

Base URL: the address you called, ending in /agent
Auth: send  Authorization: Bearer <token>  on every call below. Make a token in
Suisei: sign in, open the account menu, Agent tokens.

POST /forms
  Body: the form as markdown (Content-Type: text/markdown or text/plain),
  or JSON {"markdown": "...", "draft": false}.
  The form is published straight away unless draft is true, so form_url works
  for anyone. Returns {id, title, published, form_url, results_url, warnings}.
  Warnings name lines that were skipped or changed: read them.
  Extra query parameters on form_url fill hidden fields: form_url + "&version=1.2".

GET /forms                    your forms, newest first, with response counts
GET /forms/<id>               one form, with its markdown ({#id} markers included)
PUT /forms/<id>               edit it: send that markdown back, changed, keeping each
  line's {#id} marker. Body: text, or JSON {"markdown", "published", "force"}.
  "published": false takes the form offline; true brings it back.
  Removing a question that has answers is refused (409) unless "force": true.
GET /forms/<id>/responses     responses, newest first; answers keyed by question label

results_url opens the responses in Suisei for the signed-in owner.

${MARKDOWN_GUIDE}`;

async function sha256(text: string){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
}

/* A failed lookup throws rather than reading as "unknown token": the first
   deploy had no table grants for service_role, and every good token came back
   401, which looked exactly like a bad one. */
async function owner(req: Request): Promise<string | null> {
  const m = (req.headers.get('authorization') || '').match(/^Bearer\s+(\S+)$/i);
  if (!m) return null;
  const {data, error} = await db.from('api_tokens').select('id, owner').eq('hash', await sha256(m[1])).maybeSingle();
  if (error) throw new Error(`token lookup failed: ${error.message}`);
  if (!data) return null;
  db.from('api_tokens').update({last_used_at: new Date().toISOString()}).eq('id', data.id).then(() => {});
  return data.owner;
}

async function ownForm(user: string, id: string){
  const {data} = await db.from('forms').select('id, doc, published, updated_at')
    .eq('id', id).eq('owner', user).maybeSingle();
  return data;
}

async function create(req: Request, user: string){
  const raw = await req.text();
  if (raw.length > MAX_BODY) return fail(413, `the body is over ${MAX_BODY / 1024} KB`);
  let markdown = raw, draft = false;
  if ((req.headers.get('content-type') || '').includes('application/json')) {
    try {
      const body = JSON.parse(raw);
      markdown = String(body.markdown ?? '');
      draft = body.draft === true;
    } catch { return fail(400, 'the body is not valid JSON'); }
  }
  const {form, warnings} = formFromMarkdown(markdown);
  if (!form.blocks.length) return fail(400, 'no blocks: the markdown has nothing to make a form from');
  form.published = !draft;
  const {error} = await db.from('forms').insert({id: form.id, owner: user, title: form.title,
    published: form.published, doc: form});
  if (error) return fail(500, error.message);
  return json({id: form.id, title: form.title, published: form.published, ...links(form.id), warnings}, 201);
}

/* Read the body the way create() does: markdown as text, or JSON with
   markdown and options. */
async function body(req: Request){
  const raw = await req.text();
  if (raw.length > MAX_BODY) throw new HttpError(413, `the body is over ${MAX_BODY / 1024} KB`);
  if ((req.headers.get('content-type') || '').includes('application/json')) {
    try { return JSON.parse(raw); } catch { throw new HttpError(400, 'the body is not valid JSON'); }
  }
  return {markdown: raw};
}
class HttpError extends Error { constructor(public status: number, msg: string){ super(msg); } }

/* An edit. The markdown should be the one GET /forms/<id> gave, changed:
   lines keep their {#id} markers, so questions keep their answers. Dropping
   a question that already has answers is refused unless force is true,
   because the answers stop showing (they stay stored, keyed by the old id). */
async function update(req: Request, user: string, id: string){
  const row = await ownForm(user, id);
  if (!row) return fail(404, 'no form of yours with that id');
  const b = await body(req);
  const changes: Record<string, unknown> = {};
  let warnings: string[] = [];
  let doc = row.doc;

  if (typeof b.markdown === 'string' && b.markdown.trim()) {
    const built = formFromMarkdown(b.markdown);
    if (!built.form.blocks.length) return fail(400, 'no blocks: the markdown has nothing to make a form from');
    const merged = mergeForm(row.doc, built.spec, built.form);
    warnings = built.warnings.concat(merged.warnings);
    const removedIds = merged.removed.map((r: {id: string}) => r.id);
    if (removedIds.length) {
      const {data: subs} = await db.from('submissions').select('answers').eq('form_id', id);
      const answered = merged.removed.map((r: {id: string, label: string}) => ({
        id: r.id, label: r.label,
        answers: (subs || []).filter(s => { const v = (s.answers || {})[r.id];
          return v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length); }).length,
      })).filter((r: {answers: number}) => r.answers > 0);
      if (answered.length && b.force !== true) {
        return json({error: 'this edit removes questions that have answers; their answers would stop showing. '
          + 'Keep their {#id} lines, or send {"markdown": ..., "force": true} to remove them anyway.',
          removes: answered}, 409);
      }
      for (const r of merged.removed) warnings.push(`removed "${(r.label || r.type).split('\n')[0]}"`);
    }
    doc = merged.form;
    changes.doc = doc; changes.title = doc.title;
  }
  if (typeof b.published === 'boolean') { changes.published = b.published; doc = {...doc, published: b.published}; changes.doc = doc; }
  if (!Object.keys(changes).length) return fail(400, 'nothing to change: send markdown, published, or both');

  const {error} = await db.from('forms').update(changes).eq('id', id).eq('owner', user);
  if (error) return fail(500, error.message);
  const published = typeof b.published === 'boolean' ? b.published : row.published;
  return json({id, title: doc.title, published, ...links(id), warnings, markdown: toMarkdown(doc, {ids: true})});
}

async function list(user: string){
  const {data, error} = await db.from('forms').select('id, doc, published, updated_at')
    .eq('owner', user).order('updated_at', {ascending: false});
  if (error) return fail(500, error.message);
  const ids = (data || []).map(r => r.id);
  const counts: Record<string, number> = {};
  if (ids.length) {
    const {data: subs} = await db.from('submissions').select('form_id').in('form_id', ids);
    for (const s of subs || []) counts[s.form_id] = (counts[s.form_id] || 0) + 1;
  }
  return json((data || []).map(r => ({id: r.id, title: r.doc?.title ?? '', published: r.published,
    updated_at: r.updated_at, responses: counts[r.id] || 0, ...links(r.id)})));
}

async function one(user: string, id: string){
  const row = await ownForm(user, id);
  if (!row) return fail(404, 'no form of yours with that id');
  return json({id, title: row.doc.title, published: row.published, updated_at: row.updated_at,
    ...links(id), markdown: toMarkdown(row.doc, {ids: true})});
}

async function responses(user: string, id: string){
  const row = await ownForm(user, id);
  if (!row) return fail(404, 'no form of yours with that id');
  const {data, error} = await db.from('submissions').select('id, answers, hidden, created_at')
    .eq('form_id', id).order('created_at', {ascending: false});
  if (error) return fail(500, error.message);
  return json({id, title: row.doc.title, count: (data || []).length,
    responses: (data || []).map(s => ({id: s.id, submitted_at: s.created_at,
      answers: readableAnswers(row.doc, s.answers), hidden: s.hidden || {}}))});
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, {headers: CORS});
  // everything after the function's own name: /agent/forms/x -> ['forms', 'x']
  const parts = new URL(req.url).pathname.split('/').filter(Boolean);
  const at = parts.indexOf('agent');
  const path = at >= 0 ? parts.slice(at + 1) : parts;

  if (!path.length && req.method === 'GET') {
    return new Response(HELP, {headers: {...CORS, 'Content-Type': 'text/plain; charset=utf-8'}});
  }
  if (path[0] !== 'forms' || path.length > 3 || (path.length === 3 && path[2] !== 'responses')) {
    return fail(404, 'unknown path; GET /agent for the help');
  }

  try {
    const user = await owner(req);
    if (!user) return fail(401, 'missing or unknown token: send Authorization: Bearer <token>');
    if (path.length === 1 && req.method === 'POST') return await create(req, user);
    if (path.length === 1 && req.method === 'GET') return await list(user);
    if (path.length === 2 && req.method === 'GET') return await one(user, path[1]);
    if (path.length === 2 && (req.method === 'PUT' || req.method === 'PATCH')) return await update(req, user, path[1]);
    if (path.length === 3 && req.method === 'GET') return await responses(user, path[1]);
    return fail(405, `${req.method} is not used on this path`);
  } catch (e) {
    if (e instanceof HttpError) return fail(e.status, e.message);
    return fail(500, String((e as Error)?.message || e));
  }
});
