"""Proposed furniture for the rooms the studio's model leaves empty, for the plans.

The studio model furnishes only the D living room and bedroom and the E living
room. Every other room surveyed by rilievo_piante.py gets a purpose from its
floor and area, the same rule the site uses (lib/seccheto-plans.ts):
under 7 m² a bathroom, a large ground-floor room a kitchen with a dining table,
a large upper room a bedroom. Rooms with a stair or with furniture already in
them are left alone.

Pieces stand against walls the survey grid proves solid: a ray at 0.5 m and
1 m above the floor meets an opaque wall within 45 cm of the room's edge cell.
Doorways keep 80 cm free in front, each piece keeps its own use space free
(60–90 cm), visit camera poses keep 50 cm, and after each piece every doorway
must still reach every other through free floor. A piece that does not fit is
left out and logged.

Objects are named "Arredo proposto · <purpose> · <room>" so the plan renderer
reports the purpose, and the site marks it indicative. Nothing is saved into
the .blend: the furniture exists only in the plan renders.
"""
import math
from collections import deque

import bpy
from mathutils import Vector

from geometry import MeshBatch, material
from rilievo_piante import CELL

SIDES = ((-1, 0), (1, 0), (0, -1), (0, 1))
KEEP = ("battiscopa", "tende", "binario", "portale", "scala", "gradin", "ringhiera", "parapett",
        "solai", "solaio", "paviment", "muri", "aperture", "pianta")
PALETTE = {"Rovere": ("AC8762", .62), "Lino écru": ("E8DFCF", .86), "Tessuto oliva": ("82886A", .86),
           "Travertino": ("D5C7AF", .48), "Cotto": ("AD6547", .7), "Grafite": ("363D38", .55),
           "Ceramica": ("F1ECE3", .42), "Ottone": ("99723E", .3), "Salvia": ("747A55", .8),
           "Vetro nero": ("141615", .08), "Limone": ("D9B23C", .5), "Spugna": ("D8CBB8", .95)}


def cells_of(n, length):
    return max(1, math.ceil(length / CELL - 1e-6))


