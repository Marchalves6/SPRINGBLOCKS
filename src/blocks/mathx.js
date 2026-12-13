import { blk, Order } from '../dsl.js';

const MX = 230;

blk('sp_clamp', MX, ['clamp', '$V=0', 'between', '$MIN=0', 'and', '$MAX=100'], { out: true },
  (c) => `Math.min(Math.max(${c.v('V', '0')}, ${c.v('MIN', '0')}), ${c.v('MAX', '1')})`);
blk('sp_lerp', MX, ['blend from', '$A=0', 'to', '$B=100', 'by', '$T=0.5'], { out: true, order: Order.ADDITION, tip: '0 gives the first number, 1 the second.' },
  (c) => `(${c.v('A', '0')} + (${c.v('B', '1')} - ${c.v('A', '0')}) * ${c.v('T', '0')})`);
blk('sp_map_range', MX, ['map', '$V=5', 'from', '$A0=0', '-', '$A1=10', 'to', '$B0=0', '-', '$B1=100'], { out: true },
  (c) => `(function (v, a0, a1, b0, b1) { return a1 === a0 ? b0 : b0 + (v - a0) * (b1 - b0) / (a1 - a0); })(${c.v('V', '0')}, ${c.v('A0', '0')}, ${c.v('A1', '1')}, ${c.v('B0', '0')}, ${c.v('B1', '1')})`);
blk('sp_distance', MX, ['distance from', '$X0=0', '$Y0=0', 'to', '$X1=3', '$Y1=4'], { out: true },
  (c) => `Math.sqrt(Math.pow(${c.v('X1', '0')} - ${c.v('X0', '0')}, 2) + Math.pow(${c.v('Y1', '0')} - ${c.v('Y0', '0')}, 2))`);
blk('sp_angle', MX, ['angle in degrees from', '$X0=0', '$Y0=0', 'to', '$X1=1', '$Y1=1'], { out: true, order: Order.MULTIPLICATION, tip: 'Clockwise from three o\'clock, like Spring.' },
  (c) => `(Math.atan2(${c.v('Y1', '0')} - ${c.v('Y0', '0')}, ${c.v('X1', '0')} - ${c.v('X0', '0')}) * 180 / Math.PI)`);
blk('sp_rect_overlap', MX, ['rectangles', 'x', '$AX=0', '$AY=0', '$AW=10', '$AH=10', 'and', '$BX=5', '$BY=5', '$BW=10', '$BH=10', 'overlap'], { out: true, order: Order.ATOMIC },
  (c) => `(function (ax, ay, aw, ah, bx, by, bw, bh) { return ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah; })(${['AX', 'AY', 'AW', 'AH', 'BX', 'BY', 'BW', 'BH'].map((k) => c.v(k, '0')).join(', ')})`);
blk('sp_point_in_rect', MX, ['point', '$PX=0', '$PY=0', 'is in rect', 'x', '$X=0', 'y', '$Y=0', 'w', '$W=10', 'h', '$H=10'], { out: true, order: Order.ATOMIC },
  (c) => `(function (px, py, x, y, w, h) { return px >= x && px < x + w && py >= y && py < y + h; })(${['PX', 'PY', 'X', 'Y', 'W', 'H'].map((k) => c.v(k, '0')).join(', ')})`);
blk('sp_random_float', MX, ['random number from', '$A=0', 'to', '$B=1'], { out: true, order: Order.ADDITION },
  (c) => `(${c.v('A', '0')} + Math.random() * (${c.v('B', '1')} - ${c.v('A', '0')}))`);
blk('sp_to_fixed', MX, ['format', '$N=3.14159', 'with', '$D=2', 'decimals'], { out: true },
  (c) => `Number(${c.v('N', '0')}).toFixed(${c.v('D', '2')})`);
blk('sp_pad_number', MX, ['number', '$N=7', 'padded to', '$W=2', 'digits'], { out: true },
  (c) => `(function (n, w) { var s = String(n); while (s.length < w) s = "0" + s; return s; })(${c.v('N', '0')}, ${c.v('W', '2')})`);
blk('sp_list_pick', MX, ['random item of', '$L:Array'], { out: true },
  (c) => `(function (l) { return l[Math.floor(Math.random() * l.length)]; })(${c.v('L', '[]')})`);
blk('sp_list_shuffle', MX, ['shuffled copy of', '$L:Array'], { out: ['Array'] },
  (c) => `(function (l) { var a = l.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; })(${c.v('L', '[]')})`);
blk('sp_quat_identity', MX, ['rotation (none)'], { out: ['Quat'], order: Order.FUNCTION_CALL, tip: 'Quaternion maths for 3D (runtime 2).' }, () => 'Quaternion.identity()');
blk('sp_quat_axis', MX, ['rotation around', '$X=0', '$Y=0', '$Z=1', 'by radians', '$A=1'], { out: ['Quat'] },
  (c) => `Quaternion.axisAngle(${c.v('X', '0')}, ${c.v('Y', '0')}, ${c.v('Z', '1')}, ${c.v('A', '0')})`);
blk('sp_quat_mul', MX, ['rotation', '$B:Quat', 'then', '$A:Quat'], { out: ['Quat'] },
  (c) => `Quaternion.multiply(${c.v('A', 'Quaternion.identity()')}, ${c.v('B', 'Quaternion.identity()')})`);
