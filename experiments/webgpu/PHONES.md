# Plan for testing on real phones

Status on 29 December 2026: **nothing here has run on a phone.** No physical phone was available: none is connected to the two test Macs, and neither has `adb` or `devicectl`. Emulators and Chromium's touch mode can check that the code runs. They say nothing about speed, memory, heat or driver bugs, so their results must not be reported as phone results.

## Why phones decide

On desktop the scene has no multisampling. Phones draw it with 2 samples and copy the result out with a blit. WebGPU can resolve inside the pass, which is where tile-based GPUs could gain. It also only has 1 or 4 samples, so the same change could cost more than it saves. Only a phone can tell.

## What has to be written first

The replay backend throws on these calls today.

| Function | WebGPU version |
|---|---|
| `gl_alvo_amostras` | Texture with `sampleCount: 4`. `TRANSIENT_ATTACHMENT` where the browser has it, when nothing reads the samples later |
| `gl_copia_alvo`, color | `resolveTarget` on the last pass that draws to the target. If the pass already ended, an extra resolve pass, which needs the samples stored |
| `gl_copia_alvo`, depth | WebGPU does not resolve depth: a pass that reads `texture_depth_multisampled_2d` and writes `frag_depth` |
| `gl_esquece_alvo` | `storeOp: 'discard'`, which has to be known before the pass ends |
| Alpha to coverage | `alphaToCoverageEnabled`. `rg11b10ufloat` has no alpha, so WebGPU refuses it there: the shader has to write `sample_mask` |
| `gl_reserva_apertada`, `gl_aperta_camada`, `gl_aperta_foto` | Draw the blocks to `rgba32uint`, `copyTextureToBuffer` with rows of 256 bytes, `copyBufferToTexture` to ASTC or EAC (BC on desktop) |
| `gl_aperta_ceu` | The same route to `rgb9e5ufloat` |
| `move_quadro` (doubled frame) | Its programs are already in the `phone` profile. Only the calls need testing |

Two orders matter. The recorder can look ahead in the tape to choose `resolveTarget` and `storeOp`. A real backend cannot, so it needs a hint from the game or has to delay the pass. And compression has to be tested block by block: read the blocks back from both backends and compare bytes before comparing pictures.

## Checks that need no phone

1. `check-caches.mjs` and `check-browser.mjs` with the `phone` and `phone-weak` profiles.
2. The replay with a phone viewport on a Mac, comparing pictures with WebGL at 4 samples on both sides. ASTC works on Apple GPUs.
3. The replay at 4 samples (WebGPU) against 2 (WebGL), which is the comparison players would live with.

These prove the code, not the phone.

## On the phone

Devices, at least one of each: a recent Adreno, a recent Mali, and an iPhone on iOS 26 or later. Weak Mali (`placaFraca`) and Xclipse stay on WebGL 2 until they are tested.

- **Permission.** The owner of each phone agrees to a named test, because it takes about 40 minutes, heats the phone and uses its battery. No personal profile or account is needed.
- **Address.** WebGPU only exists on secure pages. Android: `adb reverse` and `http://localhost`. iPhone: a test address with HTTPS, which needs its own approval because it publishes the experiment.
- **Order.** One backend per launch, not both in one page: two sets of textures would not fit. Launches alternate, at least 6 of each, screen brightness fixed, unplugged, battery above 50%, cooled for 5 minutes in between.
- **Short test.** The recorded frame in 4 scenes: `batch`, `one`, `cpuBatch`, and the picture against WebGL.
- **Long test.** 15 minutes of driving at night on each backend. Frame rate of each minute, so throttling shows, and whether the page closed.
- **Memory.** Android: `adb shell dumpsys meminfo` of the GPU and renderer processes. iPhone: Instruments on a Mac with Xcode, otherwise not measured and reported so.
- **Changing size.** Turn the phone and change the resolution 10 times. [WebKit bug 312563](https://bugs.webkit.org/show_bug.cgi?id=312563) reloads the page after 3 to 5 changes.

## When to continue

All of these on every device class that would get WebGPU:

- no more closed pages than WebGL 2 in the same number of launches;
- 95th percentile of the frame time not worse, both in the first and in the last 3 minutes of the long test;
- picture within the noise of WebGL at 4 samples against 2;
- memory no more than 5% above.

One failure keeps that device class on WebGL 2.
