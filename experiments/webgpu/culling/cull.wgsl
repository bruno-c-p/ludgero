// The visibility tests of blood/jogo (ve_caixa, faixa_de, Oculto.ve) for every leaf, and one index list per group with what passed.
// Order: test_leaves, count_ranges, place_groups, place_ranges, copy_indices. The list keeps the order of the ranges, so two
// frames with the same camera draw the same thing in the same order.

struct View {
  planes: array<vec4f, 6>,
  camera: vec4f, // w: how much farther things count as being, on weaker devices (Jogo.peso)
  right: vec4f, up: vec4f, forward: vec4f, // the rows of Oculto.projeta
  first_block: vec4u, // where each group starts in blocks of 256 ranges
  leaves: u32, range_blocks: u32, occlusion: u32, pad: u32,
}
struct Block { low: array<f32, 3>, high: array<f32, 3>, near: f32, far: f32, top: u32, flags: u32 }
struct Leaf { low: array<f32, 3>, high: array<f32, 3>, block: u32, flags: u32 }
struct Range { leaf: u32, band: u32, first: u32, count: u32 }
struct Draw { count: u32, instances: u32, first: u32, base: i32, first_instance: u32 }

@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var<storage, read> blocks: array<Block>;
@group(0) @binding(2) var<storage, read> leaves: array<Leaf>;
@group(0) @binding(3) var<storage, read> grid: array<f32>; // 128x96 cells, then the minimum of each 8x8
@group(0) @binding(4) var<storage, read_write> seen: array<u32>; // 0, or the finest band to draw plus 1
@group(0) @binding(5) var<storage, read> ranges: array<Range>;
@group(0) @binding(6) var<storage, read_write> starts: array<vec2u>; // per block of ranges: indices and visible ranges before it. The totals come last
@group(0) @binding(7) var<storage, read_write> kept: array<vec2u>; // the visible ranges: place in the list and first index in `source`. The end of the list comes last
@group(0) @binding(8) var<storage, read_write> draws: array<Draw, 4>;
@group(0) @binding(9) var<storage, read_write> dispatch: array<u32, 3>; // workgroups of copy_indices
@group(0) @binding(10) var<storage, read> source: array<u32>;
@group(0) @binding(11) var<storage, read_write> list: array<u32>;

const TEST_OCCLUSION = 1u; const ALWAYS = 2u; const ALL_BANDS = 1u;
const GRID = vec2u(128u, 96u); const TILE = 8u; const TILES = 12288u;
// GPUs round differently from the processor. These lean towards drawing, so a box on the edge is never lost.
const METERS = .01; const CELLS = .31; const NEAREST = .1201; const CLOSER = 1.0001;

fn corner(v: array<f32, 3>) -> vec3f { return vec3f(v[0], v[1], v[2]); }
fn in_planes(low: vec3f, high: vec3f) -> bool {
  for (var i = 0; i < 6; i++) { let p = view.planes[i]; if (dot(p.xyz, select(low, high, p.xyz > vec3f())) + p.w < -METERS) { return false; } }
  return true;
}
fn distance_to(low: vec3f, high: vec3f) -> f32 { return length(max(vec2f(), max(low.xz - view.camera.xz, view.camera.xz - high.xz))); }
fn band_of(d: f32) -> u32 { let far = (d - METERS) * view.camera.w; return select(select(select(select(0u, 1u, far < 900.), 2u, far < 420.), 3u, far < 210.), 4u, far < 95.); }

