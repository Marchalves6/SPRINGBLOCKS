import * as Blockly from 'blockly';
console.log('colour_picker' in Blockly.Blocks, 'math_number' in Blockly.Blocks, Object.keys(Blockly.Blocks).filter(k=>k.startsWith('colour')));
const ws = new Blockly.Workspace();
try { const b = ws.newBlock('colour_picker'); console.log('ok', b.getFieldValue('COLOUR')); } catch(e){ console.log('ERR', e.message); }
console.log(typeof Blockly.FieldColour, Blockly.fieldRegistry.TEST_ONLY?.typeMap_ ? 'x':'' );
