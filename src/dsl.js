// Tiny DSL for defining a Blockly block and its JavaScript generator in one call.
//
//   blk(type, colour, parts, opts, generatorFn)
//
// `parts` is an array. Each entry is one of:
//   'text'                label text
//   '$NAME'               value input            ($NAME:Check1|Check2 adds a type check)
//   '$NAME=default'       value input with a default shadow block in the toolbox
//                         (default: 10 -> number, "Hi" -> text, #ff0000 -> colour, true/false)
//   '@NAME:text=Item'     text field    '@NAME:num=0' number field   '@NAME:chk=true' checkbox
//   '@NAME:col=#ff0000'   colour field  '@NAME:dd=a|b|c' dropdown (a:Label|b:Label)
//   '@NAME:var=item'      variable dropdown
//   '#NAME'               statement input
//   '\n'                  start a new row
//
// opts: { out: true | 'Type' | ['Type', ...], order: Order.X, tip: '...' }
//   no `out` -> statement block.  Generators get a Ctx helper and return code.
import * as Blockly from 'blockly';
import { javascriptGenerator as g, Order } from 'blockly/javascript';
import * as FieldColour from '@blockly/field-colour';

// Blockly 13 ships the colour field and blocks as a separate plugin.
(FieldColour.installAllBlocks || FieldColour.default.installAllBlocks)({ javascript: g });

export { g, Order };
export const REGISTRY = [];

