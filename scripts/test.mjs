/* Regression tests for the parts of src/app.js that have broken before.
 *
 *   node scripts/test.mjs
 *
 * No dependencies. app.js is one classic browser script, so it is run here in
 * node:vm against a handful of stubbed browser globals, with nothing booted:
 * the boot line at the bottom only fires when #bar and #stage exist, and
 * getElementById always answers null. Every test gets a fresh copy of the app,
 * so state from one cannot leak into the next.
 *
 * One line per test; exits 1 if any fail. */
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/* ======================= the loader and its stubs =======================

   Top-level const/let in a vm script do not become properties of the context
   (only function declarations do), so an export line is appended to the
   source in memory — never on disk — to hand the names the tests need back
   out as ctx.__t. Functions such as render() are reachable on ctx directly
   and can be replaced there; the app's own calls see the replacement. */
// combined the way scripts/build.mjs combines them: markdown.js first
const src = f => readFileSync(resolve(import.meta.dirname, '..', 'src', f), 'utf8').trim();
const SRC = `${src('markdown.js')}\n;\n${src('app.js')}`;
const EXPORTS = `
;globalThis.__t = { undoStack, store, state, canEdit, formById, condsOf, upgrade,
  groupTrue, truthy, condTrue, dropWhen, pruneEmpty, whensOf, formId, subList, csv,
  rules, ID_ALPHABET, parseMarkdown, toMarkdown, formFromMarkdown, openResults, sha256Hex, agentSetup, validate, editFromMarkdown };
;globalThis.__strict = (function(){ return this === undefined; })();`;

