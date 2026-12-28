---
"@lottiefiles/dotlottie-react-native": minor
---

feat: update dotlottie-android and dotlottie-ios to `0.19.0`

**Breaking: `stateMachineOverrideState` is removed** from the ref on Android, iOS and web. The dotLottie engine no longer has the call.

**iOS: the player pod now comes from its git tag.** CocoaPods trunk stopped accepting new versions on 2 December 2026, so `LottieFiles-dotLottie-iOS` `0.19.0` is not in the central spec repo.

- Expo: `@lottiefiles/dotlottie-react-native/plugin` must be listed under `plugins` in `app.json`. It adds the pod during prebuild. Without it, `pod install` fails.
- Other React Native apps: load the helper in your `Podfile` and call `use_dotlottie_ios!` inside the app target, as shown in the README's Pod Installation section. Without it, `pod install` fails with "could not find compatible versions for pod LottieFiles-dotLottie-iOS".
- An existing `Podfile.lock` pins `0.18.0` from trunk. Run `pod update LottieFiles-dotLottie-iOS` once.

What the new players bring:

- The dotLottie engine moves to dotlottie-rs [`6258049`](https://github.com/LottieFiles/dotlottie-rs/commit/6258049), with ThorVG on its upstream main (1.2.0-dev). Full-span audio replays on loop, seek and stop, a still frame redraws after a theme or slot change, and a state machine `SetString` keeps a literal value that matches an input name.
- NEON raster kernels on ARM. Measured within noise on ordinary animations on both platforms; blur-heavy animations were about 3% faster on an Android arm64 emulator and about 10% slower on an Apple M1 Pro.
- Android: a zero-width or zero-height layout no longer crashes, and JSON animations from URLs that do not end in `.json` are served from the cache.
- iOS: playback no longer jumps ahead when a paused view returns to the window, and JSON animations from `lottiefiles.com` URLs load.

Native players: dotlottie-android `0.18.0` → `0.19.0`, dotlottie-ios `0.18.0` → `0.19.0`.
