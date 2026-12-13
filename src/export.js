// Builds a .sapp (a zip) from the generated code, settings and assets.
// Validation mirrors tools/spring_pack.py from the Spring SDK.
import JSZip from 'jszip';
import { analyse, RUNTIME } from './features.js';

export const GENRES = [
  'Action Games', 'Adventure Games', 'Arcade Games', 'Board Games', 'Books', 'Business', 'Card Games', 'Casino Games',
  'Dice Games', 'Education', 'Educational Games', 'Entertainment', 'Family Games', 'Finance', 'Games',
  'Healthcare & Fitness', 'Kids Games', 'Lifestyle', 'Medical', 'Music', 'Music Games', 'Navigation', 'News',
  'Photography', 'Productivity', 'Puzzle Games', 'Racing Games', 'Reference', 'Role Playing Games',
  'Simulation Games', 'Social Networking', 'Sports', 'Sports Games', 'Stores', 'Strategy Games', 'Travel',
  'Trivia Games', 'Utilities', 'Weather', 'Word Games',
];
export const STATUS_STYLES = ['default', 'blackOpaque', 'blackTranslucent', 'hidden'];
export const ORIENTATIONS = ['portrait', 'landscapeRight', 'landscapeLeft'];
export const AGE_RATINGS = ['', '4+', '9+', '12+', '17+'];

export const DEFAULT_SETTINGS = {
  id: 'com.yourname.myapp',
  name: 'My App',
  version: '1.0',
  build: 0, // raised automatically on every export
  genre: 'Utilities',
  statusBarStyle: 'default',
  tallScreen: true,
  orientation: 'portrait',
  description: '',
  whatsNew: '',
  seller: '',
  copyright: '',
  ageRating: '',
  hosts: '', // extra network hosts, one per line
  minSpringExtra: 1, // never go below this
  gamecenter: '', // optional gamecenter.json text
};

const ID_RE = /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)+$/;
const VERSION_RE = /^\d{1,4}(\.\d{1,4}){0,3}$/;
const HOST_RE = /^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;
const LIMITS = { zipped: 40 * 1024 * 1024, unpacked: 120 * 1024 * 1024, entries: 2000 };

/** Settings -> app.json contents plus what we found in the code. */
export function makeManifest(settings, code) {
  const info = analyse(code);
  const extraHosts = String(settings.hosts || '').split(/[\s,]+/).map((h) => h.trim().toLowerCase()).filter(Boolean);
  const hosts = [...new Set([...info.hosts, ...extraHosts])];
  const permissions = { ...info.permissions };
  if (hosts.length) permissions.network = hosts;
  const m = {
    id: String(settings.id).trim(),
    name: String(settings.name).trim(),
    version: String(settings.version).trim(),
    build: Number(settings.build) || 1,
    minSpring: Math.max(info.minSpring, Number(settings.minSpringExtra) || 1),
    genre: settings.genre,
    statusBarStyle: settings.statusBarStyle,
    tallScreen: !!settings.tallScreen,
  };
  if (settings.orientation && settings.orientation !== 'portrait') m.orientation = settings.orientation;
  if (settings.description?.trim()) m.description = settings.description.trim();
  if (settings.whatsNew?.trim()) m.whatsNew = settings.whatsNew.trim();
  if (settings.seller?.trim()) m.seller = settings.seller.trim();
  if (settings.copyright?.trim()) m.copyright = settings.copyright.trim();
  if (settings.ageRating) m.ageRating = settings.ageRating;
  if (Object.keys(permissions).length) m.permissions = permissions;
  return { manifest: m, info, hosts };
}

/** Returns a list of problems (empty = fine). */
export function validate(manifest, { code = '', assets = [], gamecenter = '' } = {}) {
  const errs = [];
  if (!ID_RE.test(manifest.id) || manifest.id.length > 64) errs.push('App id must be reverse-DNS in lower case, like com.yourname.myapp.');
  if (!manifest.name || manifest.name.length > 40) errs.push('App name must be 1 to 40 characters.');
  if (!VERSION_RE.test(manifest.version)) errs.push('Version must look like 1.0 or 1.2.3.');
  if (manifest.minSpring > RUNTIME) errs.push(`Needs Spring runtime ${manifest.minSpring}; this editor knows ${RUNTIME}.`);
  if (!GENRES.includes(manifest.genre)) errs.push('Pick a genre from the list.');
  const hosts = manifest.permissions?.network || [];
  if (hosts.length > 16) errs.push('At most 16 network hosts (found ' + hosts.length + ').');
  for (const h of hosts) if (!HOST_RE.test(h)) errs.push(`"${h}" is not a host name or a "*.example.com" wildcard.`);
  if ((manifest.description || '').length > 4000) errs.push('Description is longer than 4000 characters.');
  if ((manifest.whatsNew || '').length > 4000) errs.push('What\'s new is longer than 4000 characters.');
  if ((manifest.seller || '').length > 64) errs.push('Seller is longer than 64 characters.');
  if ((manifest.copyright || '').length > 200) errs.push('Copyright is longer than 200 characters.');
  if (!code.trim()) errs.push('There are no blocks yet.');
  if (!/UIApplication\.run\(/.test(code)) errs.push('Add a "run app with ..." block so Spring knows which screen to show.');
  const seen = new Set();
  for (const a of assets) {
    if (!/^(assets|scripts)\/[^\\:]+$/.test(a.path) || a.path.split('/').some((p) => p === '' || p === '.' || p === '..')) errs.push(`"${a.path}" is not a valid file path.`);
    if (seen.has(a.path.toLowerCase())) errs.push(`${a.path} is in the app twice.`);
    seen.add(a.path.toLowerCase());
  }
  if (assets.length + 5 > LIMITS.entries) errs.push('More than 2000 files.');
  if (gamecenter.trim()) {
    try {
      const gc = JSON.parse(gamecenter);
      if (!gc || typeof gc !== 'object') errs.push('gamecenter.json must be an object.');
    } catch (e) { errs.push('Game Center JSON is not valid JSON: ' + e.message); }
  }
  return errs;
}

/** Make a PNG of exactly w x h from any image blob (browser only). cover = crop to fill, else fit on a background. */
export async function resizePng(blob, w, h, { cover = true, background = '#ffffff' } = {}) {
  const bmp = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = 'high';
  const s = cover ? Math.max(w / bmp.width, h / bmp.height) : Math.min(w / bmp.width, h / bmp.height);
  const dw = bmp.width * s, dh = bmp.height * s;
  ctx.drawImage(bmp, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return new Promise((res) => canvas.toBlob(res, 'image/png'));
}

/** Zip everything. icon/launch are PNG data already at the right size. */
export async function buildSapp({ manifest, code, icon, launch, assets = [], gamecenter = '' }) {
  const zip = new JSZip();
  zip.file('app.json', JSON.stringify(manifest, null, 2) + '\n');
  zip.file('main.js', code);
  zip.file('icon.png', icon);
  zip.file('launch.png', launch);
  if (gamecenter.trim()) zip.file('gamecenter.json', gamecenter.trim() + '\n');
  for (const a of assets) zip.file(a.path, a.data);
  const out = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 9 } });
  if (out.length > LIMITS.zipped) throw new Error('The app is bigger than 40MB zipped.');
  return out;
}