// setup(ctx) runs before the app does; returning true leaves render() real
function load(setup){
  const noop = () => {};
  const el = () => ({ style:{ setProperty: noop }, classList:{ add: noop, remove: noop, toggle: noop },
    setAttribute: noop, appendChild: noop, remove: noop, addEventListener: noop, click: noop });
  const mem = new Map();
  const ctx = {
    document: {
      getElementById: () => null,          // null #bar/#stage: nothing boots
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: noop,
      createElement: el,
      body: el(),
      fonts: { ready: Promise.resolve(), load: () => Promise.resolve() },
    },
    localStorage: {
      getItem: k => mem.has(k) ? mem.get(k) : null,
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: k => mem.delete(k),
    },
    location: { search:'', hash:'', pathname:'/', origin:'http://x', href:'http://x/' },
    history: { replaceState: noop },
    navigator: { clipboard: { writeText: () => Promise.resolve() } },
    matchMedia: () => ({ matches:false, addEventListener: noop }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: noop,
    CSS: { supports: () => false },
    crypto: globalThis.crypto,
    URLSearchParams, TextEncoder,
    sessionStorage: (() => { const s = new Map(); return { getItem: k => s.has(k) ? s.get(k) : null,
      setItem: (k, v) => s.set(k, String(v)), removeItem: k => s.delete(k) }; })(),
    fetch: () => Promise.reject(new Error('no network in tests')),
    // saveForm queues a 600 ms Supabase write that is a no-op without a
    // client; unref it so it never holds the process open
    setTimeout: (fn, ms) => { const t = setTimeout(fn, ms); t.unref?.(); return t; },
    clearTimeout: t => clearTimeout(t),
    console,
    SUISEI: {},                            // no url/key: sb is null, no network
  };
  ctx.window = ctx;                        // window is the context itself
  ctx.addEventListener = noop;
  const realRender = setup ? setup(ctx, el) : false;
  vm.createContext(ctx);
  vm.runInContext(SRC + EXPORTS, ctx, { filename: 'src/app.js' });
  ctx.renders = 0;
  if(!realRender) ctx.render = () => { ctx.renders++; };   // render() touches the DOM; count it instead
  // the context has its own Date; this clock is what Date.now() returns inside
  const DateIn = vm.runInContext('Date', ctx);
  let now = 1_000_000;
  DateIn.now = () => now;
  ctx.clock = { set: t => { now = t; }, add: d => { now += d; }, get: () => now };
  return ctx;
}

/* objects from the context have the context's prototypes, which strict deep
   equality rejects; compare plain JSON instead */
const plain = x => x === undefined ? x : JSON.parse(JSON.stringify(x));
const same = (actual, expected, msg) => assert.deepStrictEqual(plain(actual), expected, msg);

/* ============================== the runner ============================== */
const tests = [];
const test = (name, fn) => tests.push({ name, fn });

/* ======================== fixtures ======================== */
function logicForm(){
  return {
    id: 'fLOGIC', title: 'Logic', hidden: [],
    blocks: [
      { id:'q1', type:'choice', label:'Pick', options:[{id:'o1',text:'One'},{id:'o2',text:'Two'},{id:'o3',text:'Three'}] },
      { id:'q2', type:'short_text', label:'Words' },
      { id:'q3', type:'number', label:'How many' },
    ],
    logic: [],
  };
}
function r1(){
  return { id:'r1', match:'all', conds:[
    { id:'c1', when:'q1', op:'is', value:['o1','o2'] },
    { id:'g1', match:'any', conds:[
      { id:'c2', when:'q3', op:'gt', value:'5' },
      { id:'c3', when:'q2', op:'contains', value:'report' },
    ]},
  ], do:'show', target:'q2' };
}
const legacy = () => ({ id:'old', when:'q1', op:'is', value:'o1', do:'show', target:'q2' });

/* ================= 1. condition evaluator ================= */
for (const [answers, want] of [
  [{q1:'o1', q3:'9'}, true],
  [{q1:'o1', q3:'2'}, false],
  [{q1:'o1', q3:'2', q2:'a report'}, true],
  [{q1:'o3', q3:'9'}, false],
  [{q1:'o2', q3:'9'}, true],
  [{q1:['o2','o3'], q3:'9'}, true],
  [{}, false],
]) {
  test(`truthy(r1) is ${want} for ${JSON.stringify(answers)}`, () => {
    const { __t: t } = load();
    assert.equal(t.truthy(r1(), logicForm(), answers), want);
  });
}

test('legacy flat rule: true for q1=o1, false for q1=o3', () => {
  const { __t: t } = load();
  assert.equal(t.truthy(legacy(), logicForm(), {q1:'o1'}), true);
  assert.equal(t.truthy(legacy(), logicForm(), {q1:'o3'}), false);
});

test('legacy flat rule: reading it (condsOf, truthy, whensOf) does not mutate it', () => {
  const { __t: t } = load();
  const r = legacy();
  const before = JSON.stringify(r);
  const view = t.condsOf(r);
  same(view, [{id:'old-c', when:'q1', op:'is', value:'o1'}]);
  t.truthy(r, logicForm(), {q1:'o1'});
  same(t.whensOf(r), ['q1']);
  assert.equal('conds' in r, false, 'condsOf added a conds key');
  assert.equal(JSON.stringify(r), before);
});

test('upgrade() rewrites a flat rule to match:all with one cond, same truth', () => {
  const { __t: t } = load();
  const r = t.upgrade(legacy());
  assert.equal(r.match, 'all');
  same(r.conds, [{id:'old-c', when:'q1', op:'is', value:'o1'}]);
  assert.equal('when' in r || 'op' in r || 'value' in r, false, 'flat keys left behind');
  assert.equal(t.truthy(r, logicForm(), {q1:'o1'}), true);
  assert.equal(t.truthy(r, logicForm(), {q1:'o3'}), false);
});

test('upgrade() leaves an already-grouped rule alone', () => {
  const { __t: t } = load();
  const r = r1(); const before = JSON.stringify(r);
  t.upgrade(r);
  assert.equal(JSON.stringify(r), before);
});

test('an empty group is false (under all and any, and as a whole rule)', () => {
  const { __t: t } = load();
  const f = logicForm();
  assert.equal(t.groupTrue([], 'all', f, {}), false);
  assert.equal(t.groupTrue([], 'any', f, {}), false);
  assert.equal(t.truthy({id:'e', match:'all', conds:[]}, f, {q1:'o1'}), false);
});

test('an empty subgroup under all falsifies a rule whose other cond is true', () => {
  const { __t: t } = load();
  const r = {id:'e', match:'all', conds:[{id:'c1', when:'q1', op:'is', value:['o1']}, {id:'g', match:'any', conds:[]}]};
  assert.equal(t.truthy(r, logicForm(), {q1:'o1'}), false);
});

test('condTrue: is_not on a choice means none of the listed options', () => {
  const { __t: t } = load();
  const f = logicForm(); const c = {id:'x', when:'q1', op:'is_not', value:['o1','o2']};
  assert.equal(t.condTrue(c, f, {q1:'o3'}), true);
  assert.equal(t.condTrue(c, f, {q1:['o3','o2']}), false);
});

test('condTrue: a condition on a deleted question is false, not a throw', () => {
  const { __t: t } = load();
  assert.equal(t.condTrue({id:'x', when:'gone', op:'is', value:'o1'}, logicForm(), {gone:'o1'}), false);
});

/* ================= 2. dropWhen / pruneEmpty ================= */
test('dropWhen(q3) removes only c2', () => {
  const { __t: t } = load();
  const r = r1();
  assert.equal(t.dropWhen(r, 'q3'), true);
  same(r.conds.map(n => n.id), ['c1', 'g1']);
  same(r.conds[1].conds.map(n => n.id), ['c3']);
});

test('dropWhen(q3) then dropWhen(q2) removes the emptied group g1', () => {
  const { __t: t } = load();
  const r = r1();
  t.dropWhen(r, 'q3');
  assert.equal(t.dropWhen(r, 'q2'), true);
  same(r.conds.map(n => n.id), ['c1']);
});

test('pruneEmpty removes an empty group and keeps the rest', () => {
  const { __t: t } = load();
  const r = r1(); r.conds[1].conds = [];
  assert.equal(t.pruneEmpty(r), true);
  same(r.conds.map(n => n.id), ['c1']);
});

test('pruneEmpty removes nested empty groups bottom-up', () => {
  const { __t: t } = load();
  const r = {id:'n', match:'all', conds:[{id:'g', match:'any', conds:[{id:'gg', match:'all', conds:[]}]}]};
  assert.equal(t.pruneEmpty(r), false);
  same(r.conds, []);
});

test('a rule left with no conditions reports false so the caller drops it', () => {
  const { __t: t } = load();
  const r = r1();
  t.dropWhen(r, 'q3'); t.dropWhen(r, 'q2');
  assert.equal(t.dropWhen(r, 'q1'), false);
  same(r.conds, []);
  assert.equal(t.truthy(r, logicForm(), {q1:'o1', q3:'9'}), false);
});

test('dropWhen upgrades a legacy rule and empties it', () => {
  const { __t: t } = load();
  const r = legacy();
  assert.equal(t.dropWhen(r, 'q1'), false);
  same(r.conds, []);
  assert.equal('when' in r, false);
});

/* ================= 3. undoStack ================= */
// a workspace with one form open in the editor, so step() can find it
function editor(){
  const ctx = load(); const t = ctx.__t;
  const f = { id:'fUNDO', title:'', blocks:[{id:'b1', type:'short_text', label:''}], logic:[], hidden:[], theme:{} };
  t.store.forms[f.id] = f;
  t.state.formId = f.id;
  t.undoStack.reset(f);
  return { ctx, t, f: () => t.store.forms['fUNDO'] };
}
// type one character into the title the way the input handler does
const typeChar = (t, f, ch) => { f.title += ch; t.store.saveForm(f, 'title'); };

test('undo: five keyed records within 600 ms make exactly one step', () => {
  const { ctx, t, f } = editor();
  for (const ch of 'abcde') { typeChar(t, f(), ch); ctx.clock.add(100); }
  assert.equal(t.undoStack.past.length, 1);
});

test('undo: a pause over 600 ms with the same key starts a second step', () => {
  const { ctx, t, f } = editor();
  for (const ch of 'abcde') { typeChar(t, f(), ch); ctx.clock.add(100); }
  ctx.clock.add(700);
  typeChar(t, f(), 'X');
  assert.equal(t.undoStack.past.length, 2);
});

test('undo: the window is measured from the last keystroke, not the first', () => {
  const { ctx, t, f } = editor();
  for (const ch of 'abcdefghij') { typeChar(t, f(), ch); ctx.clock.add(500); }  // 4.5 s of steady typing
  assert.equal(t.undoStack.past.length, 1);
});

test('undo: record(f) with no key always starts a new step', () => {
  const { t, f } = editor();
  f().blocks.push({id:'b2', type:'short_text', label:''}); t.store.saveForm(f());
  f().blocks.push({id:'b3', type:'short_text', label:''}); t.store.saveForm(f());
  f().blocks.push({id:'b4', type:'short_text', label:''}); t.store.saveForm(f());
  assert.equal(t.undoStack.past.length, 3);
});

test('undo: a different key inside the window starts a new step', () => {
  const { ctx, t, f } = editor();
  typeChar(t, f(), 'a'); ctx.clock.add(50);
  f().theme.accent = '#000'; t.store.saveForm(f(), 'accent');
  assert.equal(t.undoStack.past.length, 2);
});

test('undo: undo restores the previous step and redo brings it back', () => {
  const { t, f } = editor();
  f().blocks.push({id:'b2', type:'short_text', label:''}); t.store.saveForm(f());
  assert.equal(t.undoStack.undo(), true);
  same(f().blocks.map(b => b.id), ['b1']);
  assert.equal(t.undoStack.redo(), true);
  same(f().blocks.map(b => b.id), ['b1', 'b2']);
  assert.equal(t.undoStack.redo(), false, 'nothing left to redo');
});

test('undo: a new record after an undo clears future', () => {
  const { ctx, t, f } = editor();
  f().blocks.push({id:'b2', type:'short_text', label:''}); t.store.saveForm(f());
  t.undoStack.undo();
  assert.equal(t.undoStack.future.length, 1);
  ctx.clock.add(1000);
  f().title = 'fork'; t.store.saveForm(f(), 'title');
  assert.equal(t.undoStack.future.length, 0);
  assert.equal(t.undoStack.redo(), false);
});

test('undo: undoing the restore does not itself record a step', () => {
  const { t, f } = editor();
  f().blocks.push({id:'b2', type:'short_text', label:''}); t.store.saveForm(f());
  t.undoStack.undo();
  assert.equal(t.undoStack.past.length, 0);
  assert.equal(t.undoStack.future.length, 1);
});

test('undo: undoing a coalesced burst restores the text from before the burst', () => {
  const { ctx, t, f } = editor();
  for (const ch of 'abcde') { typeChar(t, f(), ch); ctx.clock.add(100); }
  t.undoStack.undo();
  assert.equal(f().title, '');
});

test('undo: an edit after a coalesced burst undoes back to the end of the burst', () => {
  // type "abcde" in one burst, pause, then add a block. One undo should take
  // away only the block and leave "abcde" — not drop "bcde" with it.
  const { ctx, t, f } = editor();
  for (const ch of 'abcde') { typeChar(t, f(), ch); ctx.clock.add(100); }
  ctx.clock.add(1000);
  f().blocks.push({id:'b2', type:'short_text', label:''}); t.store.saveForm(f());
  t.undoStack.undo();
  same(f().blocks.map(b => b.id), ['b1'], 'the block should be gone');
  assert.equal(f().title, 'abcde', 'the whole burst should survive one undo');
});

test('undo: two bursts on the same key undo one burst at a time', () => {
  const { ctx, t, f } = editor();
  for (const ch of 'abc') { typeChar(t, f(), ch); ctx.clock.add(100); }
  ctx.clock.add(1000);
  for (const ch of 'xyz') { typeChar(t, f(), ch); ctx.clock.add(100); }
  t.undoStack.undo();
  assert.equal(f().title, 'abc');
  t.undoStack.undo();
  assert.equal(f().title, '');
});

/* ================= 4. formId ================= */
test('formId: 17 chars, starts with f, rest from the 32-letter alphabet', () => {
  const { __t: t } = load();
  assert.equal(t.ID_ALPHABET, 'abcdefghijkmnpqrstuvwxyz23456789');
  for (let i = 0; i < 200; i++) {
    const id = t.formId();
    assert.match(id, /^f[abcdefghijkmnpqrstuvwxyz23456789]{16}$/, id);
  }
});

test('formId: 1000 calls are all distinct', () => {
  const { __t: t } = load();
  const ids = new Set(Array.from({length:1000}, () => t.formId()));
  assert.equal(ids.size, 1000);
});

/* ================= 5. subList ================= */
test('subList: state.rows comes back newest-first', () => {
  const { __t: t } = load();
  t.state.rows = [{id:'a', createdAt:200}, {id:'b', createdAt:500}, {id:'c', createdAt:100}, {id:'d', createdAt:300}];
  same(t.subList().map(r => r.id), ['b', 'd', 'a', 'c']);
  same(t.state.rows.map(r => r.id), ['a', 'b', 'c', 'd'], 'state.rows was sorted in place');
});

test('subList: without state.rows, reads the store newest-first with duplicates dropped', () => {
  const { __t: t } = load();
  t.state.formId = 'fS';
  t.state.rows = null;
  t.store.remote = [{id:'r1', formId:'fS', createdAt:100}, {id:'r2', formId:'fS', createdAt:300}];
  t.store.subs = [{id:'r2', formId:'fS', createdAt:300, local:true}, {id:'r3', formId:'fS', createdAt:200}, {id:'x', formId:'other', createdAt:999}];
  same(t.subList().map(r => r.id), ['r2', 'r3', 'r1']);
});

/* ================= 6. canEdit ================= */
test('canEdit: false for a visiting form, true for your own, false for null', () => {
  const { __t: t } = load();
  const mine = {id:'fMINE'}, theirs = {id:'fTHEIRS'};
  t.store.forms[mine.id] = mine;
  t.store.visiting[theirs.id] = theirs;
  assert.equal(t.canEdit(theirs), false);
  assert.equal(t.canEdit(mine), true);
  assert.equal(t.canEdit({id:'fLOCALDRAFT'}), true);
  assert.equal(t.canEdit(null), false);
  assert.equal(t.canEdit(undefined), false);
});

test('saveForm refuses a visiting form (no store write, no undo step)', () => {
  const { __t: t } = load();
  const theirs = {id:'fTHEIRS', title:'x', blocks:[]};
  t.store.visiting[theirs.id] = theirs;
  t.store.saveForm(theirs, 'title');
  assert.equal(t.store.forms[theirs.id], undefined);
  assert.equal(t.undoStack.id, null);
});

/* ================= 7. csv ================= */
function csvSetup(){
  const ctx = load(); const t = ctx.__t;
  const f = { id:'fCSV', title:'C', hidden:[{name:'src'}], blocks:[
    {id:'h', type:'text', label:'Not a column'},
    {id:'t', type:'short_text', label:'Say "hi", please'},
    {id:'c', type:'choice', label:'Pick', options:[{id:'o1', text:'Yes, "really"'}, {id:'o2', text:'No'}]},
    {id:'k', type:'checkboxes', label:'Many', options:[{id:'k1', text:'A'}, {id:'k2', text:'B'}]},
    {id:'n', type:'long_text', label:''},
  ], logic:[] };
  t.store.forms[f.id] = f;
  t.state.formId = f.id;
  t.state.rows = [
    {id:'s2', createdAt: new Date(2026, 9, 30, 9, 5).getTime(),
     answers:{t:'plain', c:'o2', k:[], n:''}, hidden:{}},
    {id:'s1', createdAt: new Date(2026, 9, 29, 14, 7).getTime(),
     answers:{t:'a, b and "c"', c:'o1', k:['k1','k2'], n:'line one\nline two'}, hidden:{src:'mail'}},
  ];
  return t;
}

// a minimal RFC 4180 reader, so the assertion is about what a spreadsheet sees
function parseCsv(text){
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i+1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  row.push(cell); rows.push(row);
  return rows;
}

test('csv: every cell quoted, quotes doubled, commas and newlines kept inside', () => {
  const t = csvSetup();
  const out = t.csv();
  assert.ok(out.includes('"a, b and ""c"""'), 'text with comma and quotes');
  assert.ok(out.includes('"Yes, ""really"""'), 'choice option text with comma and quotes');
  assert.ok(out.includes('"line one\nline two"'), 'newline kept inside its quotes');
  assert.ok(out.includes('"Say ""hi"", please"'), 'header label quoted');
});

test('csv: parses back to the right grid (header, input columns only, hidden fields)', () => {
  const t = csvSetup();
  same(parseCsv(t.csv()), [
    ['Submitted', 'Say "hi", please', 'Pick', 'Many', 'Long answer', '@src'],
    ['2026-10-29 14:07', 'a, b and "c"', 'Yes, "really"', 'A, B', 'line one\nline two', 'mail'],
    ['2026-10-30 09:05', 'plain', 'No', '', '', ''],
  ]);
});

/* ================= 8. markdown ================= */
test('the combined script still runs in strict mode', () => {
  const ctx = load();
  assert.equal(ctx.__strict, true);
});

const FEEDBACK = `# Hashigo feedback
What happened? [long] *
Email, if you'd like a reply [email]
hidden: version, device
`;

test('markdown: the Hashigo feedback form', () => {
  const { __t: t } = load();
  const s = t.parseMarkdown(FEEDBACK);
  same(s, { title:'Hashigo feedback', hidden:['version','device'], warnings:[], runner:null,
    ids:[null, null], optionIds:[null, null], blocks:[
    { type:'long_text', label:'What happened?', required:true },
    { type:'email', label:"Email, if you'd like a reply", required:false },
  ]});
});

test('markdown: * and the tag in either order; untagged is a short answer', () => {
  const { __t: t } = load();
  const s = t.parseMarkdown('# T\nA [number] *\nB * [number]\nC\nD? *');
  same(s.blocks.map(b => [b.type, b.label, b.required]), [
    ['number','A',true], ['number','B',true], ['short_text','C',false], ['short_text','D?',true],
  ]);
});

test('markdown: option marks pick choice, checkboxes and dropdown', () => {
  const { __t: t } = load();
  const s = t.parseMarkdown(`# T
How often? *
( ) Daily
( ) Weekly
Which devices?
[ ] Phone
[] Laptop
Country [dropdown]
- Japan
- Thailand`);
  same(s.blocks.map(b => [b.type, b.options]), [
    ['choice', ['Daily','Weekly']], ['checkboxes', ['Phone','Laptop']], ['dropdown', ['Japan','Thailand']],
  ]);
  same(s.warnings, []);
});

test('markdown: layout blocks, paragraphs and page breaks', () => {
  const { __t: t } = load();
  const s = t.parseMarkdown('# T\n## About you\n> line one\n> line two\n\n> new para\n---\n### Small\n***');
  same(s.blocks, [
    { type:'h1', label:'About you' }, { type:'text', label:'line one\nline two' },
    { type:'text', label:'new para' }, { type:'page', label:'' },
    { type:'h2', label:'Small' }, { type:'divider', label:'' },
  ]);
});

test('markdown: scale and rating arguments', () => {
  const { __t: t } = load();
  const s = t.parseMarkdown('# T\nLikely? [scale 1-10: Not likely / Very likely]\nStars [rating 7]\nBad [scale 40]');
  same(s.blocks.slice(0, 2), [
    { type:'scale', label:'Likely?', required:false, max:10, left:'Not likely', right:'Very likely' },
    { type:'rating', label:'Stars', required:false, max:7 },
  ]);
  assert.equal(s.warnings.length, 1);
  assert.match(s.warnings[0], /^line 4: \[scale 40\]/);
});

test('markdown: mistakes become warnings, not guesses', () => {
  const { __t: t } = load();
  const s = t.parseMarkdown('( ) orphan\n# T\nAge [number]\n( ) ten\nhidden: ok, bad name, ok\nPick [choice]\nMixed\n( ) a\n[ ] b');
  assert.equal(s.title, 'T');
  same(s.warnings.map(w => w.replace(/^line \d+: /, '')), [
    'option "orphan" has no question above it',
    'option "ten" under a [number] question',
    'hidden field "bad name": use letters, digits, _ and - only',
    'hidden field "ok" twice',
    'option "b" is marked differently from the ones above it; kept as a choice option',
    '"Pick" is a choice question with no options',
  ]);
  same(s.blocks[2].options, ['a', 'b']);
  same(s.hidden, ['ok']);
});

test('markdown: an unknown bracket stays in the label; comments are ignored', () => {
  const { __t: t } = load();
  const s = t.parseMarkdown('<!-- note\nstill note -->\n# T\nUse [brackets] here [note]');
  same(s.blocks, [{ type:'short_text', label:'Use [brackets] here [note]', required:false }]);
});

test('markdown: formFromMarkdown builds a real form with ids and defaults', () => {
  const { __t: t } = load();
  const { form: f, warnings } = t.formFromMarkdown(FEEDBACK + 'Pick\n( ) A\n( ) B\n');
  same(warnings, []);
  assert.match(f.id, /^f[a-z2-9]{16}$/);
  assert.equal(f.published, false);
  same(f.hidden.map(h => h.name), ['version', 'device']);
  assert.ok(f.hidden.every(h => h.id));
  same(f.blocks.map(b => b.type), ['long_text', 'email', 'choice']);
  assert.equal(f.blocks[1].placeholder, 'name@example.com', 'block() defaults applied');
  same(f.blocks[2].options.map(o => o.text), ['A', 'B']);
  assert.equal(new Set(f.blocks.map(b => b.id)).size, 3);
  assert.ok(f.theme && f.theme.submit, 'newForm() theme present');
});

test('markdown: round trip keeps every block a person reads', () => {
  const { __t: t } = load();
  const md = `# Survey

## About you
> Two lines
> of text

> Another paragraph

Name *
Age [number]
How often? *
( ) Daily
( ) Weekly
Devices
[ ] Phone
[ ] Laptop
Country [dropdown]
- Japan
---
Likely? [scale 10: Not likely / Very likely]
Stars [rating]
Site [link]
***
When [date] *

hidden: source, plan
`;
  const { form } = t.formFromMarkdown(md);
  assert.equal(t.toMarkdown(form), md);
});

test('markdown: toMarkdown says when logic was left out', () => {
  const { __t: t } = load();
  const md = t.toMarkdown({ ...logicForm(), logic:[r1()] });
  assert.match(md, /<!-- 1 logic rule not shown/);
  assert.equal(t.parseMarkdown(md).warnings.length, 0, 'the comment reads back as nothing');
});

test('markdown: a stored form with an empty choice list keeps its type on the way back', () => {
  const { __t: t } = load();
  const md = t.toMarkdown({ title:'T', blocks:[{ id:'x', type:'checkboxes', label:'Pick', options:[] }] });
  assert.equal(t.parseMarkdown(md).blocks[0].type, 'checkboxes');
});

test('markdown: the guide an agent is given parses cleanly, every type it names included', () => {
  const ctx = load(); const t = ctx.__t;
  const guide = vm.runInContext('MARKDOWN_GUIDE', ctx);
  const example = guide.split('\n\nRules:')[0].split('\n').slice(2).join('\n');
  const s = t.parseMarkdown(example);
  same(s.warnings, []);
  assert.equal(s.title, 'Form title');
  same(s.hidden, ['source', 'version']);
  const named = [...guide.matchAll(/\[(long|email|number|phone|link|date|file|rating|scale|dropdown)\b[^\]]*\]/g)].map(m => m[0]);
  for (const tag of named) {
    const q = t.parseMarkdown(`# T\nQ ${tag}\n- a`).blocks[0];
    assert.notEqual(q.type, 'short_text', `${tag} was not read as a type`);
  }
});