fn is_free(low: vec2u, high: vec2u, closest: f32) -> bool {
  if (any(low >= high)) { return false; }
  let middle = (low + high) / 2u; if (grid[middle.y * GRID.x + middle.x] <= closest) { return true; }
  for (var ty = low.y / TILE; ty <= (high.y - 1u) / TILE; ty++) { for (var tx = low.x / TILE; tx <= (high.x - 1u) / TILE; tx++) {
    if (grid[TILES + ty * (GRID.x / TILE) + tx] > closest) { continue; }
    let a = max(low, vec2u(tx, ty) * TILE); let b = min(high, vec2u(tx, ty) * TILE + TILE);
    for (var y = a.y; y < b.y; y++) { for (var x = a.x; x < b.x; x++) { if (grid[y * GRID.x + x] <= closest) { return true; } } }
  } }
  return false;
}
fn is_uncovered(low: vec3f, high: vec3f) -> bool {
  var begin = vec2f(1e9); var to = vec2f(-1e9); var nearest = 1e9;
  for (var i = 0u; i < 8u; i++) {
    let d = select(low, high, vec3<bool>((i & 1u) != 0u, (i & 2u) != 0u, (i & 4u) != 0u)) - view.camera.xyz; let w = dot(view.forward.xyz, d);
    nearest = min(nearest, w); if (w < NEAREST) { return true; }
    let at = (vec2f(dot(view.right.xyz, d), dot(view.up.xyz, d)) + w) * .5 * vec2f(GRID) / w; begin = min(begin, at); to = max(to, at);
  }
  let size = vec2f(GRID);
  return is_free(vec2u(clamp(begin - CELLS, vec2f(), size)), vec2u(ceil(clamp(to + CELLS, vec2f(), size))), CLOSER / nearest);
}

@compute @workgroup_size(64) fn test_leaves(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= view.leaves) { return; }
  let leaf = leaves[id.x]; let block = blocks[leaf.block]; seen[id.x] = 0u;
  if ((block.flags & ALWAYS) != 0u) { seen[id.x] = 5u; return; }
  let outer_low = corner(block.low); let outer_high = corner(block.high); let low = corner(leaf.low); let high = corner(leaf.high);
  let d = distance_to(outer_low, outer_high); if (d < block.near - METERS || d >= block.far + METERS) { return; }
  if (!in_planes(outer_low, outer_high) || !in_planes(low, high)) { return; }
  if (view.occlusion != 0u && (block.flags & TEST_OCCLUSION) != 0u && (!is_uncovered(outer_low, outer_high) || !is_uncovered(low, high))) { return; }
  let band = select(min(band_of(d), band_of(distance_to(low, high))), 4u, (leaf.flags & ALL_BANDS) != 0u);
  seen[id.x] = min(band, block.top) + 1u;
}

fn count_of(i: u32) -> u32 { let r = ranges[i]; return select(0u, r.count, r.band < seen[r.leaf]); }

@compute @workgroup_size(1) fn count_ranges(@builtin(workgroup_id) id: vec3u) {
  var sum = vec2u(); for (var i = id.x * 256u; i < id.x * 256u + 256u; i++) { let n = count_of(i); sum += vec2u(n, min(n, 1u)); } starts[id.x] = sum;
}
@compute @workgroup_size(1) fn place_groups() {
  var sum = vec2u(); var group = 0u; var first = 0u;
  for (var i = 0u; i < view.range_blocks; i++) {
    while (group < 3u && i == view.first_block[group + 1u]) { draws[group] = Draw(sum.x - first, 1u, first, 0, 0u); first = sum.x; group++; }
    let n = starts[i]; starts[i] = sum; sum += n;
  }
  draws[group] = Draw(sum.x - first, 1u, first, 0, 0u); for (var g = group + 1u; g < 4u; g++) { draws[g] = Draw(0u, 1u, sum.x, 0, 0u); }
  starts[view.range_blocks] = sum; kept[sum.y] = vec2u(sum.x, 0u); dispatch = array<u32, 3>((sum.x + 16383u) / 16384u, 1u, 1u);
}
@compute @workgroup_size(1) fn place_ranges(@builtin(workgroup_id) id: vec3u) {
  var at = starts[id.x]; for (var i = id.x * 256u; i < id.x * 256u + 256u; i++) { let n = count_of(i); if (n > 0u) { kept[at.y] = vec2u(at.x, ranges[i].first); at += vec2u(n, 1u); } }
}
/// Each invocation fills 256 places of the list, one run of neighbors at a time. The range of the first one comes from a binary search.
@compute @workgroup_size(64) fn copy_indices(@builtin(global_invocation_id) id: vec3u) {
  let all = starts[view.range_blocks]; let begin = id.x * 256u; if (begin >= all.x) { return; } let stop = min(begin + 256u, all.x);
  var low = 0u; var high = all.y; while (high - low > 1u) { let middle = (low + high) / 2u; if (kept[middle].x <= begin) { low = middle; } else { high = middle; } }
  for (var at = begin; at < stop; low++) { let range = kept[low]; let end = min(kept[low + 1u].x, stop); let shift = range.y - range.x; for (; at < end; at++) { list[at] = source[at + shift]; } }
}
