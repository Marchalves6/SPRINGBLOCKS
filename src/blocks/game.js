import { blk, Order, obj } from '../dsl.js';

const GM = 120;
const ITEM = { out: ['Item'], order: Order.FUNCTION_CALL };

// ---------------------------------------------------------------- the game itself
blk('sp_game_full', GM, ['full-screen game', 'background', '$BG=#000000', 'fps', '$FPS=60'],
  { out: ['View', 'Game'], order: Order.NEW, tip: 'A frame-loop view covering the whole screen. Use it as the only view of a screen.' },
  (c) => `new UIGameView({ frame: [0, 0, UIScreen.width, UIScreen.height], background: ${c.v('BG', '"#000000"')}, fps: ${c.v('FPS', '60')} })`);

blk('sp_game_new', GM, ['game view', 'background', '$BG=#000000', 'fps', '$FPS=60', '\n', 'x', '$X=0', 'y', '$Y=0', 'w', '$W=320', 'h', '$H=480'],
  { out: ['View', 'Game'], order: Order.NEW, tip: 'Must be a screen\'s own view (add it to a screen, not inside another view).' },
  (c) => `new UIGameView({ frame: ${c.frame()}, background: ${c.v('BG', '"#000000"')}, fps: ${c.v('FPS', '60')} })`);

blk('sp_game_run', GM, ['@ON:dd=true:start|false:pause', 'game', '$G:Game'], {},
  (c) => (c.has('G') ? `${c.o('G')}.running = ${c.f('ON')};` : ''));
blk('sp_game_clear', GM, ['remove everything from game', '$G:Game'], {},
  (c) => (c.has('G') ? `${c.o('G')}.removeAll();` : ''));

// ---------------------------------------------------------------- 2D items
blk('sp_g_sprite', GM, ['sprite in', '$G:Game', 'image', '$IMG="assets/ball.png"', 'x', '$X=160', 'y', '$Y=240', '\n', 'w', '$W', 'h', '$H', 'scale', '$SC', 'rotation°', '$ROT'],
  { ...ITEM, tip: 'Picture centred on x,y. Without w/h it uses the image\'s size at 2 pixels a point. Change it later with "set x/y/rotation...".' },
  (c) => `${c.o('G') || 'null'}.sprite(${obj(c.kd('image', 'IMG', '""'), c.kd('x', 'X', '0'), c.kd('y', 'Y', '0'), c.kv('w', 'W'), c.kv('h', 'H'), c.kv('scale', 'SC'), c.kv('rotation', 'ROT'))})`);
blk('sp_g_sprite_tint', GM, ['sprite in', '$G:Game', 'image', '$IMG="assets/ball.png"', 'x', '$X=160', 'y', '$Y=240', 'tint', '$TINT=#ff0000', 'flip', '@FLIPX:chk=false', 'upside down', '@FLIPY:chk=false', 'glow', '@ADD:chk=false'],
  { ...ITEM, tip: 'Tinted sprite (runtime 11). A white image takes the tint colour.' },
  (c) => `${c.o('G') || 'null'}.sprite({ image: ${c.v('IMG', '""')}, x: ${c.v('X', '0')}, y: ${c.v('Y', '0')}, tint: ${c.v('TINT', '"#ffffff"')}, flipX: ${c.chk('FLIPX')}, flipY: ${c.chk('FLIPY')}${c.chk('ADD') ? ', blend: "add"' : ''} })`);
blk('sp_g_sprite_sheet', GM, ['sprite from sheet in', '$G:Game', 'image', '$IMG="assets/sheet.png"', 'x', '$X=160', 'y', '$Y=240', '\n', 'pick pixels x', '$SX=0', 'y', '$SY=0', 'w', '$SW=32', 'h', '$SH=32'],
  { ...ITEM, tip: 'Show one rectangle of a sprite sheet.' },
  (c) => `${c.o('G') || 'null'}.sprite({ image: ${c.v('IMG', '""')}, x: ${c.v('X', '0')}, y: ${c.v('Y', '0')}, frame: [${c.v('SX', '0')}, ${c.v('SY', '0')}, ${c.v('SW', '32')}, ${c.v('SH', '32')}] })`);
blk('sp_g_text', GM, ['game text in', '$G:Game', '$TEXT="Score: 0"', 'x', '$X=160', 'baseline y', '$Y=40', 'size', '$SIZE=20', 'color', '$C=#ffffff', 'align', '@ALIGN:dd=center|left|right', 'bold', '@BOLD:chk=true'],
  { ...ITEM, tip: 'Text in a game. Change its "text" property later.' },
  (c) => `${c.o('G') || 'null'}.text(${obj(c.kd('text', 'TEXT', '""'), c.kd('x', 'X', '0'), c.kd('y', 'Y', '0'), c.kd('size', 'SIZE', '20'), c.kd('color', 'C', '"#ffffff"'), c.kf('align', 'ALIGN'), c.kb('bold', 'BOLD'))})`);
