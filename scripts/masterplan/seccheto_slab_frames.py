"""List the scroll poses and panoramas that see the black band of coplanar slabs.

Run on Seccheto-atelier.blend before re-rendering after a change to
seccheto_route_look.separate_slabs. Points every 10 cm on the former band
(where a balcony underside overlapped an interior one) are projected into each
camera, and a pose is kept when at least one of them is in frame and not
hidden by other geometry. Panoramas keep every unhidden point.
Writes assets/seccheto-cycles/solai-pose.json.
"""
import json
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
from photograph_seccheto import ROOT
from seccheto_route_look import separate_slabs

scene = bpy.context.scene
planes = separate_slabs(scene)
bpy.context.view_layer.update()
graph = bpy.context.evaluated_depsgraph_get()
print("SOLAI", planes, flush=True)


def world_tree():
    """One BVH of every rendered mesh: Scene.ray_cast costs about 9 ms a ray here."""
    verts, polys = [], []
    for ob in scene.objects:
        if ob.type != "MESH" or ob.hide_render:
            continue
        mesh = ob.evaluated_get(graph).to_mesh()
        base = len(verts)
        verts.extend(ob.matrix_world @ v.co for v in mesh.vertices)
        polys.extend([base + i for i in p.vertices] for p in mesh.polygons)
        ob.evaluated_get(graph).to_mesh_clear()
    return BVHTree.FromPolygons(verts, polys, epsilon=0.0)


tree = world_tree()
print("ALBERO", flush=True)


def cast(origin, direction, distance=1e9):
    where = tree.ray_cast(origin, direction, distance)[0]
    return where is not None, where
scene.render.resolution_x, scene.render.resolution_y = 840, 620


targets = []
slabs = [o for o in scene.objects if o.type == "MESH" and o.parent and "solai_interni" in o.parent.name]
for name, z0, (x0, y0, x1, y1) in planes:
    for other in slabs:
        corners = [other.matrix_world @ Vector(c) for c in other.bound_box]
        a0, b0 = min(c.x for c in corners), min(c.y for c in corners)
        a1, b1 = max(c.x for c in corners), max(c.y for c in corners)
        c0 = min(c.z for c in corners)
        if abs(c0 - z0) > .001 or a1 <= x0 or x1 <= a0 or b1 <= y0 or y1 <= b0:
            continue
        lo, hi = Vector((max(x0, a0), max(y0, b0))), Vector((min(x1, a1), min(y1, b1)))
        steps = (max(2, round((hi.x - lo.x) / .1)), max(2, round((hi.y - lo.y) / .1)))
        for i in range(steps[0] + 1):
            for j in range(steps[1] + 1):
                p = lo + Vector(((hi.x - lo.x) * i / steps[0], (hi.y - lo.y) * j / steps[1]))
                point = Vector((p.x, p.y, z0 - .0005))
                # Keep only points that are really on the interior underside.
                hit, where = cast(point - Vector((0, 0, .05)), Vector((0, 0, 1)), .06)
                if hit and abs(where.z - z0) < .002:
                    targets.append(point)
print("PUNTI", len(targets), flush=True)


def visible(origin, point):
    if origin.z >= point.z:
        return False
    ray = point - origin
    hit, where = cast(origin, ray.normalized(), ray.length + .01)
    return hit and (where - point).length < .02


def sees(camera):
    origin = camera.matrix_world.translation.copy()
    for point in targets:
        x, y, depth = world_to_camera_view(scene, camera, point)
        if depth > 0 and -.01 <= x <= 1.01 and -.01 <= y <= 1.01 and visible(origin, point):
            return True
    return False


def sees_around(camera):
    origin = camera.matrix_world.translation.copy()
    return any(visible(origin, point) for point in targets)


source = ROOT / "assets/seccheto-cinema"
found = {"solai": planes}
for kind in ("D", "E"):
    camera = bpy.data.objects[f"Percorso {kind} · 24 fps"]
    camera.data.sensor_height = 31
    count = len(json.loads((source / f"camere-{kind}.json").read_text())["frames"])
    frames = []
    for frame in range(1, count + 1):
        scene.frame_set(frame)
        if sees(camera):
            frames.append(frame)
    panoramas = []
    for index in (range(8) if kind == "D" else range(1, 7)):
        scene.frame_set(1 + index * 72)
        if sees_around(camera):
            panoramas.append(index)
    found[kind] = {"frames": frames, "panoramas": panoramas}
    print("POSE", kind, len(frames), frames[:3], frames[-3:], "panorami", panoramas, flush=True)
(ROOT / "assets/seccheto-cycles/solai-pose.json").write_text(json.dumps(found, indent=1))
