"""Interior details measured from the studio model at render time.

Each room is given by a point inside it and its floor. Rays cast from that
point find the walls, the ceiling and the glazing head, ignoring furniture. The script then adds:

- painted skirting boards, only where a ray at skirting height actually meets
  a wall, so doorways, the stair opening and the glazing stay free;
- linen sheers gathered at both sides of the largest glazing, hung from a
  track just above the glazing head, unless the studio scene already has a
  curtain there;
- a Cycles light portal over the same glazing, which helps the path tracer
  find the sky through it.

The black band above the living-room glazing is fixed for every render in
seccheto_route_look.separate_slabs.

Nothing is saved into the .blend: the details exist only in the render.
"""
import math
import random

import bpy
import bmesh
from mathutils import Vector

# A point inside each room the camera visits, and its floor level. Walls,
# ceiling and glazing are measured. Points come from the route cameras.
ROOMS = {
    "soggiorno-D": {"inside": (-13.0, -31.5), "floor": 5.45},
    "piano-D": {"inside": (-14.04, -28.46), "floor": 8.65},
    "soggiorno-E": {"inside": (17.78, -29.15), "floor": 4.95},
    "piano-E": {"inside": (20.15, -29.11), "floor": 8.15},
    # The route ends here looking at the sea: sheers would crowd the last view.
    "affaccio-E": {"inside": (21.96, -32.06), "floor": 8.15, "tende": False},
}
SKIRTING = (.075, .014)  # height, depth in metres
STEP = .02


def architecture(ob):
    names = (ob.name + " " + (ob.parent.name if ob.parent else "")).lower()
    return "muri" in names or "aperture" in names


def opening(ob):
    return "aperture" in (ob.name + " " + (ob.parent.name if ob.parent else "")).lower()


def cast(scene, graph, origin, direction, reach=12.):
    """First architectural hit, passing through furniture."""
    start, travelled = Vector(origin), 0.
    while travelled < reach:
        hit, where, normal, _, ob, _ = scene.ray_cast(graph, start, direction, distance=reach - travelled)
        if not hit:
            return None
        travelled += (where - start).length
        if architecture(ob):
            return travelled, where, normal, ob
        start = where + direction * .002
    return None


def frame(scene, graph, room):
    """Room axes from the nearest wall normal, and the distance to each wall."""
    inside = Vector((*room["inside"], room["floor"] + 1.3))
    # The nearest vertical surface in eight directions sets the room's axes.
    nearest = None
    for step in range(8):
        a = step * math.pi / 4
        result = cast(scene, graph, inside, Vector((math.cos(a), math.sin(a), 0)))
        if result and abs(result[2].z) < .2 and (not nearest or result[0] < nearest[0]):
            nearest = result
    normal = nearest[2]
    angle = math.atan2(-normal.y, -normal.x)
    u = Vector((math.cos(angle), math.sin(angle), 0))
    v = Vector((-u.y, u.x, 0))
    walls = {}
    for key, axis in (("+u", u), ("-u", -u), ("+v", v), ("-v", -v)):
        result = cast(scene, graph, inside, axis)
        walls[key] = result[0] if result else 6.  # a void, such as a stairwell
    return inside, u, v, walls


def walk(scene, graph, room, inside, axis, tangent, distance, extent, height, keep):
    """Runs of positions along one wall where `keep(result, back)` accepts the ray at `height`."""
    hits = []
    back = .45
    t = -extent[0] + .01
    while t < extent[1] - .01:
        origin = inside + tangent * t + axis * (distance - back)
        origin.z = room["floor"] + height
        result = cast(scene, graph, origin, axis, reach=back + .12)
        if keep(result, back):
            hits.append((t, distance - back + (result[0] if result else back)))
        t += STEP
    runs, current = [], []
    for item in hits:
        if current and item[0] - current[-1][0] > STEP * 1.5:
            runs.append(current)
            current = []
        current.append(item)
    if current:
        runs.append(current)
    return [r for r in runs if r[-1][0] - r[0][0] > .1]


def material(name, build):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    graph = mat.node_tree
    graph.nodes.clear()
    out = graph.nodes.new("ShaderNodeOutputMaterial")
    graph.links.new(build(graph), out.inputs["Surface"])
    return mat


def paint(graph):
    bsdf = graph.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (.74, .71, .66, 1)
    bsdf.inputs["Roughness"].default_value = .42
    return bsdf.outputs[0]


def sheer(graph):
    cloth = graph.nodes.new("ShaderNodeBsdfPrincipled")
    cloth.inputs["Base Color"].default_value = (.82, .78, .70, 1)
    cloth.inputs["Roughness"].default_value = .92
    cloth.inputs["Sheen Weight"].default_value = .4
    glow = graph.nodes.new("ShaderNodeBsdfTranslucent")
    glow.inputs["Color"].default_value = (.86, .80, .70, 1)
    weave = graph.nodes.new("ShaderNodeMixShader")
    weave.inputs[0].default_value = .45
    graph.links.new(cloth.outputs[0], weave.inputs[1])
    graph.links.new(glow.outputs[0], weave.inputs[2])
    see = graph.nodes.new("ShaderNodeBsdfTransparent")
    veil = graph.nodes.new("ShaderNodeMixShader")
    veil.inputs[0].default_value = .22
    graph.links.new(weave.outputs[0], veil.inputs[1])
    graph.links.new(see.outputs[0], veil.inputs[2])
    return veil.outputs[0]


