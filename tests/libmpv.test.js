const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");

const read = (path) => readFileSync(path, "utf8");

test("Android reports a file that fails to open from libmpv's eventEndFile", () => {
  const lib = read("android/src/main/java/expo/modules/mpvplayer/MPVLib.kt");
  const renderer = read("android/src/main/java/expo/modules/mpvplayer/MPVLayerRenderer.kt");

  // libmpv 1.1.0 no longer sends MPV_EVENT_END_FILE to event().
  assert.match(lib, /override fun eventEndFile\(reason: Int, error: Int\) = dispatch/);
  assert.match(renderer, /override fun eventEndFile\(reason: Int, error: Int\) \{[\s\S]*?onError\("Failed to open the file"\)/);
  assert.doesNotMatch(renderer, /MPV_EVENT_END_FILE/);
});

test("Android turns mpv's logcat output off before anything is opened", () => {
  const lib = read("android/src/main/java/expo/modules/mpvplayer/MPVLib.kt");

  assert.match(lib, /LibMPV\.create\(context\)[\s\S]*?requestLogMessages\("no"\)[\s\S]*?return wrapper/);
});

test("Android gives mpv the system certificate authorities, and verifies certificates", () => {
  const renderer = read("android/src/main/java/expo/modules/mpvplayer/MPVLayerRenderer.kt");
  const bundle = read("android/src/main/java/expo/modules/mpvplayer/CaBundle.kt");

  assert.match(renderer, /val caBundle = CaBundle\.path\(context\)[\s\S]*?caBundle\?\.let \{ instance\.setOptionString\("tls-ca-file", it\) \}/);
  assert.match(bundle, /AndroidCAStore/);
  assert.doesNotMatch(renderer, /tls-verify/);
});
