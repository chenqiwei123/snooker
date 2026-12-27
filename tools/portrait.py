# Blender 4.5 --background --factory-startup --python tools/portrait.py -- <base.obj>
# MakeHuman base.obj (CC0, Sep 2020), only cropped head and neck exported.
# https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj
import bpy, pathlib, base64, hashlib, struct, sys, math
p=pathlib.Path(sys.argv[-1])
if not hashlib.sha256(p.read_bytes()).hexdigest().startswith('8e761e6624b8f545'):
    raise ValueError('Expected MakeHuman CC0 mesh from September 2020')
v=[];groups={}
for l in p.read_text().splitlines():
 if l.startswith("v "):v.append(list(map(float,l[2:].split())))
 if l.startswith("g "):g=groups[l[2:]]=[]
 if l.startswith("f "):g.append([int(f.split('/')[0])-1 for f in l.split()[1:]])

faces=[f for f in groups["body"] if min(v[i][1] for i in f)>5.89]
ids=sorted({i for f in faces for i in f})
remap={idx:j for j,idx in enumerate(ids)}
def shape(x,y,z):
    # Broader jaw and neck. Keep ears, lip corners and the orbital rim intact.
    jaw=math.exp(-((y-6.50)/.36)**2)
    nape=max(0,min(1,(6.68-y)*1.9))*max(0,min(1,(1.09-z)*2.4))
    brow=math.exp(-((y-7.47)/.12)**2)*max(0,z-1.1)
    return (x*(.103+.011*jaw+.016*nape),(y-5.68)*.102,(z-.499)*.104+.009*brow+.005*jaw-.009*nape)
mesh=bpy.data.meshes.new('Portrait')
mesh.from_pydata([shape(*v[i]) for i in ids],[],[[remap[i] for i in f] for f in faces])
mesh.update()
obj=bpy.data.objects.new('Portrait',mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
for kind in ['SUBSURF','DECIMATE']:
    mod=obj.modifiers.new(kind,kind)
    if kind=='SUBSURF':mod.levels=1
    else:mod.ratio=.46
    bpy.ops.object.modifier_apply(modifier=mod.name)
m=obj.data
m.calc_loop_triangles()
pts=[round(x*80000) for v in m.vertices for x in v.co]
tris=[i for t in m.loop_triangles for i in t.vertices]
data=struct.pack('<I%dh%dH'%(len(pts),len(tris)),len(m.vertices),*pts,*tris)
out=pathlib.Path(__file__).resolve().parents[1]/'src'/'portrait.js'
out.write_text("// MakeHuman base.obj (CC0) head processed by tools/portrait.py\nexport default '"+base64.b64encode(data).decode()+"';\n",encoding='utf8')
print(len(m.vertices),'vertices',len(tris)//3,'triangles')
