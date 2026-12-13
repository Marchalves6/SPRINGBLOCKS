import { blk, Order } from '../dsl.js';

const PR = 20;
const EV = 40;

// ---------------------------------------------------------------- generic properties
// Every Spring option is also a property, so one pair of blocks covers them all.
export const PROPS = [
  'text', 'title', 'placeholder', 'image', 'source', 'background', 'color', 'size', 'bold', 'align', 'lines',
  'alpha', 'hidden', 'enabled', 'editable', 'secure', 'on', 'value', 'minimumValue', 'maximumValue',
  'selectedIndex', 'currentPage', 'numberOfPages', 'items', 'components', 'selected', 'mode', 'date',
  'minimumDate', 'maximumDate', 'countDownDuration', 'use24Hour', 'contentSize', 'contentOffset', 'frame',
  'cornerRadius', 'clipsToBounds', 'borderColor', 'borderWidth', 'transform', 'shadow', 'subviews',
  'detail', 'subtitle', 'accessory', 'sections', 'rowHeight', 'style', 'barStyle', 'barHidden', 'tabTitle',
  'tabIcon', 'tabBadge', 'leftButton', 'rightButton', 'editing', 'views', 'running', 'fps', 'volume', 'loop', 'muted',
  'autoplay', 'fill', 'x', 'y', 'z', 'w', 'h', 'r', 'scale', 'rotation', 'flipX', 'flipY', 'tint', 'blend',
  'orientation', 'spin', 'tilt', 'roll', 'glow', 'top', 'bottom', 'outline', 'camera', 'light', 'fog',
  'playing', 'currentTime', 'duration', 'superview', 'length',
];
const PROP_OPTIONS = PROPS.join('|');

blk('sp_set_prop', PR, ['set', '@PROP:dd=' + PROP_OPTIONS, 'of', '$OBJ', 'to', '$VALUE'],
  { tip: 'Change any property of a view, screen, game item or row. Names match the Spring API (see Help).' },
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.${c.f('PROP')} = ${c.v('VALUE')};` : ''));

blk('sp_get_prop', PR, ['get', '@PROP:dd=' + PROP_OPTIONS, 'of', '$OBJ'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('OBJ') || '({})'}.${c.f('PROP')}`);

blk('sp_change_prop', PR, ['change', '@PROP:dd=x|y|z|alpha|rotation|scale|value|size|currentPage|selectedIndex|r|w|h', 'of', '$OBJ', 'by', '$BY=1'],
  { tip: 'Adds a number to a property (use a negative number to subtract).' },
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.${c.f('PROP')} += ${c.v('BY', '0')};` : ''));

blk('sp_set_key', PR, ['set property named', '$NAME="text"', 'of', '$OBJ', 'to', '$VALUE'],
  { tip: 'For any property not in the dropdown.' },
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}[${c.v('NAME', '""')}] = ${c.v('VALUE')};` : ''));
blk('sp_get_key', PR, ['get property named', '$NAME="text"', 'of', '$OBJ'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('OBJ') || '({})'}[${c.v('NAME', '""')}]`);
blk('sp_call', PR, ['call', '$OBJ', '.', '@NAME:text=method', 'with', '$ARGS:Array'],
  { tip: 'Calls any method by name, e.g. update or scrollTo, with a list of arguments.' },
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.${c.f('NAME').replace(/[^\w$]/g, '')}(...${c.v('ARGS', '[]')});` : ''));
blk('sp_call_get', PR, ['call', '$OBJ', '.', '@NAME:text=method', 'with', '$ARGS:Array', 'and give back result'], { out: true },
  (c) => `${c.o('OBJ') || '({})'}.${c.f('NAME').replace(/[^\w$]/g, '')}(...${c.v('ARGS', '[]')})`);

// "event value": the names every handler below gives its inputs
export const ARG_NAMES = [
  'value', 'text', 'index', 'x', 'y', 'phase', 'component', 'section', 'row', 'on', 'gone',
  'fromSection', 'fromRow', 'toSection', 'toRow', 'dt', 'touches', 'duration', 'message', 'data', 'error',
  'path', 'paths', 'seconds', 'songs', 'me', 'scores', 'result', 'match', 'player', 'level', 'state', 'title',
  'a', 'friends', 'invite', 'rank', 'best',
];
blk('sp_arg', EV, ['event value', '@NAME:dd=' + ARG_NAMES.join('|')],
  { out: true, order: Order.ATOMIC, tip: 'The information the surrounding "when" block gives you (what was typed, which row, how long a frame took...).' },
  (c) => c.f('NAME'));