/* ================= 8b. editing through markdown ================= */
function editable(){
  return {
    id:'fEDIT', title:'Old title', emoji:'', published:true, createdAt:1,
    hidden:[{id:'h1', name:'version'}],
    theme:{runner:'grid', accent:'#000'},
    blocks:[
      {id:'q1', type:'long_text', label:'What happened?', required:true, placeholder:'custom ph', ref:'what'},
      {id:'q2', type:'choice', label:'How often?', required:false, placeholder:'',
        options:[{id:'o1', text:'Daily'}, {id:'o2', text:'Weekly'}]},
      {id:'q3', type:'email', label:'Email', required:false, placeholder:'name@example.com'},
    ],
    logic:[
      {id:'r1', match:'all', conds:[{id:'c1', when:'q2', op:'is', value:['o1']}], do:'show', target:'q3'},
      {id:'r2', match:'all', conds:[{id:'c2', when:'hidden:version', op:'is', value:'x'}], do:'show', target:'q1'},
    ],
  };
}

test('edit: toMarkdown with ids marks every block and option, and runner shows', () => {
  const { __t: t } = load();
  const f = editable(); f.theme.runner = 'step';
  const md = t.toMarkdown(f, {ids:true});
  assert.ok(md.includes('runner: one at a time'));
  assert.ok(md.includes('What happened? [long] * {#q1}'));
  assert.ok(md.includes('( ) Daily {#o1}'));
  same(t.parseMarkdown(md).warnings, []);
});

