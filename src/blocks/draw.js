import { blk, Order, obj } from '../dsl.js';

const DR = 330;
const T = 'Use inside "drawing view" or "let view draw itself". ';

blk('sp_d_fillrect', DR, ['fill rect', 'x', '$X=0', 'y', '$Y=0', 'w', '$W=100', 'h', '$H=50', 'color', '$C=#3b82f6', 'corner radius', '$R=0'], { tip: T },
  (c) => `ctx.fillRect(${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '0')}, ${c.v('H', '0')}, ${c.v('C', '"#000000"')}, ${c.v('R', '0')});`);
blk('sp_d_strokerect', DR, ['outline rect', 'x', '$X=0', 'y', '$Y=0', 'w', '$W=100', 'h', '$H=50', 'color', '$C=#000000', 'line', '$LW=1', 'corner radius', '$R=0'], { tip: T + 'Runtime 2.' },
  (c) => `ctx.strokeRect(${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '0')}, ${c.v('H', '0')}, ${c.v('C', '"#000000"')}, ${c.v('LW', '1')}, ${c.v('R', '0')});`);
blk('sp_d_line', DR, ['line from', '$X0=0', '$Y0=0', 'to', '$X1=100', '$Y1=100', 'color', '$C=#000000', 'width', '$LW=2', 'cap', '@CAP:dd=butt|round|square', 'dashed', '@DASH:chk=false'], { tip: T },
  (c) => `ctx.line(${c.v('X0', '0')}, ${c.v('Y0', '0')}, ${c.v('X1', '0')}, ${c.v('Y1', '0')}, ${c.v('C', '"#000000"')}, ${c.v('LW', '2')}, { cap: ${c.q('CAP')}${c.chk('DASH') ? ', dash: [6, 4]' : ''} });`);
blk('sp_d_circle', DR, ['circle at', '$X=50', '$Y=50', 'radius', '$R=20', 'fill', '$FILL=#ef4444', 'outline width', '$S=0'], { tip: T + 'Outline width 0 means fill.' },
  (c) => `ctx.circle(${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('R', '10')}, ${c.v('FILL', '"#000000"')}, ${c.v('S', '0')});`);
blk('sp_d_image', DR, ['draw image', '$IMG="assets/logo.png"', 'x', '$X=0', 'y', '$Y=0', 'w', '$W=64', 'h', '$H=64', 'opacity', '$A=1'], { tip: T },
  (c) => `ctx.image(${c.v('IMG', '""')}, ${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '0')}, ${c.v('H', '0')}, ${c.v('A', '1')});`);
blk('sp_d_text', DR, ['draw text', '$TEXT="Hello"', 'x', '$X=10', 'baseline y', '$Y=30', 'size', '$SIZE=17', 'color', '$C=#000000', 'align', '@ALIGN:dd=left|center|right', 'bold', '@BOLD:chk=false', 'max width', '$MW'], { tip: T + 'y is the text baseline.' },
  (c) => `ctx.text(${c.v('TEXT', '""')}, ${c.v('X', '0')}, ${c.v('Y', '0')}, ${obj(c.kd('size', 'SIZE', '17'), c.kd('color', 'C', '"#000000"'), c.kf('align', 'ALIGN'), c.kb('bold', 'BOLD'), c.kv('maxWidth', 'MW'))});`);
blk('sp_d_textbox', DR, ['draw wrapped text', '$TEXT="A longer text that wraps"', 'x', '$X=10', 'top', '$Y=10', 'width', '$W=200', 'size', '$SIZE=14', 'color', '$C=#000000', 'align', '@ALIGN:dd=left|center|right', 'max lines', '$ML'], { tip: T + 'Runtime 2.' },
  (c) => `ctx.textBox(${c.v('TEXT', '""')}, ${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '100')}, ${obj(c.kd('size', 'SIZE', '14'), c.kd('color', 'C', '"#000000"'), c.kf('align', 'ALIGN'), c.kv('maxLines', 'ML'))});`);

// state
blk('sp_d_save', DR, ['save drawing state'], { tip: T }, () => 'ctx.save();');
blk('sp_d_restore', DR, ['restore drawing state'], { tip: T }, () => 'ctx.restore();');
blk('sp_d_translate', DR, ['move drawing by', '$X=0', '$Y=0'], { tip: T }, (c) => `ctx.translate(${c.v('X', '0')}, ${c.v('Y', '0')});`);
blk('sp_d_rotate', DR, ['turn drawing by', '$A=45', 'degrees'], { tip: T }, (c) => `ctx.rotate(${c.v('A', '0')});`);
blk('sp_d_scale', DR, ['scale drawing by', '$SX=1', '$SY=1'], { tip: T }, (c) => `ctx.scale(${c.v('SX', '1')}, ${c.v('SY', '1')});`);
blk('sp_d_alpha', DR, ['drawing opacity', '$A=0.5'], { tip: T }, (c) => `ctx.alpha(${c.v('A', '1')});`);
blk('sp_d_shadow', DR, ['drawing shadow', '$C=#00000080', 'radius', '$R=4', 'dx', '$DX=0', 'dy', '$DY=2'], { tip: T + 'Until restore.' },
  (c) => `ctx.shadow(${c.v('C', '"#00000080"')}, ${c.v('R', '4')}, ${c.v('DX', '0')}, ${c.v('DY', '2')});`);
blk('sp_d_noshadow', DR, ['no drawing shadow'], { tip: T }, () => 'ctx.shadow(null);');
blk('sp_d_cliprect', DR, ['only draw inside rect', 'x', '$X=0', 'y', '$Y=0', 'w', '$W=100', 'h', '$H=100', 'corner radius', '$R=0'], { tip: T + 'Until restore.' },
  (c) => `ctx.clipRect(${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '0')}, ${c.v('H', '0')}, ${c.v('R', '0')});`);

