import { blk, Order, obj } from '../dsl.js';

const SCR = 260;

// ---------------------------------------------------------------- controllers
blk('sp_screen_new', SCR, ['screen titled', '$TITLE="My Screen"', 'background', '$BG=#ffffff', '\n', 'views', '$VIEWS:Array'],
  { out: ['Controller'], order: Order.NEW, tip: 'A blank screen. Put views (labels, buttons...) in the list, or add them later.' },
  (c) => `new UIViewController(${obj(c.kd('title', 'TITLE', '""'), c.kd('background', 'BG', '"#ffffff"'), c.kv('views', 'VIEWS'))})`);

blk('sp_table_new', SCR, ['table screen titled', '$TITLE="Settings"', 'style', '@STYLE:dd=grouped|plain', 'row height', '$RH=44', '\n', 'sections', '$SECTIONS:Array'],
  { out: ['Controller', 'Table'], order: Order.NEW, tip: 'A list like Settings (grouped) or Contacts (plain).' },
  (c) => `new UITableViewController(${obj(c.kd('title', 'TITLE', '""'), c.kf('style', 'STYLE'), c.kd('rowHeight', 'RH', '44'), c.kd('sections', 'SECTIONS', '[]'))})`);

blk('sp_section', SCR, ['section header', '$HEADER="Header"', 'footer', '$FOOTER', '\n', 'rows', '$ROWS:Array'],
  { out: ['Section'], order: Order.ATOMIC },
  (c) => obj(c.kv('header', 'HEADER'), c.kv('footer', 'FOOTER'), c.kd('rows', 'ROWS', '[]')));

blk('sp_row', SCR, ['row', '$TITLE="Item"', 'detail', '$DETAIL', 'subtitle', '$SUB', '\n', 'image', '$IMG', 'accessory', '@ACC:dd=none|disclosure|checkmark'],
  { out: ['Row'], order: Order.ATOMIC, tip: 'A table row. Tap handling: use "row (tappable)" or the table\'s "a row is tapped" event.' },
  (c) => obj(c.kd('title', 'TITLE', '""'), c.kv('detail', 'DETAIL'), c.kv('subtitle', 'SUB'), c.kv('image', 'IMG'), c.f('ACC') !== 'none' ? c.kf('accessory', 'ACC') : ''));

blk('sp_row_tap', SCR, ['row', '$TITLE="Item"', 'detail', '$DETAIL', 'arrow', '@ACC:dd=disclosure|none|checkmark', 'when tapped do', '#DO'],
  { out: ['Row'], order: Order.ATOMIC },
  (c) => obj(c.kd('title', 'TITLE', '""'), c.kv('detail', 'DETAIL'), c.f('ACC') !== 'none' ? c.kf('accessory', 'ACC') : '', `onSelect: function () {\n${c.s('DO')}}`));

blk('sp_row_switch', SCR, ['switch row', '$TITLE="Airplane Mode"', '@ON:chk=false', 'when flipped do', '#DO'],
  { out: ['Row'], order: Order.ATOMIC, tip: 'Inside: event value "on".' },
  (c) => obj(c.kd('title', 'TITLE', '""'), 'switch: ' + (c.chk('ON') ? 'true' : 'false'), `onSwitch: function (on) {\n${c.s('DO')}}`, 'selectable: false'));

blk('sp_row_contact', SCR, ['contacts-style row', '$TITLE="mobile"', 'detail', '$DETAIL="555-0100"'],
  { out: ['Row'], order: Order.ATOMIC, tip: 'Small blue title on the left, detail in black (runtime 3).' },
  (c) => obj(c.kd('title', 'TITLE', '""'), c.kd('detail', 'DETAIL', '""'), 'style: "value2"'));

blk('sp_row_editable', SCR, ['row', '$TITLE="Item"', 'edit style', '@STYLE:dd=delete|insert|none', 'can move', '@MOVE:chk=true', 'delete button says', '$DEL'],
  { out: ['Row'], order: Order.ATOMIC, tip: 'Row for tables in editing mode (runtime 3).' },
  (c) => obj(c.kd('title', 'TITLE', '""'), c.kf('editingStyle', 'STYLE'), c.kb('canMove', 'MOVE'), c.kv('deleteTitle', 'DEL')));