class Room:
    """Measured edges, doorways and free floor of one surveyed room."""

    def __init__(self, caster, grid, cells, floor, poses):
        self.grid, self.cells, self.floor = grid, set(cells), floor
        self.wall, self.doors = {}, set()
        for d in SIDES:
            direction = grid.u * d[0] + grid.v * d[1]
            for c in cells:
                if (c[0] + d[0], c[1] + d[1]) in self.cells:
                    continue
                hits = []
                for z in (.5, 1.):
                    reach = caster.wall(grid.world(*c, floor + z), direction, .45)
                    hits.append(None if reach is None else (reach, caster.glass[caster.face]))
                if all(h is not None and not h[1] for h in hits):
                    self.wall[(c, d)] = sum(h[0] for h in hits) / 2
                elif all(h is None for h in hits):
                    self.doors.add((c, d))
        self.blocked, self.used, self.reserved = set(), set(), set()
        for (c, d) in self.doors:  # 80 cm in front of a doorway, 40 cm to each side
            for k in range(4):
                for s in (-2, -1, 0, 1, 2):
                    t = (d[1], d[0])
                    self.blocked.add((c[0] - d[0] * k + t[0] * s, c[1] - d[1] * k + t[1] * s))
        for eye in poses:
            for c in self.cells:
                if (grid.world(*c, 0).xy - Vector(eye).xy).length < .5:
                    self.blocked.add(c)

    def connected(self, taken):
        doors = {c for c, _ in self.doors if c not in taken}
        if len(doors) < 2:
            return True
        free = self.cells - taken
        start = next(iter(doors))
        seen, queue = {start}, deque([start])
        while queue:
            i, j = queue.popleft()
            for n in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if n in free and n not in seen:
                    seen.add(n)
                    queue.append(n)
        return doors <= seen

    def against_wall(self, width, depth, front, prefer):
        """Best spot for a piece backed on a solid wall; None if nothing fits."""
        nw, nd, nf = cells_of(0, width), cells_of(0, depth), cells_of(0, front)
        best = None
        for (c, d), _ in self.wall.items():
            t = (abs(d[1]), abs(d[0]))
            back = [(c[0] + t[0] * s, c[1] + t[1] * s) for s in range(nw)]
            if not all((b, d) in self.wall for b in back):
                continue
            body = {(b[0] - d[0] * k, b[1] - d[1] * k) for b in back for k in range(nd)}
            clear = {(b[0] - d[0] * (nd + k), b[1] - d[1] * (nd + k)) for b in back for k in range(nf)}
            if not body <= self.cells or body & (self.blocked | self.used | self.reserved):
                continue
            if not clear <= self.cells or clear & self.used:
                continue
            if not self.connected(self.used | body):
                continue
            run = self.run(c, d, t)
            first = sum(1 for s in range(1, 30) if ((c[0] - t[0] * s, c[1] - t[1] * s), d) in self.wall)
            last = run - first - nw
            ends = min(first, last)
            if prefer == "any":
                score = 0
            elif prefer == "short":  # a narrow kitchen leaves its long side to the table
                score = run * 3 + ends
            else:
                score = -run * 3 + (ends if prefer == "corner" else abs(first - last))
            if best is None or score < best[0]:
                best = (score, back, d, body, clear)
        if best is None:
            return None
        _, back, d, body, clear = best
        self.used |= body
        self.reserved |= clear
        return self.frame(back, d)

    def run(self, c, d, t):
        n = 1
        for sign in (1, -1):
            s = 1
            while ((c[0] + t[0] * s * sign, c[1] + t[1] * s * sign), d) in self.wall:
                n, s = n + 1, s + 1
        return n

    def frame(self, back, d):
        """Origin at the middle of the piece's back on the wall face, x along the wall, y into the room."""
        g = self.grid
        wall = sum(self.wall[(b, d)] for b in back) / len(back)
        out = g.u * d[0] + g.v * d[1]
        mid = sum((g.world(*b, self.floor) for b in back), Vector()) / len(back)
        origin = mid + out * (wall - .005)
        along = Vector((-out.y, out.x, 0))
        return origin, along, -out

    def free_standing(self, width, depth, margin):
        """Centre-most spot for a piece with `margin` free on every side."""
        nw, nd, nm = cells_of(0, width), cells_of(0, depth), cells_of(0, margin)
        centre = sum((Vector(c) for c in self.cells), Vector((0, 0))) / len(self.cells)
        best = None
        for (i, j) in self.cells:
            for w, h in ((nw, nd), (nd, nw)):
                body = {(i + a, j + b) for a in range(w) for b in range(h)}
                ring = {(i + a, j + b) for a in range(-nm, w + nm) for b in range(-nm, h + nm)}
                if not ring <= self.cells or body & (self.blocked | self.used | self.reserved) or ring & self.used:
                    continue
                if not self.connected(self.used | body):
                    continue
                score = (Vector((i + (w - 1) / 2, j + (h - 1) / 2)) - centre).length
                if best is None or score < best[0]:
                    best = (score, body, (i + (w - 1) / 2, j + (h - 1) / 2), w != nw)
        if best is None:
            return None
        _, body, (ci, cj), turned = best
        self.used |= body
        g = self.grid
        a = -g.side / 2 + (ci + .5) * CELL
        b = -g.side / 2 + (cj + .5) * CELL
        origin = g.centre + g.u.xy * a + g.v.xy * b
        along = g.v if turned else g.u
        return Vector((origin.x, origin.y, self.floor)), along, Vector((-along.y, along.x, 0))


MATERIALS = {}


def materials():
    if not MATERIALS:
        MATERIALS.update({n: material("Arredo proposto " + n, h, r) for n, (h, r) in PALETTE.items()})
        glass = material("Arredo proposto vetro doccia", "E9F0EE", .03)
        bsdf = glass.node_tree.nodes.get("Principled BSDF")
        if bsdf and "Transmission Weight" in bsdf.inputs:
            bsdf.inputs["Transmission Weight"].default_value = 1.
        MATERIALS["Vetro"] = glass
    return MATERIALS


class Pieces:
    """Builds pieces in a wall frame: x along the wall, y into the room, z above the floor."""

    def __init__(self, name):
        self.batch = MeshBatch(name, materials())

    def use(self, origin, along, inward):
        self.origin, self.along, self.inward = origin, along, inward
        self.yaw = math.atan2(along.y, along.x)
        return self

    def at(self, x, y, z):
        p = self.origin + self.along * x + self.inward * y
        return p.x, p.y, self.origin.z + z

    def box(self, mat, x, y, z, w, d, h, r=0., turn=0.):
        self.batch.box(mat, *self.at(x, y, z), w, d, h, r, self.yaw + turn)

    def ball(self, mat, x, y, z, w, d, h):
        self.batch.ball(mat, *self.at(x, y, z), w, d, h, 16, 8)

    def disc(self, mat, x, y, z, radius, h=.006):
        self.batch.between(mat, Vector(self.at(x, y, z)), Vector(self.at(x, y, z + h)), radius, radius, 24)

    def create(self):
        return self.batch.create()


