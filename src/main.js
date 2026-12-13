import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import './blocks.js';
import './generators.js';
import { buildToolbox, searchBlocks } from './toolbox.js';
import { EXAMPLES } from './starter.js';
import { DEFAULT_SETTINGS, GENRES, STATUS_STYLES, ORIENTATIONS, AGE_RATINGS, makeManifest, validate, resizePng, buildSapp } from './export.js';
import { RUNTIME } from './features.js';
import './style.css';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ------------------------------------------------------------------ tiny IndexedDB key/value store (assets, images)
const idb = (() => {
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open('spring-blocks', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const run = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const tx = db.transaction('kv', mode);
      const req = fn(tx.objectStore('kv'));
      tx.oncomplete = () => res(req && req.result);
      tx.onerror = () => rej(tx.error);
    });
  };
  return {
    get: (k) => run('readonly', (s) => s.get(k)).catch(() => undefined),
    set: (k, v) => run('readwrite', (s) => s.put(v, k)).catch(() => {}),
  };
})();

// ------------------------------------------------------------------ state
let settings = { ...DEFAULT_SETTINGS };
let assets = []; // { path, data: ArrayBuffer }
let iconBlob = null; // custom icon (any size) or null
let launchBlob = null;
let query = '';

try { Object.assign(settings, JSON.parse(localStorage.getItem('spring-blocks:settings') || '{}')); } catch { /* first run */ }
const saveSettings = () => { try { localStorage.setItem('spring-blocks:settings', JSON.stringify(settings)); } catch { /* full */ } };

// ------------------------------------------------------------------ workspace
const workspace = Blockly.inject('blocklyDiv', {
  toolbox: buildToolbox(),
  renderer: 'zelos',
  media: 'media/',
  trashcan: true,
  sounds: false,
  grid: { spacing: 28, length: 3, colour: '#d4d7de', snap: true },
  zoom: { controls: true, wheel: true, startScale: 0.85, minScale: 0.3, maxScale: 1.6 },
  move: { scrollbars: true, drag: true, wheel: true },
});
workspace.registerToolboxCategoryCallback('SPRING_SEARCH', () => searchBlocks(query));

function generate() {
  try { return javascriptGenerator.workspaceToCode(workspace); } catch (e) { return '// ' + e.message; }
}

let timer = 0;
function refresh() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const code = generate();
    $('code').textContent = code || '// Drag blocks into the workspace to begin.';
    showRequirements(code);
    try { localStorage.setItem('spring-blocks:project', JSON.stringify(Blockly.serialization.workspaces.save(workspace))); } catch { /* full */ }
  }, 150);
}
workspace.addChangeListener((e) => { if (!e.isUiEvent) refresh(); });

function loadWorkspace(state) {
  Blockly.Events.disable();
  try { workspace.clear(); Blockly.serialization.workspaces.load(state, workspace); } finally { Blockly.Events.enable(); }
  workspace.scrollCenter();
  refresh();
}

try {
  const saved = localStorage.getItem('spring-blocks:project');
  loadWorkspace(saved ? JSON.parse(saved) : EXAMPLES['Fruit list']());
} catch { loadWorkspace(EXAMPLES['Fruit list']()); }

// ------------------------------------------------------------------ search
$('search').addEventListener('input', (e) => {
  query = e.target.value;
  const tb = workspace.getToolbox();
  try { tb.selectItemByPosition(0); tb.refreshSelection(); } catch { /* older API */ }
});

