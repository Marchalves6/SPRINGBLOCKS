import { blk, Order, obj, FR } from '../dsl.js';

const VW = 160;
const OP = 20;
const NEW = { out: ['View'], order: Order.NEW };

// ---------------------------------------------------------------- views you can create
blk('sp_label', VW, ['label', '$TEXT="Hello"', '\n', ...FR(10, 10, 300, 30), '\n', 'size', '$SIZE=17', 'color', '$COLOR=#000000', 'align', '@ALIGN:dd=left|center|right', 'bold', '@BOLD:chk=false', 'lines', '$LINES=1'],
  { ...NEW, tip: 'Text. Set "lines" higher for wrapping text.' },
  (c) => `new UILabel(${obj(`frame: ${c.frame()}`, c.kd('text', 'TEXT', '""'), c.kd('size', 'SIZE', '17'), c.kd('color', 'COLOR', '"#000000"'), c.kf('align', 'ALIGN'), c.kb('bold', 'BOLD'), c.kd('lines', 'LINES', '1'))})`);

blk('sp_button', VW, ['button', '$TITLE="Tap me"', '\n', ...FR(100, 100, 120, 37)],
  { ...NEW, tip: 'iOS 4.1 rounded-rect button. Use "when ... is tapped".' },
  (c) => `new UIButton(${obj(`frame: ${c.frame()}`, c.kd('title', 'TITLE', '""'))})`);

blk('sp_image', VW, ['image', '$IMG="assets/logo.png"', '\n', ...FR(100, 10, 120, 120)],
  { ...NEW, tip: 'Picture from Files (assets/...), your folder (files/...) or an https link.' },
  (c) => `new UIImageView(${obj(`frame: ${c.frame()}`, c.kd('image', 'IMG', '""'))})`);

blk('sp_switch', VW, ['switch', '@ON:chk=false', 'x', '$X=10', 'y', '$Y=10'], NEW,
  (c) => `new UISwitch({ frame: [${c.v('X', '0')}, ${c.v('Y', '0')}, 79, 27], on: ${c.chk('ON')} })`);

blk('sp_textfield', VW, ['text field', 'placeholder', '$PH="Type here"', 'text', '$TEXT', 'password', '@SEC:chk=false', '\n', ...FR(10, 10, 300, 31)],
  { ...NEW, tip: 'Tapping shows the 4.1 keyboard.' },
  (c) => `new UITextField(${obj(`frame: ${c.frame()}`, c.kd('placeholder', 'PH', '""'), c.kv('text', 'TEXT'), c.kb('secure', 'SEC'))})`);

blk('sp_textview', VW, ['text view', '$TEXT', 'size', '$SIZE=12', 'editable', '@ED:chk=true', '\n', ...FR(0, 0, 320, 200)],
  { ...NEW, tip: 'Multi-line text (runtime 3).' },
  (c) => `new UITextView(${obj(`frame: ${c.frame()}`, c.kd('text', 'TEXT', '""'), c.kd('size', 'SIZE', '12'), c.kb('editable', 'ED'))})`);

blk('sp_view', VW, ['view', 'background', '$BG=#dddddd', 'corner radius', '$R=0', '\n', ...FR(10, 10, 100, 100)],
  { ...NEW, tip: 'A plain rectangle. You can put other views inside with "add subview".' },
  (c) => `new UIView(${obj(`frame: ${c.frame()}`, c.kd('background', 'BG', '"#dddddd"'), c.kd('cornerRadius', 'R', '0'))})`);

blk('sp_scroll', VW, ['scroll view', 'content height', '$CH=800', '\n', ...FR(0, 0, 320, 372)],
  { ...NEW, tip: 'Scrolls up and down (runtime 2). Add subviews inside it.' },
  (c) => `new UIScrollView(${obj(`frame: ${c.frame()}`, `contentSize: [320, ${c.v('CH', '800')}]`, 'autoresizingMask: UIViewAutoresizing.FlexibleHeight')})`);