def metal(graph):
    bsdf = graph.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (.09, .085, .08, 1)
    bsdf.inputs["Metallic"].default_value = 1.
    bsdf.inputs["Roughness"].default_value = .45
    return bsdf.outputs[0]


def box(mesh, centre, u, v, size):
    """Box of `size` (along u, along v, height) whose base centre is `centre`."""
    corners = []
    for z in (0, size[2]):
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            corners.append(mesh.verts.new(centre + u * a * size[0] / 2 + v * b * size[1] / 2 + Vector((0, 0, z))))
    for face in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
        mesh.faces.new([corners[i] for i in face])


def link(scene, name, mesh, mat):
    data = bpy.data.meshes.new(name)
    mesh.to_mesh(data)
    mesh.free()
    data.materials.append(mat)
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    return ob


def curtain(mesh, start, along, outward, width, bottom, top, seed):
    """Gathered sheer: a pleated strip `width` wide, stacked from `start` along `along`."""
    rng = random.Random(seed)
    start = Vector((start.x, start.y, 0))
    folds = max(3, round(width / .11))
    columns = folds * 10
    rows = 9
    depth = [rng.uniform(.022, .042) for _ in range(folds + 1)]
    grid = []
    for j in range(rows + 1):
        h = j / rows
        z = bottom + (top - bottom) * h
        flare = 1 + .25 * (1 - h)  # pleats open slightly towards the hem
        row = []
        for i in range(columns + 1):
            s = i / columns
            fold = s * folds
            amp = depth[int(fold)] * flare
            offset = math.sin(fold * math.tau) * amp
            row.append(mesh.verts.new(start + along * (s * width) + outward * offset + Vector((0, 0, z))))
        grid.append(row)
    for j in range(rows):
        for i in range(columns):
            mesh.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))


ROUTE = []  # camera positions of every pose of both routes, set by the caller


def clear_of_route(corners, margin=.45):
    """True when no route camera passes within `margin` of the box."""
    low = [min(c[i] for c in corners) - margin for i in range(3)]
    high = [max(c[i] for c in corners) + margin for i in range(3)]
    return not any(all(low[i] <= p[i] <= high[i] for i in range(3)) for p in ROUTE)


LAID = []  # skirting already placed: (floor, point) every STEP, shared by adjoining rooms


def unlaid(runs, inside, axis, tangent, floor):
    """Drop skirting that an adjoining room already placed on the same wall."""
    kept = []
    for run in runs:
        current = []
        for t, depth in run:
            point = inside + tangent * t + axis * depth
            if any(f == floor and (p - point).xy.length < .05 for f, p in LAID):
                if current:
                    kept.append(current)
                current = []
                continue
            current.append((t, depth))
        if current:
            kept.append(current)
    kept = [r for r in kept if r[-1][0] - r[0][0] > .1]
    for run in kept:
        LAID.extend((floor, inside + tangent * t + axis * d) for t, d in run)
    return kept


def solid(result, back):
    return bool(result) and abs(result[0] - back) < .1 and not opening(result[3])


def glazed(result, back):
    """Glass, frames, or the open leaf of a sliding door: anything but wall."""
    return not result or opening(result[3]) or result[0] - back > .25


def glass(scene, graph, room, inside, axis, tangent, distance, run):
    """A window, not a void: at least 40% of the run meets glass or frames."""
    samples = run[::5]
    found = 0
    for t, _ in samples:
        origin = inside + tangent * t + axis * (distance - .45)
        origin.z = room["floor"] + 1.2
        result = cast(scene, graph, origin, axis, reach=1.5)
        found += bool(result) and opening(result[3])
    return found >= .4 * len(samples)


def ceiling_over(scene, graph, inside):
    hit, where, *_ = scene.ray_cast(graph, inside, Vector((0, 0, 1)))
    return where.z if hit else inside.z + 2.5


def head(scene, graph, room, inside, axis, tangent, depth, t0, t1, ceiling):
    """Height of the glazing head: the lowest level where the window wall is solid again."""
    middle = (t0 + t1) / 2
    z = room["floor"] + 1.2
    while z < ceiling - .02:
        origin = inside + tangent * middle + axis * (depth - .45)
        origin.z = z
        result = cast(scene, graph, origin, axis, reach=.6)
        if solid(result, .45):
            return z
        z += .05
    return ceiling