test('edit: an untouched round trip changes nothing a respondent or an answer depends on', () => {
  const { __t: t } = load();
  const old = editable();
  const { form, removed, warnings } = t.editFromMarkdown(old, t.toMarkdown(old, {ids:true}));
  same(warnings, []); same(removed, []);
  same(form.blocks, old.blocks);
  same(form.logic, old.logic);
  same(form.hidden, old.hidden);
  assert.equal(form.id, 'fEDIT'); assert.equal(form.published, true);
});

test('edit: reword, reorder, add and remove keep the ids that answers use', () => {
  const { __t: t } = load();
  const old = editable();
  const md = `# New title
runner: one at a time
Email address [email] {#q3}
How often do you study? *
( ) Every day {#o1}
( ) Now and then
Anything else? [long]
hidden: version, device`;
  const { form, removed, warnings } = t.editFromMarkdown(old, md);
  assert.equal(form.title, 'New title');
  assert.equal(form.theme.runner, 'step');
  assert.equal(form.theme.accent, '#000', 'the rest of the theme is kept');
  same(form.blocks.map(b => b.label), ['Email address', 'How often do you study?', 'Anything else?']);
  assert.equal(form.blocks[0].id, 'q3', 'marked block keeps its id when moved');
  assert.notEqual(form.blocks[1].id, 'q2', 'the choice lost its marker, so it is new');
  same(removed.map(b => b.id), ['q1', 'q2']);
  same(form.hidden.map(h => h.id === 'h1' ? 'kept' : 'new'), ['kept', 'new']);
  same(form.logic, [], 'both rules pointed at removed questions');
  assert.ok(warnings.some(w => /2 logic rules removed/.test(w)));
});

