"""Survey of the rooms of one floor from the studio's walls, for the plan explorer.

The scene has walls, slabs and openings but no room names. On a 20 cm grid
aligned with the walls, a cell is indoors when an interior floor slab lies at
the floor level and a slab covers it. Two neighbouring cells belong to the same home when a ray
1 m above the floor passes between them (doors are open, glass and walls stop
it), and to the same room when a ray 2.35 m above the floor passes too: there
door heads close the doorways. Terraces are covered or open cells at the floor
level reached from a visit pose outside.
"""
import math
from collections import deque

from mathutils import Vector
from mathutils.bvhtree import BVHTree

from dettagli_interni import architecture, frame, opening

CELL = .2
LINTEL = 2.35
WAIST = 1.0


def wall_angle(scene, graph, room):
    """Tilt of the walls from the world axes, between -45 and 45 degrees."""
    _, u, _, _ = frame(scene, graph, room)
    angle = math.atan2(u.y, u.x)
    return (angle + math.pi / 4) % (math.pi / 2) - math.pi / 4


def glazing(mat):
    if not mat:
        return False
    name = mat.name.lower()
    if any(k in name for k in ("vetro", "glass", "cristall", "vetrat")):
        return True
    bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.use_nodes and mat.node_tree else None
    weight = bsdf.inputs.get("Transmission Weight") if bsdf else None
    return bool(weight and weight.default_value > .5) or mat.diffuse_color[3] < .6


class Caster:
    """Ray tests against the meshes near one home only: the full scene is too slow."""

    def __init__(self, scene, graph, centre, reach):
        verts, polys, self.owner, self.glass = [], [], [], []
        for ob in scene.objects:
            if ob.type != "MESH" or ob.hide_render:
                continue
            pts = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
            mid = sum(pts, Vector()) / 8
            if (mid.xy - Vector(centre)).length > reach:
                continue
            evaluated = ob.evaluated_get(graph)
            mesh = evaluated.to_mesh()
            base = len(verts)
            verts.extend(ob.matrix_world @ v.co for v in mesh.vertices)
            clear = [glazing(slot.material) for slot in ob.material_slots] or [False]
            for poly in mesh.polygons:
                polys.append([base + i for i in poly.vertices])
                self.owner.append(ob)
                self.glass.append(clear[min(poly.material_index, len(clear) - 1)])
            evaluated.to_mesh_clear()
        self.tree = BVHTree.FromPolygons(verts, polys, all_triangles=False)

    def ray(self, origin, direction, distance):
        where, normal, index, _ = self.tree.ray_cast(origin, direction, distance)
        self.face = index
        return where is not None, where, normal, self.owner[index] if index is not None else None

    def wall(self, origin, direction, reach):
        """First wall or pane, passing through furniture and the leaves of doors."""
        start, travelled = Vector(origin), 0.
        while travelled < reach:
            hit, where, _, ob = self.ray(start, direction, reach - travelled)
            if not hit:
                return None
            travelled += (where - start).length
            if architecture(ob) and (not opening(ob) or self.glass[self.face]):
                return travelled
            start = where + direction * .002
        return None


class Grid:
    def __init__(self, centre, side, angle):
        self.centre, self.side = Vector(centre), side
        self.u = Vector((math.cos(angle), math.sin(angle), 0))
        self.v = Vector((-self.u.y, self.u.x, 0))
        self.n = int(side / CELL)

    def world(self, i, j, z):
        a = -self.side / 2 + (i + .5) * CELL
        b = -self.side / 2 + (j + .5) * CELL
        p = self.centre + self.u.xy * a + self.v.xy * b
        return Vector((p.x, p.y, z))

    def cell(self, point):
        d = Vector(point).xy - self.centre
        return (int((d.dot(self.u.xy) + self.side / 2) / CELL),
                int((d.dot(self.v.xy) + self.side / 2) / CELL))

    def image(self, i, j):
        """Cell corner in plan image units, 0-1 from the top left."""
        return i / self.n, 1 - (j + 1) / self.n


