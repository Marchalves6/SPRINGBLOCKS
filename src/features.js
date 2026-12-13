// Which Spring runtime a script needs, and which permissions/hosts. Mirrors tools/spring_pack.py.
export const FEATURES = [
  [2, /\b(UIScrollView|UIBezierPath|UIFont|Quaternion|onLongPress|onTouch)\b|\.sphere\(|\bUIView\.(animate|transition)\b/],
  [3, /\b(UISegmentedControl|UISlider|UIActivityIndicatorView|UIPageControl|UIPickerView|UIDatePicker|UIToolbar|UISearchBar|UITextView|UIActionSheet|UIViewAutoresizing|autoresizingMask|autoresizesSubviews|editButtonItem|setEditing|onEditing|onDelete|onInsert|editingStyle|canMove|deleteTitle|becomeFirstResponder|resignFirstResponder|onBeginEditing|onEndEditing|flexibleSpace|fixedSpace)\b|\bsystem\s*:|["']value2["']/],
  [4, /\.(box|segment)\(|\bsceneZ\b/],
  [5, /\b(UIDevice|UIDeviceBatteryState|UIAccelerometer|CMMotionManager|AudioServices|kSystemSoundID_Vibrate)\b|\bfiles\.(readBase64|writeBase64|appendBase64|readJSON|writeJSON|mkdir|stat)\(|\bhaptics\.(impact|selection|notification|vibrate)\(|\bfiles\./],
  [6, /\bfiles\.import\(|\bmedia\.songs\(|\bUIMusic\.(pause|resume|seek|playing|currentTime|duration|onEnd)\b|\b(UISound\.load|UIMusic\.play)\(\s*["']files\//],
  [7, /\b(AVAudioRecorder|UIImagePickerController|MPMoviePlayerController)\b/],
  [8, /\b(UIApplication\.openURL|UIVideoView)\b/],
  [8, /\bMPMoviePlayerController\.play\(\s*["'`]https?:/],
  [9, /\b(GKLocalPlayer|GKScore|GKLeaderboard|GKAchievement|GKAchievementDescription|GKMatchmaker|GKMatch)\b/],
  [10, /\b(UIAudioStream|GKLeaderboardViewController|GKAchievementViewController)\b/],
  [11, /\b(tint|flipY)\s*:|\.(tint|flipY)\s*=/],
  [12, /\bfiles\.download\(|\bimage\s*:\s*["'`]https:|\btype\s*:\s*["'`](hls|dash|mkv|webm|avi|ts|ogg|flac|wav)["'`]|\bsource\s*:\s*["'`]https:[^"'`]*\.mpd/],
];
// Things the docs mark "(2)" that the packer's own list does not catch; declared anyway to be safe.
const EXTRA = [
  [2, /\bctx\.(strokeRect|textBox|fillPath|strokePath|clipRect|clipPath|save|restore|translate|rotate|scale|alpha|shadow|linearGradient|radialGradient|pattern)\(|\.(addSubview|removeFromSuperview|bringSubviewToFront|sendSubviewToBack)\(|\.(transform|cornerRadius|clipsToBounds|borderColor|borderWidth|shadow)\s*=/],
];
FEATURES.push(...EXTRA);
export const RUNTIME = 12;

const strip = (code) => code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m) => m.replace(/[^\n]/g, ' '));

/** Returns { minSpring, reasons, permissions, hosts } for generated code. */
export function analyse(code) {
  const src = strip(code);
  let minSpring = 1;
  const reasons = [];
  for (const [level, re] of FEATURES) {
    const m = src.match(re);
    if (m) {
      if (level > minSpring) minSpring = level;
      reasons.push({ level, found: m[0].trim().slice(0, 40) });
    }
  }
  const permissions = {};
  if (/\bmedia\.songs\(/.test(src)) permissions.music = true;
  if (/\bAVAudioRecorder\.record\(/.test(src)) permissions.microphone = true;
  if (/\bUIImagePickerController\.capture\(/.test(src)) permissions.camera = true;
  if (/\bUIApplication\.badge\b/.test(src)) permissions.badge = true;
  const HOST = /^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;
  const hosts = new Set();
  for (const m of code.matchAll(/https:\/\/([A-Za-z0-9.-]+)/g)) {
    const h = m[1].toLowerCase().replace(/\.$/, '');
    if (HOST.test(h)) hosts.add(h);
  }
  return { minSpring, reasons, permissions, hosts: [...hosts] };
}
