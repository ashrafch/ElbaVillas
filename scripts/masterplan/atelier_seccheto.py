"""Build the two furnished rooms and instanced Mediterranean plants in Blender."""
import json
from math import atan2, cos, sin, tau, pi
from pathlib import Path
import random
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
from geometry import material, MeshBatch
from render_d_passage import ROOT, cushion, spun

OUT = ROOT / "assets/seccheto-integrale"
OUT.mkdir(exist_ok=True, parents=True)
rng = random.Random(217)
rand = rng.uniform


def export(name, objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(OUT / (name+".glb")), use_selection=True,
                              export_format="GLB", export_animations=False, export_apply=True,
                              export_meshopt_compression_enable=True, export_meshopt_extension="EXT_meshopt_compression")


def check(objects):
    bpy.context.view_layer.update()
    vertices, faces = [], []
    for obj in objects:
        start = len(vertices)
        vertices.extend(obj.matrix_world @ v.co for v in obj.data.vertices)
        faces.extend(tuple(start+i for i in p.vertices) for p in obj.data.polygons)
    surface = BVHTree.FromPolygons(vertices, faces)
    for k in ("D","E"):
        poses = json.loads((ROOT / f"assets/seccheto-cinema/camere-{k}.json").read_text())["frames"]
        clearance, frame = min((surface.find_nearest(Vector(p["cameraMeters"]))[3], p["frame"]) for p in poses)
        print("CLEARANCE", k, len(poses), frame, round(clearance,3), flush=True)
        assert clearance > .14