// ------------------------------------------------------------------ requirements panel
function showRequirements(code) {
  const { manifest, info } = makeManifest(settings, code);
  const lines = [];
  lines.push(`<b>Spring runtime needed:</b> ${manifest.minSpring} <span class="dim">(this editor knows up to ${RUNTIME})</span>`);
  const top = info.reasons.filter((r) => r.level === manifest.minSpring).slice(0, 3).map((r) => `<code>${esc(r.found)}</code>`).join(', ');
  if (top) lines.push(`<span class="dim">because of</span> ${top}`);
  const perms = Object.keys(manifest.permissions || {}).filter((k) => k !== 'network');
  lines.push(`<b>Permissions:</b> ${perms.length ? perms.join(', ') : '<span class="dim">none</span>'}`);
  const hosts = manifest.permissions?.network || [];
  lines.push(`<b>Network hosts:</b> ${hosts.length ? hosts.map(esc).join(', ') : '<span class="dim">none</span>'}`);
  lines.push(`<b>Blocks:</b> ${workspace.getAllBlocks(false).length}`);
  const warn = [];
  if (!/UIApplication\.run\(/.test(code)) warn.push('No "run app with …" block yet.');
  if (settings.id === DEFAULT_SETTINGS.id || settings.id.startsWith('com.example.')) warn.push('Set your own app id in Settings (it can never change later).');
  if (!iconBlob) warn.push('Using the default icon. Upload yours in Settings.');
  $('reqs').innerHTML = lines.map((l) => `<p>${l}</p>`).join('') + (warn.length ? `<ul class="warn">${warn.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '');
}

document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x === t));
  $('code').hidden = t.dataset.tab !== 'code';
  $('reqs').hidden = t.dataset.tab !== 'reqs';
}));

// ------------------------------------------------------------------ messages
function toast(msg, ms = 3500) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), ms);
}
function alertDialog(title, items) {
  $('msgTitle').textContent = title;
  $('msgBody').innerHTML = Array.isArray(items) ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p>${esc(items)}</p>`;
  $('msgDlg').showModal();
}

// ------------------------------------------------------------------ settings dialog
const FIELDS = [
  ['id', 'App id', 'text', 'Reverse-DNS like com.yourname.myapp. It can never change after you publish.'],
  ['name', 'App name', 'text', '1 to 40 characters.'],
  ['version', 'Version', 'text', 'Like 1.0 or 1.2.3.'],
  ['build', 'Build number', 'number', 'Goes up by one on every export (Spring only updates when it grows).'],
  ['genre', 'Genre', 'select:' + GENRES.join('|'), 'The store folder your app is filed under.'],
  ['statusBarStyle', 'Status bar', 'select:' + STATUS_STYLES.join('|'), ''],
  ['orientation', 'Orientation', 'select:' + ORIENTATIONS.join('|'), ''],
  ['tallScreen', 'Tall screens', 'checkbox', 'Recommended. Lay out for 480 points and let views follow the real height.'],
  ['description', 'Description', 'textarea', 'Shown on your store page (4000 characters max).'],
  ['whatsNew', "What's new", 'textarea', 'Write it fresh for every build.'],
  ['seller', 'Seller', 'text', 'Name under your app in the store.'],
  ['copyright', 'Copyright', 'text', ''],
  ['ageRating', 'Age rating', 'select:' + AGE_RATINGS.join('|'), ''],
  ['hosts', 'Extra network hosts', 'textarea', 'One per line, e.g. api.example.com or *.example.com. Web links in your blocks are added automatically.'],
  ['minSpringExtra', 'Minimum Spring runtime', 'number', 'The editor works this out for you; raise it only if you need to.'],
  ['gamecenter', 'gamecenter.json', 'textarea', 'Optional: names for your leaderboards and achievements (see the SDK docs).'],
];

function openSettings() {
  const box = $('settingsFields');
  box.innerHTML = '';
  for (const [key, label, type, help] of FIELDS) {
    const row = document.createElement('label');
    row.className = 'field';
    let input;
    if (type.startsWith('select:')) {
      input = document.createElement('select');
      for (const o of type.slice(7).split('|')) { const op = document.createElement('option'); op.value = o; op.textContent = o || '(none)'; input.appendChild(op); }
    } else if (type === 'textarea') { input = document.createElement('textarea'); input.rows = key === 'gamecenter' ? 5 : 3; } else { input = document.createElement('input'); input.type = type; }
    input.dataset.key = key;
    if (type === 'checkbox') input.checked = !!settings[key]; else input.value = settings[key] ?? '';
    const span = document.createElement('span');
    span.textContent = label;
    row.appendChild(span);
    row.appendChild(input);
    if (help) { const h = document.createElement('small'); h.textContent = help; row.appendChild(h); }
    box.appendChild(row);
  }
  $('iconInfo').textContent = iconBlob ? 'Custom icon selected.' : 'Default icon.';
  $('launchInfo').textContent = launchBlob ? 'Custom launch image selected.' : 'Default: icon on white.';
  $('settingsDlg').showModal();
}
$('settingsSave').addEventListener('click', () => {
  document.querySelectorAll('#settingsFields [data-key]').forEach((el) => {
    const k = el.dataset.key;
    settings[k] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Number(el.value) : el.value;
  });
  saveSettings();
  refresh();
});
$('settingsBtn').addEventListener('click', openSettings);

function pickImage(kind) {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*';
  input.onchange = async () => {
    const f = input.files[0];
    if (!f) return;
    if (kind === 'icon') { iconBlob = f; await idb.set('icon', f); $('iconInfo').textContent = 'Custom icon: ' + f.name; } else { launchBlob = f; await idb.set('launch', f); $('launchInfo').textContent = 'Custom launch image: ' + f.name; }
    refresh();
  };
  input.click();
}
$('iconBtn').addEventListener('click', () => pickImage('icon'));
$('launchBtn').addEventListener('click', () => pickImage('launch'));
$('iconReset').addEventListener('click', async () => { iconBlob = null; await idb.set('icon', null); $('iconInfo').textContent = 'Default icon.'; refresh(); });
$('launchReset').addEventListener('click', async () => { launchBlob = null; await idb.set('launch', null); $('launchInfo').textContent = 'Default: icon on white.'; });

// ------------------------------------------------------------------ files dialog
const cleanName = (n) => n.replace(/[^A-Za-z0-9._-]/g, '_');
function renderFiles() {
  const ul = $('fileList');
  ul.innerHTML = '';
  if (!assets.length) ul.innerHTML = '<li class="dim">No files yet. Images and sounds you add here are used by their path, e.g. <code>assets/ball.png</code>.</li>';
  [...assets].sort((a, b) => a.path.localeCompare(b.path)).forEach((a) => {
    const li = document.createElement('li');
    li.innerHTML = `<code>${esc(a.path)}</code> <span class="dim">${(a.data.byteLength / 1024).toFixed(1)} KB</span>`;
    const copy = document.createElement('button'); copy.textContent = 'Copy path';
    copy.onclick = () => { navigator.clipboard?.writeText(a.path); toast('Copied ' + a.path); };
    const del = document.createElement('button'); del.textContent = 'Remove';
    del.onclick = async () => { assets = assets.filter((x) => x !== a); await idb.set('assets', assets); renderFiles(); };
    li.append(copy, del);
    ul.appendChild(li);
  });
}
$('filesBtn').addEventListener('click', () => { renderFiles(); $('filesDlg').showModal(); });
$('addFiles').addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file'; input.multiple = true;
  input.onchange = async () => {
    const folder = $('fileFolder').value.trim().replace(/^\/+|\/+$/g, '').split('/').map(cleanName).filter(Boolean).join('/');
    for (const f of input.files) {
      const isScript = /\.js$/i.test(f.name) && $('asScript').checked;
      const path = (isScript ? 'scripts/' : 'assets/') + (folder ? folder + '/' : '') + cleanName(f.name);
      assets = assets.filter((a) => a.path.toLowerCase() !== path.toLowerCase());
      assets.push({ path, data: await f.arrayBuffer() });
    }
    await idb.set('assets', assets);
    renderFiles();
  };
  input.click();
});

