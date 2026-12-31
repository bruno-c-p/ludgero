import fs from 'node:fs';
import path from 'node:path';
import { playHeadless } from '../test/headless.mjs';

const folder = process.argv[2], manifest = JSON.parse(fs.readFileSync(path.join(folder, 'shaders.json'), 'utf8'));
const { sides: [b], failures, inCar } = await playHeadless([(await import('../replay/backend.mjs')).Backend], manifest, { start: ([s]) => { s.recipes = []; } });
if (failures.size) throw new Error([...failures].join('\n'));
const recipes = b.recipes; fs.writeFileSync(path.join(folder, 'recipes.json'), JSON.stringify(recipes)); console.log(`${recipes.length} pipelines listed for the opening${inCar ? '' : ', without the drive: the session did not get into the car'}`); process.exit(0);