def slab(caster, origin):
    """First floor slab below `origin`, passing through furniture and rugs."""
    start = Vector(origin)
    for _ in range(12):
        hit, where, _, ob = caster.ray(start, Vector((0, 0, -1)), 1.6)
        if not hit:
            return None, ""
        names = (ob.name + " " + (ob.parent.name if ob.parent else "")).lower()
        if any(k in names for k in ("solai", "solaio", "paviment")):
            return where, names
        start = where + Vector((0, 0, -.002))
    return None, ""


def ground(caster, grid, floor):
    """Cells with a floor slab at this level: interior slabs under a cover are rooms.

    The export names the slab under the rooms `solai_interni`; porches stand on
    `solai_lastrico`, balconies on `solai_balconi`, so a covered porch stays out
    of the home even though it is roofed and its sliding doors are open.
    """
    indoor, outdoor = set(), set()
    for i in range(grid.n):
        for j in range(grid.n):
            probe = grid.world(i, j, floor + .9)
            where, names = slab(caster, probe)
            if where is None or abs(where.z - floor) > .3:
                continue
            up, *_ = caster.ray(probe, Vector((0, 0, 1)), 7.)
            (indoor if up and "interni" in names else outdoor).add((i, j))
    return indoor, outdoor


def open_between(caster, grid, a, b, z):
    start = grid.world(*a, z)
    step = grid.world(*b, z) - start
    return caster.wall(start, step.normalized(), step.length) is None


def flood(caster, grid, cells, seed, z, limit=None):
    if seed not in cells:
        return set()
    reached, queue = {seed}, deque([seed])
    while queue:
        i, j = queue.popleft()
        for n in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if n in cells and n not in reached and (limit is None or n in limit) \
                    and open_between(caster, grid, (i, j), n, z):
                reached.add(n)
                queue.append(n)
    return reached


def rooms(caster, grid, home, floor):
    found, left = [], set(home)
    while left:
        seed = min(left)
        room = flood(caster, grid, home, seed, floor + LINTEL, limit=left)
        left -= room
        span = min(max(i for i, _ in room) - min(i for i, _ in room), max(j for _, j in room) - min(j for _, j in room))
        if len(room) * CELL * CELL >= 2. and span * CELL >= .8:
            found.append(room)
    return found


def outline(grid, cells):
    """SVG path in plan image units (0-1000) of the union of row runs."""
    rows = {}
    for i, j in cells:
        rows.setdefault(j, []).append(i)
    parts = []
    for j, columns in rows.items():
        columns.sort()
        start = prev = columns[0]
        for i in columns[1:] + [None]:
            if i is not None and i == prev + 1:
                prev = i
                continue
            x, y = grid.image(start, j)
            w = (prev - start + 1) / grid.n
            parts.append(f"M{x*1000:.1f} {y*1000:.1f}h{w*1000:.1f}v{1000/grid.n:.1f}h{-w*1000:.1f}z")
            if i is not None:
                start = prev = i
    return "".join(parts)


def centroid(grid, cells):
    """Interior cell nearest the mean, so the label never lands on a wall."""
    mi = sum(c[0] for c in cells) / len(cells)
    mj = sum(c[1] for c in cells) / len(cells)
    best = min(cells, key=lambda c: (c[0] - mi) ** 2 + (c[1] - mj) ** 2)
    x, y = grid.image(*best)
    return round(x + .5 / grid.n, 4), round(y + .5 / grid.n, 4)


def survey(caster, grid, floor, inside, outside):
    """Rooms of the home reached from `inside`, terraces reached from `outside`."""
    indoor, outdoor = ground(caster, grid, floor)
    home = flood(caster, grid, indoor, grid.cell(inside), floor + WAIST)
    result = [{"cells": room, "kind": "interno"} for room in rooms(caster, grid, home, floor)]
    outdoors, taken = outdoor | (indoor - home), set()
    for point in outside:
        if grid.cell(point) in taken:
            continue
        terrace = flood(caster, grid, outdoors, grid.cell(point), floor + WAIST)
        # Porches run on in front of the neighbours: keep the stretch before this home.
        if home:
            left, right = min(i for i, _ in home) - 2, max(i for i, _ in home) + 2
            terrace = {(i, j) for i, j in terrace if left <= i <= right}
        if 1.5 <= len(terrace) * CELL * CELL <= 70:
            result.append({"cells": terrace, "kind": "terrazzo"})
            taken |= terrace
    return result