test('edit: options keep their ids by marker, new ones get new ids', () => {
  const { __t: t } = load();
  const old = editable();
  const md = t.toMarkdown(old, {ids:true}).replace('( ) Weekly {#o2}', '( ) Weekly or so {#o2}\n( ) Monthly');
  const { form, warnings } = t.editFromMarkdown(old, md);
  same(warnings, []);
  const q2 = form.blocks.find(b => b.id === 'q2');
  same(q2.options.map(o => o.text), ['Daily', 'Weekly or so', 'Monthly']);
  same(q2.options.slice(0, 2).map(o => o.id), ['o1', 'o2']);
  assert.ok(!['o1', 'o2'].includes(q2.options[2].id));
  same(form.logic.map(r => r.id), ['r1', 'r2'], 'rules still valid');
});

test('edit: a kept block keeps what markdown does not describe; a type change takes the new defaults', () => {
  const { __t: t } = load();
  const old = editable();
  const md = t.toMarkdown(old, {ids:true}).replace('What happened? [long] * {#q1}', 'What happened, briefly? * {#q1}')
    .replace('Email [email] {#q3}', 'Email [email] {#q3}');
  const { form } = t.editFromMarkdown(old, md);
  const q1 = form.blocks.find(b => b.id === 'q1');
  assert.equal(q1.type, 'short_text');
  assert.equal(q1.ref, 'what', 'the @ piping key survives a type change');
  const keep = t.editFromMarkdown(old, t.toMarkdown(old, {ids:true}).replace('What happened?', 'What went wrong?')).form.blocks[0];
  assert.equal(keep.placeholder, 'custom ph');
  assert.equal(keep.label, 'What went wrong?');
});