blk('sp_segmented', VW, ['segmented control', '$ITEMS:Array', 'selected', '$SEL=0', 'style', '@STYLE:dd=bar|plain|bordered', 'x', '$X=10', 'y', '$Y=10', 'w', '$W=300'],
  { ...NEW, tip: 'A row of choices (runtime 3). "When changed": event value is the index.' },
  (c) => `new UISegmentedControl({ frame: [${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '300')}, 44], items: ${c.v('ITEMS', '[]')}, selectedIndex: ${c.v('SEL', '0')}, ${c.kf('style', 'STYLE')} })`);

blk('sp_slider', VW, ['slider value', '$VAL=0.5', 'min', '$MIN=0', 'max', '$MAX=1', 'x', '$X=20', 'y', '$Y=20', 'w', '$W=280'],
  { ...NEW, tip: 'Runtime 3. "When changed": event value is the number.' },
  (c) => `new UISlider({ frame: [${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '280')}, 23], value: ${c.v('VAL', '0.5')}, minimumValue: ${c.v('MIN', '0')}, maximumValue: ${c.v('MAX', '1')} })`);

blk('sp_spinner', VW, ['spinner', '@STYLE:dd=gray|whiteLarge|white', 'spinning', '@ANIM:chk=true', 'x', '$X=150', 'y', '$Y=100'],
  { ...NEW, tip: 'Activity indicator (runtime 3).' },
  (c) => `new UIActivityIndicatorView({ frame: [${c.v('X', '0')}, ${c.v('Y', '0')}, 37, 37], ${c.kf('style', 'STYLE')}, animating: ${c.chk('ANIM')} })`);

blk('sp_pager', VW, ['page dots', 'pages', '$N=3', 'current', '$CUR=0', 'x', '$X=0', 'y', '$Y=400', 'w', '$W=320'],
  { ...NEW, tip: 'Page control (runtime 3). Event value is the page.' },
  (c) => `new UIPageControl({ frame: [${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '320')}, 36], numberOfPages: ${c.v('N', '3')}, currentPage: ${c.v('CUR', '0')} })`);

blk('sp_searchbar', VW, ['search bar', 'placeholder', '$PH="Search"', 'cancel button', '@CANCEL:chk=false', 'x', '$X=0', 'y', '$Y=0', 'w', '$W=320'],
  { ...NEW, tip: 'Runtime 3. Events: search pressed, changed, cancel.' },
  (c) => `new UISearchBar({ frame: [${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '320')}, 44], placeholder: ${c.v('PH', '""')}, showsCancelButton: ${c.chk('CANCEL')} })`);

blk('sp_toolbar', VW, ['toolbar items', '$ITEMS:Array', 'style', '@STYLE:dd=default|black|blackTranslucent', 'stick to bottom', '@STICK:chk=true', 'y', '$Y=372'],
  { ...NEW, tip: 'Bottom bar of bar buttons (runtime 3). Lay out for 480 points tall.' },
  (c) => `new UIToolbar(${obj(`frame: [0, ${c.v('Y', '372')}, 320, 44]`, c.kd('items', 'ITEMS', '[]'), c.kf('style', 'STYLE'), c.chk('STICK') ? 'autoresizingMask: UIViewAutoresizing.FlexibleTopMargin' : '')})`);

blk('sp_picker', VW, ['picker wheels', '$COMPS:Array', 'selection indicator', '@SEL:chk=true', 'x', '$X=0', 'y', '$Y=200', 'w', '$W=320'],
  { ...NEW, tip: 'Runtime 3. A list of lists: one list of titles per wheel.' },
  (c) => `new UIPickerView({ frame: [${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '320')}, 216], components: ${c.v('COMPS', '[]')}, showsSelectionIndicator: ${c.chk('SEL')} })`);

blk('sp_datepicker', VW, ['date picker', '@MODE:dd=date|time|dateAndTime|countDownTimer', '24-hour', '@H24:chk=false', 'x', '$X=0', 'y', '$Y=200', 'w', '$W=320'],
  { ...NEW, tip: 'Runtime 3. Event value is a date (use "date" property).' },
  (c) => `new UIDatePicker({ frame: [${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '320')}, 216], ${c.kf('mode', 'MODE')}, use24Hour: ${c.chk('H24')} })`);