def bed(p, wide):
    """Double bed with headboard, linen, pillows, throw; nightstands if `wide`."""
    p.box("Lino écru", 0, .04, .55, 1.72, .08, .9, .02)
    p.box("Rovere", 0, 1.07, .16, 1.64, 2.06, .24, .03)
    p.box("Lino écru", 0, 1.08, .37, 1.58, 2.0, .2, .08)
    p.box("Lino écru", 0, 1.28, .49, 1.62, 1.56, .05, .1)
    p.box("Tessuto oliva", 0, 1.86, .53, 1.66, .5, .03, .02)
    for x in (-.4, .4):
        p.box("Lino écru", x, .34, .55, .66, .38, .12, .13)
    p.box("Spugna", 0, 1.5, .006, 2.4, 2.4, .012, .04)
    if wide:
        for x in (-1.12, 1.12):
            p.box("Rovere", x, .24, .27, .46, .4, .5, .02)
            p.disc("Ceramica", x + (.08 if x > 0 else -.08), .2, .52, .075, .26)
            p.disc("Lino écru", x + (.08 if x > 0 else -.08), .2, .7, .16, .02)


# Tall units stop just under the 1.25 m plan cut: a closed 2.3 m box would be cut
# open, its unlit inside reading black like the cut walls. Height is for the plan only.
TALL = 1.2


def wardrobe(p, width):
    p.box("Rovere", 0, .3, TALL / 2, width, .6, TALL, .01)
    for k in range(1, int(width / .5)):  # door joints seen from above
        p.box("Grafite", -width / 2 + k * width / int(width / .5), .3, TALL + .001, .008, .58, .002)


def kitchen(p, width):
    p.box("Grafite", 0, .3, .43, width, .6, .86, .005)
    p.box("Travertino", 0, .31, .885, width + .02, .64, .04, .01)
    p.box("Vetro nero", -width / 2 + .55, .3, .907, .48, .5, .006, .03)  # sink
    p.disc("Ottone", -width / 2 + .55, .08, .9, .012, .28)
    hob = width / 2 - .55
    p.box("Vetro nero", hob, .3, .907, .6, .52, .006, .02)
    for dx, dy, r in ((-.14, -.12, .09), (.14, -.12, .07), (-.14, .12, .07), (.14, .12, .09)):
        p.disc("Grafite", hob + dx, .3 + dy, .911, r, .002)
    p.disc("Ceramica", -width / 2 + 1.1, .25, .905, .13, .07)  # bowl of lemons
    for dx, dy in ((0, 0), (.05, .04), (-.05, .03), (.02, -.05)):
        p.ball("Limone", -width / 2 + 1.1 + dx, .25 + dy, .99, .07, .07, .07)


def pantry(p):
    p.box("Rovere", 0, .3, TALL / 2, .6, .6, TALL, .005)


def table(p, seats=6, length=1.6):
    """Oak table with chairs on the long sides, and at the ends for six; frame centred on the table."""
    p.box("Rovere", 0, 0, .735, length, .9, .04, .03)
    for x in (-length / 2 + .1, length / 2 - .1):
        for y in (-.36, .36):
            p.box("Rovere", x, y, .36, .05, .05, .72)
    pair = .45 if length >= 1.5 else .3
    for x in (-pair, pair):
        for side in (-1, 1):
            p.box("Rovere", x, side * .66, .45, .44, .44, .04, .03)
            p.box("Lino écru", x, side * .66, .48, .4, .4, .04, .05)
            p.box("Rovere", x, side * .87, .66, .42, .03, .42, .01)
    if seats == 6:
        for side in (-1, 1):
            p.box("Rovere", side * (length / 2 + .26), 0, .45, .44, .44, .04, .03)
            p.box("Tessuto oliva", side * (length / 2 + .26), 0, .48, .4, .4, .04, .05)
    p.disc("Ceramica", 0, 0, .755, .16, .05)
    for dx, dy in ((0, 0), (.06, .04), (-.05, .05), (.03, -.06), (-.06, -.03)):
        p.ball("Limone", dx, dy, .83, .075, .075, .075)


def shower(p, width, depth):
    p.box("Ceramica", 0, depth / 2, .025, width, depth, .05, .01)
    p.disc("Grafite", 0, depth / 2, .05, .05, .003)
    p.box("Vetro", 0, depth - .01, 1.0, width, .01, 2.0)
    p.box("Spugna", width / 2 - .12, .2, .052, .18, .18, .004)


def basin(p, width=.72):
    p.box("Rovere", 0, .23, .7, width - .02, .46, .3, .02)
    p.box("Ceramica", 0, .24, .865, width, .48, .03, .03)
    p.ball("Grafite", 0, .26, .88, width - .3, .3, .02)
    p.disc("Ottone", 0, .05, .88, .014, .2)


def toilet(p):
    p.box("Ceramica", 0, .09, .5, .38, .16, .32, .04)
    p.ball("Ceramica", 0, .42, .2, .36, .52, .4)
    p.box("Ceramica", 0, .44, .41, .37, .48, .03, .15)


