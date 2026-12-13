import { blk, Order, obj } from '../dsl.js';

const SND = 290;
const GC = 65;
const FIL = 30;
const DEV = 190;

// ---------------------------------------------------------------- sound
blk('sp_sound_load', SND, ['sound', '$PATH="assets/hop.wav"'], { out: ['Sound'], tip: 'Load once at startup, keep it in a variable, then "play sound".' },
  (c) => `UISound.load(${c.v('PATH', '""')})`);
blk('sp_sound_play', SND, ['play sound', '$S:Sound', 'volume', '$VOL=1', 'speed', '$RATE=1', 'priority', '$PRI=1'], { tip: 'Volume 0-1, speed 0.5-2, priority 0-100.' },
  (c) => (c.has('S') ? `${c.o('S')}.play(${c.v('VOL', '1')}, ${c.v('RATE', '1')}, ${c.v('PRI', '1')});` : ''));
blk('sp_music_play', SND, ['play music', '$PATH="assets/theme.mp3"', 'loop', '@LOOP:chk=true'], { tip: 'Files in assets/, your folder (files/...) or a song path from the music library.' },
  (c) => `UIMusic.play(${c.v('PATH', '""')}, ${c.chk('LOOP')});`);
blk('sp_music_ctl', SND, ['music', '@WHAT:dd=stop|pause|resume'], {}, (c) => `UIMusic.${c.f('WHAT')}();`);
blk('sp_music_volume', SND, ['set music volume to', '$VOL=0.5'], {}, (c) => `UIMusic.volume = ${c.v('VOL', '1')};`);
blk('sp_music_seek', SND, ['jump music to second', '$T=0'], {}, (c) => `UIMusic.seek(${c.v('T', '0')});`);
blk('sp_music_info', SND, ['music', '@WHAT:dd=playing|currentTime|duration'], { out: true, order: Order.MEMBER }, (c) => `UIMusic.${c.f('WHAT')}`);
blk('sp_music_onend', SND, ['when a song ends do', '#DO'], { tip: 'Only for songs that do not loop. Start the next one here.' },
  (c) => `UIMusic.onEnd = function () {\n${c.s('DO')}};`);

blk('sp_stream_new', SND, ['audio stream', 'sample rate', '$SR=44100', 'channels', '$CH=2'], { out: ['Stream'], order: Order.NEW, tip: 'Sound you generate yourself (runtime 10).' },
  (c) => `new UIAudioStream({ sampleRate: ${c.v('SR', '44100')}, channels: ${c.v('CH', '2')} })`);
blk('sp_stream_write', SND, ['write samples', '$LIST:Array', 'to', '$S:Stream'], { tip: 'Numbers from -1 to 1, stereo interleaved.' },
  (c) => (c.has('S') ? `${c.o('S')}.write(${c.v('LIST', '[]')});` : ''));