blk('sp_video', VW, ['video', '$SRC="https://example.com/clip.mp4"', 'autoplay', '@AUTO:chk=true', 'loop', '@LOOP:chk=false', 'muted', '@MUTE:chk=false', 'fill', '@FILL:dd=fit|fill|stretch', '\n', ...FR(0, 0, 320, 180)],
  { ...NEW, tip: 'Plays inside your screen (runtime 8). Web links need their host allowed (done automatically).' },
  (c) => `new UIVideoView(${obj(`frame: ${c.frame()}`, c.kd('source', 'SRC', '""'), c.kb('autoplay', 'AUTO'), c.kb('loop', 'LOOP'), c.kb('muted', 'MUTE'), c.kf('fill', 'FILL'))})`);

blk('sp_draw_view', VW, ['drawing view', ...FR(0, 0, 320, 200), 'draw with', '#DRAW'],
  { ...NEW, tip: 'Everything inside is redrawn every turn. Use the Drawing blocks in here (runtime 2 for most).' },
  (c) => `(function () {\n  var v = new UIView({ frame: ${c.frame()} });\n  v.draw = function (ctx) {\n${c.s('DRAW').replace(/^/gm, '  ')}  };\n  return v;\n})()`);

blk('sp_set_draw', OP, ['let', '$VIEW:View', 'draw itself with', '#DRAW'], { tip: 'Give an existing view a drawing routine.' },
  (c) => (c.has('VIEW') ? `${c.o('VIEW')}.draw = function (ctx) {\n${c.s('DRAW')}};` : ''));

// ---------------------------------------------------------------- frames & geometry
blk('sp_frame', OP, ['frame', ...FR(0, 0, 100, 100)], { out: ['Frame'], order: Order.ATOMIC },
  (c) => c.frame());
blk('sp_set_frame', OP, ['set frame of', '$VIEW:View', ...FR(0, 0, 100, 100)], { tip: 'Places and sizes a view, in points.' },
  (c) => (c.has('VIEW') ? `${c.o('VIEW')}.frame = ${c.frame()};` : ''));
blk('sp_move_to', OP, ['move', '$VIEW:View', 'to x', '$X=0', 'y', '$Y=0'], { tip: 'Moves a view, keeping its size.' },
  (c) => (c.has('VIEW') ? `(function (v, x, y) { var f = v.frame; v.frame = [x, y, f[2], f[3]]; })(${c.v('VIEW')}, ${c.v('X', '0')}, ${c.v('Y', '0')});` : ''));
blk('sp_move_by', OP, ['move', '$VIEW:View', 'by dx', '$DX=10', 'dy', '$DY=0'], {},
  (c) => (c.has('VIEW') ? `(function (v, dx, dy) { var f = v.frame; v.frame = [f[0] + dx, f[1] + dy, f[2], f[3]]; })(${c.v('VIEW')}, ${c.v('DX', '0')}, ${c.v('DY', '0')});` : ''));
blk('sp_resize', OP, ['resize', '$VIEW:View', 'to w', '$W=100', 'h', '$H=100'], {},
  (c) => (c.has('VIEW') ? `(function (v, w, h) { var f = v.frame; v.frame = [f[0], f[1], w, h]; })(${c.v('VIEW')}, ${c.v('W', '0')}, ${c.v('H', '0')});` : ''));
