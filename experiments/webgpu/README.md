# WebGPU experiment

Tooling to find out whether the game can draw with WebGPU. The game does not load anything from this folder, and WebGL 2 stays the only backend in production.

Shaders are still written once, as GLSL inside `blood/jogo`. WGSL is generated from them and is not committed.

## Build and check the shaders

```sh
cargo install naga-cli --version 31.0.1 --locked   # or point NAGA to the binary
node experiments/webgpu/build-wgsl.mjs             # writes out/shaders.json, about 10 s
node experiments/webgpu/check-browser.mjs          # compiles every shader and pipeline in Chromium
node --test experiments/webgpu/test/*.test.mjs
```

`uv` is needed because the headless session opens one photo with Pillow. `check-browser.mjs` needs Playwright, found the same way as in `tests/quadros`.

1. `shaders/capture.mjs` plays the scripted session of `provas/desenho/banca.mjs` with the real `jogo.wasm` in Node, and keeps every program the game asks for. It runs once per device profile: `desktop`, `phone` and `phone-weak`.
2. `shaders/vulkan.mjs` rewrites each program as the GLSL that naga reads, and describes its uniforms, textures and attributes. The conventions a backend has to follow are at the top of that file.
3. naga translates it to WGSL, `finishWgsl` fixes two things in the result, and naga validates it again.
4. `out/shaders.json` maps the hash of the exact GLSL that WebGL would compile to its WGSL modules and interface.

Any program that does not translate fails the build. Any GLSL that the rewriter does not know throws instead of guessing.

## Limits

- Coverage is what the scripted session asks for. A program that only appears elsewhere is not in the manifest, so a backend must treat an unknown hash as "use WebGL 2".
- naga accepts shaders that browsers refuse. That is why `check-browser.mjs` exists, and it only covers Chromium.
- Phones without a render format for multisampling (`SEM_AMOSTRAS`) and the debug switches of `ponte.js` (`?sem=`, `?prova=`, `?custo`) are not covered.