// ---------------------------------------------------------------- table operations
blk('sp_table_add_row', SCR, ['add row', '$ROW:Row', 'to section', '$SEC=0', 'of table', '$TABLE:Table'], {},
  (c) => (c.has('TABLE') ? `${c.o('TABLE')}.sections[${c.v('SEC', '0')}].rows.push(${c.v('ROW', '{}')});` : ''));
blk('sp_table_insert_row', SCR, ['insert row', '$ROW:Row', 'at', '$IDX=0', 'in section', '$SEC=0', 'of table', '$TABLE:Table'], {},
  (c) => (c.has('TABLE') ? `${c.o('TABLE')}.sections[${c.v('SEC', '0')}].rows.splice(${c.v('IDX', '0')}, 0, ${c.v('ROW', '{}')});` : ''));
blk('sp_table_remove_row', SCR, ['remove row number', '$IDX=0', 'from section', '$SEC=0', 'of table', '$TABLE:Table'], {},
  (c) => (c.has('TABLE') ? `${c.o('TABLE')}.sections[${c.v('SEC', '0')}].rows.splice(${c.v('IDX', '0')}, 1);` : ''));
blk('sp_table_add_section', SCR, ['add section', '$SECTION:Section', 'to table', '$TABLE:Table'], {},
  (c) => (c.has('TABLE') ? `${c.o('TABLE')}.sections.push(${c.v('SECTION', '{ rows: [] }')});` : ''));
blk('sp_table_clear', SCR, ['remove all sections of table', '$TABLE:Table'], {},
  (c) => (c.has('TABLE') ? `${c.o('TABLE')}.sections = [];` : ''));
blk('sp_table_row', SCR, ['row', '$IDX=0', 'of section', '$SEC=0', 'of table', '$TABLE:Table'], { out: ['Row'], order: Order.MEMBER },
  (c) => `${c.o('TABLE') || 'null'}.sections[${c.v('SEC', '0')}].rows[${c.v('IDX', '0')}]`);
blk('sp_table_rows', SCR, ['rows of section', '$SEC=0', 'of table', '$TABLE:Table'], { out: ['Array'], order: Order.MEMBER },
  (c) => `${c.o('TABLE') || 'null'}.sections[${c.v('SEC', '0')}].rows`);