// ---------------------------------------------------------------- events
// [id, "when ... <label>", property, params, tip]
export const EVENTS = [
  ['tap', 'is tapped', 'onTap', 'x, y', 'Event values: x, y (where in the view).'],
  ['longpress', 'is held down', 'onLongPress', 'x, y', 'Half a second (runtime 2).'],
  ['touch', 'is touched', 'onTouch', 'phase, x, y', 'Every finger movement (runtime 2). phase says begin/move/end.'],
  ['scroll', 'stops scrolling', 'onScroll', 'y', 'Event value: y.'],
  ['change', 'changes', 'onChange', 'value, component', 'Switch (on), text box (text), slider (value), segments/pages (index), picker (row + wheel), date picker (date). Read the first as "value".'],
  ['return', 'return key pressed', 'onReturn', 'text', 'Event value: text.'],
  ['begin_edit', 'starts editing', 'onBeginEditing', '', 'Runtime 3.'],
  ['end_edit', 'stops editing', 'onEndEditing', '', 'Runtime 3.'],
  ['search', 'search is pressed', 'onSearch', 'text', 'Search bar. Event value: text.'],
  ['cancel', 'cancel is pressed', 'onCancel', '', 'Search bar.'],
  ['ready', 'video is ready', 'onReady', 'duration', 'Event value: duration.'],
  ['video_end', 'video ends', 'onEnd', '', ''],
  ['video_error', 'video fails', 'onError', 'message', 'Event value: message.'],
  ['appear', 'screen appears', 'onAppear', '', 'Controller in front.'],
  ['disappear', 'screen disappears', 'onDisappear', '', ''],
  ['editing', 'editing mode changes', 'onEditing', 'on', 'Runtime 3.'],
  ['tabselect', 'a tab is picked', 'onSelect', 'index', 'Tab bar. Event value: index.'],
  ['row_select', 'a row is tapped', 'didSelect', 'section, row', 'Table. Event values: section, row (numbers).'],
  ['row_switch', 'a row switch flips', 'onSwitch', 'section, row, on', 'Table.'],
  ['row_delete', 'a row is deleted', 'onDelete', 'section, row, gone', 'Table, runtime 3. It is already out of the list.'],
  ['row_insert', 'a row plus is tapped', 'onInsert', 'section, row', 'Table, runtime 3.'],
  ['row_move', 'a row is moved', 'onMove', 'fromSection, fromRow, toSection, toRow', 'Table, runtime 3.'],
  ['update', 'runs every frame', 'update', 'dt', 'Game. Event value: dt = seconds since last frame.'],
  ['touch_begin', 'gets touches', 'touchesBegan', 'touches', 'Game. Event value: touches, a list of {id, x, y}.'],
  ['touch_move', 'touches move', 'touchesMoved', 'touches', 'Game.'],
  ['touch_end', 'touches end', 'touchesEnded', 'touches', 'Game.'],
  ['touch_cancel', 'touches are cancelled', 'touchesCancelled', 'touches', 'Game.'],
  ['bar_tap', 'is tapped (bar button)', 'onTap', '', 'Bar buttons.'],
  ['battery', 'battery changes', 'onBatteryChange', 'level, state', 'Use with "device".'],
];

for (const [id, label, prop, params, tip] of EVENTS) {
  blk('sp_when_' + id, EV, ['when', '$OBJ', label, '#DO'], { tip: tip || '' },
    (c) => (c.has('OBJ') ? `${c.o('OBJ')}.${prop} = function (${params}) {\n${c.s('DO')}};` : ''));
}

// Spring also lets you clear a handler
blk('sp_clear_handler', EV, ['stop reacting to', '@EVENT:dd=' + [...new Set(EVENTS.map((e) => e[2]))].join('|'), 'on', '$OBJ'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.${c.f('EVENT')} = null;` : ''));