function parseDefault(d) {
  if (d === undefined) return null;
  d = d.trim();
  if (d.startsWith('"')) return { type: 'text', fields: { TEXT: JSON.parse(d) } };
  if (/^#[0-9a-fA-F]{6}$/.test(d)) return { type: 'colour_picker', fields: { COLOUR: d.toLowerCase() } };
  if (d === 'true' || d === 'false') return { type: 'logic_boolean', fields: { BOOL: d.toUpperCase() } };
  if (d !== '' && !isNaN(Number(d))) return { type: 'math_number', fields: { NUM: Number(d) } };
  return null;
}

function parseField(tok) {
  const m = tok.match(/^@([A-Z0-9_]+):([a-z]+)(?:=([\s\S]*))?$/);
  if (!m) throw new Error('bad field token ' + tok);
  const [, name, kind, val = ''] = m;
  switch (kind) {
    case 'text': return { type: 'field_input', name, text: val };
    case 'num': return { type: 'field_number', name, value: Number(val || 0) };
    case 'chk': return { type: 'field_checkbox', name, checked: val === 'true' };
    case 'col': return { type: 'field_colour', name, colour: val || '#000000' };
    case 'var': return { type: 'field_variable', name, variable: val || 'item' };
    case 'dd': {
      const options = val.split('|').map((o) => {
        const i = o.indexOf(':');
        return i < 0 ? [o, o] : [o.slice(i + 1), o.slice(0, i)];
      });
      return { type: 'field_dropdown', name, options };
    }
    default: throw new Error('unknown field kind ' + kind);
  }
}

export function blk(type, colour, parts, opts = {}, gen = null) {
  const messages = [];
  let cur = { msg: [], args: [] };
  const shadows = {};
  const labels = [];
  const push = (arg) => { cur.args.push(arg); cur.msg.push('%' + cur.args.length); };
  const close = () => { messages.push(cur); cur = { msg: [], args: [] }; };

  for (const p of parts) {
    if (p === '\n') { push({ type: 'input_end_row' }); continue; }
    if (p.startsWith('$')) {
      const m = p.match(/^\$([A-Z0-9_]+)(?::([A-Za-z0-9|]+))?(?:=([\s\S]*))?$/);
      if (!m) throw new Error('bad input token ' + p);
      const arg = { type: 'input_value', name: m[1] };
      if (m[2]) arg.check = m[2].split('|');
      push(arg);
      const sh = parseDefault(m[3]);
      if (sh) shadows[m[1]] = sh;
    } else if (p.startsWith('@')) {
      push(parseField(p));
    } else if (p.startsWith('#')) {
      push({ type: 'input_statement', name: p.slice(1) });
      close(); // text after a statement input starts a new row
    } else {
      cur.msg.push(p.replace(/%/g, '%%'));
      labels.push(p);
    }
  }
  if (cur.msg.length) close();

  const json = { type, colour, inputsInline: true, tooltip: opts.tip || '' };
  messages.forEach((m, i) => {
    json['message' + i] = m.msg.join(' ');
    json['args' + i] = m.args;
  });
  if (opts.out) json.output = opts.out === true ? null : opts.out;
  else { json.previousStatement = null; json.nextStatement = null; }
  Blockly.common.defineBlocksWithJsonArray([json]);

  REGISTRY.push({ type, colour, shadows, text: (labels.join(' ') + ' ' + type + ' ' + (opts.tip || '')).toLowerCase(), label: labels.join(' ').trim() || type });

  if (gen) {
    g.forBlock[type] = function (block, generator) {
      const r = gen(new Ctx(block, generator), block);
      if (opts.out) return Array.isArray(r) ? r : [r, opts.order ?? Order.FUNCTION_CALL];
      if (!r) return '';
      return r.endsWith('\n') ? r : r + '\n';
    };
  }
}

export class Ctx {
  constructor(block, gen) { this.block = block; this.gen = gen; }
  has(name) { return !!this.block.getInputTargetBlock(name); }
  /** Code for a value input, or `def` if nothing is plugged in. */
  v(name, def = 'null', ord = Order.NONE) { return this.gen.valueToCode(this.block, name, ord) || def; }
  /** Code for an object a method/property is applied to ('' if empty). */
  o(name) { return this.gen.valueToCode(this.block, name, Order.MEMBER); }
  s(name) { return this.gen.statementToCode(this.block, name); }
  f(name) { return this.block.getFieldValue(name); }
  q(name) { return JSON.stringify(this.block.getFieldValue(name)); }
  chk(name) { return this.block.getFieldValue(name) === 'TRUE'; }
  varName(name) { return this.gen.getVariableName(this.block.getFieldValue(name)); }
  /** "key: value" when the input has a block, else '' */
  kv(key, name) { return this.has(name) ? key + ': ' + this.v(name) : ''; }
  /** "key: value" with a fallback value */
  kd(key, name, def) { return key + ': ' + this.v(name, def); }
  kf(key, name) { return key + ': ' + this.q(name); }
  kb(key, name) { return key + ': ' + (this.chk(name) ? 'true' : 'false'); }
  frame(x = 'X', y = 'Y', w = 'W', h = 'H') {
    return '[' + [x, y, w, h].map((k) => this.v(k, '0')).join(', ') + ']';
  }
  helper(name, lines) {
    return this.gen.provideFunction_(name, lines.map((l) => l.replace(/\$F/g, this.gen.FUNCTION_NAME_PLACEHOLDER_)));
  }
}

/** Build an object literal from pairs, skipping empty ones. */
export const obj = (...pairs) => {
  const p = pairs.filter(Boolean);
  return p.length ? '{ ' + p.join(', ') + ' }' : '{}';
};

/** Frame parts for constructors: x y w h */
export const FR = (x, y, w, h) => ['x', '$X=' + x, 'y', '$Y=' + y, 'w', '$W=' + w, 'h', '$H=' + h];

/** Toolbox entry (with default shadow blocks) for a registered block. */
export function tb(type) {
  const r = REGISTRY.find((b) => b.type === type);
  if (!r) throw new Error('toolbox refers to unknown block ' + type);
  const e = { kind: 'block', type };
  const keys = Object.keys(r.shadows);
  if (keys.length) {
    e.inputs = {};
    for (const k of keys) e.inputs[k] = { shadow: r.shadows[k] };
  }
  return e;
}