blk('sp_frame_part', OP, ['@PART:dd=0:x|1:y|2:width|3:height', 'of', '$VIEW:View'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('VIEW') || '[0, 0, 0, 0]'}.frame[${c.f('PART')}]`);

// ---------------------------------------------------------------- quick setters
blk('sp_set_text', OP, ['set text of', '$OBJ', 'to', '$VALUE="Hello"'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.text = ${c.v('VALUE', '""')};` : ''));
blk('sp_get_text', OP, ['text of', '$OBJ'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('OBJ') || '({})'}.text`);
blk('sp_set_title', OP, ['set title of', '$OBJ', 'to', '$VALUE="Title"'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.title = ${c.v('VALUE', '""')};` : ''));
blk('sp_set_bg', OP, ['set background of', '$OBJ', 'to', '$COLOR=#ffffff'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.background = ${c.v('COLOR', '"#ffffff"')};` : ''));
blk('sp_set_alpha', OP, ['set opacity of', '$OBJ', 'to', '$VALUE=1', '(0 to 1)'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.alpha = ${c.v('VALUE', '1')};` : ''));
blk('sp_show_hide', OP, ['@WHAT:dd=false:show|true:hide', '$OBJ'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.hidden = ${c.f('WHAT')};` : ''));
blk('sp_set_enabled', OP, ['@WHAT:dd=true:enable|false:disable', '$OBJ'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.enabled = ${c.f('WHAT')};` : ''));
blk('sp_set_transform', OP, ['set transform of', '$VIEW:View', 'move x', '$TX=0', 'y', '$TY=0', 'scale', '$S=1', 'rotate°', '$R=0'], { tip: 'Around the view\'s centre (runtime 2).' },
  (c) => (c.has('VIEW') ? `${c.o('VIEW')}.transform = { translateX: ${c.v('TX', '0')}, translateY: ${c.v('TY', '0')}, scale: ${c.v('S', '1')}, rotate: ${c.v('R', '0')} };` : ''));
blk('sp_set_shadow', OP, ['give', '$VIEW:View', 'a shadow', '$COLOR=#000000', 'radius', '$R=3', 'dx', '$DX=0', 'dy', '$DY=3'], { tip: 'The view needs a background to cast it.' },
  (c) => (c.has('VIEW') ? `${c.o('VIEW')}.shadow = { color: ${c.v('COLOR', '"#000000"')}, radius: ${c.v('R', '3')}, offset: [${c.v('DX', '0')}, ${c.v('DY', '3')}] };` : ''));
blk('sp_set_border', OP, ['give', '$VIEW:View', 'a border', '$COLOR=#000000', 'width', '$W=1', 'corner radius', '$R=0', 'clip', '@CLIP:chk=false'], {},
  (c) => (c.has('VIEW') ? `(function (v) { v.borderColor = ${c.v('COLOR', '"#000000"')}; v.borderWidth = ${c.v('W', '1')}; v.cornerRadius = ${c.v('R', '0')}; v.clipsToBounds = ${c.chk('CLIP')}; })(${c.v('VIEW')});` : ''));
blk('sp_autoresize', OP, ['autoresize', '$VIEW:View', 'keep:', 'stick bottom', '@TOP:chk=false', 'stretch tall', '@H:chk=false', 'stretch wide', '@W:chk=false', 'stick right', '@LEFT:chk=false'],
  { tip: 'For tallScreen apps: lay out for 480 points and say how views follow a taller screen (runtime 3).' },
  (c) => {
    const f = [];
    if (c.chk('TOP')) f.push('UIViewAutoresizing.FlexibleTopMargin');
    if (c.chk('H')) f.push('UIViewAutoresizing.FlexibleHeight');
    if (c.chk('W')) f.push('UIViewAutoresizing.FlexibleWidth');
    if (c.chk('LEFT')) f.push('UIViewAutoresizing.FlexibleLeftMargin');
    return c.has('VIEW') ? `${c.o('VIEW')}.autoresizingMask = ${f.join(' | ') || '0'};` : '';
  });

// ---------------------------------------------------------------- view hierarchy
blk('sp_add_subview', OP, ['add', '$CHILD:View', 'inside view', '$PARENT:View'], {},
  (c) => (c.has('PARENT') && c.has('CHILD') ? `${c.o('PARENT')}.addSubview(${c.v('CHILD')});` : ''));
blk('sp_add_subview_get', OP, ['add', '$CHILD:View', 'inside view', '$PARENT:View', 'and keep it'], { out: ['View'] },
  (c) => `(function (p, ch) { p.addSubview(ch); return ch; })(${c.v('PARENT', 'null')}, ${c.v('CHILD', 'null')})`);
blk('sp_remove_from_parent', OP, ['take', '$VIEW:View', 'out of its parent'], {},
  (c) => (c.has('VIEW') ? `${c.o('VIEW')}.removeFromSuperview();` : ''));
