import { blk, Order, obj } from '../dsl.js';

const APP = 210;
const DATA = 45;

// ---------------------------------------------------------------- app
blk('sp_run', APP, ['run app with', '$ROOT:Controller'],
  { tip: 'Shows this screen as your app. Put it last, after everything is set up.' },
  (c) => (c.has('ROOT') ? `UIApplication.run(${c.v('ROOT')});` : ''));

blk('sp_open_url', APP, ['open link', '$URL="https://example.com"', 'in Safari'],
  { tip: 'Spring asks the user first. Needs minSpring 8.' },
  (c) => `UIApplication.openURL(${c.v('URL', '""')});`);

blk('sp_badge_set', APP, ['set app icon badge to', '$VALUE="1"'],
  { tip: 'Adds a badge to your icon (needs permissions.badge, added for you).' },
  (c) => `UIApplication.badge = ${c.v('VALUE', '""')};`);

blk('sp_badge_clear', APP, ['clear app icon badge'], {},
  () => 'UIApplication.badge = null;');

blk('sp_screen', APP, ['screen', '@WHAT:dd=width|height'],
  { out: true, order: Order.MEMBER, tip: 'Screen size in points (320 wide).' },
  (c) => 'UIScreen.' + c.f('WHAT'));

blk('sp_log', APP, ['log', '@LEVEL:dd=log|info|warn|error', '$VALUE="Hello"'],
  { tip: 'Writes to logcat: adb logcat -s SpringSapp' },
  (c) => `console.${c.f('LEVEL')}(${c.v('VALUE', '""')});`);

blk('sp_js_stmt', APP, ['JavaScript', '@CODE:text=console.log("hi");'],
  { tip: 'Escape hatch: raw JavaScript statement.' },
  (c) => c.f('CODE'));

blk('sp_js_expr', APP, ['JavaScript value', '@CODE:text=1 + 1'],
  { out: true, order: Order.NONE, tip: 'Escape hatch: raw JavaScript expression.' },
  (c) => c.f('CODE') || 'null');

// ---------------------------------------------------------------- alerts
blk('sp_alert', APP, ['show alert', '$TITLE="Hello"', 'message', '$MSG="This is an alert"', 'button', '$BTN="OK"', 'when closed do', '#DO'],
  { tip: 'iOS 4.1 alert. Inside: "event value: index".' },
  (c) => `UIAlertView.show({ title: ${c.v('TITLE', '""')}, message: ${c.v('MSG', '""')}, buttons: [${c.v('BTN', '"OK"')}] }, function (index, text) {\n${c.s('DO')}});`);

blk('sp_alert_input', APP, ['show alert', '$TITLE="Name"', 'message', '$MSG="What is it called?"', '\n',
  '@HASFIELD:chk=true', 'text field', '$PH="Name"', '@SECURE:chk=false', 'secret', 'buttons', '$B1="Cancel"', '$B2="OK"', 'when answered do', '#DO'],
{ tip: 'Alert with a text box. Inside: event value "index" (0/1) and "text" (what was typed).' },
(c) => {
  const field = c.chk('HASFIELD') ? `field: ${c.v('PH', '""')}, secure: ${c.chk('SECURE')}, ` : '';
  return `UIAlertView.show({ title: ${c.v('TITLE', '""')}, message: ${c.v('MSG', '""')}, ${field}buttons: [${c.v('B1', '"Cancel"')}, ${c.v('B2', '"OK"')}] }, function (index, text) {\n${c.s('DO')}});`;
});

blk('sp_action_sheet', APP, ['action sheet', '$TITLE="Choose"', 'destructive', '$DESTR', 'buttons', '$BTNS:Array', 'cancel', '$CANCEL="Cancel"', 'when picked do', '#DO'],
  { tip: 'Sheet sliding up from the bottom (runtime 3). Inside: event values "index" and "title".' },
  (c) => `UIActionSheet.show(${obj(c.kv('title', 'TITLE'), c.kv('destructive', 'DESTR'), c.kv('buttons', 'BTNS'), c.kv('cancel', 'CANCEL'))}, function (index, title) {\n${c.s('DO')}});`);

// ---------------------------------------------------------------- timers
blk('sp_after', APP, ['after', '$MS=1000', 'ms do', '#DO'], {},
  (c) => `setTimeout(function () {\n${c.s('DO')}}, ${c.v('MS', '1000')});`);

blk('sp_every', APP, ['every', '$MS=1000', 'ms do', '#DO'],
  { tip: 'Repeats (not faster than every 16 ms). Paused while the app is suspended.' },
  (c) => `setInterval(function () {\n${c.s('DO')}}, ${c.v('MS', '1000')});`);

blk('sp_timer_start', APP, ['start timer', '@KIND:dd=repeat:every|once:after', '$MS=1000', 'ms, remember it in', '@VAR:var=timer', '#DO'], {},
  (c) => `${c.varName('VAR')} = ${c.f('KIND') === 'repeat' ? 'setInterval' : 'setTimeout'}(function () {\n${c.s('DO')}}, ${c.v('MS', '1000')});`);

blk('sp_timer_stop', APP, ['stop timer', '@VAR:var=timer'], {},
  (c) => `clearInterval(${c.varName('VAR')});\nclearTimeout(${c.varName('VAR')});`);

// ---------------------------------------------------------------- storage (saved data)
blk('sp_storage_set', DATA, ['save', '$KEY="score"', 'as', '$VALUE=0'],
  { tip: 'Kept between launches, up to 5MB of JSON.' },
  (c) => `storage.set(${c.v('KEY', '""')}, ${c.v('VALUE')});`);

