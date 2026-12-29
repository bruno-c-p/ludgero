// The page's own shaders for squeezing textures. They stay written once, in the page: here they are only read out of its text.
import fs from 'node:fs';
import path from 'node:path';

const VERTEX = '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}', GAME = path.join(import.meta.dirname, '../../../game/blood');
// WGSL has no outerProduct, and naga does not write one
const OUTER = 'mat4 outer_(vec4 a,vec4 b){return mat4(a*b.x,a*b.y,a*b.z,a*b.w);}\n';

export function pageTools(squeeze = fs.readFileSync(path.join(GAME, 'aperta.js'), 'utf8'), bridge = fs.readFileSync(path.join(GAME, 'ponte.js'), 'utf8')) {
  const text = (source, name) => { const m = [...source.matchAll(new RegExp(`const ${name} = \`([^\`]*)\``, 'g'))]; if (m.length !== 1 || m[0][1].includes('${')) throw new Error(`the page no longer has the shader ${name}`); return m[0][1].replaceAll('\\\\', '\\'); };
  const common = text(squeeze, 'COMUM').replaceAll('outerProduct(', 'outer_('), at = common.indexOf('void poe(');
  const blocks = name => ({ vertex: VERTEX, fragment: common.slice(0, at) + OUTER + common.slice(at) + text(squeeze, name) });
  return { bc7: blocks('BC7'), bc5: blocks('BC5'), rgb9e5: { vertex: VERTEX, fragment: text(bridge, 'CEU') } };
}