blk('sp_table_count', SCR, ['number of rows in section', '$SEC=0', 'of table', '$TABLE:Table'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('TABLE') || 'null'}.sections[${c.v('SEC', '0')}].rows.length`);
blk('sp_set_editing', SCR, ['turn editing', '@ON:dd=true:on|false:off', 'for', '$VC:Controller'], { tip: 'Shows the red minus buttons (runtime 3).' },
  (c) => (c.has('VC') ? `${c.o('VC')}.setEditing(${c.f('ON')});` : ''));
blk('sp_edit_button', SCR, ['edit button of', '$VC:Controller'], { out: ['BarItem'], tip: 'The Edit/Done button that toggles editing.' },
  (c) => `${c.o('VC') || 'null'}.editButtonItem()`);

// ---------------------------------------------------------------- navigation & tabs
blk('sp_nav_new', SCR, ['navigation controller starting with', '$ROOT:Controller', 'bar', '@BAR:dd=default|black', 'hide bar', '@HIDDEN:chk=false'],
  { out: ['Controller', 'Nav'], order: Order.NEW, tip: 'Gives screens the blue glossy 4.1 navigation bar.' },
  (c) => `new UINavigationController(${c.v('ROOT', 'new UIViewController({})')}, ${obj(c.kf('barStyle', 'BAR'), c.kb('barHidden', 'HIDDEN'))})`);

blk('sp_tab_new', SCR, ['tab bar with tabs', '$TABS:Array', 'selected tab', '$SEL=0'],
  { out: ['Controller', 'Tabs'], order: Order.NEW, tip: 'Each tab is a screen or navigation controller. Set tab title/icon with "set property".' },
  (c) => `new UITabBarController(${c.v('TABS', '[]')}, { selectedIndex: ${c.v('SEL', '0')} })`);

blk('sp_nav_push', SCR, ['push', '$SCREEN:Controller', 'onto', '$NAV:Nav'], { tip: 'Slides a new screen in.' },
  (c) => (c.has('NAV') && c.has('SCREEN') ? `${c.o('NAV')}.push(${c.v('SCREEN')});` : ''));
blk('sp_nav_pop', SCR, ['go back in', '$NAV:Nav'], {}, (c) => (c.has('NAV') ? `${c.o('NAV')}.pop();` : ''));
blk('sp_nav_root', SCR, ['go back to first screen in', '$NAV:Nav'], {}, (c) => (c.has('NAV') ? `${c.o('NAV')}.popToRoot();` : ''));
blk('sp_nav_top', SCR, ['front screen of', '$NAV:Nav'], { out: ['Controller'], order: Order.FUNCTION_CALL }, (c) => `${c.o('NAV') || 'null'}.top()`);
blk('sp_tab_select', SCR, ['switch to tab', '$IDX=0', 'in', '$TABS:Tabs'], {},
  (c) => (c.has('TABS') ? `${c.o('TABS')}.selectedIndex = ${c.v('IDX', '0')};` : ''));

// ---------------------------------------------------------------- bar buttons
blk('sp_bar_button', SCR, ['bar button', '$TITLE="Done"', 'style', '@STYLE:dd=bordered|plain|done'],
  { out: ['BarItem'], order: Order.NEW, tip: 'Use "when ... tapped" to react to it.' },
  (c) => `new UIBarButtonItem(${obj(c.kd('title', 'TITLE', '""'), c.kf('style', 'STYLE'))})`);
blk('sp_bar_system', SCR, ['system bar button', '@SYS:dd=done|cancel|edit|save|undo|redo|add|compose|reply|action|organize|bookmarks|search|refresh|stop|camera|trash|play|pause|rewind|fastForward'],
  { out: ['BarItem'], order: Order.NEW, tip: 'UIKit\'s built-in buttons. Icons work on toolbars (runtime 3).' },
  (c) => `new UIBarButtonItem({ system: ${c.q('SYS')} })`);
blk('sp_bar_flex', SCR, ['flexible space'], { out: ['BarItem'], tip: 'Pushes toolbar items apart (runtime 3).' }, () => 'UIBarButtonItem.flexibleSpace()');
blk('sp_bar_fixed', SCR, ['fixed space', '$W=10'], { out: ['BarItem'] }, (c) => `UIBarButtonItem.fixedSpace(${c.v('W', '10')})`);
blk('sp_set_button', SCR, ['set', '@SIDE:dd=rightButton:right|leftButton:left', 'button of', '$VC:Controller', 'to', '$BTN:BarItem'], {},
  (c) => (c.has('VC') ? `${c.o('VC')}.${c.f('SIDE')} = ${c.v('BTN')};` : ''));
blk('sp_clear_button', SCR, ['remove', '@SIDE:dd=rightButton:right|leftButton:left', 'button of', '$VC:Controller'], {},
  (c) => (c.has('VC') ? `${c.o('VC')}.${c.f('SIDE')} = null;` : ''));
blk('sp_vc_add', SCR, ['add', '$VIEW:View', 'to screen', '$VC:Controller'], { tip: 'Adds a view to a screen.' },
  (c) => (c.has('VC') && c.has('VIEW') ? `${c.o('VC')}.add(${c.v('VIEW')});` : ''));
blk('sp_vc_remove', SCR, ['remove', '$VIEW:View', 'from screen', '$VC:Controller'], {},
  (c) => (c.has('VC') && c.has('VIEW') ? `${c.o('VC')}.remove(${c.v('VIEW')});` : ''));
blk('sp_vc_add_get', SCR, ['add', '$VIEW:View', 'to screen', '$VC:Controller', 'and keep it'], { out: ['View'], tip: 'Adds the view and also gives it back, so you can chain.' },
  (c) => `${c.o('VC') || 'null'}.add(${c.v('VIEW')})`);
