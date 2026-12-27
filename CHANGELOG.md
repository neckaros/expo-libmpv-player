# Changelog

## 0.2.7 - 2026-12-27

> **Native rebuild required:** This release changes iOS native code and cannot be
> delivered through an OTA update alone. Rebuild development clients and production apps;
> use `npx expo prebuild --clean` only when native directories are generated.

### Fixed

- iOS and tvOS: a video with a rotation, as those an iPhone records upright, was shown on
  its side when decoded by VideoToolbox: mpv can't turn its frames, and the avfoundation
  output ignores the rotation. The layer is now turned instead. Picture in Picture still
  shows such a video as it is stored.

## 0.2.6 - 2026-12-24

> **Native rebuild required:** This release changes Android native code and cannot be
> delivered through an OTA update alone. Rebuild development clients and production apps;
> use `npx expo prebuild --clean` only when native directories are generated.

### Changed

- Android: `dev.jdtech.mpv:libmpv` 1.1.0 (mpv 0.42, FFmpeg 9.0.2, mbedtls 3.6.7). It must be
  compiled against Android SDK 37: the config plugin raises `android.compileSdkVersion` to 37
  when it is lower. Projects that don't use the plugin set it themselves. The devices
  supported don't change (`minSdkVersion` 26).
- Android: HTTPS certificates are now verified, against Android's system certificate
  authorities. They were not verified before: a server with a self-signed or invalid
  certificate no longer plays.
- Android: mpv's log is no longer written to logcat, where it named the URLs being played.

### Fixed

- Android: HTTPS files and streams hung while opening on devices with a Linux kernel older
  than 5.6 (Android TV boxes such as the NVIDIA SHIELD): mbedtls 3.6.6 read `/dev/random`,
  which blocks there once the kernel runs out of entropy.

## 0.2.5 - 2026-11-07

> **Native rebuild required:** This release changes Android native code and cannot be
> delivered through an OTA update alone. Rebuild development clients and production apps;
> use `npx expo prebuild --clean` only when native directories are generated.

### Fixed

- Android: closing a player with `voDriver: "mediacodec_embed"` could abort the app
  (`assertion "vo->opts->WinID != 0 && vo->opts->WinID != -1" failed` in
  `create_mediacodec_device_ref`): the video output reconfigured after its surface was
  detached. As in mpv-android, the video output is now turned off (`vo=null`) before the
  surface goes, and restored when a surface comes back.

## 0.2.4 - 2026-11-06

> **Native rebuild required:** This release changes Android native code and cannot be
> delivered through an OTA update alone. Rebuild development clients and production apps;
> use `npx expo prebuild --clean` only when native directories are generated.

### Fixed

- Android: a stopped player now frees its mpv core. Each start creates a new core and the
  stopped ones stayed in memory, so an app's memory grew with every file or live stream
  opened until the system closed it.

## 0.2.3 - 2026-10-21

> **Native rebuild required:** This release changes Android native code and cannot be
> delivered through an OTA update alone. Rebuild development clients and production apps;
> use `npx expo prebuild --clean` only when native directories are generated.

### Added

- Android: `voDriver: "mediacodec_embed"` decodes with MediaCodec straight to the surface
  (`hwdec=mediacodec`), without copying frames back or rendering them on the GPU. Suited to
  4K and HDR live streams on TV devices; subtitles and video filters are not rendered.

### Fixed

- Android: a file that fails to open (unreachable URL, HTTP error) now sends `onError`
  instead of leaving the player loading. A file stopped by a newer load is not reported.

## 0.2.2 - 2026-09-26

> **Native rebuild required:** This release changes iOS/Android native code and cannot be
> delivered through an OTA update alone. Rebuild development clients and production apps;
> use `npx expo prebuild --clean` only when native directories are generated.

### Added

- Audio and subtitle tracks report the file's `default`, `forced`, and `hearingImpaired`
  flags on iOS and Android.

### Fixed

- Android: removing the player no longer throws when the activity doesn't support
  Picture in Picture (for example on Android TV).
- iOS: the engine shuts down (stops mpv and PiP, releases the audio session and Now
  Playing controls) when Fabric permanently unmounts the view (`invalidate`), instead of
  waiting for the view to be deallocated.
- iOS: `destroy()` now shuts the engine down for good instead of restarting the renderer.

## 0.2.1 - 2026-09-17

> **Native rebuild required:** This release changes iOS/Android native code and cannot be
> delivered through an OTA update alone. Rebuild development clients and production apps;
> use `npx expo prebuild --clean` only when native directories are generated.

### Added

- Optional `cacheConfig.pause`, `pauseInitial`, and `pauseWaitSeconds` controls, mapped to
  mpv's cache pause settings on iOS and Android.

## 0.2.0 - 2026-09-15

### Added

- `onEnd`, emitted only for genuine end-of-file rather than stop/reload teardown.
- Public audio controls for delay, volume boost, dialogue boost, and mono downmix.
- Android NDK 29 pinning in the Expo config plugin for `dev.jdtech.mpv:libmpv:1.0.0`.
- Lunarr provenance and synchronization notes.

### Changed

- Imported selected hardening from `@lunarr/mpv-player` 1.1.1 while preserving this fork's extra API.
- Android TV uses `mediacodec-copy` rather than zero-copy `mediacodec`.
- Android PiP/surface size synchronization and TV resume recovery are more defensive.
- ASS/SSA subtitle selection applies the bidi `Encoding=-1` override on Android and Apple platforms.
- Dialogue boost uses a labeled mpv audio filter so it does not replace other active filters.
- Volume boost restores mpv's normal `volume-max` when returning to 100%.
- tvOS prefers `avfoundation,audiounit` for audio output.
- Apple display-layer failures get bounded VideoToolbox decoder recovery.
- Apple teardown drains mpv events before native destruction.

### Licensing

- The module source remains MPL-2.0.
- The default Apple MPVKit dependency remains Streamyfin `0.41.0-av5`, whose podspec declares GPL-3.0. The plugin still supports a custom compatible podspec.