blk('sp_storage_get', DATA, ['load', '$KEY="score"', 'or', '$DEFAULT=0'],
  { out: true, tip: 'The saved value, or the fallback if nothing was saved.' },
  (c) => {
    const f = c.helper('springLoad', ['function $F(key, fallback) {', '  var v = storage.get(key);', '  return v === undefined ? fallback : v;', '}']);
    return `${f}(${c.v('KEY', '""')}, ${c.v('DEFAULT')})`;
  });

blk('sp_storage_has', DATA, ['has saved', '$KEY="score"'], { out: true, order: Order.RELATIONAL },
  (c) => `(storage.get(${c.v('KEY', '""')}) !== undefined)`);

blk('sp_storage_remove', DATA, ['forget saved', '$KEY="score"'], {},
  (c) => `storage.remove(${c.v('KEY', '""')});`);

// ---------------------------------------------------------------- json / dates / dictionaries
blk('sp_json_to_text', DATA, ['JSON text of', '$VALUE'], { out: true }, (c) => `JSON.stringify(${c.v('VALUE')})`);
blk('sp_json_parse', DATA, ['value from JSON text', '$TEXT'], { out: true }, (c) => `JSON.parse(${c.v('TEXT', '"null"')})`);

blk('sp_now', DATA, ['time now (ms)'], { out: true }, () => 'Date.now()');
blk('sp_date_part', DATA, ['@PART:dd=getHours:hour|getMinutes:minute|getSeconds:second|getDate:day of month|getDay:weekday (0=Sun)|getMonth:month (0-11)|getFullYear:year', 'of time', '$T'],
  { out: true, tip: 'Part of a time in milliseconds (leave empty for now).' },
  (c) => `new Date(${c.has('T') ? c.v('T') : 'Date.now()'}).${c.f('PART')}()`);
blk('sp_make_date', DATA, ['time from year', '$Y=2026', 'month (1-12)', '$M=1', 'day', '$D=1'], { out: true },
  (c) => `new Date(${c.v('Y', '2026')}, ${c.v('M', '1')} - 1, ${c.v('D', '1')}).getTime()`);

blk('sp_dict_new', DATA, ['empty dictionary'], { out: true, order: Order.ATOMIC }, () => '{}');
blk('sp_dict_pair', DATA, ['dictionary with', '$KEY="name"', ':', '$VALUE="x"'], { out: true, order: Order.ATOMIC, tip: 'A one-entry dictionary. Merge several to build bigger ones.' },
  (c) => `{ [${c.v('KEY', '""')}]: ${c.v('VALUE')} }`);
blk('sp_dict_merge', DATA, ['merge', '$A', 'with', '$B'], { out: true },
  (c) => `Object.assign({}, ${c.v('A', '{}')}, ${c.v('B', '{}')})`);
blk('sp_dict_set', DATA, ['in', '$OBJ', 'set', '$KEY="name"', 'to', '$VALUE'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}[${c.v('KEY', '""')}] = ${c.v('VALUE')};` : ''));
blk('sp_dict_get', DATA, ['in', '$OBJ', 'get', '$KEY="name"'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('OBJ') || '({})'}[${c.v('KEY', '""')}]`);
blk('sp_dict_has', DATA, ['does', '$OBJ', 'have', '$KEY="name"'], { out: true, order: Order.RELATIONAL },
  (c) => `(${c.o('OBJ') || '({})'}[${c.v('KEY', '""')}] !== undefined)`);
blk('sp_dict_keys', DATA, ['keys of', '$OBJ'], { out: true }, (c) => `Object.keys(${c.v('OBJ', '{}')})`);
blk('sp_dict_delete', DATA, ['in', '$OBJ', 'delete', '$KEY="name"'], {},
  (c) => (c.has('OBJ') ? `delete ${c.o('OBJ')}[${c.v('KEY', '""')}];` : ''));

// ---------------------------------------------------------------- network
blk('sp_fetch', DATA, ['fetch', '@METHOD:dd=GET|POST|PUT|DELETE', '$URL="https://api.example.com/"', '\n',
  'send', '$BODY', 'as', '@SEND:dd=json|text', '\n', 'read answer as', '@AS:dd=json|text', 'then do', '#OK', 'if it fails do', '#ERR'],
{ tip: 'Only https hosts are allowed; hosts found in your blocks are added to the app automatically. Inside "then": event value "data". Inside "fails": "error".' },
(c) => {
  const headers = c.has('BODY') && c.f('SEND') === 'json' ? `headers: { "Content-Type": "application/json" }` : '';
  const body = c.has('BODY') ? `body: ${c.f('SEND') === 'json' ? 'JSON.stringify(' + c.v('BODY') + ')' : c.v('BODY')}` : '';
  const opts = obj(c.kf('method', 'METHOD'), headers, body);
  const read = c.f('AS') === 'json' ? 'r.json()' : 'r.text()';
  return `fetch(${c.v('URL', '""')}, ${opts}).then(function (r) {\n  if (!r.ok) throw new Error("HTTP " + r.status);\n  return ${read};\n}).then(function (data) {\n${c.s('OK')}}, function (error) {\n${c.s('ERR')}});`;
});

blk('sp_require', DATA, ['load script', '@NAME:text=util.js'], { out: true, tip: 'Runs a file from scripts/ (add it in Files) and returns what it exports.' },
  (c) => `require("scripts/" + ${c.q('NAME')})`);