// ------------------------------------------------------------------ project save / open / new
const b64 = (buf) => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
const blobB64 = async (b) => (b ? { type: b.type, data: b64(await b.arrayBuffer()) } : null);
const b64Blob = (o) => (o ? new Blob([unb64(o.data)], { type: o.type }) : null);

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const fileBase = () => (settings.name || 'MyApp').replace(/[^A-Za-z0-9._-]+/g, '_') || 'MyApp';

$('saveBtn').addEventListener('click', async () => {
  const project = {
    format: 'spring-blocks', version: 1, settings,
    workspace: Blockly.serialization.workspaces.save(workspace),
    assets: assets.map((a) => ({ path: a.path, data: b64(a.data) })),
    icon: await blobB64(iconBlob), launch: await blobB64(launchBlob),
  };
  download(new Blob([JSON.stringify(project)], { type: 'application/json' }), fileBase() + '.sbproj.json');
  toast('Project saved.');
});

$('openBtn').addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json';
  input.onchange = async () => {
    try {
      const p = JSON.parse(await input.files[0].text());
      if (p.format !== 'spring-blocks') throw new Error('This is not a Spring Blocks project file.');
      settings = { ...DEFAULT_SETTINGS, ...p.settings };
      assets = (p.assets || []).map((a) => ({ path: a.path, data: unb64(a.data) }));
      iconBlob = b64Blob(p.icon); launchBlob = b64Blob(p.launch);
      saveSettings();
      await idb.set('assets', assets); await idb.set('icon', iconBlob); await idb.set('launch', launchBlob);
      loadWorkspace(p.workspace);
      toast('Project opened.');
    } catch (e) { alertDialog('Could not open that file', e.message); }
  };
  input.click();
});