// fills
blk('sp_d_lingrad', DR, ['linear gradient from', '$X0=0', '$Y0=0', 'to', '$X1=0', '$Y1=100', 'colors', '$STOPS:Array'], { out: ['Fill'], tip: T + 'Use anywhere a color goes. Runtime 2.' },
  (c) => `ctx.linearGradient(${c.v('X0', '0')}, ${c.v('Y0', '0')}, ${c.v('X1', '0')}, ${c.v('Y1', '0')}, ${c.v('STOPS', '["#ffffff", "#000000"]')})`);
blk('sp_d_radgrad', DR, ['radial gradient at', '$X=50', '$Y=50', 'radius', '$R=50', 'colors', '$STOPS:Array'], { out: ['Fill'], tip: T + 'Runtime 2.' },
  (c) => `ctx.radialGradient(${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('R', '50')}, ${c.v('STOPS', '["#ffffff", "#000000"]')})`);
blk('sp_d_pattern', DR, ['tiled image', '$IMG="assets/linen.png"', 'scale', '$S=0.5'], { out: ['Fill'], tip: T + 'Use as a fill. Runtime 2.' },
  (c) => `ctx.pattern(${c.v('IMG', '""')}, ${c.v('S', '0.5')})`);

// paths
blk('sp_path_new', DR, ['new path'], { out: ['Path'], order: Order.NEW, tip: 'Runtime 2.' }, () => 'new UIBezierPath()');
blk('sp_path_move', DR, ['path', '$P:Path', 'move to', '$X=0', '$Y=0'], {}, (c) => (c.has('P') ? `${c.o('P')}.moveTo(${c.v('X', '0')}, ${c.v('Y', '0')});` : ''));
blk('sp_path_line', DR, ['path', '$P:Path', 'line to', '$X=50', '$Y=50'], {}, (c) => (c.has('P') ? `${c.o('P')}.lineTo(${c.v('X', '0')}, ${c.v('Y', '0')});` : ''));
blk('sp_path_quad', DR, ['path', '$P:Path', 'curve to', '$X=50', '$Y=50', 'via', '$CX=25', '$CY=0'], {}, (c) => (c.has('P') ? `${c.o('P')}.quadTo(${c.v('CX', '0')}, ${c.v('CY', '0')}, ${c.v('X', '0')}, ${c.v('Y', '0')});` : ''));
blk('sp_path_curve', DR, ['path', '$P:Path', 'cubic curve to', '$X=50', '$Y=50', 'via', '$C1X=0', '$C1Y=25', 'and', '$C2X=25', '$C2Y=50'], {},
  (c) => (c.has('P') ? `${c.o('P')}.curveTo(${c.v('C1X', '0')}, ${c.v('C1Y', '0')}, ${c.v('C2X', '0')}, ${c.v('C2Y', '0')}, ${c.v('X', '0')}, ${c.v('Y', '0')});` : ''));
blk('sp_path_arc', DR, ['path', '$P:Path', 'arc at', '$X=50', '$Y=50', 'radius', '$R=30', 'from°', '$A0=0', 'sweep°', '$A1=180'], {},
  (c) => (c.has('P') ? `${c.o('P')}.arc(${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('R', '10')}, ${c.v('A0', '0')}, ${c.v('A1', '90')});` : ''));
blk('sp_path_rect', DR, ['path', '$P:Path', 'add rect', '$X=0', '$Y=0', '$W=50', '$H=50', 'radius', '$R=0'], {},
  (c) => (c.has('P') ? `${c.o('P')}.rect(${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '0')}, ${c.v('H', '0')}, ${c.v('R', '0')});` : ''));
blk('sp_path_oval', DR, ['path', '$P:Path', 'add oval', '$X=0', '$Y=0', '$W=50', '$H=30'], {},
  (c) => (c.has('P') ? `${c.o('P')}.oval(${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('W', '0')}, ${c.v('H', '0')});` : ''));
blk('sp_path_close', DR, ['close path', '$P:Path'], {}, (c) => (c.has('P') ? `${c.o('P')}.close();` : ''));
blk('sp_d_fillpath', DR, ['fill path', '$P:Path', 'color', '$C=#10b981'], { tip: T },
  (c) => (c.has('P') ? `ctx.fillPath(${c.v('P')}, ${c.v('C', '"#000000"')});` : ''));
blk('sp_d_strokepath', DR, ['outline path', '$P:Path', 'color', '$C=#000000', 'width', '$LW=2'], { tip: T },
  (c) => (c.has('P') ? `ctx.strokePath(${c.v('P')}, ${c.v('C', '"#000000"')}, ${c.v('LW', '2')});` : ''));
blk('sp_d_clippath', DR, ['only draw inside path', '$P:Path'], { tip: T + 'Until restore.' },
  (c) => (c.has('P') ? `ctx.clipPath(${c.v('P')});` : ''));

// text measuring
blk('sp_font_width', DR, ['width of text', '$TEXT="Hello"', 'size', '$SIZE=17', 'bold', '@BOLD:chk=false'], { out: true, tip: 'Exactly how wide Spring draws it. Runtime 2.' },
  (c) => `UIFont.measure(${c.v('TEXT', '""')}, { size: ${c.v('SIZE', '17')}, bold: ${c.chk('BOLD')} })`);
blk('sp_font_lineheight', DR, ['line height at size', '$SIZE=17'], { out: true },
  (c) => `UIFont.lineHeight(${c.v('SIZE', '17')})`);
