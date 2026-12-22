# Malha, material e exportação comuns a todos os modelos da praça.
import bpy, numpy as np
def malha(nome, V, N, U, C, T, mat):
    me = bpy.data.meshes.new(nome); me.from_pydata(V.tolist(), [], T.tolist()); uv = me.uv_layers.new(name='UVMap'); li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li); uv.data.foreach_set('uv', U[li].astype(np.float32).ravel()); at = me.color_attributes.new('COLOR_0', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1))], 1).astype(np.float32).ravel()); me.color_attributes.active_color = at
    me.shade_smooth(); me.normals_split_custom_set_from_vertices(N.tolist()); me.materials.append(mat); ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); return ob
def material(tex, nome, cor, nor, orm, alfa):
    m = bpy.data.materials.new(nome); nt = m.node_tree; b = nt.nodes['Principled BSDF']; g = lambda f, dado: (lambda t: (setattr(t, 'image', bpy.data.images.load(f'{tex}/{f}')), setattr(t.image.colorspace_settings, 'name', 'Non-Color' if dado else 'sRGB'), t)[-1])(nt.nodes.new('ShaderNodeTexImage')); c = g(cor, 0); nt.links.new(c.outputs[0], b.inputs['Base Color'])
    n = g(nor, 1); nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(n.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal']); s = nt.nodes.new('ShaderNodeSeparateColor'); q = g(orm, 1); nt.links.new(q.outputs[0], s.inputs[0]); nt.links.new(s.outputs[1], b.inputs['Roughness']); b.inputs['Metallic'].default_value = 0
    if alfa: b.inputs['Specular IOR Level'].default_value = .15; ma = nt.nodes.new('ShaderNodeMath'); ma.operation = 'GREATER_THAN'; ma.inputs[1].default_value = .45; nt.links.new(c.outputs[1], ma.inputs[0]); nt.links.new(ma.outputs[0], b.inputs['Alpha'])
    m.use_backface_culling = not alfa; return m
def exporta(p, q=76):
    bpy.ops.export_scene.gltf(filepath=p, export_format='GLB', export_image_format='WEBP', export_image_quality=q, export_vertex_color='ACTIVE', export_tangents=False, export_yup=True, export_attributes=False)