test('edit: unknown or repeated markers are warned about and treated as new', () => {
  const { __t: t } = load();
  const old = editable();
  const { form, warnings: all } = t.editFromMarkdown(old, '# T\nA {#nope}\nB {#q1}\nC {#q1}');
  const warnings = all.filter(w => w.includes('{#'));
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /\{#nope\} is not in this form/);
  assert.match(warnings[1], /\{#q1\} is used twice/);
  assert.equal(form.blocks[1].id, 'q1');
  assert.ok(form.blocks[0].id !== 'nope' && form.blocks[2].id !== 'q1');
});

test('edit: markers on a new form are ignored, and runner applies', () => {
  const { __t: t } = load();
  const { form, warnings } = t.formFromMarkdown('# T\nrunner: one at a time\nA {#q1}\n( ) x {#o1}');
  same(warnings, []);
  assert.notEqual(form.blocks[0].id, 'q1');
  assert.equal(form.theme.runner, 'step');
  assert.equal(form.blocks[0].label, 'A');
});

/* ================= 9. the agent function's copies ================= */
const sharedDir = resolve(import.meta.dirname, '..', 'supabase', 'functions', '_shared');
const sharedUrl = f => 'file:///' + resolve(sharedDir, f).replace(/\\/g, '/');
const noIds = x => JSON.parse(JSON.stringify(x, (k, v) =>
  k === 'id' ? 'ID' : (k === 'createdAt' || k === 'updatedAt') ? undefined : v));

test('agent: the generated parser is the current src/markdown.js (run the build)', () => {
  const gen = readFileSync(resolve(sharedDir, 'markdown.js'), 'utf8');
  const body = src('markdown.js').replace(/^if \(typeof module !== 'undefined'\).*$/m, '').trim();
  assert.ok(gen.replace(/^export \{.*$/m, '').includes(body), 'supabase/functions/_shared/markdown.js is stale');
});

test('agent: the server builds the same form as the editor, ids aside', async () => {
  const { formFromMarkdown: server } = await import(sharedUrl('form.js'));
  const { __t: t } = load();
  const md = `# Every type\n## Head\n> Para\nA\nB [long] *\nC [number]\nD [email]\nE [phone]\nF [link]\nG [date]\nH [file]
I [rating]\nJ [scale 7: lo / hi]\nK\n( ) x\nL\n[ ] y\nM [dropdown]\n- z\n---\n***\nhidden: a, b`;
  const fromApp = plain(t.formFromMarkdown(md));
  const fromServer = server(md);
  same(noIds(fromServer), noIds(fromApp));
  assert.match(fromServer.form.id, /^f[abcdefghijkmnpqrstuvwxyz23456789]{16}$/);
});

test('agent: answers read back by question label, choices as text, repeats numbered', async () => {
  const { readableAnswers } = await import(sharedUrl('form.js'));
  const f = { blocks:[
    {id:'h', type:'text', label:'intro'},
    {id:'a', type:'short_text', label:'Name'},
    {id:'b', type:'choice', label:'Pick', options:[{id:'o1', text:'One'}, {id:'o2', text:'Two'}]},
    {id:'c', type:'checkboxes', label:'Pick', options:[{id:'k1', text:'A'}, {id:'k2', text:'B'}]},
    {id:'d', type:'rating', label:'Stars'},
    {id:'e', type:'long_text', label:''},
  ]};
  assert.deepStrictEqual(readableAnswers(f, {a:'Zach', b:'o2', c:['k1','k2'], d:4}),
    {Name:'Zach', Pick:'Two', 'Pick (2)':['A','B'], Stars:4, 'Untitled question':null});
});

test('results link: ?results=<id> opens your form\'s responses', () => {
  const ctx = load(); const t = ctx.__t;
  t.store.forms.fR = { id:'fR', title:'R', blocks:[], logic:[], hidden:[] };
  ctx.location.search = '?results=fR';
  assert.equal(t.openResults(), true);
  assert.equal(t.state.view, 'responses');
  assert.equal(t.state.formId, 'fR');
  assert.equal(ctx.sessionStorage.getItem('suisei.results'), null, 'kept the id after using it');
});

test('results link: a form not in the workspace goes home, and nothing waits', () => {
  const ctx = load(); const t = ctx.__t;
  ctx.location.search = '?results=fNOPE';
  ctx.toast = () => {};
  assert.equal(t.openResults(), true);
  assert.equal(t.state.view, 'home');
  assert.equal(ctx.sessionStorage.getItem('suisei.results'), null);
});

test('results link: no parameter and nothing waiting does nothing', () => {
  const ctx = load();
  assert.equal(ctx.__t.openResults(), false);
});

test('agent tokens: the stored hash is the SHA-256 the function computes', async () => {
  const { __t: t } = load();
  const { createHash } = await import('node:crypto');
  const tok = 'suisei_abc';
  assert.equal(await t.sha256Hex(tok), createHash('sha256').update(tok).digest('hex'));
});

test('agent setup: carries the token and the whole markdown guide', () => {
  const ctx = load();
  const s = ctx.__t.agentSetup('suisei_TOKEN');
  assert.ok(s.includes('Authorization: Bearer suisei_TOKEN'));
  assert.ok(s.endsWith(vm.runInContext('MARKDOWN_GUIDE', ctx)));
});

test('runner: switching to one at a time checks only the question on screen', () => {
  // a grid form that the respondent switched to one at a time: OK used to
  // validate the whole page, so a later required question blocked it forever
  const ctx = load(); const t = ctx.__t;
  const f = { id:'fRUN', title:'R', hidden:[], logic:[], theme:{runner:'grid'}, blocks:[
    {id:'a', type:'long_text', label:'What happened?', required:true},
    {id:'b', type:'short_text', label:'Then?', required:true},
  ]};
  t.store.forms[f.id] = f; t.state.formId = f.id; t.state.view = 'fill';
  t.state.answers = {a:'something'}; t.state.step = 0;
  t.state.runner = 'step';
  assert.equal(t.validate(), true, 'the step on screen is answered');
  t.state.runner = null;
  assert.equal(t.validate(), false, 'the grid page still needs both');
});

/* ---- what a link paints while it loads ----
   Boots the app for real, against a Supabase that answers a tick late, and
   keeps every stage it painted. The workspace must not be one of them. */
async function openLink({ user = null, cached = null, owned = [], served = null, during } = {}){
  const paints = [];
  const late = v => new Promise(ok => setImmediate(() => ok(v)));
  const ctx = load((ctx, el) => {
    const node = () => Object.assign(el(), { innerHTML: '',
      querySelector: () => null, querySelectorAll: () => [], contains: () => false });
    const nodes = { bar: node(), stage: node(), layer: node() };
    Object.defineProperty(nodes.stage, 'innerHTML', { get: () => paints.at(-1) || '', set: v => paints.push(v) });
    ctx.document.getElementById = id => nodes[id] || null;
    ctx.location.search = '?form=fLINK';
    if(cached) ctx.localStorage.setItem('suisei.v1', JSON.stringify({ forms: { fLINK: cached } }));
    ctx.SUISEI = { url:'http://db', key:'k' };
    const table = name => { const q = { select: () => q, eq: () => q, limit: () => q, order: () => q,
      then: (a, b) => late({ data: name === 'forms' ? owned.map(doc => ({ id: doc.id, doc, published: true })) : [], error: null }).then(a, b) }; return q; };
    ctx.supabase = { createClient: () => ({
      auth: { getSession: () => late({ data: { session: user ? { user } : null } }), onAuthStateChange: () => {} },
      rpc: () => late({ data: served ? [{ id: served.id, doc: served }] : [], error: null }),
      from: table,
    }) };
    return true;
  });
  if(during) during(ctx.__t);
  for(let i = 0; i < 30; i++) await late();
  return { ctx, t: ctx.__t, paints, sawHome: paints.some(h => h.includes('My workspace')) };
}
const linkForm = () => ({ id:'fLINK', title:'Lunch', hidden:[], logic:[], theme:{runner:'page'},
  blocks:[{ id:'a', type:'short_text', label:'Your name?' }] });

test('form link: a respondent never sees the workspace while the form loads', async () => {
  const { t, paints, sawHome } = await openLink({ served: linkForm() });
  assert.match(paints[0], /Loading the form/);
  assert.equal(sawHome, false, 'painted the workspace');
  assert.equal(t.state.view, 'fill');
  assert.match(paints.at(-1), /Your name\?/);
});

test('form link: your own form, on a device that has not cached it', async () => {
  const { t, sawHome } = await openLink({ user: { id:'u', email:'z@x' }, owned: [linkForm()] });
  assert.equal(sawHome, false, 'painted the workspace');
  assert.equal(t.state.view, 'fill');
});

test('form link: a cached copy that is only a visit stays on screen', async () => {
  const { t, sawHome } = await openLink({ cached: linkForm(), served: linkForm() });
  assert.equal(sawHome, false, 'painted the workspace');
  assert.equal(t.state.view, 'fill');
  assert.equal(t.canEdit(t.formById('fLINK')), false, 'still treated as yours');
});

test('form link: answers typed while the rest of boot runs are kept', async () => {
  const { t } = await openLink({ cached: linkForm(), served: linkForm(),
    during: t => { t.state.answers.a = 'Zach'; } });
  assert.equal(t.state.answers.a, 'Zach');
});

test('form link: a form that is gone says so', async () => {
  const { paints, sawHome } = await openLink();
  assert.equal(sawHome, false, 'painted the workspace');
  assert.match(paints.at(-1), /not available/);
});

/* ============================== run ============================== */
let failed = 0;
for (const { name, fn } of tests) {
  try { await fn(); console.log(`ok    ${name}`); }
  catch (e) {
    failed++;
    console.log(`FAIL  ${name}`);
    console.log(String(e && e.message || e).split('\n').map(l => '      ' + l).join('\n'));
  }
}
console.log(`\n${tests.length - failed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
