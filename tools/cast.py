"""Build in-game meshes with Blender 4.5, retaining metric coordinates and UV seams.
blender -b --factory-startup --disable-autoexec -P tools/cast.py -- <coat.blend> <woman.blend>
Run from the project root. Input files are read-only. No original scenes are published.
"""
import base64
import json
import struct
import sys
import tempfile
import zlib
from pathlib import Path
import bpy

out = Path('src/cast')
out.mkdir(exist_ok=True)
def encode(data):
    return base64.b64encode(data).decode('ascii')

def texture(im, size, quality, normal=False):
    scene = bpy.context.scene
    scene.view_settings.view_transform = 'Raw' if normal else 'Standard'
    scene.view_settings.look = 'None'
    scene.view_settings.exposure = 0
    scene.view_settings.gamma = 1
    if normal:
        im.colorspace_settings.name = 'Non-Color'
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = quality
    if im.size[0] != size:
        im.scale(size,size)
    with tempfile.TemporaryDirectory(dir=out) as folder:
        path = Path(folder).absolute() / 'atlas.jpg'
        im.save_render(str(path),scene=scene)
        return encode(path.read_bytes())

def xyz(p):
    return p.x,p.z,-p.y

def smooth(a,b,x):
    t = min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)

def convert(filename, coat):
    bpy.ops.wm.open_mainfile(filepath=str(filename.absolute()),load_ui=False,use_scripts=False)
    objects = bpy.context.scene.objects
    rest = {}
    if coat:
        arm = next(o for o in objects if o.type=='ARMATURE')
        arm.data.pose_position = 'REST'
        for b in arm.data.bones:
            key=b.name.split(':')[-1].split('_')[0]
            rest[key]=[round(v,6) for v in xyz(arm.matrix_world@b.head_local)]
        # The Mixamo hand uses one shared finger chain. A separate thumb
        # pivot lets the thumb oppose the fingers on the shaft.
        rest['RightThumb']=[-.811,1.394,.002]
        rest['LeftThumb']=[.811,1.394,.002]
        files=filename.parent/'textures'
        color=bpy.data.images.load(str(files/'Cot_packed0_diffuse.png'))
        normal=bpy.data.images.load(str(files/'Cot_packed0_normal.png'))
    else:
        rest={'Base':[0,0,0],'Chest':[-.095,1.01,0],'Neck':[-.113,1.38,.0],'Head':[-.113,1.44,.012]}
        color=bpy.data.images['vera_HROV72.png']
        normal=bpy.data.images['vera_HROV72_normal.jpg']
    bpy.context.view_layer.update()
    keys=list(rest)
    import numpy as np
    pixels=np.empty(len(color.pixels),dtype=np.float32)
    color.pixels.foreach_get(pixels)
    pixels=pixels.reshape(color.size[1],color.size[0],4)
    points=[]
    faces=[]
    parts=[]
    for o in objects:
        if o.type!='MESH' or o.name.startswith('Eyelashes'):
            continue
        if not coat:
            # Protect the face when simplifying the scanned figure for mobile.
            vg=o.vertex_groups.new(name='detail')
            vg.add([v.index for v in o.data.vertices if (o.matrix_world@v.co).z<1.395],1.0,'REPLACE')
            mod=o.modifiers.new('Display mesh','DECIMATE')
            mod.ratio=.29
            mod.vertex_group=vg.name
            mod.vertex_group_factor=6
            bpy.context.view_layer.update()
            o=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
        geo=o.data
        geo.calc_loop_triangles()
        uv=geo.uv_layers.active.data
        first=len(faces)
        lookup={}
        normal_matrix=o.matrix_world.to_3x3().inverted().transposed()
        for tri in geo.loop_triangles:
            for loop in tri.loops:
                v=geo.vertices[geo.loops[loop].vertex_index]
                tex=tuple(round(min(1,max(0,k))*65535) for k in uv[loop].uv)
                key=(v.index,tex)
                if key not in lookup:
                    lookup[key]=len(points)
                    x,y,z=xyz(o.matrix_world@v.co)
                    n=xyz((normal_matrix@v.normal).normalized())
                    if coat:
                        weights={o.vertex_groups[g.group].name.split(':')[-1].split('_')[0]:g.weight for g in v.groups}
                        side='Right' if x<0 else 'Left'
                        if o.name.startswith('Gloves') and abs(x)>.774:
                            # Stagger the bend over the three phalanges.
                            u=abs(x)
                            if z>.018 and u<.907 and y<1.401:
                                f=smooth(.798,.843,u)
                                weights={side+'Thumb':f,side+'Hand':1-f}
                            else:
                                a=smooth(.844,.886,u)
                                b=smooth(.889,.923,u)
                                c=smooth(.929,.952,u)
                                weights={side+'Hand':1-a,side+'HandIndex1':a-b,side+'HandIndex2':b-c,side+'HandIndex3':c}
                    else:
                        a=smooth(.86,1.31,y)
                        b=smooth(1.335,1.415,y)
                        c=smooth(1.392,1.469,y)
                        weights={'Base':1-a,'Chest':a-b,'Neck':b-c,'Head':c}
                    w=sorted([(f,keys.index(k)) for k,f in weights.items() if f>0],reverse=True)[:4]
                    w+= [(0,0)]*(4-len(w))
                    total=sum(f for f,i in w)
                    assert total>0
                    wf=[round(f*255/total) for f,i in w]
                    wf[0]+=255-sum(wf)
                    sample=pixels[round((color.size[1]-1)*tex[1]/65535),round((color.size[0]-1)*tex[0]/65535),:3]
                    rgb=[round(min(1,max(0,v))**(1/2.2)*255) for v in sample]
                    points.append(struct.pack('<3h2H3b4B3B3B',*[round(k*16000) for k in (x,y,z)],*tex,
                        *[round(k*127) for k in n],*[i for f,i in w],*wf[:3],*rgb))
                faces.append(lookup[key])
        parts.append([o.name.split('__')[0],first,len(faces)-first])
    # Byte planes compress repeated skin indices and flat surface normals.
    packed=b''.join(bytes(column) for column in zip(*points))
    packed+=struct.pack('<%dH'%len(faces),*faces)
    data={'rest':rest,'parts':parts,'count':len(points),'mesh':encode(zlib.compress(packed,9)),
          'diffuse':texture(color,1536 if coat else 512,88),'normal':texture(normal,1024 if coat else 512,76,True)}
    output=out/('coat.js' if coat else 'bar.js')
    output.write_text('// Generated by tools/cast.py\nexport default '+json.dumps(data,separators=(',',':'))+';\n',encoding='utf8')
    print(output,len(points),len(faces)//3,[(k,len(data[k])) for k in ['mesh','diffuse','normal']])

man,woman=sys.argv[sys.argv.index('--')+1:]
convert(Path(man),True)
convert(Path(woman),False)