blk('sp_stream_ctl', SND, ['@WHAT:dd=pause|resume|close', 'stream', '$S:Stream'], {}, (c) => (c.has('S') ? `${c.o('S')}.${c.f('WHAT')}();` : ''));
blk('sp_stream_info', SND, ['stream', '$S:Stream', '@WHAT:dd=queued|capacity|volume'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('S') || '({})'}.${c.f('WHAT')}`);

// ---------------------------------------------------------------- haptics
blk('sp_haptic', DEV, ['haptic', '@KIND:dd=impact("light"):light tap|impact("medium"):medium tap|impact("heavy"):heavy tap|selection():tick|notification("success"):success|notification("warning"):warning|notification("error"):error'],
  { tip: 'Needs minSpring 5. A phone with touch feedback turned off may skip it.' },
  (c) => `haptics.${c.f('KIND')};`);
blk('sp_vibrate', DEV, ['vibrate for', '$MS=200', 'ms'], {}, (c) => `haptics.vibrate(${c.v('MS', '200')});`);
blk('sp_buzz', DEV, ['buzz (classic 4.1)'], {}, () => 'AudioServices.vibrate();');

// ---------------------------------------------------------------- device & sensors
blk('sp_battery', DEV, ['battery', '@WHAT:dd=level:level (0-1)|state:state'], { out: true, order: Order.MEMBER, tip: 'State is one of: unknown, unplugged, charging, full.' },
  (c) => (c.f('WHAT') === 'state' ? '["unknown", "unplugged", "charging", "full"][UIDevice.currentDevice.batteryState]' : 'UIDevice.currentDevice.batteryLevel'));
blk('sp_device_obj', DEV, ['this device'], { out: true, order: Order.MEMBER, tip: 'Use with "when battery changes".' }, () => 'UIDevice.currentDevice');
blk('sp_device_info', DEV, ['device', '@WHAT:dd=model|systemName|systemVersion'], { out: true, order: Order.MEMBER }, (c) => `UIDevice.currentDevice.${c.f('WHAT')}`);
blk('sp_accel_obj', DEV, ['accelerometer'], { out: true, order: Order.MEMBER }, () => 'UIAccelerometer.sharedAccelerometer');
blk('sp_accel_start', DEV, ['start accelerometer every', '$S=0.03', 'seconds, then on each reading do', '#DO'], { tip: 'Event value "a" has a.x, a.y, a.z in g (runtime 5).' },
  (c) => `(function (acc) {\n  acc.updateInterval = ${c.v('S', '0.03')};\n  acc.onAccelerate = function (a) {\n${c.s('DO').replace(/^/gm, '  ')}  };\n})(UIAccelerometer.sharedAccelerometer);`);
blk('sp_accel_stop', DEV, ['stop accelerometer'], {}, () => 'UIAccelerometer.sharedAccelerometer.onAccelerate = null;');
blk('sp_accel_read', DEV, ['tilt', '@AXIS:dd=x|y|z', 'now'], { out: true, tip: 'Latest accelerometer reading in g (0 until started).' },
  (c) => `((UIAccelerometer.sharedAccelerometer.acceleration || { ${c.f('AXIS')}: 0 }).${c.f('AXIS')})`);
blk('sp_motion_start', DEV, ['start', '@SENSOR:dd=accelerometer|gyro', 'every', '$S=0.1', 'seconds, then on each reading do', '#DO'], { tip: 'Event value "data" has data.acceleration {x,y,z} or data.rotationRate {x,y,z} (runtime 5). Many phones have no gyro.' },
  (c) => {
    const f = c.helper('springMotion', ['var springMotionManager = null;', 'function $F() { return springMotionManager || (springMotionManager = new CMMotionManager()); }']);
    const gyro = c.f('SENSOR') === 'gyro';
    return `${f}().${gyro ? 'gyroUpdateInterval' : 'accelerometerUpdateInterval'} = ${c.v('S', '0.1')};\n${f}().${gyro ? 'startGyroUpdates' : 'startAccelerometerUpdates'}(function (data, error) {\n${c.s('DO')}});`;
  });
blk('sp_motion_stop', DEV, ['stop', '@SENSOR:dd=accelerometer|gyro', 'readings'], {},
  (c) => {
    const f = c.helper('springMotion', ['var springMotionManager = null;', 'function $F() { return springMotionManager || (springMotionManager = new CMMotionManager()); }']);
    return `${f}().${c.f('SENSOR') === 'gyro' ? 'stopGyroUpdates' : 'stopAccelerometerUpdates'}();`;
  });

// ---------------------------------------------------------------- files (your app's own folder)
const F = (id, parts, gen, opts = {}) => blk(id, FIL, parts, opts, gen);
F('sp_file_write', ['write file', '$PATH="notes/today.txt"', 'text', '$TEXT="Hello"'], (c) => `files.write(${c.v('PATH', '""')}, ${c.v('TEXT', '""')});`);
F('sp_file_append', ['append to file', '$PATH="log.txt"', 'text', '$TEXT="line\\n"'], (c) => `files.append(${c.v('PATH', '""')}, ${c.v('TEXT', '""')});`);
F('sp_file_read', ['text in file', '$PATH="notes/today.txt"'], (c) => `files.read(${c.v('PATH', '""')})`, { out: true, tip: 'Throws if missing: check "file exists" first.' });
F('sp_file_write_json', ['write file', '$PATH="save.json"', 'with data', '$VALUE'], (c) => `files.writeJSON(${c.v('PATH', '""')}, ${c.v('VALUE')});`, { tip: 'Runtime 5.' });
F('sp_file_read_json', ['data in file', '$PATH="save.json"', 'or', '$DEFAULT'], (c) => {
  const f = c.helper('springReadJSON', ['function $F(path, fallback) {', '  try { return files.exists(path) ? files.readJSON(path) : fallback; } catch (e) { return fallback; }', '}']);
  return `${f}(${c.v('PATH', '""')}, ${c.v('DEFAULT')})`;
}, { out: true, tip: 'Runtime 5. Gives the fallback if the file is missing.' });
F('sp_file_exists', ['file exists', '$PATH="save.json"'], (c) => `files.exists(${c.v('PATH', '""')})`, { out: true });
F('sp_file_list', ['names in folder', '$PATH=""'], (c) => `files.list(${c.v('PATH', '""')})`, { out: ['Array'], tip: 'Folders end in /.' });
F('sp_file_size', ['size of file', '$PATH="save.json"'], (c) => `(function (s) { return s ? s.size : 0; })(files.stat(${c.v('PATH', '""')}))`, { out: true, tip: 'Runtime 5.' });
F('sp_file_mkdir', ['make folder', '$PATH="photos"'], (c) => `files.mkdir(${c.v('PATH', '""')});`, { tip: 'Runtime 5.' });
F('sp_file_remove', ['delete file or folder', '$PATH="old.txt"'], (c) => `files.remove(${c.v('PATH', '""')});`);
F('sp_file_move', ['move file', '$FROM="a.txt"', 'to', '$TO="b.txt"'], (c) => `files.move(${c.v('FROM', '""')}, ${c.v('TO', '""')});`);
F('sp_file_import', ['let user pick', '@TYPE:dd=*/*:any file|image/*:images|audio/*:audio|video/*:video', 'multiple', '@MULTI:chk=false', 'into folder', '$TO="imports/"', 'then do', '#DO'],
  (c) => `files.import({ types: [${c.q('TYPE')}], multiple: ${c.chk('MULTI')}, to: ${c.v('TO', '""')} }, function (paths, error) {\n${c.s('DO')}});`,
  { tip: 'Android\'s file picker (runtime 6). Event values: "paths" (list) and "error". Show them as files/<path>.' });
F('sp_file_download', ['download', '$URL="https://example.com/a.mp4"', 'to', '$TO="clips/a.mp4"', 'then do', '#DO'],
  (c) => `files.download(${c.v('URL', '""')}, ${c.v('TO', '""')}, function (path, error) {\n${c.s('DO')}});`,
  { tip: 'Runtime 12. Event values: "path" and "error".' });
F('sp_file_ref', ['saved file', '$PATH="photos/a.png"'], (c) => `("files/" + ${c.v('PATH', '""')})`, { out: true, tip: 'The name to use for images and sounds you saved in your folder.' });

// ---------------------------------------------------------------- music library, microphone, camera, movies
blk('sp_media_songs', SND, ['load songs from phone, then do', '#DO'], { tip: 'Needs the music permission (added automatically). Event values: "songs" (list), "error".' },
  (c) => `media.songs(function (songs, error) {\n${c.s('DO')}});`);
blk('sp_song_prop', SND, ['@WHAT:dd=title|artist|album|duration|path|artwork', 'of song', '$SONG'], { out: true, order: Order.MEMBER },
  (c) => `${c.o('SONG') || '({})'}.${c.f('WHAT')}`);
blk('sp_rec_start', SND, ['record microphone to', '$PATH="memos/today.m4a"', 'if it fails do', '#DO'], { tip: 'Runtime 7. Event value "error". The file is files/<path>.' },
  (c) => `AVAudioRecorder.record(${c.v('PATH', '""')}, function (error) {\n  if (error) {\n${c.s('DO').replace(/^/gm, '  ')}  }\n});`);
blk('sp_rec_stop', SND, ['stop recording'], {}, () => 'AVAudioRecorder.stop();');
blk('sp_rec_finished', SND, ['when a recording finishes do', '#DO'], { tip: 'Event values: "path", "seconds", "error".' },
  (c) => `AVAudioRecorder.onFinish = function (path, seconds, error) {\n${c.s('DO')}};`);
blk('sp_rec_info', SND, ['recording', '@WHAT:dd=recording:is recording|currentTime:seconds so far|peakPower:loudness (dB)'], { out: true, order: Order.MEMBER },
  (c) => `AVAudioRecorder.${c.f('WHAT')}`);
blk('sp_camera', SND, ['take', '@VIDEO:dd=false:photo|true:video', 'with camera into folder', '$TO="photos/"', 'then do', '#DO'], { tip: 'Opens Android\'s camera (runtime 7). Event values: "path" (null if cancelled), "error".' },
  (c) => `UIImagePickerController.capture({ video: ${c.f('VIDEO')}, to: ${c.v('TO', '""')} }, function (path, error) {\n${c.s('DO')}});`);
blk('sp_movie_play', SND, ['play full-screen movie', '$SRC="files/clip.mp4"', 'titled', '$TITLE', 'when closed do', '#DO'], { tip: 'Runtime 7.' },
  (c) => `MPMoviePlayerController.play(${c.v('SRC', '""')}, function () {\n${c.s('DO')}}${c.has('TITLE') ? ', ' + c.v('TITLE') : ''});`);
blk('sp_movie_stop', SND, ['stop movie'], {}, () => 'MPMoviePlayerController.stop();');

// ---------------------------------------------------------------- Game Center (runtime 9)
const G = (id, parts, gen, opts = {}) => blk(id, GC, parts, opts, gen);
G('sp_gc_login', ['sign in to Game Center', 'success do', '#OK', 'not signed in do', '#NO'],
  (c) => `GKLocalPlayer.localPlayer.authenticate().then(function (me) {\n${c.s('OK')}}, function (error) {\n${c.s('NO')}});`,
  { tip: 'Call once at startup. Event value "me" has me.alias and me.playerID.' });
G('sp_gc_score', ['post score', '$VALUE=100', 'to leaderboard', '$BOARD="myapp.highscore"', 'then do', '#DO'],
  (c) => `GKScore.report(${c.v('BOARD', '""')}, ${c.v('VALUE', '0')}).then(function (result) {\n${c.s('DO')}}, function (error) {});`,
  { tip: 'Whole numbers only. Event value "result" has result.rank and result.best.' });
G('sp_gc_scores', ['load top', '$N=10', 'scores of', '$BOARD="myapp.highscore"', 'in', '@TIME:dd=all|week|today', 'from', '@WHO:dd=all|friends', 'then do', '#DO'],
  (c) => `(function (board) {\n  board.timeScope = ${c.q('TIME')};\n  board.playerScope = ${c.q('WHO')};\n  board.range = [1, ${c.v('N', '10')}];\n  board.loadScores().then(function (scores) {\n${c.s('DO').replace(/^/gm, '  ')}  }, function (error) {});\n})(new GKLeaderboard(${c.v('BOARD', '""')}));`,
  { tip: 'Event value "scores": a list of {rank, player{alias}, value}.' });
G('sp_gc_achieve', ['achievement', '$ID="myapp.firstwin"', 'is', '$PCT=100', '% done'],
  (c) => `GKAchievement.report(${c.v('ID', '""')}, ${c.v('PCT', '100')});`, { tip: 'Only ever goes up.' });
G('sp_gc_show_board', ['open Game Center leaderboard'], () => 'GKLeaderboardViewController.show();', { tip: 'Runtime 10.' });
G('sp_gc_show_ach', ['open Game Center achievements'], () => 'GKAchievementViewController.show();', { tip: 'Runtime 10.' });
G('sp_gc_friends', ['load friends, then do', '#DO'],
  (c) => `GKLocalPlayer.localPlayer.loadFriends().then(function (friends) {\n${c.s('DO')}}, function (error) {});`, { tip: 'Event value "friends".' });
G('sp_gc_match', ['find match', 'min players', '$MIN=2', 'max', '$MAX=2', 'when found do', '#DO', 'if cancelled do', '#NO'],
  (c) => `GKMatchmaker.findMatch({ minPlayers: ${c.v('MIN', '2')}, maxPlayers: ${c.v('MAX', '2')} }).then(function (match) {\n${c.s('DO')}}, function (error) {\n${c.s('NO')}});`,
  { tip: 'Event value "match". Use "send to match" and "when match gets data".' });
G('sp_gc_send', ['send', '$TEXT', 'to match', '$M'], (c) => (c.has('M') ? `${c.o('M')}.send(${c.v('TEXT', '""')});` : ''), { tip: 'Text only, up to 16KB. Use "JSON text of" for data.' });
G('sp_gc_ondata', ['when', '$M', 'gets data do', '#DO'], (c) => (c.has('M') ? `${c.o('M')}.onData = function (text, from) {\n${c.s('DO')}};` : ''), { tip: 'Event values: "text" and "from" (player id; shown as "player" for the other dropdown name).' });
G('sp_gc_onstate', ['when', '$M', 'player joins or leaves do', '#DO'], (c) => (c.has('M') ? `${c.o('M')}.onStateChange = function (player, state) {\n${c.s('DO')}};` : ''), { tip: 'Event values "player" and "state" ("connected" / "disconnected").' });
G('sp_gc_leave', ['leave match', '$M'], (c) => (c.has('M') ? `${c.o('M')}.disconnect();` : ''));
G('sp_gc_players', ['players in match', '$M'], (c) => `${c.o('M') || '({})'}.players`, { out: ['Array'], order: Order.MEMBER });
