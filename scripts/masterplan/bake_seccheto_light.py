"""Sample sky visibility and short-range occlusion throughout the two studio villas."""
import json
import math
import os
from pathlib import Path
import time
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = Path(os.environ["ELBA_STUDIO_PROJECT"]) / "assets/seccheto-integrale"
scene = bpy.context.scene
scene.frame_set(215)
# In web coordinates (x, height, -y). Include the terraces and staircase landings.
boxes = {"D": (-20, 4, 23), "E": (14, 4, 22)}
shape = (64, 48, 80)
site = "--site" in sys.argv
if site:
    boxes = {"site": (-39, -7, -19)}
spacing = 1.25 if site else .20
OUT.mkdir(parents=True, exist_ok=True)


def architecture():
    vertices, faces = [], []
    for obj in scene.objects:
        if obj.type != "MESH" or obj.hide_render or obj.name.startswith(("Mesh_3d_alberi","Macchia")):
            continue
        if any(s.material and "vetro" in s.material.name.lower() for s in obj.material_slots):
            continue
        corners = [obj.matrix_world @ Vector(v) for v in obj.bound_box]
        if not site and (all(v.y > -19 for v in corners) or all(v.y < -41 for v in corners)):
            continue
        if not site and (all(v.x < -24 for v in corners) or all(v.x > 32 for v in corners)):
            continue
        if len(obj.data.polygons) > 80000:
            continue
        start = len(vertices)
        vertices.extend(obj.matrix_world @ v.co for v in obj.data.vertices)
        faces.extend(tuple(start + i for i in p.vertices) for p in obj.data.polygons)
    print("OCCLUDERS",len(faces),flush=True)
    return BVHTree.FromPolygons(vertices,faces)


def directions(n):
    for i in range(n):
        z = (i+.5)*2/n - 1
        radius = math.sqrt(1-z*z)
        theta = i*math.pi*(3-math.sqrt(5))
        yield Vector((radius*math.cos(theta), radius*math.sin(theta), z))


def sample(tree, origin):
    nx,ny,nz = shape
    result = np.empty((nz,ny,nx,3), dtype=np.uint8)
    rays = list(directions(20))
    sky_weight = sum(.25 + max(0, v.z) for v in rays)
    for k in range(nz):
        for j in range(ny):
            point = Vector((0, -origin[2]-spacing*k, origin[1]+spacing*j))
            for i in range(nx):
                point.x = origin[0]+spacing*i
                sky, near, room = 0., 0., 0.
                for ray in rays:
                    distance = tree.ray_cast(point,ray,12)[3]
                    if distance is None:
                        sky += .25+max(0,ray.z)
                        distance = 12.
                    near += min(1.,distance/.68)
                    room += min(1.,distance/4)
                result[k,j,i] = (round(255*sky/sky_weight),round(255*near/len(rays)),round(255*room/len(rays)))
        if k%10 == 0:
            print("SLICE",k,round(time.monotonic()-started,1),flush=True)
    return result


def contacts(tree):
    # Local floor planes, z just above the rug. Sample a cosine-weighted
    # hemisphere with short rays to capture the feet of furniture.
    planes = [(-17,27,5.57), (18,27,4.987), (-16,26,8.721), (19,27,8.171)]
    packed = np.zeros((512,512),dtype=np.uint8)
    rays = [v for v in directions(48) if v.z > 0]
    total = sum(v.z for v in rays)
    for index,(left,near,h) in enumerate(planes):
        for row in range(256):
            for col in range(256):
                pos = Vector((left+(col+.5)*6/256, -near-(row+.5)*6/256,h))
                weight = 0.
                for ray in rays:
                    depth = tree.ray_cast(pos,ray,1.15)[3]
                    if depth is not None:
                        weight += ray.z*(1-depth/1.15)**2
                packed[row+256*(index//2),col+256*(index%2)] = round(255*(1-weight/total))
        print("CONTACT",index,flush=True)
    packed.tofile(OUT / "contacts.raw")


started = time.monotonic()
tree = architecture()
if not site:
    contacts(tree)
for kind, origin in boxes.items():
    field = sample(tree,origin)
    field.tofile(OUT / f"light-{kind}.rgb")
    print("FIELD",kind,field.mean(axis=(0,1,2)),flush=True)
(OUT / ("site.json" if site else "light.json")).write_text(json.dumps(dict(boxes=boxes, shape=shape, spacing=spacing)))
