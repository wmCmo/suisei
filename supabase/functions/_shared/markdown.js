// GENERATED from src/markdown.js by scripts/build.mjs. Edit that file instead.
"use strict";
/* Forms as markdown, so an agent (or anyone) can write one as plain text.

     # Hashigo feedback
     What happened? [long] *
     Email, if you'd like a reply [email]
     hidden: version, device

   One line per block. A question's type is a tag at the end of the line, and a
   trailing * makes it required (either order). A line with no tag is a short
   answer. Options follow their question on their own lines: ( ) for one
   choice, [ ] for several, - under a [dropdown]. ## and ### are headings, > is
   a text block, --- a page break, *** a divider, "hidden: a, b" names the
   fields a link can fill. Logic is not written here yet.

   parseMarkdown() returns a spec with no ids: the app turns it into a form
   with its own block() and newForm(), and anything else (a server, a test)
   can do the same. toMarkdown() takes a stored form and gives the text back.
   This file has no DOM and no globals beyond its two functions, so it runs in
   the browser, in node:vm and in Deno alike. */

const MD_TAGS = {
  short: 'short_text', long: 'long_text', choice: 'choice', checkboxes: 'checkboxes',
  dropdown: 'dropdown', number: 'number', email: 'email', phone: 'phone', link: 'url',
  date: 'date', rating: 'rating', scale: 'scale', file: 'file',
};
const MD_TAG_OF = Object.fromEntries(Object.entries(MD_TAGS).map(([k, v]) => [v, k]));

/* "[scale 10: Not likely / Very likely]" -> {max, left, right};
   "[rating 7]" -> {max}. Bad numbers are reported, not guessed. */
function mdTagExtra(tag, arg, warn){
  const extra = {};
  if (!arg) return extra;
  if (tag !== 'scale' && tag !== 'rating') { warn(`[${tag}] takes nothing after it: "${arg}" ignored`); return extra; }
  const [range, ends] = arg.split(':');
  const m = range.trim().match(/^(?:1\s*-\s*)?(\d+)$/);
  const top = tag === 'rating' ? 10 : 11;
  if (m && +m[1] >= 2 && +m[1] <= top) extra.max = +m[1];
  else warn(`[${tag} ${arg}]: the top must be a whole number from 2 to ${top}`);
  if (ends !== undefined) {
    if (tag === 'rating') warn('[rating] has no end labels');
    else {
      const [left, right = ''] = ends.split('/').map(s => s.trim());
      extra.left = left; extra.right = right;
    }
  }
  return extra;
}

