// Lists every pipeline that a match needs, so the page can ask for all of them at once while the game downloads, instead of one by one
// as each is first drawn. build-wgsl.mjs runs it: node recipes.mjs <folder with shaders.json>
import fs from 'node:fs';
import path from 'node:path';
import { playHeadless } from '../test/headless.mjs';

const folder = process.argv[2], manifest = JSON.parse(fs.readFileSync(path.join(folder, 'shaders.json'), 'utf8'));
const { sides: [b], failures, inCar } = await playHeadless([(await import('../replay/backend.mjs')).Backend], manifest, { start: ([s]) => { s.recipes = []; } });
if (failures.size) throw new Error([...failures].join('\n'));
// jogo_novo() builds a few things before the list starts
const recipes = b.recipes; fs.writeFileSync(path.join(folder, 'recipes.json'), JSON.stringify(recipes)); console.log(`${recipes.length} pipelines listed for the opening${inCar ? '' : ', without the drive: the session did not get into the car'}`); process.exit(0);
