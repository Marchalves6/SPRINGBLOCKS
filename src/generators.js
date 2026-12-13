import { javascriptGenerator as g, Order } from 'blockly/javascript';
import { ARG_NAMES } from './blocks/events.js';

// Names Spring provides (or that our generated code uses). Blockly renames user variables that clash.
const SDK = `UIApplication,UIScreen,UIViewController,UITableViewController,UINavigationController,UITabBarController,
UIBarButtonItem,UIViewAutoresizing,UILabel,UIButton,UIImageView,UIVideoView,UISwitch,UITextField,UITextView,UIView,
UIScrollView,UISegmentedControl,UISlider,UIActivityIndicatorView,UIPageControl,UISearchBar,UIToolbar,UIPickerView,
UIDatePicker,UIGameView,UIBezierPath,UIFont,Quaternion,UISound,UIMusic,UIAudioStream,UIAlertView,UIActionSheet,
GKLocalPlayer,GKScore,GKLeaderboard,GKAchievement,GKAchievementDescription,GKMatchmaker,GKMatch,
GKLeaderboardViewController,GKAchievementViewController,storage,files,media,AVAudioRecorder,UIImagePickerController,
MPMoviePlayerController,UIDevice,UIDeviceBatteryState,UIAccelerometer,CMMotionManager,AudioServices,haptics,
require,module,exports,console,fetch,setTimeout,setInterval,clearTimeout,clearInterval,JSON,Math,Date,Object,
Array,String,Number,Boolean,Promise,Error,ctx,springMotionManager`;
g.addReservedWords(SDK.replace(/\s+/g, '') + ',' + ARG_NAMES.join(','));

// Spring has no window/alert/prompt: print goes to logcat instead.
g.forBlock['text_print'] = (block, gen) => `console.log(${gen.valueToCode(block, 'TEXT', Order.NONE) || "''"});\n`;
