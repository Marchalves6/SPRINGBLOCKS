// Example projects, as Blockly serialisation JSON.
const T = (s) => ({ type: 'text', fields: { TEXT: s } });
const N = (n) => ({ type: 'math_number', fields: { NUM: n } });
const C = (c) => ({ type: 'colour_picker', fields: { COLOUR: c } });
const I = (b) => ({ block: b });
const V = (id) => ({ type: 'variables_get', fields: { VAR: { id } } });
const list = (...items) => ({ type: 'lists_create_with', extraState: { itemCount: items.length }, inputs: Object.fromEntries(items.map((b, k) => ['ADD' + k, I(b)])) });
const chain = (...bs) => { for (let k = bs.length - 2; k >= 0; k--) bs[k].next = { block: bs[k + 1] }; return bs[0]; };
const set = (id, value) => ({ type: 'variables_set', fields: { VAR: { id } }, inputs: { VALUE: I(value) } });
const arith = (op, a, b) => ({ type: 'math_arithmetic', fields: { OP: op }, inputs: { A: I(a), B: I(b) } });
const wrap = (blocks, variables = []) => ({ blocks: { languageVersion: 0, blocks: [{ ...blocks, x: 20, y: 20 }] }, variables });

const alertBlock = (title, msg) => ({ type: 'sp_alert', inputs: { TITLE: I(T(title)), MSG: I(msg), BTN: I(T('OK')) } });

export const EXAMPLES = {
  'Fruit list': () => wrap(chain({
    type: 'sp_run', inputs: { ROOT: I({ type: 'sp_nav_new', fields: { BAR: 'default', HIDDEN: 'FALSE' }, inputs: { ROOT: I({
      type: 'sp_table_new', fields: { STYLE: 'grouped' }, inputs: { TITLE: I(T('Fruit')), RH: I(N(44)), SECTIONS: I(list({
        type: 'sp_section', inputs: { HEADER: I(T('Tap one')), ROWS: I(list(
          { type: 'sp_row_tap', fields: { ACC: 'disclosure' }, inputs: { TITLE: I(T('Apple')), DETAIL: I(T('red')), DO: { block: alertBlock('Apple', T('Crunchy!')) } } },
          { type: 'sp_row_tap', fields: { ACC: 'disclosure' }, inputs: { TITLE: I(T('Banana')), DETAIL: I(T('yellow')), DO: { block: alertBlock('Banana', T('Potassium!')) } } },
          { type: 'sp_row_switch', fields: { ON: 'TRUE' }, inputs: { TITLE: I(T('Eat them all')) } },
        )) },
      })) },
    }) } }) },
  })),

  'Counter': () => {
    const ids = { count: 'c1', label: 'c2', button: 'c3', screen: 'c4' };
    return wrap(chain(
      set(ids.count, N(0)),
      set(ids.label, { type: 'sp_label', fields: { ALIGN: 'center', BOLD: 'TRUE' }, inputs: { TEXT: I(T('0')), X: I(N(0)), Y: I(N(40)), W: I(N(320)), H: I(N(50)), SIZE: I(N(40)), COLOR: I(C('#222222')), LINES: I(N(1)) } }),
      set(ids.button, { type: 'sp_button', inputs: { TITLE: I(T('Add 1')), X: I(N(100)), Y: I(N(120)), W: I(N(120)), H: I(N(44)) } }),
      {
        type: 'sp_when_tap', inputs: { OBJ: I(V(ids.button)), DO: { block: chain(
          { type: 'math_change', fields: { VAR: { id: ids.count } }, inputs: { DELTA: I(N(1)) } },
          { type: 'sp_set_text', inputs: { OBJ: I(V(ids.label)), VALUE: I({ type: 'text_join', extraState: { itemCount: 2 }, inputs: { ADD0: I(V(ids.count)), ADD1: I(T('')) } }) } },
          { type: 'sp_haptic', fields: { KIND: 'impact("light")' } },
        ) } },
      },
      set(ids.screen, { type: 'sp_screen_new', inputs: { TITLE: I(T('Counter')), BG: I(C('#d6d9e0')), VIEWS: I(list(V(ids.label), V(ids.button))) } }),
      { type: 'sp_run', inputs: { ROOT: I({ type: 'sp_nav_new', fields: { BAR: 'default', HIDDEN: 'FALSE' }, inputs: { ROOT: I(V(ids.screen)) } }) } },
    ), [{ name: 'count', id: ids.count }, { name: 'label', id: ids.label }, { name: 'button', id: ids.button }, { name: 'screen', id: ids.screen }]);
  },

  'Bouncing ball': () => {
    const ids = { game: 'g1', ball: 'g2', vx: 'g3', vy: 'g4' };
    const bounce = (axis, v, max) => ({
      type: 'controls_if', inputs: {
        IF0: I({ type: 'logic_operation', fields: { OP: 'OR' }, inputs: {
          A: I({ type: 'logic_compare', fields: { OP: 'LT' }, inputs: { A: I({ type: 'sp_get_prop', fields: { PROP: axis }, inputs: { OBJ: I(V(ids.ball)) } }), B: I(N(14)) } }),
          B: I({ type: 'logic_compare', fields: { OP: 'GT' }, inputs: { A: I({ type: 'sp_get_prop', fields: { PROP: axis }, inputs: { OBJ: I(V(ids.ball)) } }), B: I(N(max)) } }),
        } }),
        DO0: { block: set(v, arith('MINUS', N(0), V(v))) },
      },
    });
    return wrap(chain(
      set(ids.game, { type: 'sp_game_full', inputs: { BG: I(C('#101830')), FPS: I(N(60)) } }),
      set(ids.ball, { type: 'sp_g_circle', inputs: { G: I(V(ids.game)), X: I(N(160)), Y: I(N(120)), R: I(N(14)), C: I(C('#ffb020')) } }),
      set(ids.vx, N(140)),
      set(ids.vy, N(190)),
      {
        type: 'sp_when_update', inputs: { OBJ: I(V(ids.game)), DO: { block: chain(
          { type: 'sp_change_prop', fields: { PROP: 'x' }, inputs: { OBJ: I(V(ids.ball)), BY: I(arith('MULTIPLY', V(ids.vx), { type: 'sp_arg', fields: { NAME: 'dt' } })) } },
          { type: 'sp_change_prop', fields: { PROP: 'y' }, inputs: { OBJ: I(V(ids.ball)), BY: I(arith('MULTIPLY', V(ids.vy), { type: 'sp_arg', fields: { NAME: 'dt' } })) } },
          bounce('x', ids.vx, 306), bounce('y', ids.vy, 466),
        ) },
        },
      },
      { type: 'sp_run', inputs: { ROOT: I({ type: 'sp_screen_new', inputs: { TITLE: I(T('Bounce')), BG: I(C('#000000')), VIEWS: I(list(V(ids.game))) } }) } },
    ), [{ name: 'game', id: ids.game }, { name: 'ball', id: ids.ball }, { name: 'vx', id: ids.vx }, { name: 'vy', id: ids.vy }]);
  },
};
