"""Illustrative context beyond the studio parcel, used only in the presentation scene."""

import math
import random

import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from geometry import material


def contextualize(instances=2000):
    terrain = bpy.data.objects["terreno"]
    meshes = [o for o in terrain.children_recursive if o.type == "MESH"]
    coords, faces = [], []
    for obj in meshes:
        start = len(coords)
        coords.extend(obj.matrix_world @ v.co for v in obj.data.vertices)
        faces.extend(tuple(i + start for i in p.vertices) for p in obj.data.polygons)
    hills = BVHTree.FromPolygons(coords, faces)
    grass = material("Macchia mediterranea", "657049")
    nodes = grass.node_tree.nodes
    pattern = nodes.new("ShaderNodeTexNoise")
    tex = nodes.new("ShaderNodeTexCoord")
    grass.node_tree.links.new(tex.outputs["Object"], pattern.inputs["Vector"])
    pattern.inputs["Scale"].default_value = .8
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (.035,.045,.02,1)
    ramp.color_ramp.elements[1].color = (.31,.29,.145,1)
    grass.node_tree.links.new(pattern.outputs["Fac"],ramp.inputs[0])
    grass.node_tree.links.new(ramp.outputs[0],nodes["Principled BSDF"].inputs["Base Color"])
    for obj in meshes:
        for slot in obj.material_slots:
            slot.material = grass

    def ground(x,y):
        coast = -85 - 14*math.sin(x/57) - 6*math.cos(x/23)
        return min(19, -6.4 + (y-coast)*.19 + 1.15*math.sin(x/21)*math.sin((y-coast)/17))

    vertices, polygons = [], []
    for j in range(75):
        for i in range(141):
            x,y = (i-70)*4,(j-40)*4
            z=ground(x,y)
            hit=hills.ray_cast((x,y,80),(0,0,-1))[0]
            if hit is not None:
                z=min(z,hit.z-1)
            vertices.append((x,y,z))
            n=len(vertices)-1
            if i and j:
                polygons.append((n-142,n-141,n,n-1))
    data=bpy.data.meshes.new("Pendio di contesto")
    data.from_pydata(vertices,[],polygons)
    data.materials.append(grass)
    context=bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(context)
    rng=random.Random(44)
    trees=[]
    for name in ("Mesh_3d_alberi","Mesh_3d_alberi_2","Mesh_3d_alberi_12"):
        src=bpy.data.objects[name]
        corners=[src.matrix_world@Vector(v) for v in src.bound_box]
        base=Vector(tuple((max(c[i] for c in corners)+min(c[i] for c in corners))/2 for i in range(3)))
        base.z=min(c.z for c in corners)
        trees.append((src,base))
    for _ in range(instances):
        x,y=rng.uniform(-185,165),rng.uniform(-98,76)
        if -33<x<37 and -54<y<-10: continue
        z=ground(x,y)
        hit=hills.ray_cast((x,y,80),(0,0,-1))[0]
        if hit is not None: z=hit.z
        if z < -4.7: continue
        src,base=rng.choice(trees)
        obj=bpy.data.objects.new("Macchia",src.data)
        bpy.context.collection.objects.link(obj)
        scale=rng.uniform(.42,1.3)
        obj.matrix_world=(Matrix.Translation((x,y,z)) @ Matrix.Rotation(rng.uniform(0,6.28),4,"Z")
                          @ Matrix.Scale(scale,4) @ Matrix.Translation(-base) @ src.matrix_world)
