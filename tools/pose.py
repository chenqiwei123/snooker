# blender -b --factory-startup --python tools/pose.py -- pose.json
import bpy, sys, pathlib, json, math
from mathutils import Vector
data=json.loads(pathlib.Path(sys.argv[-1]).read_text('utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=24
scene.frame_end=73
scene.unit_settings.system='METRIC'
nodes=[]
def obj(name,block):
    o=bpy.data.objects.new(name,block)
    scene.collection.objects.link(o)
    return o
base=obj('杆杆响袋桌球 · 俯身示范',None)
base.rotation_euler[0]=math.pi/2
mats={}
def triples(v):
    return list(zip(*[iter(v)]*3))
for rec in data:
    m=None
    if 'verts' in rec:
        m=bpy.data.meshes.new(rec['name'])
        m.from_pydata(triples(rec['verts']),[],triples(rec['tris']))
        m.update()
        m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
        key=(*rec['rgb'],rec['roughness'],rec['metal'],'colors' in rec)
        if key not in mats:
            ma=bpy.data.materials.new('球手材质')
            ma.use_nodes=True
            ma.diffuse_color=(*rec['rgb'],1)
            bs=ma.node_tree.nodes.get('Principled BSDF')
            bs.inputs['Base Color'].default_value=ma.diffuse_color
            bs.inputs['Roughness'].default_value=rec['roughness']
            bs.inputs['Metallic'].default_value=rec['metal']
            if 'colors' in rec:
                rgb=ma.node_tree.nodes.new('ShaderNodeVertexColor')
                rgb.layer_name='Dye'
                ma.node_tree.links.new(rgb.outputs['Color'],bs.inputs['Base Color'])
            mats[key]=ma
        m.materials.append(mats[key])
        if 'colors' in rec:
            attr=m.color_attributes.new('Dye','FLOAT_COLOR','POINT')
            attr.data.foreach_set('color',[a for t in triples(rec['colors']) for a in (*t,1)])
    o=obj(rec['name'],m)
    nodes.append(o)
    o.parent=base if rec['parent']==-1 else nodes[rec['parent']]
    o.rotation_mode='QUATERNION'
    if rec.get('deformations'):
        # The imported player is one continuous mesh. Bake each evaluated
        # pose, keeping the cue and joint markers separately editable.
        o.shape_key_add(name='Basis')
        for f,points in rec['deformations']:
            key=o.shape_key_add(name='姿势 %02d'%f,from_mix=False)
            key.data.foreach_set('co',points)
            for frame,value in [(f-2,0),(f,1),(f+2,0)]:
                key.value=value
                key.keyframe_insert('value',frame=frame)
    if not m:o.empty_display_size=.025
    for f,p in rec['poses']:
        o.location=p[:3]
        o.rotation_quaternion=p[3:7]
        o.scale=p[7:]
        if len(rec['poses'])>1:
            for k in ['location','rotation_quaternion','scale']:o.keyframe_insert(k,frame=f)
def place(o,loc):
    o.location=loc
    o.rotation_euler=(Vector((0,-.12,.97))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
cam=obj('球手机位',bpy.data.cameras.new('球手机位'))
place(cam,(2.3,-3.4,1.6))
scene.camera=cam
cam.data.lens=44
scene.render.resolution_x=1350
scene.render.resolution_y=1080
for pos,power in [((2,-2,3),140),((-1,-2,2),75),((0,2,2),180)]:
    l=bpy.data.lights.new('柔光','AREA')
    l.energy=power
    l.size=2.1
    place(obj('柔光',l),pos)
scene.world=bpy.data.worlds.new('背景')
scene.world.color=(.04,.052,.07)
scene.frame_set(1)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.region_3d.view_perspective='CAMERA'
        space.overlay.show_overlays=False
        space.shading.color_type='VERTEX'
        space.shading.type='MATERIAL'
target=pathlib.Path(__file__).resolve().parents[1]/'模型'/'风衣球手-运杆示范.blend'
target.parent.mkdir(exist_ok=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(target))
assert bpy.data.objects.get('头颈') and bpy.data.objects.get('球杆')
assert len(bpy.data.objects['Man in Coat'].data.shape_keys.key_blocks)==38
print(len(bpy.data.objects),'objects,',len(bpy.data.actions),'actions',target.stat().st_size,'bytes')
