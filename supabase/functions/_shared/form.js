/* The server's copy of the few pieces of src/app.js a new form needs: block
   defaults, newForm's theme, formId, and how an answer reads as text.

   They are copies because app.js is a browser script that cannot be imported
   here. scripts/test.mjs builds the same markdown both ways and fails if the
   two forms differ in anything but their ids and timestamps, so a default
   changed in app.js and not here is caught before it ships. */
import { parseMarkdown } from './markdown.js';

const PH = {short_text:'Type your answer…', long_text:'Type your answer…', number:'0', email:'name@example.com',
  phone:'+81 90 1234 5678', url:'https://', date:'', file:''};
const INPUTS = new Set(['short_text','long_text','choice','checkboxes','dropdown','number','email','phone','url',
  'date','rating','scale','file']);
const ID_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';

const uid = p => (p || '') + Math.random().toString(36).slice(2, 9);

export function formId(){
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return 'f' + Array.from(b, x => ID_ALPHABET[x & 31]).join('');
}

function block(type, label, extra){
  const b = {id:uid('b'), type, label:label || '', required:false, placeholder:PH[type] || ''};
  if (type === 'choice' || type === 'checkboxes' || type === 'dropdown') b.options = [{id:uid('o'), text:''}, {id:uid('o'), text:''}];
  if (type === 'rating') b.max = 5;
  if (type === 'scale') { b.max = 10; b.left = 'Not likely'; b.right = 'Very likely'; }
  return Object.assign(b, extra || {});
}

export function formFromMarkdown(md){
  const spec = parseMarkdown(md);
  const blocks = spec.blocks.map(({options, ...rest}) => {
    const b = block(rest.type, rest.label, rest);
    if (options) b.options = options.map(text => ({id:uid('o'), text}));
    return b;
  });
  const now = Date.now();
  const form = {id:formId(), title:spec.title || 'Untitled form', emoji:'', published:false, blocks, logic:[],
    hidden:spec.hidden.map(name => ({id:uid('h'), name})),
    theme:{accent:'#1f4d52', font:'sans', align:'left', radius:10, bg:'auto', runner:'grid', submit:'Submit',
      thanks:'Thanks for filling this out.'},
    createdAt:now, updatedAt:now};
  if (spec.runner) form.theme.runner = spec.runner;
  return {form, warnings:spec.warnings, spec};
}

/* One response as an agent wants it: keyed by question label, choices as
   their text. Two questions with the same label get " (2)", " (3)". */
export function readableAnswers(form, answers){
  const out = {}, seen = {};
  for (const b of form.blocks || []) {
    if (!INPUTS.has(b.type)) continue;
    let key = (b.label || '').trim() || 'Untitled question';
    seen[key] = (seen[key] || 0) + 1;
    if (seen[key] > 1) key += ` (${seen[key]})`;
    const v = (answers || {})[b.id];
    if (v === undefined || v === null || v === '') { out[key] = null; continue; }
    const text = id => ((b.options || []).find(o => o.id === id) || {}).text ?? id;
    out[key] = Array.isArray(v) ? v.map(text) : b.options ? text(v) : v;
  }
  return out;
}