def hung_nearby(scene, centre, floor):
    """An existing curtain from the studio scene already dresses this opening."""
    for ob in scene.objects:
        if ob.type == "MESH" and "tenda" in ob.name.lower() and not ob.name.startswith("Tende in lino"):
            corners = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
            low = min(c.z for c in corners)
            mid = sum((c for c in corners), Vector()) / 8
            if abs(low - floor) < .5 and (Vector((mid.x, mid.y, 0)) - Vector((centre.x, centre.y, 0))).length < 2.5:
                return ob.name
    return None


def detail(scene, name):
    room = ROOMS[name]
    graph = bpy.context.evaluated_depsgraph_get()
    inside, u, v, walls = frame(scene, graph, room)
    axes = {"+u": (u, v, ("-v", "+v")), "-u": (-u, v, ("-v", "+v")),
            "+v": (v, u, ("-u", "+u")), "-v": (-v, u, ("-u", "+u"))}
    boards = bmesh.new()
    glazing = None
    for key, (axis, tangent, ends) in axes.items():
        extent = (walls[ends[0]], walls[ends[1]])
        for run in unlaid(walk(scene, graph, room, inside, axis, tangent, walls[key], extent, .04, solid),
                          inside, axis, tangent, room["floor"]):
            t0, t1 = run[0][0] - SKIRTING[1], run[-1][0] + SKIRTING[1]
            depth = sum(d for _, d in run) / len(run)
            centre = inside + tangent * ((t0 + t1) / 2) + axis * (depth - SKIRTING[1] / 2)
            centre.z = room["floor"]
            box(boards, centre, tangent, axis, (t1 - t0, SKIRTING[1], SKIRTING[0]))
        windows = walk(scene, graph, room, inside, axis, tangent, walls[key], extent, 1.2, glazed)
        for run in windows:
            span = run[-1][0] - run[0][0]
            if (not glazing or span > glazing[0]) and glass(scene, graph, room, inside, axis, tangent, walls[key], run):
                glazing = (span, key, run[0][0], run[-1][0], sum(d for _, d in run) / len(run))
    made = [link(scene, f"Battiscopa · {name}", boards, material("Battiscopa · calce", paint))]
    if glazing:
        span, key, t0, t1, depth = glazing
        axis, tangent, _ = axes[key]
        ceiling = ceiling_over(scene, graph, inside)
        top = min(ceiling - .045, head(scene, graph, room, inside, axis, tangent, depth, t0, t1, ceiling) + .12)
        if top > room["floor"] + 3.3:  # no solid head found: a double-height glazing, leave it bare
            print("DETTAGLI vetrata a doppia altezza, senza tende", name, flush=True)
            glazing = None
    if glazing:
        hang = depth - .16
        centre = inside + tangent * ((t0 + t1) / 2) + axis * hang
        existing = hung_nearby(scene, centre, room["floor"])
        # Each gathered sheer on its own: the camera may cross the opening between them.
        stacks = [[inside + tangent * t + axis * hang + Vector((0, 0, z)) for t in pair for z in (room["floor"], top)]
                  for pair in ((t0 - .3, t0 - 1.02), (t1 + .3, t1 + 1.02))]
        if not room.get("tende", True):
            print("DETTAGLI tende escluse per scelta", name, flush=True)
        elif existing:
            print("DETTAGLI tende già presenti", existing, flush=True)
        elif not all(clear_of_route(stack) for stack in stacks):
            print("DETTAGLI tende omesse: la camera passa davanti alla vetrata", name, flush=True)
        else:
            bottom = room["floor"] + .012
            cloth = bmesh.new()
            curtain(cloth, inside + tangent * (t0 - .3) + axis * hang, tangent, axis, .72, bottom, top, 1)
            curtain(cloth, inside + tangent * (t1 + .3) + axis * hang, -tangent, axis, .72, bottom, top, 2)
            made.append(link(scene, f"Tende in lino · {name}", cloth, material("Lino velato · tende", sheer)))
            rail = bmesh.new()
            centre.z = top + .005
            box(rail, centre, tangent, axis, (t1 - t0 + 1.0, .028, .03))
            made.append(link(scene, f"Binario tende · {name}", rail, material("Metallo brunito · binario", metal)))
        light = bpy.data.lights.new(f"Portale · {name}", "AREA")
        light.shape = "RECTANGLE"
        light.size, light.size_y = span + .1, top - room["floor"]
        light.cycles.is_portal = True
        portal = bpy.data.objects.new(light.name, light)
        middle = inside + tangent * ((t0 + t1) / 2) + axis * (depth - .03)
        middle.z = (room["floor"] + top) / 2
        portal.location = middle
        # Area lights face -Z: point it into the room, with the long side along the wall.
        portal.rotation_euler = (-axis).to_track_quat("-Z", "Z").to_euler()
        scene.collection.objects.link(portal)
        made.append(portal)
    print("DETTAGLI", name, {k: round(d, 2) for k, d in walls.items()},
          "vetrata", glazing and (glazing[1], round(glazing[0], 2)), [m.name for m in made], flush=True)
    return made
