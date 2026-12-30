export function connectOutput(ctx, compressor, android) {
  if (!android) return compressor.connect(ctx.destination);
  const input = ctx.createGain(), peak = ctx.createWaveShaper();
  input.gain.value = .25;
  peak.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const x = (i / 2048 - 1) * 2.8;
    return Math.abs(x) <= .6 ? x : Math.sign(x) * (.6 + .25 * Math.tanh((Math.abs(x) - .6) / .25));
  });
  compressor.connect(input);
  input.connect(peak);
  peak.connect(ctx.destination);
}

export function voiceCache(limit) {
  const clips = new Map();
  let bytes = 0;
  const size = b => b.length * b.numberOfChannels * Float32Array.BYTES_PER_ELEMENT;
  return {
    get(name) { return clips.get(name); },
    add(name, buffer) {
      if (clips.has(name) || size(buffer) > limit) return;
      while (bytes + size(buffer) > limit) {
        const first = clips.keys().next().value;
        bytes -= size(clips.get(first));
        clips.delete(first);
      }
      clips.set(name, buffer);
      bytes += size(buffer);
    },
  };
}