def furniture():
    # Keep the studio openings, circulation and footprint of the illustrative furniture.
    palette = {"Rovere":"AC8762", "Lino écru":"E8DFCF", "Tessuto oliva":"82886A",
               "Travertino":"D5C7AF", "Cotto":"AD6547", "Carta":"F6EEDA", "Grafite":"363D38",
               "Salvia":"747A55", "Ceramica":"E8DFCD", "Ottone":"99723E"}
    m = {n:material(n,h,.33 if n in ("Ceramica","Ottone") else .79) for n,h in palette.items()}
    for n,mat in m.items():
        mat.name = "Atelier "+n
    m["Salvia"].use_backface_culling = False
    batch = MeshBatch("Atelier",m)
    objects = []
    r = atan2(.318,.948)
    def pt(u,v,z):
        return (21.84+u*cos(r)-v*sin(r), -30.62+u*sin(r)+v*cos(r), 4.95+z)
    def pad(center, size, fabric, pitch=0, roll=0, yaw=0):
        obj = cushion("Cucitura",center,size,m[fabric],pitch,roll)
        obj.rotation_euler.z = yaw
        objects.append(obj)
    def book(x,y,z,w,h,ang,color):
        for dz,t,mat in [(.002,.004,color),(.016,.024,"Carta"),(.030,.004,color)]:
            batch.box(mat,x,y,z+dz,w,h,t,.003,ang)
    def vase(p, scale, twigs=False):
        profile = [(0,0),(.066,0),(.082,.011),(.097,.058),(.091,.118),(.055,.175),
                   (.035,.19),(.036,.212),(.040,.216),(.038,.221),(.029,.22),(.027,.184),(.076,.097),(0,.018)]
        objects.append(spun("Grès tornito",p,[(rad*scale,z*scale) for rad,z in profile],m["Ceramica"]))
        if twigs:
            for i in range(5):
                a = i*tau/5
                d = Vector((cos(a),sin(a),rand(1.0,2.1)))
                start = Vector(p)+Vector((0,0,.196*scale))
                end = start+d*rand(.12,.22)*scale
                batch.between("Rovere",start,end,.002*scale,.0008*scale,5)
                for j in range(10):
                    u = start.lerp(end,.13+j*.086)
                    b = a + j*2.39
                    v = u + Vector((cos(b),sin(b),.65))*.055*scale
                    mid = (u+v)/2
                    side = Vector((-sin(b),cos(b),0))*.009*scale
                    batch.add("Salvia",[u,mid-side,v,mid+side],[(0,1,2,3)])
    batch.box("Rovere", *pt(.16,0,.17),.87,2.19,.23,.05,r)
    pad(pt(.50,0,.55),(2.24,.22,.69),"Lino écru",yaw=r-pi/2)
    for v in (-.52,.52):
        pad(pt(.04,v,.40),(1.04,.80,.23),"Lino écru",yaw=r-pi/2)
        pad(pt(.29,v,.695),(.98,.24,.47),"Lino écru",-.17,0,r-pi/2)
        pad(pt(.04,v*1.41,.701),(.44,.19,.41),"Cotto" if v<0 else "Tessuto oliva",-.23,v*.21,r-pi/2)
    for v in (-1.10,1.10):
        pad(pt(.1,v,.49),(.88,.16,.41),"Lino écru",yaw=r)
    batch.box("Lino écru",*pt(-.70,.03,.012),2.50,2.72,.024,.016,r)
    batch.box("Rovere",*pt(-.99,-.05,.20),.43,.83,.38,.14,r)
    batch.box("Travertino",*pt(-.99,-.05,.41),.77,1.36,.09,.26,r)
    vase(pt(-.90,.21,.455),1.0,True)
    book(*pt(-1.04,-.31,.455),.24,.31,r-.15,"Grafite")
    book(*pt(-1.04,-.31,.487),.22,.27,r+.08,"Cotto")
    batch.box("Rovere",23.05,-30.88,8.35,.55,1.34,.34,.05,r)
    pad((23.05,-30.88,8.58),(.59,1.40,.15),"Tessuto oliva",yaw=r)
    book(23.16,-31.23,8.65,.23,.325,r+.13,"Grafite")
    pad((22.94,-30.52,8.75),(.39,.5,.21),"Lino écru",.07,.05,r)
    # The east wall (Polygon_1361) lies at local u=1.878 m.
    for u,w,h,depth,finish in [(1.851,1.90,1.14,.043,"Rovere"),(1.816,1.845,1.084,.015,"Carta")]:
        batch.box(finish,*pt(u,.98,1.66),depth,w,h,0,r)
    art = material("Fotografia di Seccheto","FEF8EF")
    data = bpy.data.meshes.new("Stampa costa")
    data.from_pydata([pt(1.801,.98+v,1.66+h) for v,h in [(.816,-.459),(-.816,-.459),(-.816,.459),(.816,.459)]],[],[(0,1,2,3)])
    uv = data.uv_layers.new()
    for i,coords in enumerate([(0,0),(1,0),(1,1),(0,1)]):
        uv.data[i].uv = coords
    image = art.node_tree.nodes.new("ShaderNodeTexImage")
    image.image = bpy.data.images.load(str(Path(__file__).resolve().parents[2]/"public/images/progetto/costa-elba.webp"))
    art.node_tree.links.new(image.outputs["Color"],art.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    data.materials.append(art)
    picture = bpy.data.objects.new("Quadro sul muro est",data)
    bpy.context.collection.objects.link(picture)
    objects.append(picture)
    batch.box("Rovere",*pt(1.62,1.0,.515),.43,2.38,.33,.024,r)
    for i in range(52):
        batch.box("Rovere",*pt(1.392,-.149+i*.045,.515),.033,.032,.315,.009,r)
    for v in (.04,1.96):
        batch.box("Grafite",*pt(1.62,v,.174),.38,.058,.348,.01,r)
    vase(pt(1.61,1.9,.68),1.25,True)
    book(*pt(1.60,1.36,.68),.22,.28,r,"Grafite")
    for mat,name,profile in [("Ceramica","Base in grès",[(0,0),(.085,0),(.116,.095),(.104,.168),(.035,.218),(.035,.263),(0,.265)]),
                            ("Lino écru","Paralume in lino",[(.184,.237),(.185,.24),(.124,.453),(.12,.455)])]:
        objects.append(spun(name,pt(1.61,-.005,.68),profile,m[mat],.017))
    # D bedroom and a border under the existing sitting room rug.
    batch.box("Tessuto oliva",-14.25,-29.62,5.483,2.63,2.08,.063,.022)
    book(-11.71,-28.298,9.218,.17,.134,.025,"Cotto")
    objects.append(batch.create())
    check(objects)
    export("atelier",objects)
    bpy.data.objects["Arredi illustrativi E"].hide_render = True
    return objects


def plant(kind):
    pine = kind == 0
    shrub = kind > 1
    colors = [("70523B","34492D","65703D","848D52"),("68533D","545D39","858954","A6AB80"),
              ("6D563B","344426","59652C","8D8D4D"),("685541","475529","617337","8B9345")][kind]
    mats = {i:material(f"Macchia {kind}-{i}",c) for i,c in enumerate(colors)}
    for mat in mats.values():
        mat.use_backface_culling = False
    tree = MeshBatch(f"Flora{kind}",mats)
    base = .10 if shrub else (.49 if pine else .28)
    fork = Vector((.035,-.02,base))
    tree.between(0,(0,0,-.045),fork,.028 if pine else .039,.017,7)
    for i in range(8):
        a = i*2.4
        reach = rand(.22,.40) if not shrub else rand(.22,.45)
        u = Vector((cos(a),sin(a),0))
        mid = fork + u*reach*.52 + Vector((0,0,rand(.09,.20)))
        tree.between(0,fork,mid,.015,.008,5)
        for t in range(3):
            b = a+t*.7-.7
            center = mid + Vector((cos(b),sin(b),0))*reach*.53
            center.z = rand(.71,.91) if pine else rand(.46,.86)
            if i == 7:
                center = Vector((.015,.035,.89))
            tree.between(0,mid,center,.008,.003,4)
            # Uneven inner crown with a fringe of folded sprays, not camera-facing.
            radius = .167 if pine else .142
            for j in range(9 if kind < 2 else 6):
                angle = j*2.39+rand(-.22,.22)
                extent = rand(.82,1.17)*radius
                direction = Vector((cos(angle),sin(angle),rand(-.3,.52) if pine else rand(-.45,1.05)))
                side = Vector((-sin(angle),cos(angle),rand(-.47,.47)))*extent*.72
                axis = Vector((0,0,1)) if j%3 != 1 else direction.normalized()
                p = center + direction*extent*.60
                h = axis*extent*(.57 if pine else .71)
                ridge = direction*.036
                tree.add(2 if j%3 else 3,[p-side-h,p+ridge-h,p+side-h,p-side+h,p+ridge+h,p+side+h],
                         [(0,1,4,3),(1,2,5,4)])
    obj = tree.create()
    uv = obj.data.uv_layers.new()
    for poly in obj.data.polygons:
        if poly.material_index == 0:
            continue
        base = min(poly.vertices)
        if obj.data.polygons[poly.index-1].vertices[1] == poly.vertices[0]:
            base -= 1
        for index in poly.loop_indices:
            corner = (obj.data.loops[index].vertex_index-base)
            # Derive left/right half of the same twig from the shared centre seam.
            uv.data[index].uv = (int(corner%3)*.5, int(corner>=3))
    return obj


furniture()
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "Seccheto-atelier.blend"),copy=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
plants = [plant(i) for i in range(4)]
export("macchia",plants)