def furnish(scene, caster, grid, rooms, floor, poses, home, floor_name):
    """Adds the proposed furniture to the empty rooms of one floor; returns the new objects."""
    made = []
    for n, room in enumerate(sorted(rooms, key=lambda r: (r["kind"] != "interno", -len(r["cells"])))):
        if room["kind"] != "interno":
            continue
        area = len(room["cells"]) * CELL * CELL
        label = f"{home}-{floor_name}-{n + 1:02d}"
        staged = set(room.get("contains", ())) & {"letto", "divano", "scala"}
        occupied = sorted(staged) or existing(scene, grid, room["cells"], floor)
        if occupied:
            print("ARREDO", label, round(area, 1), "già arredata:", occupied[:4], flush=True)
            continue
        purpose = "bagno" if area < 7 else ("cucina" if floor_name == "terra" else "camera")
        r = Room(caster, grid, room["cells"], floor, poses)
        plan = []

        def wall(name, width, depth, front, prefer, build):
            f = r.against_wall(width, depth, front, prefer)
            if f is not None:
                plan.append((name, f, build))
            return f is not None

        def first(options):
            return any(wall(*option) for option in options)

        def dining():
            for name, w, d, build in (("tavolo da 6", 2.6, 2.0, lambda q: table(q)),
                                      ("tavolo da 4", 1.6, 2.0, lambda q: table(q, 4)),
                                      ("tavolo da 4 compatto", 1.2, 1.8, lambda q: table(q, 4, 1.2))):
                f = r.free_standing(w, d, .2)
                if f is not None:
                    plan.append((name, f, build))
                    return

        if purpose == "camera":
            first([("letto con comodini", 2.6, 2.1, .6, "centre", lambda q: bed(q, True)),
                   ("letto", 1.75, 2.1, .6, "centre", lambda q: bed(q, False))])
            first([(f"armadio {w} m", w, .6, .8, "corner", lambda q, w=w: wardrobe(q, w)) for w in (2.0, 1.6, 1.2)])
            wanted = 2
        else:
            if purpose == "cucina":
                kitchens = lambda prefer: [(f"cucina {w} m", w, .62, .9, prefer, lambda q, w=w: kitchen(q, w))
                                           for w in (3.2, 2.8, 2.4, 2.0)]
                orders = [lambda: (first(kitchens("corner")), dining(), wall("dispensa", .6, .62, .9, "corner", pantry)),
                          lambda: (first(kitchens("short")), dining(), wall("dispensa", .6, .62, .9, "corner", pantry))]
                wanted = 3
            else:
                showers = [(f"doccia {w}×{d}", w, d, .6, "corner", lambda q, w=w, d=d: shower(q, w, d))
                           for w, d in (((.8, .8), (.8, 1.0)) if area < 4.8 else ((.9, 1.2), (.8, 1.0), (.8, .8)))]
                basins = [(f"lavabo {w}", w, .48, .7, "any", lambda q, w=w: basin(q, w)) for w in (.72, .5)]
                wc = [("WC", .4, .66, .6, "any", toilet)]
                orders = [lambda: (first(showers), first(wc), first(basins)),
                          lambda: (first(wc), first(basins), first(showers)),
                          lambda: (first(basins), first(wc), first(showers))]
                wanted = 3
            start, best = (set(r.used), set(r.reserved)), []
            for order in orders:
                r.used, r.reserved = set(start[0]), set(start[1])
                plan.clear()
                order()
                if len(plan) > len(best):
                    best = list(plan)
                if len(best) == wanted:
                    break
            plan[:] = best
        if plan:
            p = Pieces(f"Arredo proposto · {purpose} · {label}")
            for _, f, build in plan:
                build(p.use(*f))
            made.append(p.create())
        print("ARREDO", label, purpose, round(area, 1), "posati", [name for name, *_ in plan], flush=True)
    return made


def existing(scene, grid, cells, floor):
    """Names of furniture already standing in the room, larger than 0.25 m² in plan."""
    found = []
    for ob in scene.objects:
        if ob.type != "MESH" or ob.hide_render:
            continue
        names = (ob.name + " " + (ob.parent.name if ob.parent else "")).lower()
        if any(k in names for k in KEEP) or names.startswith("arredo proposto"):
            continue
        pts = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
        lo, hi = min(p.z for p in pts), max(p.z for p in pts)
        if lo < floor - .05 or lo > floor + 1.0 or hi > floor + 2.6:
            continue
        mid = sum(pts, Vector()) / 8
        span = (max(p.x for p in pts) - min(p.x for p in pts)) * (max(p.y for p in pts) - min(p.y for p in pts))
        if span > .25 and grid.cell(mid) in cells:
            found.append(ob.name)
    return found