$('newBtn').addEventListener('click', () => {
  if (!confirm('Start a new empty project? Unsaved work in this one will be lost.')) return;
  settings = { ...DEFAULT_SETTINGS }; assets = []; iconBlob = null; launchBlob = null;
  saveSettings(); idb.set('assets', []); idb.set('icon', null); idb.set('launch', null);
  loadWorkspace({ blocks: { languageVersion: 0, blocks: [] } });
});

for (const name of Object.keys(EXAMPLES)) { const o = document.createElement('option'); o.value = name; o.textContent = name; $('examples').appendChild(o); }
$('examples').addEventListener('change', (e) => {
  const name = e.target.value;
  e.target.value = '';
  if (!name) return;
  if (!confirm(`Replace the blocks in the workspace with the "${name}" example?`)) return;
  loadWorkspace(EXAMPLES[name]());
});

$('copyBtn').addEventListener('click', () => {
  navigator.clipboard?.writeText(generate());
  toast('main.js copied.');
});
$('helpBtn').addEventListener('click', () => $('helpDlg').showModal());

// ------------------------------------------------------------------ export .sapp
async function defaultIcon() { return (await fetch('/icon.png')).blob(); }

async function launchFromIcon(icon) {
  const bmp = await createImageBitmap(icon);
  const c = document.createElement('canvas');
  c.width = 640; c.height = 960;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, 640, 960);
  x.imageSmoothingQuality = 'high';
  x.drawImage(bmp, 192, 352, 256, 256);
  return new Promise((r) => c.toBlob(r, 'image/png'));
}

$('exportBtn').addEventListener('click', async () => {
  const btn = $('exportBtn');
  btn.disabled = true;
  try {
    const code = generate();
    const draft = { ...settings, build: Number(settings.build || 0) + 1 };
    const { manifest } = makeManifest(draft, code);
    const problems = validate(manifest, { code, assets, gamecenter: settings.gamecenter || '' });
    if (problems.length) { alertDialog('Fix these before exporting', problems); return; }

    const iconSrc = iconBlob || await defaultIcon();
    const icon = new Uint8Array(await (await resizePng(iconSrc, 114, 114)).arrayBuffer());
    const launchPng = launchBlob ? await resizePng(launchBlob, 640, 960, { cover: true }) : await launchFromIcon(iconSrc);
    const launch = new Uint8Array(await launchPng.arrayBuffer());

    const bytes = await buildSapp({ manifest, code, icon, launch, assets, gamecenter: settings.gamecenter || '' });
    download(new Blob([bytes], { type: 'application/zip' }), fileBase() + '.sapp');
    settings.build = draft.build;
    saveSettings();
    refresh();
    toast(`Exported ${fileBase()}.sapp (build ${manifest.build}, needs Spring runtime ${manifest.minSpring}).`, 5000);
  } catch (e) {
    alertDialog('Export failed', e.message);
  } finally { btn.disabled = false; }
});

// ------------------------------------------------------------------ boot: restore saved assets and images
(async () => {
  assets = (await idb.get('assets')) || [];
  iconBlob = (await idb.get('icon')) || null;
  launchBlob = (await idb.get('launch')) || null;
  refresh();
})();

window.addEventListener('resize', () => Blockly.svgResize(workspace));
