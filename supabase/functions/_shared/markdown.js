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
  const spec = { title: '', blocks: [], hidden: [], warnings: [] };
  let last = null;           // the question that option lines attach to
  let n = 0;
  const warn = msg => spec.warnings.push(`line ${n}: ${msg}`);
  const lines = String(md == null ? '' : md).replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, '')).split(/\r?\n/);

  for (const raw of lines) {
    n++;
    const line = raw.trim();
    if (!line) {
      // a blank line ends a > paragraph, so the next > starts a new text block
      const prev = spec.blocks[spec.blocks.length - 1];
      if (prev) delete prev._open;
      continue;
    }

    let m;
    if ((m = line.match(/^#\s+(.*)$/))) {
      if (spec.title) warn('a second # title; use ## for a heading inside the form');
      else spec.title = m[1].trim();
      last = null; continue;
    }
    if ((m = line.match(/^##\s+(.*)$/)))  { spec.blocks.push({ type: 'h1', label: m[1].trim() }); last = null; continue; }
    if ((m = line.match(/^###\s+(.*)$/))) { spec.blocks.push({ type: 'h2', label: m[1].trim() }); last = null; continue; }
    if (/^-{3,}$/.test(line))  { spec.blocks.push({ type: 'page', label: '' }); last = null; continue; }
    if (/^\*{3,}$/.test(line)) { spec.blocks.push({ type: 'divider', label: '' }); last = null; continue; }
    if ((m = line.match(/^>\s?(.*)$/))) {
      const prev = spec.blocks[spec.blocks.length - 1];
      // consecutive > lines are one paragraph, as in markdown
      if (prev && prev.type === 'text' && prev._open) prev.label += '\n' + m[1];
      else spec.blocks.push({ type: 'text', label: m[1], _open: true });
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
    const q = { type: tag ? MD_TAGS[tag] : 'short_text', label: text.trim(), required };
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
    delete b._tagged; delete b._open; delete b._mark;
  }
  if (!spec.title) spec.title = 'Untitled form';
  return spec;
}

/* A stored form back to text. Options are written by their text, so a round
   trip keeps everything a person reads but gives blocks new ids. Logic and
   the theme have no markdown yet; a comment says so rather than dropping
   them silently. */
function toMarkdown(form){
  const out = [`# ${form.title || 'Untitled form'}`, ''];
  for (const b of form.blocks || []) {
    const label = String(b.label || '').trim();
    switch (b.type) {
      case 'h1': out.push(`## ${label}`); break;
      case 'h2': out.push(`### ${label}`); break;
      // the blank line after it keeps two text blocks in a row from merging
      case 'text': out.push(...(label ? label.split('\n') : ['']).map(l => l ? `> ${l}` : '>'), ''); break;
      case 'page': out.push('---'); break;
      case 'divider': out.push('***'); break;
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
        out.push(`${label}${tag}${b.required ? ' *' : ''}`);
        const mark = b.type === 'choice' ? '( )' : b.type === 'checkboxes' ? '[ ]' : '-';
        for (const o of opts) out.push(`${mark} ${o.text}`);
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
- There is no syntax for branching logic yet.
`;

export { parseMarkdown, toMarkdown, MARKDOWN_GUIDE };