blk('sp_bring_front', OP, ['bring', '$CHILD:View', 'to front in', '$PARENT:View'], {},
  (c) => (c.has('PARENT') && c.has('CHILD') ? `${c.o('PARENT')}.bringSubviewToFront(${c.v('CHILD')});` : ''));
blk('sp_send_back', OP, ['send', '$CHILD:View', 'to back in', '$PARENT:View'], {},
  (c) => (c.has('PARENT') && c.has('CHILD') ? `${c.o('PARENT')}.sendSubviewToBack(${c.v('CHILD')});` : ''));

// ---------------------------------------------------------------- control actions
blk('sp_keyboard', OP, ['@WHAT:dd=becomeFirstResponder:show keyboard for|resignFirstResponder:hide keyboard for', '$OBJ'], { tip: 'Text fields, text views, search bars (runtime 3).' },
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.${c.f('WHAT')}();` : ''));
blk('sp_spinner_go', OP, ['@WHAT:dd=startAnimating:start|stopAnimating:stop', 'spinner', '$OBJ'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.${c.f('WHAT')}();` : ''));
blk('sp_scroll_to', OP, ['scroll', '$OBJ', 'to y', '$Y=0', 'animated', '@ANIM:chk=true'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.scrollTo(${c.v('Y', '0')}, ${c.chk('ANIM')});` : ''));
blk('sp_picker_select', OP, ['picker', '$OBJ', 'select row', '$ROW=0', 'in wheel', '$COMP=0'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.selectRow(${c.v('ROW', '0')}, ${c.v('COMP', '0')}, true);` : ''));
blk('sp_picker_get', OP, ['picker', '$OBJ', 'selected row of wheel', '$COMP=0'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('OBJ') || 'null'}.selectedRowInComponent(${c.v('COMP', '0')})`);
blk('sp_datepicker_set', OP, ['set date picker', '$OBJ', 'to time', '$T'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.setDate(new Date(${c.has('T') ? c.v('T') : 'Date.now()'}), true);` : ''));
blk('sp_datepicker_time', OP, ['time chosen in', '$OBJ'], { out: true, order: Order.MEMBER, tip: 'Milliseconds, like "time now".' },
  (c) => `(+${c.o('OBJ') || 'new Date()'}.date)`);
blk('sp_video_do', OP, ['@WHAT:dd=play|pause:pause', 'video', '$OBJ'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.${c.f('WHAT')}();` : ''));
blk('sp_video_seek', OP, ['jump video', '$OBJ', 'to second', '$T=0'], {},
  (c) => (c.has('OBJ') ? `${c.o('OBJ')}.seek(${c.v('T', '0')});` : ''));
blk('sp_video_info', OP, ['video', '$OBJ', '@WHAT:dd=currentTime|duration|playing'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('OBJ') || '({})'}.${c.f('WHAT')}`);

// ---------------------------------------------------------------- animation
blk('sp_animate', OP, ['animate over', '$DUR=0.4', 'seconds, delay', '$DELAY=0', 'curve', '@CURVE:dd=easeInOut|easeIn|easeOut|linear|spring', 'change', '#CHANGES', 'then', '#DONE'],
  { tip: 'Everything you change inside (frame, alpha, transform, cornerRadius, background) glides to its new value (runtime 2).' },
  (c) => `UIView.animate({ duration: ${c.v('DUR', '0.4')}, delay: ${c.v('DELAY', '0')}, ${c.kf('curve', 'CURVE')}, onComplete: function () {\n${c.s('DONE')}} }, function () {\n${c.s('CHANGES')}});`);
blk('sp_transition', OP, ['flip/fade', '$VIEW:View', '@TYPE:dd=flipFromLeft|flipFromRight|flipFromTop|flipFromBottom|crossDissolve', 'over', '$DUR=0.6', 'seconds while', '#CHANGES'],
  { tip: 'Shows what the blocks inside change as a flip or fade (runtime 2).' },
  (c) => (c.has('VIEW') ? `UIView.transition(${c.v('VIEW')}, { type: ${c.q('TYPE')}, duration: ${c.v('DUR', '0.6')} }, function () {\n${c.s('CHANGES')}});` : ''));
