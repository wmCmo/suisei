"use strict";
/* ============================ model ============================ */
const uid = p => (p||'') + Math.random().toString(36).slice(2,9);
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const SVG = d => '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" width="15" height="15">'+d+'</svg>';
const I = {
  text:SVG('<path d="M3 5.5h10M3 9h7"/>'),
  para:SVG('<path d="M3 4h10M3 7.5h10M3 11h6"/>'),
  radio:SVG('<circle cx="8" cy="8" r="5.2"/><circle cx="8" cy="8" r="2" fill="currentColor"/>'),
  check:SVG('<rect x="2.8" y="2.8" width="10.4" height="10.4" rx="2.6"/><path d="M5.6 8.2l1.7 1.7 3.2-3.4"/>'),
  chev:SVG('<rect x="2.5" y="4" width="11" height="8" rx="2.2"/><path d="M6.4 7.4L8 9l1.6-1.6"/>'),
  hash:SVG('<path d="M6.2 2.6L4.8 13.4M11.2 2.6L9.8 13.4M2.8 5.8h10.4M2.4 10.2h10.4"/>'),
  at:SVG('<circle cx="8" cy="8" r="2.4"/><path d="M10.4 5.6v3.2a2 2 0 0 0 3.1 1.6A6 6 0 1 0 11 13.4"/>'),
  phone:SVG('<rect x="4.2" y="1.8" width="7.6" height="12.4" rx="2"/><path d="M7.2 12.2h1.6"/>'),
  link:SVG('<path d="M6.6 9.4a2.6 2.6 0 0 0 3.8.2l1.8-1.8a2.7 2.7 0 0 0-3.8-3.8l-1 1"/><path d="M9.4 6.6a2.6 2.6 0 0 0-3.8-.2L3.8 8.2a2.7 2.7 0 0 0 3.8 3.8l1-1"/>'),
  cal:SVG('<rect x="2.4" y="3.4" width="11.2" height="10.2" rx="2"/><path d="M2.4 6.6h11.2M5.6 1.8v2.4M10.4 1.8v2.4"/>'),
  star:SVG('<path d="M8 2.4l1.7 3.5 3.8.5-2.8 2.7.7 3.8L8 11.1l-3.4 1.8.7-3.8L2.5 6.4l3.8-.5z"/>'),
  scale:SVG('<path d="M2.4 8h11.2M4.6 5.6v4.8M9 5.6v4.8M13 5.6v4.8"/>'),
  file:SVG('<path d="M9 1.8H5a2 2 0 0 0-2 2v8.4a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V5.8z"/><path d="M9 1.8v4h4"/>'),
  h1:SVG('<path d="M3 3.4v9.2M8.4 3.4v9.2M3 8h5.4M11.4 6.6l1.6-1.1v7.1"/>'),
  h2:SVG('<path d="M3 3.8v8.4M7.4 3.8v8.4M3 8h4.4M10.4 6.4a1.7 1.7 0 1 1 2.8 1.3l-2.8 2.8h3"/>'),
  minus:SVG('<path d="M2.6 8h10.8"/>'),
  page:SVG('<path d="M2.4 8h3M10.6 8h3M8 2.6v10.8" stroke-dasharray="2 2"/>'),
  plus:SVG('<path d="M8 3.4v9.2M3.4 8h9.2"/>'),
  grip:SVG('<circle cx="6" cy="4" r="1" fill="currentColor" stroke="none"/><circle cx="10" cy="4" r="1" fill="currentColor" stroke="none"/><circle cx="6" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="10" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="6" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="10" cy="12" r="1" fill="currentColor" stroke="none"/>'),
  trash:SVG('<path d="M3.4 4.4h9.2M6.4 4.4V3a1 1 0 0 1 1-1h1.2a1 1 0 0 1 1 1v1.4M4.6 4.4l.6 8a1 1 0 0 0 1 1h3.6a1 1 0 0 0 1-1l.6-8"/>'),
  copy:SVG('<rect x="5.4" y="5.4" width="8" height="8" rx="1.8"/><path d="M10.6 5.4V4a1.4 1.4 0 0 0-1.4-1.4H4a1.4 1.4 0 0 0-1.4 1.4v5.2A1.4 1.4 0 0 0 4 10.6h1.4"/>'),
  down:SVG('<path d="M8 2.6v8M4.8 7.6L8 10.8l3.2-3.2M2.8 13.4h10.4"/>'),
  eye:SVG('<path d="M1.6 8s2.4-4.2 6.4-4.2S14.4 8 14.4 8s-2.4 4.2-6.4 4.2S1.6 8 1.6 8z"/><circle cx="8" cy="8" r="1.8"/>'),
  share:SVG('<circle cx="12" cy="4" r="2"/><circle cx="4" cy="8" r="2"/><circle cx="12" cy="12" r="2"/><path d="M5.8 7l4.4-2.2M5.8 9l4.4 2.2"/>'),
  paint:SVG('<path d="M8 1.8a6.2 6.2 0 1 0 0 12.4c.9 0 1.3-.6 1.3-1.2 0-.7-.6-1.2-.6-1.8 0-.6.5-1 1.1-1h1.3a3.1 3.1 0 0 0 3.1-3.1C14.2 4 11.4 1.8 8 1.8z"/><circle cx="5.2" cy="7" r=".9" fill="currentColor" stroke="none"/><circle cx="8" cy="5" r=".9" fill="currentColor" stroke="none"/>'),
  arrow:SVG('<path d="M3 8h10M9.2 4.2L13 8l-3.8 3.8"/>'),
  tick:SVG('<path d="M3.6 8.4l3 3 5.8-6.4" stroke-width="2"/>'),
  back:SVG('<path d="M13 8H3M6.8 4.2L3 8l3.8 3.8"/>'),
  google:'<svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true">'
    + '<path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.3-.2-1.9H9v3.5h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5z"/>'
    + '<path fill="#34A853" d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.3c-.8.6-1.9.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H.9v2.3A9 9 0 0 0 9 18z"/>'
    + '<path fill="#FBBC05" d="M3.9 10.6a5.4 5.4 0 0 1 0-3.4V4.9H.9a9 9 0 0 0 0 8.1l3-2.4z"/>'
    + '<path fill="#EA4335" d="M9 3.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6A9 9 0 0 0 .9 4.9l3 2.3C4.6 5.1 6.6 3.6 9 3.6z"/></svg>',
  branch:SVG('<circle cx="4.4" cy="3.6" r="1.8"/><circle cx="4.4" cy="12.4" r="1.8"/><circle cx="11.6" cy="8" r="1.8"/><path d="M4.4 5.4v5.2M6.2 3.6h2.2a1.2 1.2 0 0 1 1.2 1.2v1.4"/>'),
};

const TYPES = {
  short_text:{n:'Short answer',g:'Input',i:'text'},
  long_text:{n:'Long answer',g:'Input',i:'para'},
  choice:{n:'Multiple choice',g:'Input',i:'radio'},
  checkboxes:{n:'Checkboxes',g:'Input',i:'check'},
  dropdown:{n:'Dropdown',g:'Input',i:'chev'},
  number:{n:'Number',g:'Input',i:'hash'},
  email:{n:'Email',g:'Input',i:'at'},
  phone:{n:'Phone number',g:'Input',i:'phone'},
  url:{n:'Link',g:'Input',i:'link'},
  date:{n:'Date',g:'Input',i:'cal'},
  rating:{n:'Rating',g:'Input',i:'star'},
  scale:{n:'Linear scale',g:'Input',i:'scale'},
  file:{n:'File upload',g:'Input',i:'file'},
  h1:{n:'Heading 1',g:'Layout',i:'h1'},
  h2:{n:'Heading 2',g:'Layout',i:'h2'},
  text:{n:'Text',g:'Layout',i:'para'},
  divider:{n:'Divider',g:'Layout',i:'minus'},
  page:{n:'Page break',g:'Layout',i:'page'},
};
const INPUTS = Object.keys(TYPES).filter(t=>TYPES[t].g==='Input');
const isInput = t => TYPES[t] && TYPES[t].g==='Input';
const PH = {short_text:'Type your answer…',long_text:'Type your answer…',number:'0',email:'name@example.com',phone:'+81 90 1234 5678',url:'https://',date:'',file:''};

const ACCENTS = ['#1f4d52','#a85b14','#1b1f22','#2f6b4f','#28527a','#8a3324','#6d3f63','#8c5a3c'];
const FONTS = {sans:"var(--ui)",serif:"var(--serif)",mono:"var(--mono)"};
const FONT_NAMES = {sans:'Gothic', serif:'Mincho', mono:'Mono'};

function block(type, label, extra){
  const b = {id:uid('b'), type, label:label||'', required:false, placeholder:PH[type]||''};
  if(type==='choice'||type==='checkboxes'||type==='dropdown') b.options = [{id:uid('o'),text:''},{id:uid('o'),text:''}];
  if(type==='rating') b.max = 5;
  if(type==='scale'){ b.max = 10; b.left='Not likely'; b.right='Very likely'; }
  return Object.assign(b, extra||{});
}
/* Once forms cannot be listed, a form's id is the only thing between it and a
   stranger, so it is long and comes from the crypto RNG. 16 characters from a
   32-letter alphabet is 80 bits; Math.random() and seven characters was ~36.
   Existing forms keep their ids — changing one would break every link already
   sent. The alphabet drops 0/o and 1/l so a link read aloud survives. */
const ID_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';
function formId(){
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return 'f' + Array.from(b, x => ID_ALPHABET[x & 31]).join('');
}
function newForm(title, blocks, logic){
  return {id:formId(), title:title||'Untitled form', emoji:'', published:false, blocks:blocks||[block('short_text','')], logic:logic||[], hidden:[],
    theme:{accent:ACCENTS[0], font:'sans', align:'left', radius:10, bg:'auto', runner:'grid', submit:'Submit', thanks:'Thanks for filling this out.'},
    createdAt:Date.now(), updatedAt:Date.now()};
}
/* A form from markdown (src/markdown.js): the parser gives a spec without
   ids, and the form is built here with the same block() the editor uses, so
   it gets the same defaults as one made by hand. */
function formFromMarkdown(md){
  const spec = parseMarkdown(md);
  const blocks = spec.blocks.map(({options, ...rest}) => {
    const b = block(rest.type, rest.label, rest);
    if(options) b.options = options.map(text => ({id:uid('o'), text}));
    return b;
  });
  const f = newForm(spec.title, blocks);
  f.hidden = spec.hidden.map(name => ({id:uid('h'), name}));
  if(spec.runner) f.theme.runner = spec.runner;
  return {form:f, warnings:spec.warnings, spec};
}
/* An existing form rewritten from markdown: blocks named by {#id} keep their
   ids (and so their answers); see mergeForm in markdown.js. */