blk('sp_g_rect', GM, ['rectangle in', '$G:Game', 'x', '$X=0', 'y', '$Y=0', 'w', '$W=50', 'h', '$H=20', 'color', '$C=#22c55e', 'radius', '$R=0'],
  { ...ITEM, tip: 'x,y is the top-left corner.' },
  (c) => `${c.o('G') || 'null'}.rect({ x: ${c.v('X', '0')}, y: ${c.v('Y', '0')}, w: ${c.v('W', '10')}, h: ${c.v('H', '10')}, color: ${c.v('C', '"#ffffff"')}, radius: ${c.v('R', '0')} })`);
blk('sp_g_circle', GM, ['circle in', '$G:Game', 'x', '$X=160', 'y', '$Y=240', 'radius', '$R=12', 'color', '$C=#f59e0b'], ITEM,
  (c) => `${c.o('G') || 'null'}.circle({ x: ${c.v('X', '0')}, y: ${c.v('Y', '0')}, r: ${c.v('R', '10')}, color: ${c.v('C', '"#ffffff"')} })`);
blk('sp_g_sphere', GM, ['3D ball in', '$G:Game', 'texture', '$TEX="assets/ball_basket.png"', 'x', '$X=160', 'y', '$Y=200', 'radius', '$R=22'],
  { ...ITEM, tip: 'A lit, spinning ball (runtime 2). Texture is a world-map style image, twice as wide as tall.' },
  (c) => `${c.o('G') || 'null'}.sphere({ texture: ${c.v('TEX', '""')}, x: ${c.v('X', '0')}, y: ${c.v('Y', '0')}, r: ${c.v('R', '20')} })`);

// ---------------------------------------------------------------- item actions
blk('sp_item_remove', GM, ['remove item', '$ITEM:Item'], {}, (c) => (c.has('ITEM') ? `${c.o('ITEM')}.remove();` : ''));
blk('sp_item_move', GM, ['move item', '$ITEM:Item', 'by dx', '$DX=0', 'dy', '$DY=0'], { tip: 'Adds to x and y. Multiply by "dt" for smooth speeds.' },
  (c) => (c.has('ITEM') ? `(function (it, dx, dy) { it.x += dx; it.y += dy; })(${c.v('ITEM')}, ${c.v('DX', '0')}, ${c.v('DY', '0')});` : ''));
blk('sp_item_goto', GM, ['put item', '$ITEM:Item', 'at x', '$X=0', 'y', '$Y=0'], {},
  (c) => (c.has('ITEM') ? `(function (it, x, y) { it.x = x; it.y = y; })(${c.v('ITEM')}, ${c.v('X', '0')}, ${c.v('Y', '0')});` : ''));
blk('sp_item_toward', GM, ['move item', '$ITEM:Item', 'toward x', '$X=0', 'y', '$Y=0', 'by', '$STEP=1', 'pixels'], { tip: 'Moves a step toward a point, stopping on it.' },
  (c) => (c.has('ITEM') ? `(function (it, tx, ty, d) { var dx = tx - it.x, dy = ty - it.y, len = Math.sqrt(dx * dx + dy * dy); if (len <= d || len === 0) { it.x = tx; it.y = ty; } else { it.x += dx / len * d; it.y += dy / len * d; } })(${c.v('ITEM')}, ${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('STEP', '1')});` : ''));
blk('sp_item_touching', GM, ['is', '$A:Item', 'closer than', '$D=20', 'to', '$B:Item'], { out: true, order: Order.ATOMIC, tip: 'True when the centres of two items are closer than a distance.' },
  (c) => `(function (a, b, d) { var dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy < d * d; })(${c.v('A', '{x:0,y:0}')}, ${c.v('B', '{x:0,y:0}')}, ${c.v('D', '20')})`);
blk('sp_sphere_spin', GM, ['spin ball', '$ITEM:Item', 'around x', '$WX=0', 'y', '$WY=0', 'z', '$WZ=6', 'radians/s, dt', '$DT'], { tip: 'Call every frame with event value "dt".' },
  (c) => (c.has('ITEM') ? `${c.o('ITEM')}.spin(${c.v('WX', '0')}, ${c.v('WY', '0')}, ${c.v('WZ', '0')}, ${c.v('DT', 'dt')});` : ''));
