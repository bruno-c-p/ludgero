// Bind group layouts for the interface that vulkan.mjs describes. Runs in the browser.
export const VISIBLE = { vertex: 1, fragment: 2 };

export const uniformLayout = device => device.createBindGroupLayout({ entries: [0, 1].map(binding => ({ binding, visibility: 3, buffer: { type: 'uniform', hasDynamicOffset: true } })) });

/** `unfilterable` names the float textures whose bound format cannot be filtered (32-bit float, depth read as a color). */
export const textureLayout = (device, textures, unfilterable = new Set()) => device.createBindGroupLayout({
  entries: textures.flatMap(t => {
    const visibility = (t.vertex ? VISIBLE.vertex : 0) | (t.fragment ? VISIBLE.fragment : 0), plain = unfilterable.has(t.name);
    return [
      { binding: t.binding, visibility, texture: { viewDimension: t.dimension, sampleType: t.sample === 'float' && (plain || !t.sampled) ? 'unfilterable-float' : t.sample } },
      ...t.sampled ? [{ binding: t.binding + 1, visibility, sampler: { type: t.sample === 'depth' ? 'comparison' : plain ? 'non-filtering' : 'filtering' } }] : [],
    ];
  }),
});
