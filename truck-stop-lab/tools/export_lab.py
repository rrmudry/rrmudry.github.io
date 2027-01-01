"""Makes the lab's assets from truck-3d/truck.blend: body merged by material (few draw calls), wheels separate.
Run: blender -b truck-3d/truck.blend -P truck-stop-lab/tools/export_lab.py"""
import bpy,os,math
from mathutils import Vector
H=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
G={}
for o in list(bpy.data.objects):
    if o.type=='MESH' and not o.name.startswith('Wheel_F') and not o.name.startswith('Wheel_R'): G.setdefault(o.data.materials[0].name,[]).append(o)
for n,L in G.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1: bpy.ops.object.join()
    bpy.context.view_layer.objects.active.name='Body_'+n
print('OBJ',[o.name for o in bpy.data.objects])
bpy.ops.export_scene.gltf(filepath=os.path.join(H,'truck.glb'),export_format='GLB',export_yup=True,export_texcoords=False)
# side picture for devices without WebGL (truck faces right)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.film_transparent=True
w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True; next(n for n in w.node_tree.nodes if n.type=='BACKGROUND').inputs[0].default_value=(.8,.85,.9,1)
s=bpy.data.lights.new('s','SUN'); s.energy=3; so=bpy.data.objects.new('s',s); so.rotation_euler=(math.radians(-40),0,0); sc.collection.objects.link(so)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=4.6; co=bpy.data.objects.new('c',c); co.location=(0,12,.9); co.rotation_euler=(math.pi/2,0,math.pi); sc.collection.objects.link(co); sc.camera=co
sc.render.resolution_x,sc.render.resolution_y=920,380; sc.render.filepath=os.path.join(H,'truck-side.png'); bpy.ops.render.render(write_still=True)