blk('sp_sphere_turn', GM, ['turn ball', '$ITEM:Item', 'around axis', '$AX=0', '$AY=0', '$AZ=1', 'by radians', '$A=1'], {},
  (c) => (c.has('ITEM') ? `${c.o('ITEM')}.turn(${c.v('AX', '0')}, ${c.v('AY', '0')}, ${c.v('AZ', '1')}, ${c.v('A', '0')});` : ''));
blk('sp_touch_prop', GM, ['@P:dd=x|y|id', 'of touch', '$T'], { out: true, order: Order.MEMBER, tip: 'A touch is one entry of "event value touches".' },
  (c) => `${c.o('T') || '({})'}.${c.f('P')}`);

// ---------------------------------------------------------------- 3D scenes (runtime 4)
blk('sp_vec3', GM, ['point', '$X=0', '$Y=0', '$Z=0'], { out: ['Point3'], order: Order.ATOMIC },
  (c) => `[${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('Z', '0')}]`);
blk('sp_g_box', GM, ['3D box in', '$G:Game', 'x', '$X=0', 'y', '$Y=20', 'z', '$Z=0', 'w', '$W=40', 'h', '$H=40', 'd', '$D=40', 'color', '$C=#be543c', 'top', '$TOP', 'texture', '$IMG', 'turn°', '$SPIN'],
  { ...ITEM, tip: 'Runtime 4. x goes right, y UP, z away. Set the camera first.' },
  (c) => `${c.o('G') || 'null'}.box(${obj(c.kd('x', 'X', '0'), c.kd('y', 'Y', '0'), c.kd('z', 'Z', '0'), c.kd('w', 'W', '10'), c.kd('h', 'H', '10'), c.kd('d', 'D', '10'), c.kd('color', 'C', '"#cccccc"'), c.kv('top', 'TOP'), c.kv('image', 'IMG'), c.kv('spin', 'SPIN'))})`);
blk('sp_g_polygon', GM, ['3D flat polygon in', '$G:Game', 'points', '$PTS:Array', 'color', '$C=#555555'], { ...ITEM, tip: 'Runtime 4. A list of points (3 to 256), convex. Good for ground and roads.' },
  (c) => `${c.o('G') || 'null'}.polygon({ points: ${c.v('PTS', '[]')}, color: ${c.v('C', '"#555555"')} })`);
blk('sp_g_segment', GM, ['3D line in', '$G:Game', 'from', '$A:Point3', 'to', '$B:Point3', 'color', '$C=#ffffff', 'width', '$W=2'], { ...ITEM, tip: 'Runtime 4.' },
  (c) => `${c.o('G') || 'null'}.segment({ from: ${c.v('A', '[0, 0, 0]')}, to: ${c.v('B', '[0, 0, 0]')}, color: ${c.v('C', '"#ffffff"')}, width: ${c.v('W', '2')} })`);
blk('sp_g_camera', GM, ['camera of', '$G:Game', 'eye', '$E:Point3', 'looks at', '$T:Point3', 'focal', '$F=500'], { tip: 'Runtime 4.' },
  (c) => (c.has('G') ? `${c.o('G')}.camera = { eye: ${c.v('E', '[0, 0, -500]')}, target: ${c.v('T', '[0, 0, 0]')}, focal: ${c.v('F', '500')} };` : ''));
blk('sp_g_light', GM, ['light of', '$G:Game', 'from', '$D:Point3', 'ambient', '$AM=0.45', 'diffuse', '$DF=0.65'], { tip: 'Runtime 4.' },
  (c) => (c.has('G') ? `${c.o('G')}.light = { direction: ${c.v('D', '[-0.3, 0.8, -0.5]')}, ambient: ${c.v('AM', '0.45')}, diffuse: ${c.v('DF', '0.65')} };` : ''));
blk('sp_g_fog', GM, ['fog of', '$G:Game', 'color', '$C=#7ab0e8', 'from', '$NEAR=300', 'to', '$FAR=900'], { tip: 'Runtime 4.' },
  (c) => (c.has('G') ? `${c.o('G')}.fog = { color: ${c.v('C', '"#ffffff"')}, near: ${c.v('NEAR', '300')}, far: ${c.v('FAR', '900')} };` : ''));
blk('sp_g_project', GM, ['screen', '@AXIS:dd=x|y', 'of 3D point', '$P:Point3', 'in', '$G:Game'], { out: true, order: Order.ATOMIC, tip: 'Where a 3D point shows up on screen. Runtime 4.' },
  (c) => `(function (p) { return p ? p.${c.f('AXIS')} : 0; })(${c.o('G') || 'null'}.project(${c.v('P', '[0, 0, 0]')}))`);