function parseMarkdown(md){
  const spec = { title: '', blocks: [], hidden: [], runner: null, ids: [], optionIds: [], warnings: [] };
  let last = null;           // the question that option lines attach to
  let n = 0;
  const warn = msg => spec.warnings.push(`line ${n}: ${msg}`);
  const lines = String(md == null ? '' : md).replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, '')).split(/\r?\n/);

  for (const raw of lines) {
    n++;
    let line = raw.trim();
    if (!line) {
      // a blank line ends a > paragraph, so the next > starts a new text block
      const prev = spec.blocks[spec.blocks.length - 1];
      if (prev) delete prev._open;
      continue;
    }
    // {#id} at the end of a line names the block or option it came from, so
    // an edit can update that one instead of making a new one (mergeForm)
    let id = null;
    const mk = line.match(/\s*\{#([A-Za-z0-9_-]{1,40})\}$/);
    if (mk) { id = mk[1]; line = line.slice(0, mk.index).trim(); }

    let m;
    if ((m = line.match(/^#\s+(.*)$/))) {
      if (spec.title) warn('a second # title; use ## for a heading inside the form');
      else spec.title = m[1].trim();
      last = null; continue;
    }
    if ((m = line.match(/^runner\s*:\s*(.*)$/))) {
      const v = m[1].trim().toLowerCase();
      if (/^(one at a time|one|step)$/.test(v)) spec.runner = 'step';
      else if (/^(all at once|all|grid)$/.test(v)) spec.runner = 'grid';
      else warn(`runner "${m[1].trim()}": use "one at a time" or "all at once"`);
      last = null; continue;
    }
    if ((m = line.match(/^##\s+(.*)$/)))  { spec.blocks.push({ type: 'h1', label: m[1].trim(), _id: id }); last = null; continue; }
    if ((m = line.match(/^###\s+(.*)$/))) { spec.blocks.push({ type: 'h2', label: m[1].trim(), _id: id }); last = null; continue; }
    if (/^-{3,}$/.test(line))  { spec.blocks.push({ type: 'page', label: '', _id: id }); last = null; continue; }
    if (/^\*{3,}$/.test(line)) { spec.blocks.push({ type: 'divider', label: '', _id: id }); last = null; continue; }
    if ((m = line.match(/^>\s?(.*)$/))) {
      const prev = spec.blocks[spec.blocks.length - 1];
      // consecutive > lines are one paragraph, as in markdown
      if (prev && prev.type === 'text' && prev._open) { prev.label += '\n' + m[1]; if (id && !prev._id) prev._id = id; }
      else spec.blocks.push({ type: 'text', label: m[1], _open: true, _id: id });
      last = null; continue;
    }
    if ((m = line.match(/^hidden\s*:\s*(.*)$/))) {
      for (const name of m[1].split(',').map(s => s.trim()).filter(Boolean)) {
        if (!/^[A-Za-z_][\w-]*$/.test(name)) warn(`hidden field "${name}": use letters, digits, _ and - only`);
        else if (spec.hidden.includes(name)) warn(`hidden field "${name}" twice`);
        else spec.hidden.push(name);
      }
      last = null; continue;
    }

    // option lines
    if ((m = line.match(/^(\(\s?\)|\[\s?\]|-)\s+(.*)$/))) {
      const kind = m[1] === '-' ? 'dropdown' : m[1][0] === '(' ? 'choice' : 'checkboxes';
      if (!last) { warn(`option "${m[2]}" has no question above it`); continue; }
      if (!last.options) {
        // the first option decides the type, unless the question already said
        if (last._tagged && !['choice', 'checkboxes', 'dropdown'].includes(last.type)) {
          warn(`option "${m[2]}" under a [${MD_TAG_OF[last.type]}] question`); continue;
        }
        if (!last._tagged) last.type = kind;
        last.options = [];
        last._mark = kind;
      } else if (kind !== last._mark) {
        warn(`option "${m[2]}" is marked differently from the ones above it; kept as a ${MD_TAG_OF[last.type]} option`);
      }
      last.options.push(m[2].trim());
      (last._optIds || (last._optIds = []))[last.options.length - 1] = id;
      continue;
    }

    // anything else is a question
    let text = line, required = false, tag = null, arg = '';
    for (let i = 0; i < 2; i++) {
      if (/\s\*$/.test(text) || text === '*') { required = true; text = text.replace(/\s*\*$/, ''); }
      const t = text.match(/\s*\[([a-z]+)(?:\s+([^\]]*))?\]$/i);
      if (t && MD_TAGS[t[1].toLowerCase()] && !tag) {
        tag = t[1].toLowerCase(); arg = (t[2] || '').trim();
        text = text.slice(0, t.index);
      }
    }
    const q = { type: tag ? MD_TAGS[tag] : 'short_text', label: text.trim(), required, _id: id };
    if (tag) { q._tagged = true; Object.assign(q, mdTagExtra(tag, arg, warn)); }
    if (!q.label) warn('a question with no words');
    spec.blocks.push(q);
    last = q;
  }

  for (const b of spec.blocks) {
    if (['choice', 'checkboxes', 'dropdown'].includes(b.type) && !(b.options && b.options.length)) {
      spec.warnings.push(`"${b.label}" is a ${MD_TAG_OF[b.type]} question with no options`);
      b.options = [];
    }
    // markers travel beside the blocks, not in them, so a builder that knows
    // nothing about editing makes the same block either way
    spec.ids.push(b._id || null);
    spec.optionIds.push(b.options ? b.options.map((_, i) => (b._optIds || [])[i] || null) : null);
    delete b._tagged; delete b._open; delete b._mark; delete b._id; delete b._optIds;
  }
  if (!spec.title) spec.title = 'Untitled form';
  return spec;
}

/* Rules point at blocks by id (when, target) and at hidden fields as
   "hidden:name". A rule left pointing at something the edit removed would
   misfire, so it goes, and the caller is told. */
function mdRuleRefs(node, out){
  if (!node || typeof node !== 'object') return out;
  if (typeof node.when === 'string') out.push(node.when);
  if (typeof node.target === 'string' && node.target) out.push(node.target);
  for (const c of node.conds || []) mdRuleRefs(c, out);
  return out;
}

/* An edit: the stored form `old`, the markdown's spec, and `built`, a fresh
   form the caller made from that same spec with its own builder (blocks in
   the same order). A block or option whose {#id} names one of old's keeps
   that id and everything markdown does not describe (placeholder, the @ key
   used for piping), so answers already given still line up with it. A line
   with no marker is new. A block of old that no line names is removed:
   `removed` lists them, so the caller can say what had answers. */
function mergeForm(old, spec, built){
  const warnings = [];
  const oldById = new Map((old.blocks || []).map(b => [b.id, b]));
  const used = new Set();
  const label = b => (b.label || b.type).split('\n')[0];

  const blocks = built.blocks.map((nb, i) => {
    const id = spec.ids[i];
    if (!id) return nb;
    const ob = oldById.get(id);
    if (!ob) { warnings.push(`{#${id}} is not in this form; "${label(nb)}" was added as new`); return nb; }
    if (used.has(id)) { warnings.push(`{#${id}} is used twice; the second, "${label(nb)}", was added as new`); return nb; }
    used.add(id);
    let b;
    if (ob.type !== nb.type) {
      // a new type brings its own defaults; only identity carries over
      b = Object.assign({}, nb, { id });
      if (ob.ref) b.ref = ob.ref;
    } else {
      b = Object.assign({}, ob, { label: nb.label, required: nb.required });
      for (const k of ['max', 'left', 'right']) if (k in nb) b[k] = nb[k];
    }
    if (nb.options) {
      const oldOpts = new Set((ob.options || []).map(o => o.id));
      const seen = new Set();
      b.options = nb.options.map((o, j) => {
        const oid = (spec.optionIds[i] || [])[j];
        if (oid && oldOpts.has(oid) && !seen.has(oid)) { seen.add(oid); return { id: oid, text: o.text }; }
        return o;
      });
    }
    return b;
  });

  const removed = (old.blocks || []).filter(b => !used.has(b.id));
  const names = new Map((old.hidden || []).map(h => [h.name, h]));
  const hidden = (built.hidden || []).map(h => names.get(h.name) || h);

  const ids = new Set(blocks.map(b => b.id));
  const hiddenNames = new Set(hidden.map(h => h.name));
  const live = ref => ref.startsWith('hidden:') ? hiddenNames.has(ref.slice(7)) : ids.has(ref);
  const logic = (old.logic || []).filter(r => mdRuleRefs(r, []).every(live));
  const dropped = (old.logic || []).length - logic.length;
  if (dropped) warnings.push(`${dropped} logic rule${dropped === 1 ? '' : 's'} removed: they used a question or hidden field that is gone`);
  const pages = bs => bs.filter(b => b.type === 'page').length;
  if (logic.some(r => r.do === 'jump') && pages(blocks) !== pages(old.blocks || [])) {
    warnings.push('the number of pages changed: check that "jump to page" rules still go where you meant');
  }

  const form = Object.assign({}, old, {
    title: spec.title, blocks, hidden, logic,
    theme: Object.assign({}, old.theme, spec.runner ? { runner: spec.runner } : {}),
    updatedAt: Date.now(),
  });
  return { form, removed, warnings };
}

/* A stored form back to text. With {ids:true} every block and option carries
   its {#id}, which is what makes an edit of this text safe to send back
   (mergeForm). Logic and most of the theme have no markdown yet; a comment
   says so rather than dropping them silently. */
function toMarkdown(form, opts){
  const withIds = !!(opts && opts.ids);
  const tagOf = x => withIds && x.id ? ` {#${x.id}}` : '';
  const out = [`# ${form.title || 'Untitled form'}`, ''];
  if (form.theme && form.theme.runner === 'step') out.push('runner: one at a time', '');
  for (const b of form.blocks || []) {
    const label = String(b.label || '').trim();
    const mk = tagOf(b);
    switch (b.type) {
      case 'h1': out.push(`## ${label}${mk}`); break;
      case 'h2': out.push(`### ${label}${mk}`); break;
      // the blank line after it keeps two text blocks in a row from merging
      case 'text': out.push(...(label ? label.split('\n') : ['']).map((l, i) => (l ? `> ${l}` : '>') + (i === 0 ? mk : '')), ''); break;
      case 'page': out.push(`---${mk}`); break;
      case 'divider': out.push(`***${mk}`); break;
      default: {
        let tag = '';
        const opts = b.options || [];
        if (b.type === 'scale') {
          const ends = (b.left || b.right) ? `: ${b.left || ''} / ${b.right || ''}` : '';
          tag = ` [scale ${b.max}${ends}]`;
        } else if (b.type === 'rating') tag = b.max === 5 ? ' [rating]' : ` [rating ${b.max}]`;
        // choice and checkboxes are told by their option marks; an empty list needs the tag
        else if (b.type === 'choice' || b.type === 'checkboxes') { if (!opts.length) tag = ` [${MD_TAG_OF[b.type]}]`; }
        else if (b.type !== 'short_text' && MD_TAG_OF[b.type]) tag = ` [${MD_TAG_OF[b.type]}]`;
        out.push(`${label}${tag}${b.required ? ' *' : ''}${mk}`);
        const mark = b.type === 'choice' ? '( )' : b.type === 'checkboxes' ? '[ ]' : '-';
        for (const o of opts) out.push(`${mark} ${o.text}${tagOf(o)}`);
      }
    }
  }
  const hidden = (form.hidden || []).map(h => h.name);
  if (hidden.length) out.push('', `hidden: ${hidden.join(', ')}`);
  const rules = (form.logic || []).length;
  if (rules) out.push('', `<!-- ${rules} logic rule${rules === 1 ? '' : 's'} not shown: markdown has no logic yet -->`);
  return out.join('\n') + '\n';
}

/* What "Copy the format for an agent" puts on the clipboard: enough for a
   model that has never seen Suisei to write a form it will read correctly. */
const MARKDOWN_GUIDE = `Write the form in Suisei's markdown, one line per block:

# Form title
A question with no tag is a short answer
A long answer [long] *
Email [email]
Pick one *
( ) First option
( ) Second option
Pick any
[ ] First option
[ ] Second option
Country [dropdown]
- Japan
- Thailand
How likely? [scale 10: Not likely / Very likely]
Stars [rating]
## A heading
> A paragraph of text shown to the person filling it in
---
hidden: source, version

Rules:
- The type tag goes at the end of the line: [long] [email] [number] [phone] [link] [date] [file] [rating] [rating 7] [scale 10] [dropdown]. No tag means a short answer.
- A trailing * makes the question required.
- Options go on the lines right under their question: ( ) for one choice, [ ] for several, - under a [dropdown].
- ## and ### are headings, > is a text block, --- starts a new page, *** is a divider.
- "hidden: a, b" names values the form link carries (?a=...&b=...) and stores with each answer. Names use letters, digits, _ and -.
- "runner: one at a time" shows one question per screen; "runner: all at once" (the default) shows a page at a time.
- There is no syntax for branching logic yet.

Editing a form that already exists:
- Fetch it first. Its markdown ends each line with a marker like {#b3kd9} that names the question or option it is.
- Keep every marker on the line it came with, even when you reword or move the line. That is how the answers already given stay attached to their question.
- A line without a marker is a new question or option. Deleting a line deletes that question, and its answers stop showing.
- Never invent a marker or copy one onto another line.
`;

export { parseMarkdown, toMarkdown, mergeForm, MARKDOWN_GUIDE };
