import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { connectOutput, voiceCache } from '../../game/js/som/output.js';

const cache = voiceCache(4 * 1024 * 1024);
const mono = { length: 65536, numberOfChannels: 1 };
for (let i = 0; i < 671; i++) cache.add(i, mono);
assert.equal(cache.get(654), undefined);
assert.equal(cache.get(655), mono);
cache.add('stereo', { ...mono, numberOfChannels: 2 });
assert.equal(cache.get(656), undefined);
assert.equal(cache.get(657), mono);
cache.add('huge', { length: 2000000, numberOfChannels: 1 });
assert.equal(cache.get('huge'), undefined);
assert.equal(cache.get(657), mono);

const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const browser = await chromium.launch({ args: ['--disable-gpu'] });
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: connectOutput.toString() });
  const render = (android, count) => page.evaluate(async ([mobile, voices]) => {
    const ctx = new OfflineAudioContext(2, 48000, 48000);
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -9; lim.knee.value = 8; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .18;
    connectOutput(ctx, lim, mobile);
    for (let i = 0; i < voices; i++) {
      const tone = ctx.createOscillator(), gain = ctx.createGain();
      tone.frequency.value = 180 + i * 17;
      gain.gain.value = .2;
      tone.connect(gain).connect(lim);
      tone.start();
    }
    const result = await ctx.startRendering();
    return Math.max(...result.getChannelData(0).map(Math.abs));
  }, [android, count]);
  const desktop = await render(false, 22), mobile = await render(true, 22);
  console.log({ desktop, mobile });
  assert.ok(mobile > .4 && mobile <= .851 && mobile < desktop);
  assert.ok(Math.abs(await render(true, 1) / await render(false, 1) - .7) < .01);
} finally { await browser.close(); }