function editFromMarkdown(old, md){
  const {form: built, warnings, spec} = formFromMarkdown(md);
  const r = mergeForm(old, spec, built);
  return {form:r.form, removed:r.removed, warnings:warnings.concat(r.warnings)};
}
/* what the markdown panel says about the text so far, as it is typed */
function mdSummary(){
  if(!state.mdText.trim()) return `<p class="note">The form appears here as you type.</p>`;
  const s = parseMarkdown(state.mdText);
  const qs = s.blocks.filter(b=>isInput(b.type)).length;
  const pages = s.blocks.filter(b=>b.type==='page').length + 1;
  const bits = [`${qs} question${qs===1?'':'s'}`];
  if(pages > 1) bits.push(`${pages} pages`);
  if(s.hidden.length) bits.push(`hidden: ${s.hidden.map(esc).join(', ')}`);
  let warnings = s.warnings;
  const old = state.mdEdit && store.forms[state.mdEdit];
  if(old){
    // an edit also says what it would take away, and from how many answers
    const r = editFromMarkdown(old, state.mdText);
    const rows = store.rowsFor(old.id);
    // rows are only here once Responses has been opened; the count is always known
    const unknown = !rows.length && store.countFor(old.id) > 0;
    warnings = r.warnings.concat(r.removed.filter(b=>isInput(b.type)).map(b=>{
      const n = rows.filter(x=>{ const v = (x.answers||{})[b.id]; return v!==undefined && v!=='' && !(Array.isArray(v)&&!v.length); }).length;
      const tail = n ? `, which has ${n} answer${n===1?'':'s'} that will stop showing`
        : unknown ? '; any answers it has will stop showing' : '';
      return `removes "${(b.label||TYPES[b.type].n).split('\n')[0]}"${tail}`;
    }));
  }
  return `<p class="mdtitle">${esc(s.title)}</p><p class="note">${bits.join(' · ')}</p>
    ${warnings.length?`<ul class="mdwarn">${warnings.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}`;
}
const TEMPLATES = {
  contact:()=>newForm('Contact us',[
    block('text','Tell us what you need and we will get back within one business day.'),
    block('short_text','Your name',{required:true}),
    block('email','Email address',{required:true}),
    block('choice','What is this about?',{options:[{id:uid('o'),text:'Sales'},{id:uid('o'),text:'Support'},{id:uid('o'),text:'Partnership'},{id:uid('o'),text:'Something else'}]}),
    block('long_text','Your message',{required:true}),
  ]),
  rsvp:()=>{
    const yes = {id:uid('o'),text:'Yes, count me in'};
    const going = block('choice','Will you be there?',{required:true,options:[yes,{id:uid('o'),text:'No, can not make it'},{id:uid('o'),text:'Maybe'}]});
    const seats = block('number','How many seats do you need?');
    const diet = block('checkboxes','Dietary notes',{options:[{id:uid('o'),text:'Vegetarian'},{id:uid('o'),text:'Vegan'},{id:uid('o'),text:'No alcohol'},{id:uid('o'),text:'No restrictions'}]});
    return newForm('Event RSVP',[
      block('h2','Friday demo night'),
      block('text','Doors at 18:30, talks start at 19:00.'),
      block('short_text','Your name',{required:true}),
      going, seats, diet,
    ],[
      {id:uid('r'), when:going.id, op:'is', value:yes.id, do:'show', target:seats.id},
      {id:uid('r'), when:going.id, op:'is', value:yes.id, do:'show', target:diet.id},
    ]);
  },
  feedback:()=>newForm('Product feedback',[
    block('rating','How would you rate your experience?',{required:true,max:5}),
    block('scale','How likely are you to recommend us?',{max:10,left:'Not likely',right:'Very likely'}),
    block('long_text','What should we fix first?'),
    block('page',''),
    block('h2','One last thing'),
    block('email','Email, if you want a reply'),
  ]),
  job:()=>newForm('Job application',[
    block('h1','Frontend engineer'),
    block('text','Remote-friendly, Tokyo time zone. We read every application.'),
    block('short_text','Full name',{required:true}),
    block('email','Email',{required:true}),
    block('url','Portfolio or GitHub'),
    block('file','Resume'),
    block('page',''),
    block('long_text','Why this role?',{required:true}),
    block('choice','Earliest start',{options:[{id:uid('o'),text:'Immediately'},{id:uid('o'),text:'Within a month'},{id:uid('o'),text:'Later than that'}]}),
  ]),
};

/* ============================ store ============================ */
const LS = 'suisei.v1';
const CFG = window.SUISEI || {};
/* Microsoft's Fluent Emoji, MIT licensed, served from the repo at a pinned
   commit. Flat is the SVG style: a couple of KB each, so a grid of them is
   cheaper than one 3D png. */
/* The index is 1,595 entries and about 111 KB. Inlining it put that on every
   page, including one a respondent opens to answer a form and never sees a
   picker. It is its own file now, fetched the first time the picker opens and
   kept for the rest of the session. */
const EMOJI = {ref: CFG.emojiRef || 'main', count: CFG.emojiCount || 0, list: [], state: 'idle'};
async function loadEmoji(){
  if(EMOJI.state === 'ready' || EMOJI.state === 'loading') return;
  EMOJI.state = 'loading';
  try{
    const res = await fetch('emoji.json');
    if(!res.ok) throw new Error('HTTP ' + res.status);
    EMOJI.list = await res.json();
    EMOJI.state = 'ready';
  }catch(e){
    EMOJI.state = 'error';
  }
  if(state.panel === 'emoji'){
    const g = document.getElementById('emoji-grid');
    if(g) g.innerHTML = emojiGrid();
  }
}
const emojiUrl = p => 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@' + EMOJI.ref
  + '/assets/' + String(p).split('/').map(encodeURIComponent).join('/');
const emojiImg = (p, cls) => `<img class="${cls}" src="${emojiUrl(p)}" alt="" loading="lazy" decoding="async">`;
const sb = (CFG.url && CFG.key && window.supabase)
  ? window.supabase.createClient(CFG.url, CFG.key,
      {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true}})
  : null;

/* A submission is one shape in the page and another in the table. */
const rowToSub = r => ({id:r.id, formId:r.form_id, createdAt:new Date(r.created_at).getTime(),
                        answers:r.answers||{}, hidden:r.hidden||{}});

const store = {
  sb, user:null, ready:false, downloads:null, editor:false, offline:!sb, hasPublished:null, saveState:'idle',
  // forms is the workspace: yours, and local-only drafts. visiting holds a form
  // fetched because someone is filling it — never listed, never persisted.
  forms:{}, visiting:{}, subs:[], remote:[], counts:{}, onSubs:null, onSubsId:null, lastError:null,
  readLocal(){ try{ return JSON.parse(localStorage.getItem(LS)||'{}') }catch(e){ return {} } },
  writeLocal(){ try{ localStorage.setItem(LS, JSON.stringify({forms:this.forms, subs:this.subs.filter(s=>s.local)})) }catch(e){} },

  async boot(){
    const cached = this.readLocal();
    if(cached.forms) this.forms = cached.forms;
    if(cached.subs) this.subs = cached.subs;
    /* A link that names a form is a respondent arriving, and the URL says so
       with no fetch at all — so settle the view before the first paint. Left
       until the form had loaded, that first paint was the workspace: somebody
       else's forms and a button to write a new one, shown for as long as the
       session and the form took to come back. */
    const token = readLink().token;
    const wantedId = token.startsWith('form-') ? token.slice(5) : '';
    if(wantedId && !fromHash()) state.awaiting = wantedId;
    render();
    if(!sb){
      this.ready = true;
      // nothing here can fetch it, so a form not already on this device is gone
      if(state.awaiting){ state.missing = state.awaiting; state.awaiting = null; }
      render(); return;
    }
    try{
      const {data} = await sb.auth.getSession();
      this.user = data && data.session ? data.session.user : null;
    }catch(e){ this.user = null; }
    this.editor = !!this.user;
    sb.auth.onAuthStateChange((_evt, session) => {
      this.user = session ? session.user : null;
      this.editor = !!this.user;
      this.loadForms(); this.loadCounts(); render();
    });
    this.ready = true;
    await this.loadForms();
    await this.pruneVisits();
    this.loadCounts();
    if(wantedId) await this.loadForm(wantedId);
    render();
  },

  /* The workspace is yours alone: it asks only for forms you own. A form
     someone is filling is fetched one at a time by id instead, which is the
     only read a respondent ever needs. */
  async loadForms(){
    if(!sb || !this.user) return;
    // the published column arrives with a migration; until it is run the app
    // behaves as it did before rather than failing every read and write
    const cols = this.hasPublished === false ? 'id,doc,updated_at' : 'id,doc,updated_at,published';
    let {data, error} = await sb.from('forms').select(cols)
      .eq('owner', this.user.id).order('updated_at',{ascending:false});
    if(error && /published/.test(error.message||'')){
      this.hasPublished = false;
      ({data, error} = await sb.from('forms').select('id,doc,updated_at')
        .eq('owner', this.user.id).order('updated_at',{ascending:false}));
    } else if(!error && this.hasPublished === null){
      this.hasPublished = true;
    }
    if(error){ this.lastError = error.message; render(); return; }
    this.lastError = null;
    const seen = new Set();
    (data||[]).forEach(row => {
      const f = row.doc; if(!f || !f.id) return;
      seen.add(f.id);
      if('published' in row) f.published = !!row.published;
      if(f.id === state.formId && Date.now() < state.dirtyUntil) return;  // mid-edit
      this.forms[f.id] = f;
      delete this.visiting[f.id];          // yours: it belongs in the workspace
    });
    this.owned = seen;
    this.writeLocal();
  },

  /* A form someone was sent is fetched by id through get_form(), the only
     read the database allows a stranger once forms are link-only. Until the
     2026-11-02 migration has been run the function does not exist, so this
     falls back to reading the table — which is what lets the app ship first
     and the SQL follow, without breaking any link in between. */
  async fetchPublished(id){
    if(this.hasGetForm !== false){
      const {data, error} = await sb.rpc('get_form', {fid: id});
      if(!error){ this.hasGetForm = true; return data || []; }
      this.hasGetForm = false;
    }
    const {data} = await sb.from('forms').select('id,doc').eq('id', id).limit(1);
    return data || [];
  },
  async loadForm(id){
    if(!sb || !id || this.forms[id] || this.visiting[id]) return;
    const data = await this.fetchPublished(id);
    const doc = data && data[0] && data[0].doc;
    if(doc && doc.id){ this.visiting[doc.id] = doc; render(); }
    else { state.awaiting = null; state.missing = id; render(); }   // unpublished, or gone
  },

  /* Filling a form used to leave it in the workspace: the same bucket held
     both, and one writeLocal persisted the visit. Anything the server will
     hand us that is not ours was a visit, so drop it; a form the server does
     not have at all is a local-only draft and stays. */
  async pruneVisits(){
    if(!sb) return;
    const owned = this.owned || new Set();
    const ids = Object.keys(this.forms).filter(id => !owned.has(id));
    if(!ids.length) return;
    // one at a time: once forms are link-only there is no list to ask for, and
    // a device only ever carries a handful of these
    const visits = [];
    for(const id of ids){
      const rows = await this.fetchPublished(id);
      if(!rows.length) continue;
      visits.push(id);
      // on screen right now: keep it open as a visit, or the page drops to home
      if(id === state.formId && rows[0].doc) this.visiting[id] = rows[0].doc;
    }
    if(!visits.length) return;
    visits.forEach(id => { delete this.forms[id]; delete this.counts[id]; });
    this.writeLocal(); render();
  },

  async loadCounts(){
    if(!sb || !this.user) return;
    const {data, error} = await sb.from('submissions').select('form_id');
    if(error) return;                                   // only the owner may read these
    const c = {};
    (data||[]).forEach(r => { c[r.form_id] = (c[r.form_id]||0) + 1; });
    this.counts = c; render();
  },

  saveLabel(){
    if(!sb || !this.user) return 'this device';
    return {saving:'Saving…', saved:'Saved', error:'Not saved'}[this.saveState] || 'Saved';
  },
  // repaint one element rather than re-rendering: a save indicator that caused
  // a full render on every keystroke would be its own bug
  paintSave(){
    const el = document.getElementById('savestate');
    if(!el) return;
    el.textContent = this.saveLabel();
    el.className = 'pill' + (this.saveState === 'error' ? ' bad' : '');
  },
  saveForm(f, key){
    if(this.visiting[f.id]) return;      // someone else's form: not ours to keep or save
    undoStack.record(f, key);
    f.updatedAt = Date.now();
    this.forms[f.id] = f;
    this.writeLocal();
    if(sb && this.user){ this.saveState = 'saving'; this.paintSave(); }
    clearTimeout(this._t);
    this._t = setTimeout(async () => {
      if(!sb || !this.user) return;                     // signed out: this device only
      const doc = JSON.parse(JSON.stringify(f));
      const row = {id:f.id, owner:this.user.id, title:f.title||'Untitled form', doc};
      if(this.hasPublished !== false) row.published = !!f.published;
      let {error} = await sb.from('forms').upsert(row, {onConflict:'id'});
      if(error && /published/.test(error.message||'')){
        this.hasPublished = false;
        delete row.published;
        ({error} = await sb.from('forms').upsert(row, {onConflict:'id'}));
      }
      if(error){ this.lastError = error.message; this.saveState = 'error'; console.warn('save', error); this.paintSave(); render(); }
      else { this.saveState = 'saved'; this.paintSave(); if(this.lastError){ this.lastError = null; render(); } }
    }, 600);
  },

  async deleteForm(id){
    delete this.forms[id]; delete this.counts[id]; this.writeLocal();
    if(sb && this.user) await sb.from('forms').delete().eq('id', id);
  },

  async submit(rec){
    if(sb){
      const {error} = await sb.from('submissions')
        .insert({id:rec.id, form_id:rec.formId, answers:rec.answers, hidden:rec.hidden||{}});
      if(!error){ this.counts[rec.formId] = (this.counts[rec.formId]||0) + 1; this.bump(rec); return {ok:true}; }
      rec.local = true; this.subs.push(rec); this.writeLocal();
      return {ok:false, code:error.code, message:error.message};
    }
    rec.local = true; this.subs.push(rec); this.writeLocal();
    return {ok:true, offline:true};
  },

  bump(rec){ if(!this.remote.some(r=>r.id===rec.id)) this.remote.push(rec); },

  /* A response is the one thing here that undo does not cover: it belongs to
     whoever sent it, not to the editor's document. The database has allowed
     this since the 29 Oct migration — subs_delete_owner, plus delete granted
     to authenticated — so the only thing missing was asking. */
  async deleteSub(rec){
    if(!rec) return {ok:false};
    if(rec.local){
      this.subs = this.subs.filter(s => s.id !== rec.id);
      this.writeLocal();
    } else {
      if(!sb || !this.user) return {ok:false, message:'Sign in to remove a response'};
      const {error} = await sb.from('submissions').delete().eq('id', rec.id);
      if(error){ this.lastError = error.message; return {ok:false, message:error.message}; }
      this.remote = this.remote.filter(r => r.id !== rec.id);
      const n = this.counts[rec.formId];
      if(n !== undefined) this.counts[rec.formId] = Math.max(0, n - 1);
    }
    if(this.onSubs && this.onSubsId === rec.formId) this.onSubs(this.rowsFor(rec.formId));
    render();
    return {ok:true};
  },
  rowsFor(formId){
    const seen = new Set();
    return this.remote.concat(this.subs).filter(r => r.formId===formId && !seen.has(r.id) && seen.add(r.id));
  },
  async watchSubs(formId, cb){
    this.onSubs = cb; this.onSubsId = formId;
    cb(this.rowsFor(formId));
    if(!sb || !this.user) return;
    const {data, error} = await sb.from('submissions')
      .select('id,form_id,answers,hidden,created_at').eq('form_id', formId)
      .order('created_at',{ascending:false}).limit(500);
    if(error){ this.lastError = error.message; render(); return; }
    this.remote = (data||[]).map(rowToSub);
    if(this.onSubs && this.onSubsId===formId) this.onSubs(this.rowsFor(formId));
    render();
  },
  stopWatch(){ this.onSubs = null; },
  countFor(id){
    const n = this.counts[id];
    return (n === undefined ? 0 : n) + this.subs.filter(s => s.formId===id).length;
  },

  async signIn(){
    if(!sb) return {ok:false, message:'No Supabase project configured'};
    const {error} = await sb.auth.signInWithOAuth({provider:'google',
      options:{redirectTo: location.origin + location.pathname}});
    // on success the browser leaves for Google and comes back signed in
    return error ? {ok:false, message:error.message} : {ok:true};
  },
  async signOut(){ if(sb) await sb.auth.signOut(); this.counts = {}; this.remote = []; this.tokens = null; render(); },

  /* Agent tokens (supabase/functions/agent). The token is made here, shown
     once, and only its SHA-256 goes to the table, so neither the table nor
     this page can show it again. */
  tokens:null,
  async loadTokens(){
    if(!sb || !this.user) return;
    const {data, error} = await sb.from('api_tokens').select('id,name,created_at,last_used_at')
      .order('created_at',{ascending:false});
    if(error){ this.lastError = error.message; this.tokens = []; }
    else this.tokens = data || [];
    render();
  },
  async makeToken(){
    // 32 letters from a 32-letter alphabet: 160 bits
    const bytes = new Uint8Array(32); crypto.getRandomValues(bytes);
    const token = 'suisei_' + Array.from(bytes, x => ID_ALPHABET[x & 31]).join('');
    const name = 'Agent ' + new Date().toISOString().slice(0, 10);
    const {error} = await sb.from('api_tokens').insert({name, hash: await sha256Hex(token)});
    if(error) return {ok:false, message:error.message};
    await this.loadTokens();
    return {ok:true, token};
  },
  async revokeToken(id){
    const {error} = await sb.from('api_tokens').delete().eq('id', id);
    if(error) toast(error.message);
    await this.loadTokens();
  },
};
async function sha256Hex(text){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2,'0')).join('');
}
const agentBase = () => CFG.url ? CFG.url.replace(/\/$/, '') + '/functions/v1/agent' : '';
/* what "Copy setup for an agent" hands over: everything a model needs to
   make a form on its own, the token included, since this is the one moment
   the page still knows it */
function agentSetup(token){
  const base = agentBase();
  return `You can make, edit and read forms in Suisei, a form app, through its API.

Base URL: ${base}
Header on every call: Authorization: Bearer ${token}

Make a form: POST ${base}/forms with the markdown below as the body (Content-Type: text/markdown).
It is published at once; send JSON {"markdown": "...", "draft": true} to keep it a draft.
The reply has form_url (send this to people; add &name=value to fill a hidden field),
results_url (Zach opens it to read responses), and warnings about lines that were skipped or changed.
List forms: GET ${base}/forms
One form as markdown: GET ${base}/forms/<id>
Edit a form: PUT ${base}/forms/<id> with that markdown, changed, keeping every {#id} marker on its line.
JSON {"published": false} takes it offline. Removing a question that has answers is refused (409)
unless you send {"markdown": "...", "force": true}; ask Zach before forcing.
Responses: GET ${base}/forms/<id>/responses
GET ${base} returns this help.

${MARKDOWN_GUIDE}`;
}

/* ============================ app state ============================ */
const state = {view:'home', formId:null, sel:null, focus:null, menu:null, panel:null,
  dirtyUntil:0, page:0, step:0, hist:[], answers:{}, bad:{}, done:false, rows:null, confirmDel:null, confirmSub:null, openSub:null,
  hidden:{}, testHidden:{}, emojiQ:'', missing:null, awaiting:null, runner:null, mdText:'', mdEdit:null, newToken:null, confirmToken:null};
// a form is either yours or one you are visiting; everything that resolves an
// id must go through here, or a respondent's link lands on an empty workspace
const formById = id => store.forms[id] || store.visiting[id];
const form = () => formById(state.formId);
/* Everything in store.forms is the workspace: yours, or a draft that lives on
   this device only. A form you are visiting is someone else's, and the editor,
   the responses and the share panel are all theirs with it. Without this the
   bar offered Unpublish to a stranger and then told them it had worked. */
const canEdit = f => !!f && !store.visiting[f.id];

/* Undo.

   Every change to a form goes through store.saveForm, so this only has to
   watch one function — but that function runs on every keystroke, and a
   snapshot per call would give one undo step per character. So: typing in the
   same place within the window extends the step already in progress, and
   anything else (a block added, an option deleted, a theme change) starts a
   new one. The call sites pass a key for the first kind and nothing for the
   second.

   base holds the document as it stood after the most recent change, which is
   what makes this work from inside saveForm: by the time saveForm runs the
   object has already been mutated, so when a new step begins, base is the
   state it began from. That has to stay true through a burst of typing too —
   base used to stop moving at a burst's first keystroke, so an edit after the
   burst pushed that stale copy, and one undo lost everything typed after the
   first letter. */
const UNDO_COALESCE = 600, UNDO_LIMIT = 80;
const undoStack = {
  id:null, past:[], future:[], base:null, lastKey:null, lastAt:0, applying:false,
  reset(f){
    this.id = f ? f.id : null;
    this.past = []; this.future = [];
    this.base = f ? JSON.stringify(f) : null;
    this.lastKey = null; this.lastAt = 0;
  },
  record(f, key){
    if(this.applying) return;
    if(this.id !== f.id){ this.reset(f); return; }
    const now = Date.now();
    const extend = key && key === this.lastKey && (now - this.lastAt) < UNDO_COALESCE;
    this.lastKey = key || null; this.lastAt = now;
    // the burst goes on, so no new step — but keep base level with it
    if(extend){ this.base = JSON.stringify(f); return; }
    if(this.base !== null){
      this.past.push(this.base);
      if(this.past.length > UNDO_LIMIT) this.past.shift();
    }
    this.base = JSON.stringify(f);
    this.future.length = 0;            // editing after an undo forks the timeline
  },
  step(from, to){
    const f = form();
    if(!f || !from.length) return false;
    to.push(JSON.stringify(f));
    const doc = JSON.parse(from.pop());
    this.base = JSON.stringify(doc);
    this.lastKey = null;
    this.applying = true;              // restoring is not itself an edit
    store.forms[doc.id] = doc;
    store.saveForm(doc);
    this.applying = false;
    if(!doc.blocks.some(b => b.id === state.sel)) state.sel = null;
    render();
    return true;
  },
  undo(){ return this.step(this.past, this.future); },
  redo(){ return this.step(this.future, this.past); },
};
const bar = document.getElementById('bar');
const stage = document.getElementById('stage');
const layer = document.getElementById('layer');

function toast(msg){
  const t = document.createElement('div'); t.className='toast'; t.textContent = msg;
  layer.appendChild(t); setTimeout(()=>t.remove(), 2600);
}
function go(view, id){
  state.missing = null;
  if((view==='build' || view==='responses') && !canEdit(formById(id===undefined ? state.formId : id))) view = 'fill';
  if(id!==undefined && id!==state.formId){ state.testHidden = {}; state.runner = null; }
  state.view = view; if(id!==undefined) state.formId = id;
  state.sel = null; state.menu = null; state.panel = null; state.confirmDel = null; state.confirmSub = null; state.openSub = null;
  if(view==='fill'){ state.page=0; state.step=0; state.hist=[]; state.answers={}; state.bad={}; state.done=false; }
  if(view==='responses'){ state.rows = null; store.watchSubs(state.formId, rows=>{ state.rows = rows; if(state.view==='responses') render(); }); }
  else store.stopWatch();
  if(view==='fill' && state.formId){
    const want = 'form-' + state.formId;
    if(readLink().token !== want){
      if(STANDALONE) swapUrl('?form=' + state.formId); else location.hash = want;
    }
    state.hidden = hiddenValues(form());
  } else if(location.hash || location.search){
    if(!swapUrl(location.pathname) && location.hash) location.hash = '';
  }
  render();
}
function swapUrl(to){
  try{ if(window.history.replaceState){ window.history.replaceState(null, '', to); return true; } }catch(e){}
  return false;
}
function pagesOf(f){
  const out = [[]];
  f.blocks.forEach(b=>{ if(b.type==='page') out.push([]); else out[out.length-1].push(b); });
  return out.filter((p,i)=> p.length || i===0);
}
function themeVars(f){
  const t = f.theme;
  return `--f-accent:${t.accent};--f-r:${Math.min(Number(t.radius)||0,16)}px;--f-font:${FONTS[t.font]||FONTS.sans}`;
}

/* ---------- conditional logic ---------- */
const OPS = {
  // 'is' and 'is_not' keep their stored values, so rules written before groups
  // existed still mean what they meant; only the wording admits that a choice
  // condition can now hold several options
  pick:[['is','is any of'],['is_not','is none of'],['empty','is empty'],['not_empty','is answered']],
  num:[['is','is'],['is_not','is not'],['gt','is more than'],['lt','is less than'],['empty','is empty'],['not_empty','is answered']],
  text:[['is','is'],['is_not','is not'],['contains','contains'],['empty','is empty'],['not_empty','is answered']],
};
const DOS = [['jump','jump to'],['show','show'],['hide','hide'],['submit','submit the form']];
function opKind(t){
  if(t==='choice'||t==='dropdown'||t==='checkboxes') return 'pick';
  if(t==='rating'||t==='scale'||t==='number') return 'num';
  return 'text';
}
function rules(f){ return f.logic || (f.logic = []); }

/* ---------- condition trees ----------

   A rule used to be flat: one when/op/value, one action. It now carries a
   group — {match:'all'|'any', conds:[…]} — and a group's children are either
   conditions or further groups, which is what makes AND inside OR possible.

   Rules saved before this still exist, in this browser and in forms already
   published, so nothing migrates on load: condsOf() presents a flat rule as a
   one-condition group, and upgrade() rewrites it for real the first time
   somebody edits it. Reading never mutates; editing does. */
const isGroup = n => !!n && Array.isArray(n.conds);
const matchOf = n => (n && n.match === 'any') ? 'any' : 'all';

function condsOf(r){
  if(Array.isArray(r.conds)) return r.conds;
  // a view of the old shape — a fresh array, so callers must upgrade to write
  return [{id: r.id + '-c', when: r.when, op: r.op, value: r.value}];
}
function upgrade(r){
  if(!Array.isArray(r.conds)){
    r.conds = condsOf(r);
    r.match = matchOf(r);
    delete r.when; delete r.op; delete r.value;
  }
  return r;
}
function walkConds(nodes, fn){
  (nodes||[]).forEach(n => { fn(n); if(isGroup(n)) walkConds(n.conds, fn); });
}
function nodeById(r, id){
  let hit = null;
  walkConds(condsOf(r), n => { if(n.id === id) hit = n; });
  return hit;
}
/* A group whose last condition was deleted still evaluates: empty under 'any'
   it is merely false, but under 'all' it would quietly falsify the whole rule.
   So an empty group never survives an edit. */
function pruneEmpty(r){
  const rec = arr => {
    for(let i = arr.length - 1; i >= 0; i--){
      const n = arr[i];
      if(isGroup(n)){ rec(n.conds); if(!n.conds.length) arr.splice(i, 1); }
    }
  };
  rec(r.conds);
  return r.conds.length > 0;
}
function dropNode(r, id){
  const rec = arr => {
    const i = (arr||[]).findIndex(n => n.id === id);
    if(i >= 0){ arr.splice(i, 1); return true; }
    return (arr||[]).some(n => isGroup(n) && rec(n.conds));
  };
  return rec(r.conds);
}
/* every question a rule looks at, however deep — jumping and deleting both
   need to know, and neither can read r.when any more */
function whensOf(r){
  const out = [];
  walkConds(condsOf(r), n => { if(!isGroup(n)) out.push(String(n.when || '')); });
  return out;
}
function dropWhen(r, blockId){
  upgrade(r);
  const rec = arr => {
    for(let i = arr.length - 1; i >= 0; i--){
      const n = arr[i];
      if(isGroup(n)){ rec(n.conds); if(!n.conds.length) arr.splice(i, 1); }
      else if(n.when === blockId) arr.splice(i, 1);
    }
  };
  rec(r.conds);
  return r.conds.length > 0;          // false means the rule has nothing left
}
function fields(f){ return f.hidden || (f.hidden = []); }
const HIDDEN_PREFIX = 'hidden:';
function whenOf(r, f, answers){
  const w = String(r.when||'');
  if(w.startsWith(HIDDEN_PREFIX)) return {kind:'text', v:(state.hidden||{})[w.slice(HIDDEN_PREFIX.length)]};
  const b = f.blocks.find(x=>x.id===r.when);
  return b ? {kind:opKind(b.type), v:answers[b.id], b} : null;
}
function condTrue(c, f, answers){
  const w = whenOf(c, f, answers); if(!w) return false;
  const v = w.v;
  const has = !(v===undefined || v===null || v==='' || (Array.isArray(v) && !v.length));
  if(c.op==='empty') return !has;
  if(c.op==='not_empty') return has;
  if(!has) return false;
  const kind = w.kind;
  if(kind==='pick'){
    // both sides may be lists now: checkboxes answer with several, and the
    // condition may name several. 'is' means any overlap, 'is not' means none.
    const want = Array.isArray(c.value) ? c.value : [c.value];
    const got  = Array.isArray(v) ? v : [v];
    const hit = want.some(x => got.includes(x));
    return c.op==='is_not' ? !hit : hit;
  }
  if(kind==='num'){
    const n = Number(v), m = Number(c.value);
    if(Number.isNaN(m)) return false;
    if(c.op==='gt') return n > m;
    if(c.op==='lt') return n < m;
    return c.op==='is_not' ? n !== m : n === m;
  }
  const s = String(v).toLowerCase(), q = String(c.value==null?'':c.value).toLowerCase();
  if(c.op==='contains') return s.includes(q);
  return c.op==='is_not' ? s !== q : s === q;
}
function groupTrue(nodes, match, f, answers){
  const kids = nodes || [];
  if(!kids.length) return false;          // an empty group fires nothing
  const one = n => isGroup(n) ? groupTrue(n.conds, matchOf(n), f, answers) : condTrue(n, f, answers);
  return match === 'any' ? kids.some(one) : kids.every(one);
}
function truthy(r, f, answers){
  return groupTrue(condsOf(r), matchOf(r), f, answers);
}
function visible(b, f, answers){
  const rs = rules(f).filter(r=>r.target===b.id && (r.do==='show' || r.do==='hide'));
  if(!rs.length) return true;
  if(rs.some(r=>r.do==='hide' && truthy(r,f,answers))) return false;
  const shows = rs.filter(r=>r.do==='show');
  return shows.length ? shows.some(r=>truthy(r,f,answers)) : true;
}
function jumpFrom(pageBlocks, f, answers){
  const ids = new Set(pageBlocks.map(b=>b.id));
  return rules(f).find(r=>(r.do==='jump'||r.do==='submit')
    && whensOf(r).some(w => ids.has(w) || w.startsWith(HIDDEN_PREFIX))
    && truthy(r,f,answers)) || null;
}

/* ---------- hidden fields ----------
   The artifact viewer hands the page a plain #anchor only — a real query
   string never arrives — so values ride in the fragment as ~key.value,
   restricted to the characters the host passes through. */
const SAFE = /[^A-Za-z0-9._~-]+/g;
const safe = s => String(s==null?'':s).trim().replace(/\s+/g,'-').replace(SAFE,'');
const fieldName = s => String(s||'').trim().replace(/\s+/g,'_').replace(SAFE,'').slice(0,40);
/* Hosted as a plain page (a repo, a static host) the whole URL arrives intact,
   so links are ordinary query strings. Inside the artifact viewer only the
   fragment survives, hence the ~name.value form. */
const STANDALONE = !(window.claude && window.claude.use);
function linkFor(f, values){
  const base = location.origin + location.pathname;
  if(STANDALONE){
    const q = new URLSearchParams();
    q.set('form', f.id);
    fields(f).forEach(h=>{ const v = (values||{})[h.name]; if(v) q.set(h.name, String(v).trim()); });
    return base + '?' + q.toString();
  }
  return base + '#form-' + f.id + fields(f).map(h=>{
    const v = safe((values||{})[h.name]);
    return v ? '~' + h.name + '.' + v : '';
  }).join('');
}
function readLink(){
  const out = {token:'', values:{}};
  const parts = (location.hash||'').replace(/^#/,'').split('~');
  out.token = parts[0];
  parts.slice(1).forEach(p=>{
    const i = p.indexOf('.');
    if(i > 0) out.values[p.slice(0,i)] = p.slice(i+1);
  });
  try{
    const q = new URLSearchParams(location.search);
    const qf = q.get('form');
    if(qf && !out.token) out.token = 'form-' + qf;
    q.forEach((v,k)=>{ if(k!=='form' && !(k in out.values)) out.values[k] = v; });
  }catch(e){}
  return out;
}
function hiddenValues(f){
  const link = readLink();
  const out = {};
  fields(f).forEach(h=>{
    const v = (state.testHidden||{})[h.name] != null && (state.testHidden||{})[h.name] !== ''
      ? state.testHidden[h.name] : link.values[h.name];
    if(v !== undefined && v !== '') out[h.name] = String(v);
  });
  return out;
}
function pageOfBlock(f, id){
  let p = 0;
  for(const b of f.blocks){ if(b.type==='page'){ p++; continue; } if(b.id===id) return p; }
  return p;
}
function liveBlocks(pageBlocks, f){ return pageBlocks.filter(b=>visible(b,f,state.answers)); }

/* ---------- answer piping ----------
   A question gets a short, stable ref the first time it is referenced, so
   renaming the question later does not break the reference. "@name" in any
   later label is replaced by that answer while the form is being filled. */
const slug = s => String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,24);
function ensureRef(b, f){
  if(b.ref) return b.ref;
  const base = slug(b.label) || b.type.replace(/_/g,'');
  const taken = new Set(f.blocks.filter(x=>x.ref).map(x=>x.ref));
  let r = base, n = 2;
  while(taken.has(r)) r = base + (n++);
  b.ref = r;
  return r;
}
function pipe(text, f){
  if(!text || String(text).indexOf('@') < 0) return text || '';
  return String(text).replace(/@([a-z0-9_]+)/gi, (whole, ref) => {
    const b = (f.blocks||[]).find(x => x.ref === ref);
    if(!b) return whole;                       // not a reference; leave it alone
    const v = state.answers[b.id];
    if(v===undefined || v===null || v==='' || (Array.isArray(v) && !v.length)) return '';
    return cellText(b, {answers: state.answers});
  }).replace(/[ 	]{2,}/g,' ').trim();
}

/* ---------- the one-question runner ----------
   Both runners read the same block list. Layout blocks ride along with the
   question that follows them, so a heading never gets a screen of its own. */
function stepsOf(f){
  const out = []; let lead = [];
  f.blocks.forEach(b => {
    if(b.type === 'page') return;
    if(!visible(b, f, state.answers)) return;
    if(isInput(b.type)){ out.push({lead, q:b}); lead = []; }
    else lead.push(b);
  });
  if(lead.length) out.push({lead, q:null});
  return out.length ? out : [{lead:[], q:null}];
}
function stepForPage(f, steps, page){
  const i = steps.findIndex(s => s.q && pageOfBlock(f, s.q.id) === page);
  return i < 0 ? steps.length - 1 : i;
}
function validateOne(b){
  state.bad = {};
  if(!b || !b.required) return true;
  const v = state.answers[b.id];
  const empty = v===undefined || v===null || v==='' || (Array.isArray(v) && !v.length);
  if(empty) state.bad[b.id] = 'This question needs an answer.';
  else if(b.type==='email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) state.bad[b.id] = 'Check the email address.';
  return !state.bad[b.id];
}
/* The respondent can switch runners mid-form (state.runner), so which one is
   showing is never the form's setting alone. Reading theme.runner here once left
   OK doing nothing for anyone who had switched to one at a time. */
const isStepped = f => (state.runner || f.theme.runner) === 'step';
function advanceStep(){
  const f = form(), steps = stepsOf(f);
  const cur = steps[Math.min(state.step, steps.length-1)];
  if(cur.q && !validateOne(cur.q)){ render(); return; }
  const here = cur.q ? cur.q.id : null;
  const r = rules(f).find(x => (x.do==='jump' || x.do==='submit')
    && (x.when === here || String(x.when).startsWith(HIDDEN_PREFIX))
    && truthy(x, f, state.answers));
  if(r && r.do === 'submit'){ send(); return; }
  // "jump to page 3" in this runner means its first question
  let next = r ? stepForPage(f, steps, Number(r.page)||0) : state.step + 1;
  if(r && next === state.step) next = state.step + 1;
  if(next > steps.length - 1){ send(); return; }
  state.hist.push(state.step); state.step = next;
  window.scrollTo({top:0, behavior:'smooth'});
  render();
  const field = document.querySelector('.q input.fi, .q textarea.fi');
  if(field) field.focus();
}


function accountBit(){
  if(!store.ready) return `<span class="pill">loading…</span>`;
  if(!store.sb) return `<span class="pill" title="No Supabase project configured">this device</span>`;
  if(!store.user) return `<button class="btn" data-act="account">${I.at}Sign in</button>`;
  return `<button class="btn" data-act="account" title="${esc(store.user.email||'')}"><span class="pill live">signed in</span></button>`;
}

/* The editor rebuilds its markup on every structural change, so the caret and
   the scroll position have to be carried across by hand. This does not make the
   rebuild cheap; it makes it invisible. */
function snapshotFocus(){
  const el = document.activeElement;
  const snap = {scroll: window.scrollY};
  if(el && el !== document.body && (el.dataset.block || el.id)){
    snap.block = el.dataset.block; snap.field = el.dataset.field; snap.opt = el.dataset.opt;
    snap.id = el.id;
    try{ snap.start = el.selectionStart; snap.end = el.selectionEnd; }catch(e){}
  }
  return snap;
}
function restoreFocus(snap){
  if(!snap) return;
  if(!state.focus && (snap.block || snap.id)){
    const sel = snap.block
      ? (snap.opt ? `[data-block="${snap.block}"][data-opt="${snap.opt}"]`
                  : `[data-block="${snap.block}"][data-field="${snap.field}"]`)
      : null;
    const el = sel ? document.querySelector(sel) : document.getElementById(snap.id);
    if(el && el !== document.activeElement){
      el.focus();
      if(snap.start != null){ try{ el.setSelectionRange(snap.start, snap.end); }catch(e){} }
    }
  }
  if(Math.abs(window.scrollY - snap.scroll) > 1) window.scrollTo(0, snap.scroll);
}

/* ============================ render: shell ============================ */
function render(){
  // the form a link named has arrived, whichever read brought it: open it
  if(state.awaiting && formById(state.awaiting)){ state.awaiting = null; fromHash(); }
  const f = form();
  // a link naming a form this visitor cannot see says so, rather than
  // dropping them on a workspace that is not theirs
  if(state.missing && !formById(state.missing)){
    bar.innerHTML = renderBar(); stage.innerHTML = renderMissing();
    layer.querySelectorAll('.panel,.scrim,.subsheet').forEach(n=>n.remove());
    return;
  }
  // the URL named a form that has not arrived yet: hold here, rather than
  // paint the workspace at somebody who came to answer it
  if(state.awaiting){
    bar.innerHTML = renderBar(); stage.innerHTML = renderLoading();
    layer.querySelectorAll('.panel,.scrim,.subsheet').forEach(n=>n.remove());
    return;
  }
  if(state.view!=='home' && !f && store.ready){ state.view='home'; state.formId=null; }
  // a link, a back button or an old hash can all ask for the editor
  if((state.view==='build' || state.view==='responses') && f && !canEdit(f)) state.view = 'fill';
  const snap = snapshotFocus();
  bar.innerHTML = renderBar();
  stage.innerHTML =
    state.view==='home' ? renderHome() :
    state.view==='build' ? renderBuild() :
    state.view==='fill' ? renderFill() :
    state.view==='responses' ? renderResponses() : '';
  layer.querySelectorAll('.panel,.scrim,.subsheet').forEach(n=>n.remove());
  if(state.panel) renderPanel();
  if(state.openSub && state.view==='responses') renderSub();
  const directed = !!state.focus;      // read it before afterBuild() clears it
  if(state.view==='build') afterBuild();
  restoreFocus(directed ? null : snap);
}
function renderLoading(){
  return `<div class="wrap"><div class="empty" style="margin-top:var(--sp-8)">Loading the form…</div></div>`;
}
function renderMissing(){
  return `<div class="wrap"><div class="empty" style="margin-top:var(--sp-8)">
    <strong>This form is not available</strong>
    It may be a draft, or the link may be wrong. If you were sent it, ask whoever
    shared it to publish the form.</div></div>`;
}
function renderBar(){
  const f = form();
  // waiting on a form: the wordmark alone, never the workspace's account tools
  if(state.awaiting && !f) return `<a class="mark" href="index.html" title="What is Suisei?"><i>水</i>Suisei</a><div class="crumb"></div><div class="tools"></div>`;
  if(state.view==='home' || !f){
    return `<button class="mark" data-act="home" title="Your forms"><i>水</i>Suisei</button><div class="crumb"></div>
      <div class="tools">${accountBit()}</div>`;
  }
  const tabs = `<div class="seg hide-sm">
      <button data-act="tab" data-v="build" aria-selected="${state.view==='build'}">Build</button>
      <button data-act="tab" data-v="responses" aria-selected="${state.view==='responses'}">Responses</button>
    </div>`;
  if(state.view==='fill'){
    return `<a class="mark" href="index.html" title="What is Suisei?"><i>水</i>Suisei</a><div class="crumb"><span class="sep">/</span><span>${esc(f.title)}</span></div>
      <div class="tools">${canEdit(f)
        ? `<button class="btn" data-act="exit-fill">${I.back}<span class="hide-sm">Back to editor</span></button>`
        : accountBit()}</div>`;
  }
  return `<button class="mark" data-act="home" title="Your forms"><i>水</i>Suisei</button>
    <div class="crumb"><span class="sep">/</span>${f.emoji?emojiImg(f.emoji,"crumbicon"):""}<input id="ftitle-bar" value="${esc(f.title)}" ${state.view==='responses'?'readonly ':'data-bind="title" '}aria-label="Form name"></div>
    ${tabs}
    <div class="tools">
      <span class="pill" id="savestate">${store.saveLabel()}</span>
      ${accountBit()}
      <button class="btn" data-act="customize" title="Customize">${I.paint}<span class="hide-sm">Customize</span></button>
      <button class="btn" data-act="preview">${I.eye}<span class="hide-sm">Preview</span></button>
      <button class="btn primary" data-act="share">${I.share}Share</button>
    </div>`;
}

/* ============================ render: home ============================ */
function renderHome(){
  const list = Object.values(store.forms).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  const cards = list.map(f=>{
    const n = store.countFor(f.id);
    const qs = f.blocks.filter(b=>isInput(b.type)).length;
    const pages = pagesOf(f).length;
    return `<div class="card">
      <div class="row">
        <h3 data-act="open" data-id="${f.id}" style="cursor:pointer;flex:1;min-width:0">${f.emoji?emojiImg(f.emoji,"cardicon"):""}${esc(f.title)}</h3>
        <button class="x" data-act="del-form" data-id="${f.id}">${state.confirmDel===f.id?'Delete?':'Remove'}</button>
      </div>
      <div class="strip"><i style="width:${Math.min(100, n*8)}%;background:${f.theme.accent}"></i></div>
      <div class="meta"><span>${n} response${n===1?'':'s'}</span><span>·</span><span>${qs} question${qs===1?'':'s'}</span>${pages>1?`<span>·</span><span>${pages} pages</span>`:''}</div>
      <div class="row" style="margin-top:2px">
        <button class="btn" style="padding:4px 8px" data-act="open" data-id="${f.id}">Edit</button>
        <button class="btn" style="padding:4px 8px" data-act="open-subs" data-id="${f.id}">Responses</button>
        <button class="btn" style="padding:4px 8px" data-act="open-fill" data-id="${f.id}">Open form</button>
      </div>
    </div>`;
  }).join('');
  const empty = `<div class="empty"><strong>No forms yet</strong>Start blank and press <code>/</code> to drop in a question, or pick a template.</div>`;
  return `<div class="wrap">
    <div class="lede">
      <div><h1>My workspace</h1><p>Write a form the way you write a document. Every block is a question.</p></div>
      <button class="btn primary" data-act="new" data-t="blank">${I.plus}New form</button>
    </div>
    ${list.length?`<div class="grid">${cards}</div>`:empty}
    <div class="tpl">
      <span class="btn" style="padding:7px 0;color:var(--faint)">Start from</span>
      <button data-act="new" data-t="contact">${I.at} Contact form</button>
      <button data-act="new" data-t="rsvp">${I.cal} Event RSVP</button>
      <button data-act="new" data-t="feedback">${I.star} Product feedback</button>
      <button data-act="new" data-t="job">${I.file} Job application</button>
      <button data-act="md-open">${I.para} From markdown</button>
    </div>
  </div>`;
}

/* ============================ render: builder ============================ */
function renderBuild(){
  const f = form();
  const pages = [];
  let page = 1;
  const body = f.blocks.map((b,i)=>{
    let shell;
    if(b.type==='page'){ page++; shell = blockShell(b, i, `<div class="pagebreak">Page ${page}</div>`); }
    else if(b.type==='divider') shell = blockShell(b, i, `<div class="rule"></div>`);
    else {
      const req = b.required ? `<span class="req" title="Required">*</span>` : '';
      const label = `<div style="display:flex;align-items:flex-start"><textarea class="lbl" rows="1" data-block="${b.id}" data-field="label"
          placeholder="${isInput(b.type)?'Ask a question…':(b.type==='text'?"Write text, or press '/' for a block":'Heading')}">${esc(b.label)}</textarea>${req}</div>`;
      shell = blockShell(b, i, label + (isInput(b.type)?`<div class="field">${fieldPreview(b)}</div>`:''));
    }
    // a rule hangs under the first question it looks at; a grouped rule has no
    // r.when of its own, so ask the tree
    return shell + rules(f).filter(r=>whensOf(r)[0]===b.id).map(r=>ruleCard(r,f)).join('');
  }).join('');
  return `<div class="canvasform" data-bg="${f.theme.bg}" data-align="${f.theme.align}" style="${themeVars(f)}">
    <div class="col">
      <button class="formicon" data-act="emoji" title="${f.emoji?'Change the icon':'Add an icon'}">${
        f.emoji ? emojiImg(f.emoji,'') : '<span class="addicon">+ Icon</span>'}</button>
      <textarea class="ftitle" rows="1" data-bind="title" placeholder="Form title">${esc(f.title)}</textarea>
      <div class="blocks" id="blocks">${body}</div>
      <button class="addopt" style="margin-top:14px" data-act="add-block" data-at="${f.blocks.length}">+ Add a block</button>
      ${fields(f).length?`<div class="hfrow"><span class="lg">Hidden fields</span>${fields(f).map(h=>`<code>@${esc(h.name)}</code>`).join('')}<button data-act="share">Edit</button></div>`:''}
    </div>
  </div>`;
}
function blockShell(b, i, inner){
  const sel = state.sel===b.id;
  const t = TYPES[b.type];
  const toolbar = sel ? `<div class="toolbar">
      <button data-act="type-menu" data-id="${b.id}">${I[t.i]}${t.n}</button>
      ${isInput(b.type)?`<div class="div"></div><button data-act="req" data-id="${b.id}" class="${b.required?'on':''}">Required</button>
      <button data-act="add-logic" data-id="${b.id}" title="Add a rule">${I.branch}Logic</button>`:''}
      <div class="div"></div>
      <button data-act="del-block" data-id="${b.id}" title="Delete">${I.trash}</button>
    </div>` : '';
  return `<div class="blk${sel?' sel':''}" data-id="${b.id}" data-type="${b.type}" data-i="${i}">
    ${toolbar}
    <div class="gutter">
      <button data-act="add-block" data-at="${i+1}" title="Insert below">${I.plus}</button>
      <button class="grip" data-id="${b.id}" title="Drag to move">${I.grip}</button>
    </div>
    ${inner}
  </div>`;
}
function shortLabel(b){
  const s = (b.label||'').trim() || TYPES[b.type].n;
  return s.length>30 ? s.slice(0,29)+'…' : s;
}
function condRow(c, r, f){
  const isHid = String(c.when||'').startsWith(HIDDEN_PREFIX);
  const wb = isHid ? null : f.blocks.find(x=>x.id===c.when);
  const kind = isHid ? 'text' : (wb ? opKind(wb.type) : 'text');
  const sel = (k, opts, extra='') => `<select data-node="${c.id}" data-rule="${r.id}" data-k="${k}"${extra}>${opts}</select>`;
  const needsValue = c.op!=='empty' && c.op!=='not_empty';

  let val = '';
  if(needsValue && kind==='pick' && wb){
    /* chips plus a short "add" list, rather than a multiple <select>: a
       multi-select inline is a scrolling box that hides what is chosen, and
       what matters here is seeing the set at a glance. */
    const chosen = Array.isArray(c.value) ? c.value : (c.value==null||c.value==='' ? [] : [c.value]);
    const opts = wb.options || [];
    const chips = chosen.map(id=>{
      const o = opts.find(x=>x.id===id);
      return `<span class="chip">${esc(o ? (o.text||'Untitled option') : 'Removed option')}<button data-act="cond-unpick" data-rule="${r.id}" data-node="${c.id}" data-v="${esc(id)}" title="Remove">×</button></span>`;
    }).join('');
    const left = opts.filter(o=>!chosen.includes(o.id));
    const add = left.length
      ? sel('add', `<option value="">${chosen.length?'or…':'Choose…'}</option>`
          + left.map(o=>`<option value="${o.id}">${esc(o.text||'Untitled option')}</option>`).join(''), ' class="addopt-sel"')
      : '';
    val = `<span class="chips-in">${chips}${add}</span>`;
  } else if(needsValue){
    val = `<input data-node="${c.id}" data-rule="${r.id}" data-k="value" value="${esc(c.value==null?'':c.value)}" placeholder="${kind==='num'?'0':'value'}" style="width:108px">`;
  }

  const when = sel('when',
    `<optgroup label="Questions">${f.blocks.filter(x=>isInput(x.type)).map(q=>`<option value="${q.id}"${q.id===c.when?' selected':''}>${esc(shortLabel(q))}</option>`).join('')}</optgroup>`
    + (fields(f).length?`<optgroup label="Hidden fields">${fields(f).map(h=>`<option value="${HIDDEN_PREFIX}${esc(h.name)}"${c.when===HIDDEN_PREFIX+h.name?' selected':''}>@${esc(h.name)}</option>`).join('')}</optgroup>`:''));
  const op = sel('op', OPS[kind].map(([v,n])=>`<option value="${v}"${c.op===v?' selected':''}>${n}</option>`).join(''));
  return `<div class="cond">${when}${op}${val}
    <button class="rm" data-act="del-node" data-rule="${r.id}" data-node="${c.id}" title="Remove this condition">×</button></div>`;
}

/* A group draws its children with the joiner down the left: the first row has
   none, the second carries the only editable all/any for the group, and the
   rest repeat it as plain text — one group, one joiner, stated once. */
function groupBody(g, r, f, depth){
  const kids = g.conds || [];
  const joiner = matchOf(g);
  const rows = kids.map((n, i) => {
    const lead = i === 0
      ? `<span class="lg join">When</span>`
      : i === 1
        ? `<select class="join" data-node="${g.id}" data-rule="${r.id}" data-k="match">
             <option value="all"${joiner==='all'?' selected':''}>and</option>
             <option value="any"${joiner==='any'?' selected':''}>or</option>
           </select>`
        : `<span class="lg join">${joiner==='any'?'or':'and'}</span>`;
    const body = isGroup(n)
      ? `<div class="cgroup">${groupBody(n, r, f, depth+1)}
           <button class="rm nested-rm" data-act="del-node" data-rule="${r.id}" data-node="${n.id}" title="Remove this group">×</button></div>`
      : condRow(n, r, f);
    return `<div class="crow">${lead}${body}</div>`;
  }).join('');
  const add = `<div class="crow"><span class="join"></span><span class="cadd">
      <button data-act="add-cond" data-rule="${r.id}" data-node="${g.id}">+ Condition</button>
      ${depth < 2 ? `<button data-act="add-group" data-rule="${r.id}" data-node="${g.id}">+ Group</button>` : ''}
    </span></div>`;
  return rows + add;
}

function ruleCard(r, f){
  const conds = condsOf(r);
  if(!conds.length) return '';
  const sel = (k, opts) => `<select data-rule="${r.id}" data-k="${k}">${opts}</select>`;
  const pages = pagesOf(f);
  const firstWhen = whensOf(r)[0] || '';
  const target = r.do==='jump'
    ? sel('page', pages.map((p,i)=>`<option value="${i}"${Number(r.page)===i?' selected':''}>Page ${i+1}</option>`).join(''))
    : (r.do==='show'||r.do==='hide')
      ? sel('target', f.blocks.filter(x=>x.type!=='page'&&x.id!==firstWhen).map(x=>`<option value="${x.id}"${r.target===x.id?' selected':''}>${esc(shortLabel(x))}</option>`).join(''))
      : '';
  return `<div class="logic">
    ${groupBody({id:r.id+'-root', match:matchOf(r), conds}, r, f, 0)}
    <div class="crow then"><span class="lg join">Then</span><span class="cadd">
      ${sel('do', DOS.map(([v,n])=>`<option value="${v}"${r.do===v?' selected':''}>${n}</option>`).join(''))}
      ${target}
    </span></div>
    <button class="rm" data-act="del-logic" data-id="${r.id}" title="Remove rule">×</button>
  </div>`;
}
/* The - and + used to sit after the row they resized, so each click moved the
   button out from under the cursor. Here the count is fixed-width and the
   buttons never move. */
function stepper(b, noun){
  return `<div class="stepper"><span class="lg">${noun}</span>
    <button data-act="rate-less" data-id="${b.id}" aria-label="One fewer">−</button>
    <b>${b.max}</b>
    <button data-act="rate-more" data-id="${b.id}" aria-label="One more">+</button></div>`;
}
function fieldPreview(b){
  const t = b.type;
  if(t==='long_text') return `<textarea class="fi" rows="3" data-block="${b.id}" data-field="placeholder" placeholder="Type your answer…">${esc(b.placeholder)}</textarea>`;
  if(t==='choice'||t==='checkboxes'||t==='dropdown'){
    const sq = t==='checkboxes';
    const rows = b.options.map((o,k)=>`<div class="opt${sq?' sq':''}">
        <span class="mk"></span>
        <input value="${esc(o.text)}" placeholder="Option ${k+1}" data-block="${b.id}" data-field="opt" data-opt="${o.id}">
        <span class="k">${KEYS[k]||''}</span>
        <button class="rm" data-act="del-opt" data-id="${b.id}" data-opt="${o.id}" title="Remove">×</button>
      </div>`).join('');
    return `<div class="opts">${rows}<button class="addopt" data-act="add-opt" data-id="${b.id}">+ Add option</button></div>`;
  }
  if(t==='rating') return `<div class="stars">${Array.from({length:b.max},(_,k)=>`<span class="on">${I.star}</span>`).join('')}</div>
      ${stepper(b, 'stars')}`;
  if(t==='scale') return `<div class="scale">${Array.from({length:b.max},(_,k)=>`<span>${k+1}</span>`).join('')}</div>
      ${stepper(b, 'points')}
      <div class="ends"><span class="lg">End labels</span>
        <input value="${esc(b.left)}" data-block="${b.id}" data-field="left" placeholder="low end, or leave empty">
        <input value="${esc(b.right)}" data-block="${b.id}" data-field="right" placeholder="high end, or leave empty"></div>`;
  if(t==='file') return `<div class="drop">Drop a file or click to upload</div>`;
  if(t==='date') return `<input class="fi" type="date" disabled style="max-width:220px">`;
  return `<input class="fi" value="${esc(b.placeholder)}" data-block="${b.id}" data-field="placeholder" placeholder="Placeholder text">`;
}
function afterBuild(){
  document.querySelectorAll('textarea.lbl,.ftitle').forEach(fit);
  if(state.focus){
    const {id, field, opt} = state.focus;
    const sel = opt ? `[data-block="${id}"][data-opt="${opt}"]` : `[data-block="${id}"][data-field="${field}"]`;
    const el = document.querySelector(sel);
    if(el){ el.focus(); const n = el.value.length; try{ el.setSelectionRange(n,n) }catch(e){} }
    state.focus = null;
  }
}
function fit(t){ t.style.height='auto'; t.style.height = t.scrollHeight+'px'; }
/* Zen Kaku's metrics differ from the fallback, so every auto-sized label is
   measured again once the real face has swapped in. */
if(document.fonts && document.fonts.ready){
  document.fonts.ready.then(()=>{ document.querySelectorAll('textarea.lbl,.ftitle').forEach(fit); });
}

/* ============================ render: fill ============================ */
function renderFill(){
  const f = form();
  const t = f.theme;
  const stepped = (state.runner || t.runner) === 'step';
  const pages = pagesOf(f);
  const steps = stepped ? stepsOf(f) : null;
  const total = stepped ? steps.length : pages.length;
  const at = stepped ? state.step : state.page;
  const toggle = `<button class="runner" data-act="runner">${stepped ? 'Show every question at once' : 'Answer one question at a time'}</button>`;
  const shell = inner => `<div class="canvasform" data-bg="${t.bg}" data-align="${t.align}" data-runner="${stepped?'step':'grid'}" style="${themeVars(f)}">
      ${total>1 && !state.done?`<div class="progress"><i style="width:${Math.round(at/total*100)}%"></i></div>`:''}
      <div class="col">${inner}</div></div><a class="badge" href="index.html">Made with Suisei</a>`;
  if(state.done){
    return shell(`<div class="done"><div class="tick">${I.tick}</div><h2>${esc(pipe(t.thanks, f))}</h2>
      <p>Your response has been recorded.</p>
      <button class="btn ghost" data-act="again">Submit another response</button></div>`);
  }
  const hv = Object.keys(state.hidden||{});
  const peek = ((store.editor || !store.sb) && hv.length)
    ? `<div class="hfrow" style="margin:0 0 22px;padding:0;border:0">${hv.map(k=>`<code>@${esc(k)} = ${esc(state.hidden[k])}</code>`).join('')}<span class="lg">editors only</span></div>` : '';
  const title = `${f.emoji?emojiImg(f.emoji,'formicon-read'):''}<h1 class="ftitle-read">${esc(f.title)}</h1>`;

  if(stepped){
    const cur = steps[Math.min(state.step, steps.length-1)];
    const last = state.step >= steps.length-1;
    return shell(`
      ${state.step===0?title:''}
      ${state.step===0?peek:''}
      ${cur.lead.map(b=>renderQ(b)).join('')}
      ${cur.q?renderQ(cur.q, true):''}
      <div class="nav">
        ${state.hist.length?`<button class="back" data-act="prev">${I.back} Back</button>`:''}
        <button class="submit" data-act="next">${last?esc(t.submit):'OK'} ${I.arrow}</button>
        <span class="counter">${state.step+1} / ${steps.length}</span>
      </div>
      ${toggle}`);
  }

  const first = state.page===0;
  const last = state.page===pages.length-1;
  return shell(`
    ${first?title:''}
    ${peek}
    ${liveBlocks(pages[state.page], f).map(b=>renderQ(b)).join('')}
    <div class="nav">
      ${(!first||state.hist.length)?`<button class="back" data-act="prev">${I.back} Back</button>`:''}
      <button class="submit" data-act="${last?'send':'next'}">${last?esc(t.submit):'Next'} ${I.arrow}</button>
      ${pages.length>1?`<span class="counter">${state.page+1} / ${pages.length}</span>`:''}
    </div>
    ${toggle}`);
}
function renderQ(b, big){
  const f = form();
  const v = state.answers[b.id];
  if(b.type==='h1') return `<h2 class="q-h1">${esc(pipe(b.label,f))}</h2>`;
  if(b.type==='h2') return `<h3 class="q-h2">${esc(pipe(b.label,f))}</h3>`;
  if(b.type==='text') return `<p class="q-text">${esc(pipe(b.label,f))}</p>`;
  if(b.type==='divider') return `<div class="rule"></div>`;
  const bad = state.bad[b.id];
  const head = `<div class="ql${big?' ql-xl':''}">${esc(pipe(b.label,f)||'Untitled question')}${b.required?'<span class="req">*</span>':''}</div>`;
  let ctl = '';
  if(b.type==='long_text') ctl = `<textarea class="fi" rows="3" data-a="${b.id}" placeholder="${esc(b.placeholder)}">${esc(v||'')}</textarea>`;
  else if(b.type==='choice'||b.type==='checkboxes'){
    const multi = b.type==='checkboxes';
    ctl = `<div class="opts">${b.options.map((o,k)=>{
      const on = multi ? (Array.isArray(v)&&v.includes(o.id)) : v===o.id;
      return `<button class="opt${multi?' sq':''}${on?' pick':''}" data-act="pick" data-id="${b.id}" data-opt="${o.id}">
        <span class="mk">${on?I.tick:''}</span><span style="flex:1;min-width:0">${esc(o.text||'Option '+(k+1))}</span><span class="k">${KEYS[k]||''}</span></button>`;
    }).join('')}</div>`;
  }
  else if(b.type==='dropdown') ctl = `<select class="fi" data-a="${b.id}" style="max-width:340px"><option value="">Select…</option>${b.options.map(o=>`<option value="${o.id}"${v===o.id?' selected':''}>${esc(o.text)}</option>`).join('')}</select>`;
  else if(b.type==='rating') ctl = `<div class="stars">${Array.from({length:b.max},(_,k)=>`<button data-act="rate" data-id="${b.id}" data-v="${k+1}" class="${v>=k+1?'on':''}" aria-label="${k+1} of ${b.max}">${I.star}</button>`).join('')}</div>`;
  else if(b.type==='scale') ctl = `<div class="scale">${Array.from({length:b.max},(_,k)=>`<button data-act="rate" data-id="${b.id}" data-v="${k+1}" class="${v===k+1?'on':''}">${k+1}</button>`).join('')}</div>
      ${(b.left||b.right)?`<div class="scale-ends"><span>${esc(b.left)}</span><span>${esc(b.right)}</span></div>`:''}`;
  else if(b.type==='file') ctl = `<label class="drop" style="display:block;cursor:pointer">${v?esc(v):'Drop a file or click to upload'}<input type="file" data-a="${b.id}" hidden></label>`;
  else {
    const types = {number:'number',email:'email',phone:'tel',url:'url',date:'date'};
    ctl = `<input class="fi" type="${types[b.type]||'text'}" data-a="${b.id}" value="${esc(v||'')}" placeholder="${esc(b.placeholder)}"${b.type==='date'?' style="max-width:220px"':''}>`;
  }
  return `<div class="q${bad?' bad':''}" data-q="${b.id}">${head}${ctl}${bad?`<div class="err">${esc(bad)}</div>`:''}</div>`;
}

/* ============================ render: responses ============================ */
function renderResponses(){
  const f = form();
  const rows = state.rows ? subList() : [];
  const cols = f.blocks.filter(b=>isInput(b.type));
  if(state.rows===null) return `<div class="wrap"><div class="empty">Loading responses…</div></div>`;
  if(!rows.length) return `<div class="wrap">
    <div class="lede"><div><h1>Responses</h1><p>Nothing yet. Open the form and submit one to see it land here.</p></div>
    <button class="btn ghost" data-act="preview">${I.eye}Open the form</button></div>
    <div class="empty"><strong>No responses yet</strong>Answers show up here the moment someone submits.</div></div>`;
  const last = new Date(rows[0].createdAt);
  const stats = `<div class="stats">
    <div class="stat"><b>${rows.length}</b><span>Responses</span></div>
    <div class="stat"><b>${cols.length}</b><span>Questions</span></div>
    <div class="stat"><b>${fmtShort(last)}</b><span>Latest</span></div>
    <div class="stat"><b>${Math.round(rows.reduce((s,r)=>s+answered(r,cols),0)/rows.length/Math.max(cols.length,1)*100)}%</b><span>Avg completion</span></div>
  </div>`;
  const bds = cols.filter(b=>['choice','checkboxes','dropdown','rating','scale'].includes(b.type)).slice(0,4).map(b=>{
    let items;
    if(b.type==='rating'||b.type==='scale'){
      items = Array.from({length:b.max},(_,k)=>({label:String(k+1), n:rows.filter(r=>r.answers[b.id]===k+1).length}));
    } else {
      items = b.options.map(o=>({label:o.text||'Untitled', n:rows.filter(r=>{const v=r.answers[b.id]; return Array.isArray(v)?v.includes(o.id):v===o.id;}).length}));
    }
    const max = Math.max(1, ...items.map(i=>i.n));
    return `<div class="bd"><h4>${esc(b.label||'Untitled question')}</h4>
      ${items.map(i=>`<div class="r"><span>${esc(i.label)}</span><b>${i.n}</b><div class="track"><i style="width:${Math.round(i.n/max*100)}%;background:${f.theme.accent}"></i></div></div>`).join('')}</div>`;
  }).join('');
  const hcols = fields(f);
  const cell = v => `<td title="${esc(v)}">${esc(v)||'<span style="color:var(--faint)">—</span>'}</td>`;
  const head = `<tr><th>Submitted</th>${cols.map(b=>`<th>${esc(b.label||TYPES[b.type].n)}</th>`).join('')}${hcols.map(h=>`<th>@${esc(h.name)}</th>`).join('')}<th></th></tr>`;
  const body = rows.map(r=>`<tr data-act="open-sub" data-id="${r.id}" class="subrow"><td class="when">${fmt(new Date(r.createdAt))}${r.local?' <span class="pill">local</span>':''}</td>${cols.map(b=>cell(cellText(b,r))).join('')}${hcols.map(h=>cell((r.hidden||{})[h.name]||'')).join('')}<td class="act"><button class="rowrm" data-act="del-sub" data-id="${r.id}">${state.confirmSub===r.id?'Delete?':'Remove'}</button></td></tr>`).join('');
  return `<div class="wrap">
    <div class="lede"><div><h1>Responses</h1><p>${rows.length} submission${rows.length===1?'':'s'} to “${esc(f.title)}”.</p></div>
      <div class="tools">
        <button class="btn ghost" data-act="copy-csv">${I.copy}Copy CSV</button>
        <button class="btn ghost" data-act="dl-csv">${I.down}Download CSV</button>
      </div></div>
    ${stats}${bds?`<div class="breakdown">${bds}</div>`:''}
    <div class="tablewrap"><table><thead>${head}</thead><tbody>${body}</tbody></table></div>
  </div>`;
}
function answered(r, cols){ return cols.filter(b=>{const v=r.answers[b.id]; return Array.isArray(v)?v.length:(v!==undefined&&v!=='')}).length; }
function cellText(b, r){
  const v = r.answers[b.id];
  if(v===undefined||v===null||v==='') return '';
  if(b.type==='choice'||b.type==='dropdown'){ const o=(b.options||[]).find(o=>o.id===v); return o?o.text:String(v); }
  if(b.type==='checkboxes'){ return (Array.isArray(v)?v:[]).map(id=>{const o=(b.options||[]).find(o=>o.id===id); return o?o.text:id;}).join(', '); }
  if(b.type==='rating') return v+' / '+b.max;
  return String(v);
}
const pad = n => String(n).padStart(2,'0');
const fmt = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
function fmtShort(d){
  const mins = Math.round((Date.now()-d.getTime())/60000);
  if(mins<1) return 'just now'; if(mins<60) return mins+'m ago';
  const h = Math.round(mins/60); if(h<24) return h+'h ago';
  return Math.round(h/24)+'d ago';
}
function csv(){
  const f = form(); const cols = f.blocks.filter(b=>isInput(b.type)); const hcols = fields(f);
  const rows = (state.rows||[]).slice().sort((a,b)=>(a.createdAt||0)-(b.createdAt||0));
  const q = s => '"' + String(s==null?'':s).replace(/"/g,'""') + '"';
  return [['Submitted'].concat(cols.map(b=>b.label||TYPES[b.type].n), hcols.map(h=>'@'+h.name)).map(q).join(',')]
    .concat(rows.map(r=>[fmt(new Date(r.createdAt))]
      .concat(cols.map(b=>cellText(b,r)), hcols.map(h=>(r.hidden||{})[h.name]||''))
      .map(q).join(','))).join('\n');
}

/* ============================ panels ============================ */
const EMOJI_SHOWN = 120;
function emojiGrid(){
  if(EMOJI.state === 'loading' || EMOJI.state === 'idle') return `<div class="none">Loading icons…</div>`;
  if(EMOJI.state === 'error') return `<div class="none">The icon list did not load. Check the connection and reopen this.</div>`;
  const q = (state.emojiQ||'').trim().toLowerCase();
  const hits = EMOJI.list.filter(e => !q || e.n.toLowerCase().includes(q));
  if(!hits.length) return `<div class="none">No icon matches “${esc(q)}”</div>`;
  const shown = hits.slice(0, EMOJI_SHOWN);
  const rest = hits.length - shown.length;
  return shown.map(e => `<button data-act="pick-emoji" data-p="${esc(e.p)}" title="${esc(e.n)}">${emojiImg(e.p,'')}</button>`).join('')
    + (rest ? `<div class="none">${rest} more — search to narrow them down</div>` : '');
}
/* One response, read rather than scanned. The table truncates every cell to
   keep the columns aligned, which is fine for finding a row and useless for
   reading one — a long answer was unreachable without the CSV. */
/* The one ordering: the table sorted a copy newest-first while the sheet
   walked the store's own order, so the first row opened as "2 of 2". */
function subList(){
  return (state.rows || store.rowsFor(state.formId)).slice()
    .sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
}
function renderSub(){
  const f = form(); if(!f) return;
  const list = subList();
  const i = list.findIndex(r => r.id === state.openSub);
  const r = list[i];
  if(!r){ state.openSub = null; return; }

  const scrim = document.createElement('div');
  scrim.className = 'scrim'; scrim.dataset.act = 'close-sub';
  const sheet = document.createElement('div');
  sheet.className = 'subsheet';

  const cols = f.blocks.filter(b => isInput(b.type));
  const hcols = fields(f);
  const answered = cols.filter(b => cellText(b, r) !== '').length;
  const rows = cols.map(b => {
    const v = cellText(b, r);
    return `<div class="sf"><div class="sl">${esc(b.label || TYPES[b.type].n)}</div>
      <div class="sv${v ? '' : ' none'}">${v ? esc(v) : 'No answer'}</div></div>`;
  }).join('');
  const hidden = hcols.length ? `<div class="sf"><div class="sl">Hidden fields</div><div class="sv">${
    hcols.map(h => `<code>@${esc(h.name)} = ${esc((r.hidden||{})[h.name] || '')}</code>`).join(' ')}</div></div>` : '';

  sheet.innerHTML = `
    <div class="subhead">
      <div><strong>${fmt(new Date(r.createdAt))}</strong>${r.local ? ' <span class="pill">local</span>' : ''}
        <span class="sub-of">${i + 1} of ${list.length} · ${answered}/${cols.length} answered</span></div>
      <div class="subnav">
        <button class="btn" data-act="step-sub" data-d="-1"${i <= 0 ? ' disabled' : ''} aria-label="Previous response">‹</button>
        <button class="btn" data-act="step-sub" data-d="1"${i >= list.length - 1 ? ' disabled' : ''} aria-label="Next response">›</button>
        <button class="btn" data-act="close-sub" aria-label="Close">×</button>
      </div>
    </div>
    <div class="subbody">${rows}${hidden}</div>
    <div class="subfoot">
      <button class="btn ghost" data-act="del-sub" data-id="${r.id}">${state.confirmSub === r.id ? 'Delete?' : 'Remove this response'}</button>
    </div>`;
  layer.appendChild(scrim); layer.appendChild(sheet);
}

function tokenSection(){
  if(!store.sb) return '';
  if(store.tokens === null){ store.tokens = []; store.loadTokens(); }
  const when = s => s ? new Date(s).toLocaleDateString() : 'never';
  const rows = store.tokens.map(t=>`<div class="tokrow">
      <div class="tokname"><strong>${esc(t.name)}</strong><span>used ${esc(when(t.last_used_at))}</span></div>
      <button class="x" data-act="revoke-token" data-id="${esc(t.id)}">${state.confirmToken===t.id?'Revoke?':'Revoke'}</button>
    </div>`).join('');
  const fresh = state.newToken ? `<div class="toknew">
      <p class="note">Copy it now. Suisei keeps only a fingerprint of it, so it cannot show it again.</p>
      <div class="link"><code id="newtoken">${esc(state.newToken)}</code><button class="btn ghost" data-act="copy-token" aria-label="Copy the token">${I.copy}</button></div>
      <button class="btn primary" style="width:100%;justify-content:center;margin-top:var(--sp-2)" data-act="copy-agent-setup">${I.copy}Copy setup for an agent</button>
    </div>` : '';
  return `<div class="fld" style="margin-top:var(--sp-4)"><label>Agent tokens</label>
      ${fresh}${rows}
      <button class="btn ghost" style="width:100%;justify-content:center;margin-top:var(--sp-2)" data-act="make-token">Make a token</button>
      <p class="note" style="margin-top:var(--sp-2)">A token lets an agent make forms from markdown and read their responses as you, without signing in. Revoke it to stop it. <a href="index.html#setup" target="_blank" rel="noopener" style="color:var(--accent)">How to set up an agent</a></p>
    </div>`;
}
function renderPanel(){
  const f = form();
  // the account panel belongs to the app, not to a form, so it opens on the
  // workspace too
  if(!f && state.panel !== 'account' && state.panel !== 'markdown') return;
  const scrim = document.createElement('div'); scrim.className='scrim'; scrim.dataset.act='close-panel';
  const p = document.createElement('div'); p.className='panel';
  if(state.panel==='markdown'){
    p.classList.add('wide');
    const editing = !!(state.mdEdit && store.forms[state.mdEdit]);
    p.innerHTML = `<h4>${editing?'Edit as markdown':'New form from markdown'}</h4>
      <div class="fld"><textarea id="md-src" class="mdsrc" rows="10" spellcheck="false" aria-label="Form as markdown"
        placeholder="# Form title&#10;What happened? [long] *&#10;Email [email]&#10;hidden: version">${esc(state.mdText)}</textarea></div>
      <div id="md-sum" class="mdsum">${mdSummary()}</div>
      <button class="btn primary" style="width:100%;justify-content:center" data-act="md-create">${editing?'Update form':'Create form'}</button>
      <button class="btn ghost" style="width:100%;justify-content:center;margin-top:var(--sp-2)" data-act="md-guide">${I.copy}Copy the format for an agent</button>
      <p class="note" style="margin-top:var(--sp-3)">${editing
        ? 'Keep each line\'s <code>{#…}</code> marker: it is what keeps a question\'s answers attached to it. A line without one is new. Undo takes the whole update back.'
        : 'Paste what an agent wrote, or write it yourself: one line per question, a tag like <code>[long]</code> for the type, <code>*</code> for required, <code>( )</code> or <code>[ ]</code> lines for options.'}</p>`;
  } else if(state.panel==='emoji'){
    p.innerHTML = `<h4>Form icon</h4>
      <div class="fld"><input type="text" id="emoji-q" placeholder="Search ${EMOJI.count || EMOJI.list.length} icons" aria-label="Search icons" value="${esc(state.emojiQ||'')}"></div>
      <div class="egrid" id="emoji-grid">${emojiGrid()}</div>
      ${f && f.emoji?`<button class="btn ghost" style="width:100%;justify-content:center;margin-top:var(--sp-3)" data-act="clear-emoji">Remove the icon</button>`:''}
      <p class="note" style="margin-top:var(--sp-3)">Fluent Emoji by Microsoft, MIT licensed.</p>`;
  } else if(state.panel==='account'){
    const signedIn = !!store.user;
    p.innerHTML = `<h4>${signedIn?'Signed in':'Sign in'}</h4>
      ${signedIn
        ? `<p class="note">You are signed in as <strong>${esc(store.user.email||'')}</strong>. Forms you build are saved to your project, and only you can read the responses.</p>
           <button class="btn ghost" style="width:100%;justify-content:center;margin-top:var(--sp-3)" data-act="signout">Sign out</button>
           ${tokenSection()}`
        : `<p class="note">Signing in is what lets a form leave this device. Until then your forms stay in this browser, while answers people send still reach the project.</p>
           <button class="btn ghost" style="width:100%;justify-content:center;margin-top:var(--sp-3)" data-act="google">${I.google}Continue with Google</button>`}
      ${store.lastError?`<p class="note" style="margin-top:var(--sp-3);color:var(--warn)">Last error from the project: ${esc(store.lastError)}</p>`:''}`;
  } else if(state.panel==='customize'){
    const t = f.theme;
    p.innerHTML = `<h4>Customize</h4>
      <div class="fld"><label>Accent</label><div class="swatches">${ACCENTS.map(c=>`<button style="background:${c}" data-act="th" data-k="accent" data-v="${c}" aria-pressed="${t.accent===c}" aria-label="${c}"></button>`).join('')}<input type="color" data-accent value="${esc(t.accent)}" title="A colour of your own" aria-label="A colour of your own"></div></div>
      <div class="fld"><label>Typeface</label><div class="chips">${['sans','serif','mono'].map(k=>`<button data-act="th" data-k="font" data-v="${k}" aria-pressed="${t.font===k}" style="font-family:${FONTS[k]}">${FONT_NAMES[k]}</button>`).join('')}</div></div>
      <div class="fld"><label>Alignment</label><div class="chips">${['left','center'].map(k=>`<button data-act="th" data-k="align" data-v="${k}" aria-pressed="${t.align===k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div></div>
      <div class="fld"><label>Runner</label><div class="chips">${[['grid','All at once'],['step','One at a time']].map(([k,n])=>`<button data-act="th" data-k="runner" data-v="${k}" aria-pressed="${(t.runner||'grid')===k}">${n}</button>`).join('')}</div></div>
      <div class="fld"><label>Background</label><div class="chips">${['auto','light','dark'].map(k=>`<button data-act="th" data-k="bg" data-v="${k}" aria-pressed="${t.bg===k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div></div>
      <div class="fld"><label>Corners</label><div class="chips">${[[2,'Sharp'],[10,'Soft'],[16,'Round']].map(([v,n])=>`<button data-act="th" data-k="radius" data-v="${v}" aria-pressed="${t.radius==v}">${n}</button>`).join('')}</div></div>
      <div class="fld"><label>Submit button</label><input type="text" value="${esc(t.submit)}" data-th="submit"></div>
      <div class="fld"><label>Thank-you message</label><input type="text" value="${esc(t.thanks)}" data-th="thanks"></div>`;
  } else {
    const hs = fields(f);
    const rows = hs.map(h=>`<div class="hf">
        <code title="@${esc(h.name)}">@${esc(h.name)}</code>
        <input type="text" data-hf="${esc(h.name)}" value="${esc((state.testHidden||{})[h.name]||'')}" placeholder="test value" aria-label="Value for ${esc(h.name)}">
        <button class="rm" data-act="del-field" data-name="${esc(h.name)}" title="Remove field">×</button>
      </div>`).join('');
    const live = !!f.published;
    p.innerHTML = `<h4>Share this form</h4>
      <div class="fld">
        <div class="pubrow">
          <span class="pill ${live?'live':''}">${live?'Live':'Draft'}</span>
          <button class="btn ${live?'ghost':'primary'}" data-act="publish">${live?'Unpublish':'Publish'}</button>
        </div>
        <p class="note" style="margin-top:var(--sp-2)">${live
          ? 'Anyone with the link can open this form and answer it.'
          : 'While it is a draft the link opens nothing, for anyone but you, and no answer can be recorded against it.'}</p>
      </div>
      <div class="fld"><label>Form link</label><div class="link"><code id="sharelink">${esc(linkFor(f, state.testHidden))}</code><button class="btn ghost" data-act="copy-link">${I.copy}</button></div></div>
      <p class="note">${STANDALONE
        ? `Send this as it is. <code style="font-family:var(--mono)">?form=${f.id}</code> picks the form; the fields below ride along as ordinary query parameters.`
        : `The fragment is what matters: anyone who opens this artifact with <code style="font-family:var(--mono)">#form-${f.id}</code> on the end lands straight on the form. If the copied address does not work from outside, take the artifact's own link and append the fragment.`}</p>
      <div class="fld" style="margin-top:16px"><label>Hidden fields</label>
        ${rows || '<p class="note" style="margin:0 0 8px">None yet. Add one to carry a value into every response — a campaign, a referrer, an account id.</p>'}
        <div class="link" style="margin-top:8px"><input type="text" id="newfield" placeholder="utm_source" aria-label="New hidden field name"><button class="btn ghost" data-act="add-field">Add</button></div>
        <p class="note" style="margin-top:8px">${STANDALONE
          ? `Values travel as <code style="font-family:var(--mono)">?name=value</code>. Type a test value above and the link updates.`
          : `Values travel in the link as <code style="font-family:var(--mono)">~name.value</code>, because this page only ever receives a plain fragment — a <code style="font-family:var(--mono)">?query=string</code> is stripped before it arrives. Type a test value above and the link updates; letters, digits, <code style="font-family:var(--mono)">. _ ~ -</code> survive the trip, spaces become hyphens.`}</p>
      </div>
      <div class="fld"><label>For an agent</label>
        <div class="row" style="display:flex;gap:var(--sp-2);flex-wrap:wrap">
          <button class="btn ghost" data-act="copy-md">${I.copy}Copy as markdown</button>
          <button class="btn ghost" data-act="md-edit">${I.para}Edit as markdown</button>
        </div>
        <p class="note" style="margin-top:var(--sp-2)">The whole form as text an agent can read or rewrite, and paste back.${(f.logic||[]).length?' Logic rules are not written out, but rules on questions you keep stay as they are.':''}</p></div>
      <div class="fld"><label>Who can answer</label>
        <p class="note">${store.sb ? 'Anyone with the link can answer, signed in or not. Only you can read the responses.' : 'No project connected — responses stay in the browser that submitted them.'}</p></div>
      <button class="btn primary" style="width:100%;justify-content:center" data-act="preview">${I.eye}Open the form</button>`;
  }
  layer.appendChild(scrim); layer.appendChild(p);
}

/* ============================ slash / type menu ============================ */
function openMenu(kind, opts){
  state.menu = Object.assign({kind, q:'', idx:0}, opts);
  drawMenu();
}
function closeMenu(){ state.menu = null; layer.querySelectorAll('.menu,.menu-scrim').forEach(n=>n.remove()); }
function menuItems(){
  const m = state.menu || {};
  const q = (m.q||'').toLowerCase();
  if(m.kind === 'pipe'){
    const f = form();
    const upto = f.blocks.findIndex(x => x.id === m.blockId);
    return f.blocks.slice(0, upto < 0 ? f.blocks.length : upto)
      .filter(x => isInput(x.type))
      .filter(x => !q || (x.label||'').toLowerCase().includes(q))
      .map(x => ({k:x.id, n:x.label || TYPES[x.type].n, ic:TYPES[x.type].i, grp:'Earlier answers'}));
  }
  // "number" must reach Number before Phone number: exact, then prefix, then
  // anywhere, and registry order inside each tier
  const rank = k => {
    const n = TYPES[k].n.toLowerCase();
    if(n === q || k === q) return 0;
    if(n.startsWith(q) || k.startsWith(q)) return 1;
    return 2;
  };
  const order = Object.keys(TYPES);
  return order
    .filter(k => !q || TYPES[k].n.toLowerCase().includes(q) || k.includes(q))
    .map(k => ({k, n:TYPES[k].n, ic:TYPES[k].i, grp:TYPES[k].g, _r:q?rank(k):0}))
    .sort((a, b) => a._r - b._r || order.indexOf(a.k) - order.indexOf(b.k));
}
function drawMenu(){
  layer.querySelectorAll('.menu,.menu-scrim').forEach(n=>n.remove());
  const m = state.menu; if(!m) return;
  const items = menuItems();
  if(m.idx >= items.length) m.idx = Math.max(0, items.length-1);
  const el = document.createElement('div');
  el.className = 'menu canvasform';
  const mf = form();
  if(mf){ el.setAttribute('data-bg', mf.theme.bg); el.setAttribute('style', themeVars(mf)); }
  const ownBox = m.kind === 'insert';
  let html = ownBox ? `<input class="q" placeholder="Search blocks…" value="${esc(m.q)}" aria-label="Search blocks">` : '';
  let grp = '';
  items.forEach((it,i)=>{
    if(it.grp!==grp){ grp = it.grp; html += `<div class="grp">${grp}</div>`; }
    html += `<button class="it" data-act="pick-type" data-k="${it.k}" aria-selected="${i===m.idx}"><span class="ic">${I[it.ic]}</span>${esc(it.n)}</button>`;
  });
  if(!items.length) html = html + `<div class="none">${m.kind==='pipe'?'No earlier question to reference':'No block matches “'+esc(m.q)+'”'}</div>`;
  el.innerHTML = html;
  // a click that misses the menu closes it instead of reaching the field
  // underneath, which is how a question's text once landed inside an option
  const scrim = document.createElement('div');
  scrim.className = 'menu-scrim';
  layer.appendChild(scrim);
  layer.appendChild(el);

  // The menu is fixed, so it is placed in viewport coordinates throughout. The
  // old code added scrollY to a viewport rect and then clamped the result
  // against the viewport height, which threw the menu far above its trigger
  // on a scrolled page.
  const r = m.rect;
  const h = Math.min(el.offsetHeight || 332, 332);
  const below = window.innerHeight - r.bottom - 8;
  const top = below >= h || below >= r.top - 8 ? r.bottom + 6 : r.top - h - 6;
  el.style.top = Math.round(Math.max(8, Math.min(window.innerHeight - h - 8, top))) + 'px';
  el.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - el.offsetWidth - 8, r.left))) + 'px';
  if(ownBox){ const q = el.querySelector('.q'); if(q){ q.focus(); q.setSelectionRange(q.value.length,q.value.length); } }
  const on = el.querySelector('[aria-selected="true"]'); if(on) on.scrollIntoView({block:'nearest'});
}
function applyPipe(srcId){
  const f = form(), m = state.menu;
  const src = f.blocks.find(x => x.id === srcId);
  const tgt = f.blocks.find(x => x.id === m.blockId);
  closeMenu();
  if(!src || !tgt) return;
  const ref = ensureRef(src, f);
  const cut = tgt.label.lastIndexOf('@');
  tgt.label = (cut < 0 ? tgt.label : tgt.label.slice(0, cut)) + '@' + ref + ' ';
  store.saveForm(f); state.dirtyUntil = Date.now() + 4000;
  state.sel = tgt.id; state.focus = {id:tgt.id, field:'label'};
  render();
}
function applyType(k){
  const f = form();
  const m = state.menu;
  if(m.kind === 'pipe'){ applyPipe(k); return; }
  closeMenu();
  if(m.kind==='type' || m.slash){
    const b = f.blocks.find(x=>x.id===m.blockId);
    const keep = m.slash ? '' : b.label;
    const nb = block(k, keep);
    nb.id = b.id;
    f.blocks[f.blocks.indexOf(b)] = nb;
    state.sel = nb.id; state.focus = {id:nb.id, field:'label'};
  } else {
    const nb = block(k, '');
    f.blocks.splice(m.at, 0, nb);
    state.sel = nb.id; state.focus = {id:nb.id, field:'label'};
  }
  store.saveForm(f); state.dirtyUntil = Date.now()+4000; render();
}

/* ============================ events ============================ */
document.addEventListener('click', async e=>{
  // a click on the scrim only dismisses the menu; it must not also reach the
  // editor behind it
  if(e.target.classList && e.target.classList.contains('menu-scrim')){ closeMenu(); return; }
  const a = e.target.closest('[data-act]');
  if(!a){
    if(!e.target.closest('.menu')) closeMenu();
    if(e.target.closest('.logic') || e.target.closest('.panel')) return;
    if(state.view==='build'){
      const blk = e.target.closest('.blk');
      const id = blk ? blk.dataset.id : null;
      if(id!==state.sel){
        state.sel = id;
        const t = e.target;
        if(t.dataset && t.dataset.block) state.focus = {id:t.dataset.block, field:t.dataset.field, opt:t.dataset.opt};
        render();
      }
    }
    return; }
  const act = a.dataset.act, f = form();
  const dirty = ()=>{ state.dirtyUntil = Date.now()+4000; store.saveForm(f); };
  switch(act){
    case 'new': {
      const t = a.dataset.t;
      const nf = t==='blank' ? newForm() : TEMPLATES[t]();
      store.saveForm(nf); go('build', nf.id); break;
    }
    case 'open': go('build', a.dataset.id); break;
    case 'open-fill': go('fill', a.dataset.id); break;
    case 'del-form': {
      const id = a.dataset.id;
      if(state.confirmDel!==id){ state.confirmDel = id; render(); setTimeout(()=>{ if(state.confirmDel===id){ state.confirmDel=null; render(); } }, 6000); }
      else { store.deleteForm(id); state.confirmDel=null; render(); toast('Form removed'); }
      break;
    }
    case 'tab': go(a.dataset.v); break;
    case 'preview': state.panel=null; go('fill', state.formId); break;
    case 'exit-fill': go('build', state.formId); break;
    case 'emoji': state.panel = state.panel==='emoji'?null:'emoji'; state.emojiQ='';
      if(state.panel==='emoji') loadEmoji();
      render(); break;
    case 'pick-emoji': { f.emoji = a.dataset.p; state.panel=null; dirty(); render(); break; }
    case 'clear-emoji': { f.emoji = ''; state.panel=null; dirty(); render(); break; }
    case 'home': go('home'); break;
    case 'account': state.panel = state.panel==='account'?null:'account'; render(); break;
    case 'google': {
      a.disabled = true;
      store.signIn().then(r => { if(!r.ok) { toast(r.message); a.disabled = false; } });
      break;
    }
    case 'signout': state.newToken = null; store.signOut().then(()=>{ state.panel=null; toast('Signed out'); render(); }); break;
    case 'customize': state.panel = state.panel==='customize'?null:'customize'; render(); break;
    case 'share': state.panel = state.panel==='share'?null:'share'; render(); break;
    case 'close-panel': state.panel = null; state.newToken = null; render(); break;
    case 'make-token': {
      a.disabled = true;
      store.makeToken().then(r => {
        if(!r.ok){ toast(r.message); a.disabled = false; return; }
        state.newToken = r.token; render();
      });
      break;
    }
    case 'copy-token': copy(state.newToken || ''); break;
    case 'copy-agent-setup': copy(agentSetup(state.newToken || '<token>')); break;
    case 'revoke-token': {
      const id = a.dataset.id;
      if(state.confirmToken !== id){ state.confirmToken = id; render();
        setTimeout(()=>{ if(state.confirmToken===id){ state.confirmToken = null; render(); } }, 6000); }
      else { state.confirmToken = null; store.revokeToken(id).then(()=>toast('Token revoked')); }
      break;
    }
    case 'th': {
      const k = a.dataset.k; let v = a.dataset.v;
      if(k==='radius') v = Number(v);
      f.theme[k] = v; if(k==='runner') state.runner = null; dirty(); render(); break;
    }
    case 'publish': {
      if(!canEdit(f)) return;
      f.published = !f.published;
      dirty(); render();
      toast(f.published ? 'Published — the link works now' : 'Unpublished — the link stops working');
      break;
    }
    case 'md-open':
      if(state.mdEdit){ state.mdEdit = null; state.mdText = ''; }
      state.panel = 'markdown'; render();
      setTimeout(()=>{ const t = document.getElementById('md-src'); if(t) t.focus(); }, 0); break;
    case 'md-edit':
      state.mdEdit = f.id; state.mdText = toMarkdown(f, {ids:true}); state.panel = 'markdown'; render(); break;
    case 'md-guide': copy(MARKDOWN_GUIDE); break;
    case 'md-create': {
      if(state.mdEdit && store.forms[state.mdEdit]){
        const old = store.forms[state.mdEdit];
        const {form: nf, removed} = editFromMarkdown(old, state.mdText);
        if(!nf.blocks.length){ toast('Nothing left: an edit cannot remove every block'); break; }
        // into the same object, so the editor, the store and undo all see one form
        Object.keys(old).forEach(k => { if(!(k in nf)) delete old[k]; });
        Object.assign(old, nf);
        state.panel = null; state.mdText = ''; state.mdEdit = null;
        store.saveForm(old); render();
        toast(removed.length ? `Updated; ${removed.length} block${removed.length===1?'':'s'} removed. Undo brings ${removed.length===1?'it':'them'} back.` : 'Updated');
        break;
      }
      const {form: nf, warnings} = formFromMarkdown(state.mdText);
      if(!nf.blocks.length){ toast('Nothing to make a form from yet'); break; }
      state.panel = null; state.mdText = '';
      store.saveForm(nf); go('build', nf.id);
      if(warnings.length) toast(`Made, with ${warnings.length} line${warnings.length===1?'':'s'} skipped or changed`);
      break;
    }
    case 'copy-md': copy(toMarkdown(f, {ids:true})); break;
    case 'copy-link': {
      const txt = document.getElementById('sharelink').textContent;
      copy(txt); break;
    }
    case 'add-block': openMenu('insert', {at:Number(a.dataset.at), rect:a.getBoundingClientRect()}); break;
    case 'type-menu': openMenu('type', {blockId:a.dataset.id, rect:a.getBoundingClientRect()}); break;
    case 'pick-type': applyType(a.dataset.k); break;
    case 'req': { const b = f.blocks.find(x=>x.id===a.dataset.id); b.required = !b.required; dirty(); render(); break; }
    case 'del-block': { const id = a.dataset.id;
      f.blocks = f.blocks.filter(x=>x.id!==id);
      f.logic = rules(f).filter(r => r.target!==id && dropWhen(r, id));
      if(!f.blocks.length) f.blocks=[block('short_text','')]; state.sel=null; dirty(); render(); break; }
    case 'add-logic': {
      const b = f.blocks.find(x=>x.id===a.dataset.id);
      const kind = opKind(b.type);
      const after = f.blocks.slice(f.blocks.indexOf(b)+1).find(x=>x.type!=='page')
                 || f.blocks.find(x=>x.type!=='page' && x.id!==b.id);
      const r = {id:uid('r'), match:'all',
                 conds:[{id:uid('c'), when:b.id, op:'is',
                         value: kind==='pick' ? [((b.options||[])[0]||{}).id].filter(Boolean) : ''}],
                 do:'show', target: after ? after.id : ''};
      const np = pagesOf(f).length, pi = pageOfBlock(f, b.id);
      if(np>1 && pi<np-1){ r.do='jump'; r.page=Math.min(pi+1, np-1); r.target=undefined; }
      rules(f).push(r); state.sel = b.id; dirty(); render(); break;
    }
    case 'del-logic': { f.logic = rules(f).filter(r=>r.id!==a.dataset.id); dirty(); render(); break; }
    case 'add-cond': case 'add-group': {
      const r = rules(f).find(x=>x.id===a.dataset.rule); if(!r) break;
      upgrade(r);
      const root = {id:r.id+'-root', conds:r.conds};
      const g = a.dataset.node === root.id ? root : nodeById(r, a.dataset.node);
      if(!g) break;
      const first = f.blocks.find(x=>isInput(x.type));
      const fresh = () => ({id:uid('c'), when: first?first.id:'', op:'is',
                            value: first && opKind(first.type)==='pick' ? [((first.options||[])[0]||{}).id].filter(Boolean) : ''});
      g.conds.push(a.dataset.act==='add-group'
        ? {id:uid('g'), match:'any', conds:[fresh()]}
        : fresh());
      if(g === root) r.conds = root.conds;
      dirty(); render(); break;
    }
    case 'del-node': {
      const r = rules(f).find(x=>x.id===a.dataset.rule); if(!r) break;
      upgrade(r);
      dropNode(r, a.dataset.node);
      // a rule with nothing left to test is not a rule
      if(!pruneEmpty(r)) f.logic = rules(f).filter(x=>x.id!==r.id);
      dirty(); render(); break;
    }
    case 'cond-unpick': {
      const r = rules(f).find(x=>x.id===a.dataset.rule); if(!r) break;
      upgrade(r);
      const c = nodeById(r, a.dataset.node); if(!c) break;
      const was = Array.isArray(c.value) ? c.value : [c.value];
      c.value = was.filter(v => v !== a.dataset.v);
      dirty(); render(); break;
    }
    case 'add-field': {
      const el = document.getElementById('newfield');
      const name = fieldName(el ? el.value : '');
      if(!name){ if(el) el.focus(); break; }
      if(fields(f).some(h=>h.name===name)){ toast('That field already exists'); break; }
      fields(f).push({id:uid('h'), name});
      if(el) el.value = '';
      dirty(); render();
      const next = document.getElementById('newfield'); if(next) next.focus();
      break;
    }
    case 'del-field': {
      const name = a.dataset.name;
      f.hidden = fields(f).filter(h=>h.name!==name);
      f.logic = rules(f).filter(r=>r.when !== HIDDEN_PREFIX+name);
      if(state.testHidden) delete state.testHidden[name];
      dirty(); render(); break;
    }
    case 'add-opt': { const b = f.blocks.find(x=>x.id===a.dataset.id); const o={id:uid('o'),text:''}; b.options.push(o); state.focus={id:b.id,opt:o.id}; dirty(); render(); break; }
    case 'del-opt': { const b = f.blocks.find(x=>x.id===a.dataset.id); if(b.options.length>1) b.options = b.options.filter(o=>o.id!==a.dataset.opt); dirty(); render(); break; }
    case 'rate-more': { const b = f.blocks.find(x=>x.id===a.dataset.id); b.max = Math.min(b.type==='rating'?10:11, b.max+1); dirty(); render(); break; }
    case 'rate-less': { const b = f.blocks.find(x=>x.id===a.dataset.id); b.max = Math.max(2, b.max-1); dirty(); render(); break; }
    /* fill */
    case 'pick': {
      const b = f.blocks.find(x=>x.id===a.dataset.id), o = a.dataset.opt;
      if(b.type==='checkboxes'){ const cur = Array.isArray(state.answers[b.id])?state.answers[b.id].slice():[];
        const i = cur.indexOf(o); i>=0?cur.splice(i,1):cur.push(o); state.answers[b.id]=cur; }
      else state.answers[b.id] = state.answers[b.id]===o ? undefined : o;
      delete state.bad[b.id]; render(); break;
    }
    case 'rate': { state.answers[a.dataset.id] = Number(a.dataset.v); delete state.bad[a.dataset.id]; render(); break; }
    case 'next': if(isStepped(f)){ advanceStep(); } else if(validate()) advance(); else render(); break;
    case 'prev': {
      const back = state.hist.length ? state.hist.pop() : null;
      if(isStepped(f)) state.step = back===null ? Math.max(0,state.step-1) : back;
      else state.page = back===null ? Math.max(0,state.page-1) : back;
      state.bad={}; render(); break;
    }
    case 'send': {
      if(!validate()){ render(); break; }
      const j = jumpFrom(pagesOf(f)[state.page], f, state.answers);
      if(j && j.do==='jump' && Number(j.page)!==state.page) advance(); else send();
      break;
    }
    case 'again': state.page=0; state.step=0; state.hist=[]; state.answers={}; state.bad={}; state.done=false; render(); break;
    // a reader asking for every question at once is choosing a view, not
    // editing the form: it must not save, least of all on someone else's copy
    case 'runner': { state.runner = (state.runner||f.theme.runner)==='step'?'grid':'step'; state.page=0; state.step=0; state.hist=[]; state.bad={}; render(); break; }
    /* responses */
    case 'del-sub': {
      const id = a.dataset.id;
      if(state.confirmSub !== id){
        state.confirmSub = id; render();
        setTimeout(()=>{ if(state.confirmSub===id){ state.confirmSub=null; render(); } }, 6000);
        break;
      }
      state.confirmSub = null;
      const rec = store.rowsFor(state.formId).find(r=>r.id===id);
      if(state.openSub === id) state.openSub = null;
      const res = await store.deleteSub(rec);
      toast(res.ok ? 'Response removed' : (res.message || 'Could not remove it'));
      break;
    }
    case 'open-subs': go('responses', a.dataset.id); break;
    case 'open-sub': state.openSub = a.dataset.id; render(); break;
    case 'close-sub': state.openSub = null; state.confirmSub = null; render(); break;
    case 'step-sub': {
      const list = subList();
      const i = list.findIndex(r=>r.id===state.openSub);
      const to = list[i + Number(a.dataset.d)];
      if(to){ state.openSub = to.id; state.confirmSub = null; render(); }
      break;
    }
    case 'copy-csv': copy(csv()); break;
    case 'dl-csv': dlCsv(); break;
  }
});

function copy(txt){
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(()=>toast('Copied')).catch(()=>selectFallback(txt));
  } else selectFallback(txt);
}
function selectFallback(txt){
  const ta = document.createElement('textarea'); ta.value = txt;
  ta.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(ta); ta.select();
  toast('Select and copy — the clipboard is blocked here'); setTimeout(()=>ta.remove(), 8000);
}
function dlCsv(){
  const text = csv();
  const name = ((form().title || 'responses').replace(/[^\w฀-๿\- ]+/g,'').trim() || 'responses') + '.csv';
  try{
    // the BOM is what makes Excel read a UTF-8 CSV as UTF-8; without it Thai
    // answers open as mojibake, which is the whole point of exporting
    const url = URL.createObjectURL(new Blob(['﻿' + text], {type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Downloaded ' + name);
  }catch(e){ copy(text); }
}

/* text binding (no re-render, so the caret stays put) */
document.addEventListener('input', e=>{
  const t = e.target, f = form();
  if(t.dataset.bind==='title' && f){
    f.title = t.value; store.saveForm(f, 'title'); state.dirtyUntil = Date.now()+4000;
    if(t.classList.contains('ftitle')){ fit(t); const b = document.getElementById('ftitle-bar'); if(b) b.value = t.value; }
    return;
  }
  if(t.hasAttribute && t.hasAttribute('data-accent') && f){
    f.theme.accent = t.value; store.saveForm(f, 'accent'); state.dirtyUntil = Date.now()+4000;
    document.querySelectorAll('.canvasform').forEach(el => el.style.setProperty('--f-accent', t.value));
    return;
  }
  if(t.dataset.th && f){ f.theme[t.dataset.th] = t.value; store.saveForm(f, 'th:'+t.dataset.th); state.dirtyUntil = Date.now()+4000; return; }
  if(t.id === 'md-src'){
    state.mdText = t.value;
    const s = document.getElementById('md-sum');
    if(s) s.innerHTML = mdSummary();
    return;
  }
  if(t.id === 'emoji-q'){
    state.emojiQ = t.value;
    const g = document.getElementById('emoji-grid');
    if(g) g.innerHTML = emojiGrid();
    return;
  }
  if(t.dataset.hf !== undefined && f){
    state.testHidden = state.testHidden || {};
    state.testHidden[t.dataset.hf] = t.value;
    const link = document.getElementById('sharelink');
    if(link) link.textContent = linkFor(f, state.testHidden);
    return;
  }
  if(t.dataset.rule && t.dataset.k==='value' && f){
    const r = rules(f).find(x=>x.id===t.dataset.rule);
    if(r){
      upgrade(r);
      const c = nodeById(r, t.dataset.node);
      if(c){ c.value = t.value; store.saveForm(f, 'cond:'+t.dataset.node); state.dirtyUntil = Date.now()+4000; }
    }
    return;
  }
  if(t.classList.contains('q') && state.menu){ state.menu.q = t.value; state.menu.idx = 0; drawMenu(); return; }
  if(t.dataset.block && f){
    const b = f.blocks.find(x=>x.id===t.dataset.block); if(!b) return;
    if(t.dataset.field==='label'){
      if(t.value==='/' && !state.menu){ openMenu('slash', {at:f.blocks.indexOf(b)+1, blockId:b.id, slash:true, rect:t.getBoundingClientRect()}); }
      else if(state.menu && state.menu.slash && state.menu.blockId===b.id){
        if(t.value[0] !== '/'){ closeMenu(); } else { state.menu.q = t.value.slice(1); state.menu.idx = 0; drawMenu(); }
      }
      else {
        const upto = t.value.slice(0, t.selectionStart == null ? t.value.length : t.selectionStart);
        if(!state.menu && /(^|\s)@$/.test(upto)){
          openMenu('pipe', {blockId:b.id, rect:t.getBoundingClientRect()});
        } else if(state.menu && state.menu.kind === 'pipe'){
          const m2 = /(?:^|\s)@([^\s]*)$/.exec(upto);
          if(!m2) closeMenu(); else { state.menu.q = m2[1]; state.menu.idx = 0; drawMenu(); }
        }
      }
      b.label = t.value; fit(t);
    }
    else if(t.dataset.field==='opt'){ const o = b.options.find(o=>o.id===t.dataset.opt); if(o) o.text = t.value; }
    else b[t.dataset.field] = t.value;
    store.saveForm(f, 'blk:'+t.dataset.block+':'+(t.dataset.opt || t.dataset.field));
    state.dirtyUntil = Date.now()+4000;
    return;
  }
  if(t.dataset.a!==undefined && state.view==='fill'){
    const id = t.dataset.a;
    state.answers[id] = t.type==='file' ? (t.files[0]?t.files[0].name:'') : t.value;
    delete state.bad[id];
    if(t.type==='file'){ render(); }
  }
});
document.addEventListener('change', e=>{
  const t = e.target, f = form();
  // the drag is over: redraw so the preset swatches agree with the picker
  if(t.hasAttribute && t.hasAttribute('data-accent') && f){ render(); return; }
  if(t.dataset.rule && f){
    const r = rules(f).find(x=>x.id===t.dataset.rule); if(!r) return;
    const k = t.dataset.k;
    const node = t.dataset.node;
    if(node){
      upgrade(r);
      if(k==='match'){
        // the root group's joiner lives on the rule itself
        if(node === r.id+'-root') r.match = t.value;
        else { const g = nodeById(r, node); if(g) g.match = t.value; }
      } else {
        const c = nodeById(r, node); if(!c) return;
        if(k==='when'){
          c.when = t.value;
          const nb = f.blocks.find(x=>x.id===c.when);
          c.op = 'is';
          c.value = nb && opKind(nb.type)==='pick' ? [((nb.options||[])[0]||{}).id].filter(Boolean) : '';
        } else if(k==='add'){
          if(!t.value) return;
          const was = Array.isArray(c.value) ? c.value : (c.value==null||c.value==='' ? [] : [c.value]);
          if(!was.includes(t.value)) c.value = was.concat(t.value);
        } else c[k] = t.value;
      }
    } else if(k==='do'){
      r.do = t.value;
      const firstWhen = whensOf(r)[0] || '';
      if(r.do==='jump') r.page = Math.min(pageOfBlock(f, firstWhen)+1, pagesOf(f).length-1);
      else if(r.do==='show'||r.do==='hide'){
        if(!r.target){ const after = f.blocks.find(x=>x.type!=='page' && x.id!==firstWhen); r.target = after?after.id:''; }
      }
    } else if(k==='page') r.page = Number(t.value);
    else r[k] = t.value;
    state.dirtyUntil = Date.now()+4000; store.saveForm(f); render(); return;
  }
  if(t.dataset.a!==undefined && state.view==='fill' && (t.tagName==='SELECT'||t.type==='file')){
    state.answers[t.dataset.a] = t.type==='file' ? (t.files[0]?t.files[0].name:'') : t.value;
    delete state.bad[t.dataset.a];
    if(t.type==='file') render();
  }
});

/* keyboard: the editor's spine */
document.addEventListener('keydown', e=>{
  const f = form();
  /* Undo comes before everything else, including the slash menu: if a stray
     block got inserted, the menu is exactly the state you want out of. It
     takes over the browser's own undo inside a field, which is the point —
     a caret-level undo and a document-level one fighting each other is worse
     than either. */
  if(e.key === 'Escape' && drag.live){ dragStop(false); return; }
  if(state.openSub && state.view==='responses'){
    if(e.key === 'Escape'){ state.openSub = null; state.confirmSub = null; render(); return; }
    if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){
      const list = subList();
      const to = list[list.findIndex(r=>r.id===state.openSub) + (e.key === 'ArrowRight' ? 1 : -1)];
      if(to){ e.preventDefault(); state.openSub = to.id; state.confirmSub = null; render(); }
      return;
    }
  }
  if((e.ctrlKey || e.metaKey) && /^[zyZY]$/.test(e.key)){
    if(state.view !== 'build' || !canEdit(f)) return;
    e.preventDefault();
    closeMenu();
    const redo = e.key === 'y' || e.key === 'Y' || e.shiftKey;
    const moved = redo ? undoStack.redo() : undoStack.undo();
    if(!moved) toast(redo ? 'Nothing to redo' : 'Nothing to undo');
    return;
  }
  if(e.target.id==='newfield' && e.key==='Enter'){
    e.preventDefault();
    const btn = document.querySelector('[data-act="add-field"]');
    if(btn) btn.click();
    return;
  }
  if(state.menu){
    const items = menuItems();
    if(e.key==='ArrowDown'){ e.preventDefault(); state.menu.idx = Math.min(items.length-1, state.menu.idx+1); drawMenu(); return; }
    if(e.key==='ArrowUp'){ e.preventDefault(); state.menu.idx = Math.max(0, state.menu.idx-1); drawMenu(); return; }
    // applyType takes the key, not the descriptor the list is built from;
    // the click path passes dataset.k, which is why the mouse worked and Enter did not
    if(e.key==='Enter'){ e.preventDefault(); const pick = items[state.menu.idx]; if(pick) applyType(pick.k); return; }
    if(e.key==='Escape'){ e.preventDefault(); const m=state.menu; closeMenu();
      if(m.slash){ const b = f.blocks.find(x=>x.id===m.blockId); if(b){ b.label=''; state.focus={id:b.id,field:'label'}; render(); } }
      return; }
    if(e.key.length===1 && state.menu.kind==='type'){ state.menu.q += e.key; state.menu.idx=0; drawMenu(); e.preventDefault(); return; }
    if(e.key==='Backspace' && state.menu.kind==='type'){ state.menu.q = state.menu.q.slice(0,-1); drawMenu(); e.preventDefault(); return; }
  }
  if(state.view==='build' && f){
    const t = e.target;
    if(t.classList && t.classList.contains('ftitle') && e.key==='Enter' && !e.shiftKey){
      e.preventDefault();
      const first = f.blocks[0];
      // an untouched first block is somewhere to go, not something to push down
      if(first && !first.label){
        state.sel = first.id; state.focus = {id:first.id, field:'label'};
      } else {
        const nb = block('text','');
        f.blocks.unshift(nb); state.sel = nb.id; state.focus = {id:nb.id, field:'label'};
        store.saveForm(f); state.dirtyUntil = Date.now()+4000;
      }
      render(); return;
    }
    if(t.dataset && t.dataset.field==='label'){
      const b = f.blocks.find(x=>x.id===t.dataset.block); const i = f.blocks.indexOf(b);
      if(e.key==='Enter' && !e.shiftKey){
        e.preventDefault();
        const nb = block('text','');
        f.blocks.splice(i+1, 0, nb); state.sel = nb.id; state.focus = {id:nb.id, field:'label'};
        store.saveForm(f); state.dirtyUntil = Date.now()+4000; render(); return;
      }
      if(e.key==='Backspace' && t.value==='' && f.blocks.length>1){
        e.preventDefault();
        f.blocks.splice(i,1);
        const prev = f.blocks[Math.max(0,i-1)];
        state.sel = prev.id; state.focus = {id:prev.id, field:'label'};
        store.saveForm(f); state.dirtyUntil = Date.now()+4000; render(); return;
      }
      if(e.key==='ArrowUp' && t.selectionStart===0 && i>0){ e.preventDefault(); state.sel=f.blocks[i-1].id; state.focus={id:f.blocks[i-1].id,field:'label'}; render(); return; }
      if(e.key==='ArrowDown' && t.selectionStart===t.value.length && i<f.blocks.length-1){ e.preventDefault(); state.sel=f.blocks[i+1].id; state.focus={id:f.blocks[i+1].id,field:'label'}; render(); return; }
    }
    if(t.dataset && t.dataset.field==='opt'){
      const b = f.blocks.find(x=>x.id===t.dataset.block);
      const oi = b.options.findIndex(o=>o.id===t.dataset.opt);
      if(e.key==='Enter'){ e.preventDefault(); const o={id:uid('o'),text:''}; b.options.splice(oi+1,0,o); state.focus={id:b.id,opt:o.id}; store.saveForm(f); state.dirtyUntil=Date.now()+4000; render(); return; }
      if(e.key==='Backspace' && t.value==='' && b.options.length>1){ e.preventDefault(); b.options.splice(oi,1);
        const p = b.options[Math.max(0,oi-1)]; state.focus={id:b.id,opt:p.id}; store.saveForm(f); state.dirtyUntil=Date.now()+4000; render(); return; }
    }
    if(e.key==='Escape'){ state.sel=null; render(); }
  }
  if(state.view==='fill' && f && !state.done){
    const tag = (e.target.tagName||'').toLowerCase();
    // Enter is how you answer a one-question runner, so it has to work from
    // inside the field. A textarea keeps it for newlines.
    if(e.key==='Enter' && !e.shiftKey && tag!=='textarea' && tag!=='button'){
      e.preventDefault();
      if(isStepped(f)){ advanceStep(); return; }
      const pg = pagesOf(f);
      if(!validate()){ render(); return; }
      if(state.page===pg.length-1){
        const j = jumpFrom(pg[state.page], f, state.answers);
        if(j && j.do==='jump' && Number(j.page)!==state.page) advance(); else send();
      } else advance();
      return;
    }
    if(tag==='input'||tag==='textarea'||tag==='select') return;
    const k = e.key.toUpperCase();
    if(KEYS.includes(k) && k.length===1){
      const page = isStepped(f)
        ? (function(){ const st = stepsOf(f)[state.step]; return st && st.q ? [st.q] : []; })()
        : liveBlocks(pagesOf(f)[state.page], f);
      const q = page.find(b=>b.type==='choice'||b.type==='checkboxes');
      if(q){ const idx = KEYS.indexOf(k); const o = q.options[idx];
        if(o){ e.preventDefault();
          if(q.type==='checkboxes'){ const cur = Array.isArray(state.answers[q.id])?state.answers[q.id].slice():[]; const i2=cur.indexOf(o.id); i2>=0?cur.splice(i2,1):cur.push(o.id); state.answers[q.id]=cur; }
          else state.answers[q.id] = o.id;
          delete state.bad[q.id]; render(); } }
    }

  }
});

/* drag to reorder */
/* ---------- drag to reorder ----------

   This used to be the HTML5 drag API, which asked `e.target.closest('.blk')`
   on every dragover and only called preventDefault when that hit. A browser
   refuses any drop where preventDefault was not called, so 19% of the column
   — above the first block, below the last, around "+ Add a block" — silently
   rejected you. It also never auto-scrolled, and it does not fire from touch
   at all, so on a phone a block could not be moved.

   Pointer events are one path for mouse, pen and touch. The grip is what
   makes that safe: a pointer that goes down on it is unambiguously a drag,
   so there is no long-press and no guessing against a scroll. */
const DRAG_EDGE = 72, DRAG_MAX = 18, DRAG_SLOP = 3;
const drag = {id:null, pid:null, grip:null, el:null, rows:null, to:0, line:null, raf:0, y:0, from:0, live:false, canvas:null, cx:0, cy:0};

/* measured once per drag, in document coordinates, so scrolling does not
   invalidate them */
function dragRows(){
  const canvas = document.querySelector('.canvasform');
  drag.canvas = canvas;
  const c = canvas ? canvas.getBoundingClientRect() : {top:0, left:0};
  drag.cx = c.left + window.scrollX;
  drag.cy = c.top + window.scrollY;
  return [...document.querySelectorAll('#blocks > .blk')].map(el => {
    const r = el.getBoundingClientRect();
    return {id: el.dataset.id, el, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY,
            left: r.left + window.scrollX, width: r.width};
  });
}
/* the insertion point is however many blocks you are already past — there is
   nothing to be "over", so there is nothing to miss */
function dragIndexFor(y){
  const rows = drag.rows; let i = 0;
  while(i < rows.length && y > (rows[i].top + rows[i].bottom) / 2) i++;
  return i;
}
function dragLine(){
  const rows = drag.rows; if(!rows || !rows.length) return;
  if(!drag.line){
    drag.line = document.createElement('div');
    drag.line.className = 'dropline';
    (drag.canvas || document.body).appendChild(drag.line);
  }
  const i = Math.min(drag.to, rows.length);
  const ref = rows[Math.min(i, rows.length - 1)];
  // document coordinates, less the form's own origin
  drag.line.style.left = (ref.left - drag.cx) + 'px';
  drag.line.style.width = ref.width + 'px';
  drag.line.style.top = ((i < rows.length ? ref.top : ref.bottom) - drag.cy - 1) + 'px';
}
function dragScroll(){
  if(!drag.live) return;
  const vy = drag.y - window.scrollY;                 // back into viewport space
  let d = 0;
  if(vy < DRAG_EDGE) d = -Math.ceil((DRAG_EDGE - vy) / DRAG_EDGE * DRAG_MAX);
  else if(vy > window.innerHeight - DRAG_EDGE) d = Math.ceil((vy - (window.innerHeight - DRAG_EDGE)) / DRAG_EDGE * DRAG_MAX);
  if(d){
    const before = window.scrollY;
    window.scrollBy(0, d);
    drag.y += window.scrollY - before;                // the pointer has not moved; the page has
    drag.to = dragIndexFor(drag.y);
    dragLine();
  }
  drag.raf = requestAnimationFrame(dragScroll);
}
function dragStop(commit){
  if(drag.raf) cancelAnimationFrame(drag.raf);
  if(drag.line) drag.line.remove();
  if(drag.el) drag.el.classList.remove('dragging');
  const f = form();
  if(commit && drag.live && f){
    const from = f.blocks.findIndex(b => b.id === drag.id);
    let to = drag.to;
    if(from >= 0 && to !== from && to !== from + 1){
      const [moved] = f.blocks.splice(from, 1);
      if(from < to) to--;
      f.blocks.splice(Math.max(0, Math.min(to, f.blocks.length)), 0, moved);
      store.saveForm(f); state.dirtyUntil = Date.now() + 4000; render();
    }
  }
  Object.assign(drag, {id:null, pid:null, grip:null, el:null, rows:null, to:0, line:null, raf:0, live:false, canvas:null});
}
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('.grip'); if(!g) return;
  if(e.button) return;                                 // left button or touch only
  const f = form();
  if(state.view !== 'build' || !canEdit(f)) return;
  drag.id = g.dataset.id; drag.pid = e.pointerId; drag.grip = g;
  drag.from = drag.y = e.clientY + window.scrollY;
  drag.live = false;
  try{ g.setPointerCapture(e.pointerId); }catch(err){}
  e.preventDefault();
});
document.addEventListener('pointermove', e => {
  if(drag.id === null || e.pointerId !== drag.pid) return;
  drag.y = e.clientY + window.scrollY;
  if(!drag.live){
    if(Math.abs(drag.y - drag.from) < DRAG_SLOP) return;   // a click on the grip is not a drag
    drag.live = true;
    drag.rows = dragRows();
    const row = drag.rows.find(r => r.id === drag.id);
    drag.el = row ? row.el : null;
    if(drag.el) drag.el.classList.add('dragging');
    drag.raf = requestAnimationFrame(dragScroll);
  }
  drag.to = dragIndexFor(drag.y);
  dragLine();
  e.preventDefault();
});
document.addEventListener('pointerup', e => { if(e.pointerId === drag.pid) dragStop(true); });
document.addEventListener('pointercancel', e => { if(e.pointerId === drag.pid) dragStop(false); });

/* fill: validation + submit */
function advance(){
  const f = form(), pages = pagesOf(f);
  const jump = jumpFrom(pages[state.page], f, state.answers);
  if(jump && jump.do==='submit'){ send(); return; }
  state.hist.push(state.page);
  let next = jump ? Math.max(0, Math.min(pages.length-1, Number(jump.page)||0)) : state.page+1;
  while(next < pages.length-1 && !liveBlocks(pages[next], f).length) next++;
  state.page = Math.min(next, pages.length-1);
  window.scrollTo({top:0,behavior:'smooth'});
  render();
}
function validate(){
  const f = form(); const page = isStepped(f)
        ? (function(){ const st = stepsOf(f)[state.step]; return st && st.q ? [st.q] : []; })()
        : liveBlocks(pagesOf(f)[state.page], f);
  state.bad = {};
  page.forEach(b=>{
    if(!isInput(b.type) || !b.required) return;
    const v = state.answers[b.id];
    const empty = v===undefined || v===null || v==='' || (Array.isArray(v) && !v.length);
    if(empty) state.bad[b.id] = 'This question needs an answer.';
    else if(b.type==='email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) state.bad[b.id] = 'Check the email address.';
  });
  const first = Object.keys(state.bad)[0];
  if(first) setTimeout(()=>{ const el = document.querySelector(`[data-q="${first}"]`); if(el) el.scrollIntoView({block:'center',behavior:'smooth'}); }, 0);
  return !first;
}
async function send(){
  if(!validate()){ render(); return; }
  const f = form();
  const kept = {};
  f.blocks.forEach(b=>{
    if(!isInput(b.type)) return;
    const v = state.answers[b.id];
    if(v===undefined || v===null || v==='' || (Array.isArray(v)&&!v.length)) return;
    if(visible(b, f, state.answers)) kept[b.id] = v;
  });
  const rec = {id:uid('s'), formId:f.id, createdAt:Date.now(), answers:JSON.parse(JSON.stringify(kept)),
    hidden:JSON.parse(JSON.stringify(state.hidden||{}))};
  state.done = true; render();
  const res = await store.submit(rec);
  if(!res.ok) toast('Saved on this device — this view cannot write to the shared store');
  else if(res.offline) toast('Saved on this device');
}

/* hash routing: #form-<id> opens the form itself */
function fromHash(){
  const token = readLink().token;
  if(token.startsWith('form-')){
    const id = token.slice(5);
    const f = formById(id);
    if(f){
      state.formId = id; state.view='fill'; state.page=0; state.step=0; state.hist=[];
      state.answers={}; state.bad={}; state.done=false;
      state.hidden = hiddenValues(f);
      return true;
    }
  }
  return false;
}
window.addEventListener('hashchange', ()=>{ if(fromHash()) render(); });
window.addEventListener('resize', ()=>{ if(state.menu) closeMenu(); });

/* ?results=<id> opens a form's responses: the link the agent API hands back.
   Signing in leaves for Google and returns without the query string, so the
   id waits in sessionStorage across that trip. */
const RESULTS_KEY = 'suisei.results';
function openResults(){
  let id = '';
  try{ id = new URLSearchParams(location.search).get('results') || ''; }catch(e){}
  try{ if(id) sessionStorage.setItem(RESULTS_KEY, id); else id = sessionStorage.getItem(RESULTS_KEY) || ''; }catch(e){}
  if(!id) return false;
  const forget = () => { try{ sessionStorage.removeItem(RESULTS_KEY); }catch(e){} };
  if(store.forms[id] && canEdit(store.forms[id])){ forget(); go('responses', id); return true; }
  if(store.sb && !store.user){
    swapUrl(location.pathname);
    state.panel = 'account'; render(); toast('Sign in to read the responses');
    return true;
  }
  forget(); swapUrl(location.pathname);
  toast('That form is not in your workspace'); go('home');
  return true;
}

/* boot */
const original = store.boot.bind(store);
store.boot = async function(){
  await original();
  if(openResults()) return;
  // already open means someone may be typing: fromHash() would empty the answers
  if(state.view==='fill' && form()) state.hidden = hiddenValues(form());
  else if(fromHash()) render();
};
if(bar && stage) store.boot();
