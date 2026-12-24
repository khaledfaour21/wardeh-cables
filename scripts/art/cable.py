# blender -b -t 8 -P scripts/art/cable.py -- 0 1
import bpy as b, math, sys, os
from math import sin,cos,pi,tau
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=26
s.cycles.max_bounces=3
s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=800
s.render.resolution_percentage=100
s.render.film_transparent=True
s.world=b.data.worlds.new('Softbox')
s.world.color=(.16,.16,.18)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.render.image_settings.file_format='WEBP'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.quality=91
def mat(name,c,m,r,scale=0):
 a=b.data.materials.new(name);a.use_nodes=True
 n=a.node_tree.nodes;l=a.node_tree.links.new
 p=n.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*c,1)
 p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r
 if scale:
  t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=2
  l(n.new('ShaderNodeTexCoord').outputs['Object'],t.inputs[0])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.38;bump.inputs['Distance'].default_value=.008
  l(t.outputs[0],bump.inputs['Height']);l(bump.outputs[0],p.inputs['Normal'])
 return a
cu=[mat('polished copper',(1,.283+i*.023,.094+i*.012),.97,.235+.02*i,75) for i in range(3)]
steel=mat('steel',(.52,.55,.61),.94,.27)
coat=mat('jacket',(.009,.011,.014),.06,.48,65)
bed=mat('bedding',(.044,.046,.05),.05,.61,53)
cores=[mat('polymer',c,.02,.39,65) for c in [(.016,.076,.155),(.145,.041,.018),(.105,.107,.112)]]
groups=[]
for i in range(5):
 o=b.data.objects.new(str(i),None);s.collection.objects.link(o);groups.append(o)
def rod(g,m,r,start,end,x=0,y=0):
 b.ops.mesh.primitive_cylinder_add(vertices=128,radius=r,depth=end-start,location=(x,y,(start+end)/2))
 o=b.context.object;o.parent=groups[g];o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 a=o.modifiers.new('cut edge','BEVEL');a.width=.014;a.segments=3;a.harden_normals=True
def wires(g,m,r,R,a,z1,z2,tw,x=0,y=0):
 d=b.data.curves.new('Strand','CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=3;d.use_fill_caps=True
 p=d.splines.new('POLY');p.points.add(24)
 for j,v in enumerate(p.points):
  z=z1+(z2-z1)*j/24;u=a+tw*z
  v.co=(x+R*cos(u),y+R*sin(u),z,1)
 o=b.data.objects.new('Strand',d);s.collection.objects.link(o);o.parent=groups[g];d.materials.append(m)
rod(0,coat,1.66,-15,-1.5)
rod(1,bed,1.455,-3,-.55)
for j in range(81):wires(1,steel,.056,1.512,j*tau/81,-3,-.57,.213)
rod(2,coat,1.43,-2.1,-.13)
for i in range(3):
 a=tau*i/3+.32;x=.76*cos(a);y=.76*sin(a);z=[1.81,2.42,1.43][i]
 rod(3,cores[i],.644,-1.7,z,x,y)
 for k,count in enumerate([1,6,12,18,24]):
  for j in range(count):wires(4,cu[(i+j)%3],.057,.116*k,tau*j/count,z-1.35,z+1.68,.91 if k%2==0 else -.91,x,y)
def point(o):o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-13,7.7))
cam=s.camera=b.context.object;point(cam);cam.rotation_euler.rotate_axis('Z',-.84)
cam.data.type='ORTHO';cam.data.ortho_scale=8.92
for loc,w,h,p,c in [((-5,-4,5),3,10,760,(1,.88,.76)),((4,1,3),1.4,9,1050,(.8,.88,1)),((0,2,8),7,4,1100,(1,.91,.84)),((4,-5,0),1,8,260,(1,.62,.37)),((-3,5,-2),3,8,800,(1,.49,.19))]:
 b.ops.object.light_add(type='AREA',location=loc);l=b.context.object;point(l)
 l.data.shape='RECTANGLE';l.data.size=w;l.data.size_y=h;l.data.energy=p;l.data.color=c
start,end=map(int,sys.argv[-2:])
for frame in range(start,end):
 n=frame%24;spread=frame//24
 for i,g in enumerate(groups):
  g.rotation_euler.z=n*tau/24
  g.location.z=(i-2.4)*spread*.86
 cam.data.ortho_scale=8.92+1.77*spread
 s.render.filepath=os.path.abspath('public/turn/%02d.webp'%frame)
 b.ops.render.render(write_still=True)
