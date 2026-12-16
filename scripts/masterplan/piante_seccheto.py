"""Furnished floor plans of the D and E homes, seen from above, for the plan explorer.

An orthographic camera looks straight down on one home, turned with its walls.
Its clip start cuts the walls 1.25 m above the floor, like an architect's plan;
whatever starts above the cut (upper slab, upper floor, roofs, canopies) leaves
the render, so the sun reaches the rooms. The scene keeps the photographic pass
of realismo_seccheto.py and the room details of dettagli_interni.py; rooms the
studio left empty get the proposed furniture of arredo_stanze.py
(--senza-arredo leaves them empty).

Two lights per floor: "giorno" keeps the studio's afternoon sun; "sera" lowers
and warms the sun, darkens the sky and lights each surveyed room with downlights.

Writes assets/seccheto-piante/<home>-<floor>-<light>.png (square, orthographic) and piante.json: the
frame of every plan, the rooms surveyed by rilievo_piante.py (outline, area,
contents) and the visit poses on that floor with their heading.

With --volo it renders instead the journey of the site (volo_piante.py): the
facade at sunset, each floor from straight above, and the camera flight between
them; the survey and the furniture are the same.
"""
import argparse
import json
import math
import sys
import time
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
from photograph_seccheto import ROOT, style
from seccheto_route_look import route_look
from dettagli_interni import ROOMS, ROUTE, detail
from realismo_seccheto import POSES, photographic
from rilievo_piante import CELL, Caster, Grid, centroid, outline, survey, wall_angle
from arredo_stanze import furnish
import volo_piante as volo

OUT = ROOT / "assets/seccheto-piante"
HOMES = {
    "D": {"centre": (-13.9, -30.6), "floors": {"terra": 5.45, "primo": 8.65}},
    "E": {"centre": (20.0, -29.2), "floors": {"terra": 4.95, "primo": 8.15}},
}
INSIDE = {"terra": "soggiorno", "primo": "piano"}
CUT, HEIGHT, MARGIN, CHAPTER = 1.25, 60., 3.0, 72
# Object name keys that tell what a room is for.
CONTENTS = {"letto": ("letto",), "divano": ("divano", "soggiorno"), "tavolo": ("tavolo",),
            "scala": ("vano_scala", "scala interna", "gradin"),
            # Furniture proposed by arredo_stanze.py: the site marks these purposes indicative.
            "cucina": ("arredo proposto · cucina",), "bagno": ("arredo proposto · bagno",),
            "camera": ("arredo proposto · camera",)}


def poses(home):
    frames = json.loads((POSES / f"camere-{home}.json").read_text())["frames"]
    return [(c, frames[c * CHAPTER]) for c in range(1, len(frames) // CHAPTER + 1)]


def on_floor(pose, floor):
    return floor < pose["cameraMeters"][2] - 1.2 < floor + 2.


def contents(scene, grid, cells, floor):
    found = set()
    for ob in scene.objects:
        if ob.type != "MESH":
            continue
        names = (ob.name + " " + (ob.parent.name if ob.parent else "")).lower()
        kinds = [k for k, keys in CONTENTS.items() if any(key in names for key in keys)]
        if not kinds:
            continue
        pts = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
        mid = sum(pts, Vector()) / 8
        if floor - .2 < mid.z < floor + 2.2 and grid.cell(mid) in cells:
            found.update(kinds)
    return sorted(found)


def sub_grid(big, cells, angle):
    """Square frame around the home with a margin, aligned with the survey cells."""
    i0 = min(i for i, _ in cells); i1 = max(i for i, _ in cells)
    j0 = min(j for _, j in cells); j1 = max(j for _, j in cells)
    pad = int(MARGIN / CELL)
    n = max(i1 - i0, j1 - j0) + 1 + 2 * pad
    i0 -= pad + (n - 2 * pad - (i1 - i0 + 1)) // 2
    j0 -= pad + (n - 2 * pad - (j1 - j0 + 1)) // 2
    corner = big.centre + big.u.xy * (-big.side / 2 + i0 * CELL) + big.v.xy * (-big.side / 2 + j0 * CELL)
    centre = corner + (big.u.xy + big.v.xy) * (n * CELL / 2)
    return Grid(tuple(centre), n * CELL, angle), (i0, j0)


def evening(scene):
    for ob in scene.objects:
        if ob.type == "LIGHT" and ob.data.type == "SUN":
            ob.data.energy *= .015
            ob.data.color = (1., .5, .3)
    if scene.world and scene.world.use_nodes:
        for node in scene.world.node_tree.nodes:
            if node.bl_idname == "ShaderNodeBackground":
                node.inputs["Strength"].default_value *= .04


def downlights(scene, grid, rooms, floor):
    """Warm downlights about 1.8 m apart in every room, 2.7 m above the floor."""
    data = bpy.data.lights.new("Faretto della pianta", "SPOT")
    data.energy, data.shadow_soft_size, data.color = 90, .05, (1., .7, .42)
    data.spot_size, data.spot_blend = math.radians(110), .7
    lamps = []
    for room in rooms:
        if room["kind"] != "interno":
            continue
        step = max(1, int(1.8 / CELL))
        spots = [(i, j) for (i, j) in room["cells"] if not (i % step or j % step)
                 and all((i + di, j + dj) in room["cells"] for di in (-2, 2) for dj in (-2, 2))]
        if not spots:  # a narrow bathroom misses the 1.8 m grid: one lamp in its middle
            mid = sum((Vector(c) for c in room["cells"]), Vector((0, 0))) / len(room["cells"])
            spots = [min(room["cells"], key=lambda c: (Vector(c) - mid).length)]
        for (i, j) in spots:
            lamp = bpy.data.objects.new(data.name, data)
            lamp.location = grid.world(i, j, floor + 2.7)
            scene.collection.objects.link(lamp)
            lamp.hide_render = True
            lamps.append(lamp)
    return lamps


def lift_above(scene, top, centre, reach):
    hidden = []
    for ob in scene.objects:
        if ob.type not in {"MESH", "CURVE"} or ob.hide_render:
            continue
        pts = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
        mid = sum(pts, Vector()) / 8
        if min(p.z for p in pts) > top and (mid.xy - Vector(centre)).length < reach:
            ob.hide_render = True
            hidden.append(ob)
    return hidden


def camera(scene, grid, angle, floor):
    data = bpy.data.cameras.new("Pianta")
    data.type, data.ortho_scale = "ORTHO", grid.side
    data.clip_start, data.clip_end = HEIGHT - (floor + CUT), HEIGHT - floor + 30
    cam = bpy.data.objects.new("Pianta", data)
    cam.location = (grid.centre.x, grid.centre.y, HEIGHT)
    cam.rotation_euler = (0, 0, angle)  # looking down, walls square to the frame
    scene.collection.objects.link(cam)
    scene.camera = cam
    bpy.context.view_layer.update()  # world_to_camera_view reads matrix_world
    return cam


def dusk(scene):
    """Sunset for the journey: a low warm sun from the west rakes the facade and the
    sky keeps a quarter of its light. Returns what puts the afternoon back."""
    suns = [(ob, ob.data.energy, tuple(ob.data.color), ob.rotation_euler.copy()) for ob in scene.objects
            if ob.type == "LIGHT" and ob.data.type == "SUN"]
    backgrounds = [(n, n.inputs["Strength"].default_value) for n in scene.world.node_tree.nodes
                   if n.bl_idname == "ShaderNodeBackground"] if scene.world else []
    # From west-south-west, 10° up: it grazes the south-facing facades from the left.
    low = Vector((.85, .5, -.18)).normalized()
    for ob, energy, _, _ in suns:
        ob.data.energy, ob.data.color = energy * .4, (1., .52, .27)
        ob.rotation_euler = low.to_track_quat("-Z", "Y").to_euler()
    for node, strength in backgrounds:
        node.inputs["Strength"].default_value = strength * .4
    # The sky model sets its sun 2° over the horizon, behind the camera on the left: a pink dusk.
    skies = [(n, n.sun_elevation, n.sun_rotation) for n in scene.world.node_tree.nodes
             if n.bl_idname == "ShaderNodeTexSky"] if scene.world else []
    for node, _, _ in skies:
        node.sun_elevation, node.sun_rotation = math.radians(2), math.atan2(-low.x, -low.y)

    def back():
        for node, elevation, turn in skies:
            node.sun_elevation, node.sun_rotation = elevation, turn
        for ob, energy, colour, turn in suns:
            ob.data.energy, ob.data.color, ob.rotation_euler = energy, colour, turn
        for node, strength in backgrounds:
            node.inputs["Strength"].default_value = strength
    return back


def twilight(scene, lamps):
    """The afternoon of the visit (0) turning into the dusk of dusk() (1), lamps and
    lit windows fading in. Returns the setter and what puts the afternoon back."""
    suns = [(ob, ob.data.energy, Vector(ob.data.color), ob.rotation_euler.to_quaternion()) for ob in scene.objects
            if ob.type == "LIGHT" and ob.data.type == "SUN"]
    nodes = scene.world.node_tree.nodes if scene.world else []
    backgrounds = [(n, n.inputs["Strength"].default_value) for n in nodes if n.bl_idname == "ShaderNodeBackground"]
    skies = [(n, n.sun_elevation, n.sun_rotation) for n in nodes if n.bl_idname == "ShaderNodeTexSky"]
    glass = [(m.node_tree.nodes["Principled BSDF"], m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value)
             for m in bpy.data.materials if m.use_nodes and "vetro chiaro" in m.name.lower()
             and m.node_tree.nodes.get("Principled BSDF")]
    powers = {lamp.data: lamp.data.energy for lamp in lamps}
    low = Vector((.85, .5, -.18)).normalized()
    setting, warm = low.to_track_quat("-Z", "Y"), Vector((1., .52, .27))

    def at(t):
        for ob, energy, colour, turn in suns:
            ob.data.energy, ob.data.color = energy * (1 - .6 * t), colour.lerp(warm, t)
            ob.rotation_euler = turn.slerp(setting, t).to_euler()
        for node, strength in backgrounds:
            node.inputs["Strength"].default_value = strength * (1 - .6 * t)
        for node, elevation, turn in skies:
            to = math.atan2(-low.x, -low.y)
            node.sun_elevation = elevation + (math.radians(2) - elevation) * t
            node.sun_rotation = turn + ((to - turn + math.pi) % (2 * math.pi) - math.pi) * t
        for shader, strength in glass:
            shader.inputs["Emission Strength"].default_value = strength * t
        for data, power in powers.items():
            data.energy = power * t

    def back():
        at(0)
        for shader, strength in glass:
            shader.inputs["Emission Strength"].default_value = strength
        for data, power in powers.items():
            data.energy = power
    return at, back


def clear_glass():
    """The studio's presentation glass is an opaque grey panel: make it glass, so the
    lit rooms show through the windows at sunset."""
    for mat in bpy.data.materials:
        shader = mat.node_tree.nodes.get("Principled BSDF") if mat.use_nodes else None
        if shader and "vetro chiaro" in mat.name.lower():
            shader.inputs["Base Color"].default_value = (1, 1, 1, 1)
            shader.inputs["Transmission Weight"].default_value = 1.
            shader.inputs["Roughness"].default_value = .04
            shader.inputs["Alpha"].default_value = 1.
            # Every house of the row lit from inside, as at dusk in the reference.
            shader.inputs["Emission Color"].default_value = (1., .62, .34, 1)
            shader.inputs["Emission Strength"].default_value = 4.


def glow(scene, grid, rooms, floor):
    """A warm lamp in the middle of every room, so the windows light up from outside."""
    data = bpy.data.lights.new("Luce della stanza", "POINT")
    data.energy, data.shadow_soft_size, data.color = 160, .4, (1., .66, .38)
    lamps = []
    for room in rooms:
        if room["kind"] != "interno":
            continue
        mid = sum((Vector(c) for c in room["cells"]), Vector((0, 0))) / len(room["cells"])
        i, j = min(room["cells"], key=lambda c: (Vector(c) - mid).length)
        lamp = bpy.data.objects.new(data.name, data)
        lamp.location = grid.world(i, j, floor + 1.9)
        scene.collection.objects.link(lamp)
        lamps.append(lamp)
    return lamps


def voli(scene, args, home, spec, grid, angle, per_floor, index, folder, sky):
    """Dusk facade, top view of each floor and the flight between them (volo_piante.py)."""
    volo.frame(scene)
    clear_glass()
    levels = list(spec["floors"].items())
    pose_front = json.loads((POSES / f"camere-{home}.json").read_text())["frames"][CHAPTER]
    front = volo.facade_camera(scene, pose_front)
    for n, (name, floor) in enumerate(levels):
        high = levels[n + 1][1] if n + 1 < len(levels) else floor + 3.
        cells = set().union(*(r["cells"] for r in per_floor[name] if r["kind"] == "interno"))
        index[f"{home}-{name}"]["facade"] = volo.band(scene, front, grid, cells, floor, high)
    (folder / "piante.json").write_text(json.dumps(index, indent=1))
    lamps = {name: downlights(scene, grid, per_floor[name], floor) + glow(scene, grid, per_floor[name], floor)
             for name, floor in levels}
    every = [lamp for group in lamps.values() for lamp in group]

    def shoot(cam, target, light, shown):
        back = dusk(scene) if light == "sera" else (lambda: None)
        for lamp in every:
            lamp.hide_render = light != "sera" or lamp not in shown
        scene.view_settings.exposure = sky + (args.day_exposure if light == "giorno" else args.dusk_exposure)
        scene.camera = cam
        seconds = render(scene, target)
        back()
        return seconds

    if "facciata" in args.volo:
        print("FACCIATA", home, shoot(front, folder / f"{home}-facciata-sera.png", "sera", every), flush=True)
    if "ritorno" in args.volo:
        last = json.loads((POSES / f"camere-{home}.json").read_text())["frames"][-1]
        ramp, back = twilight(scene, every)
        for lamp in every:
            lamp.hide_render = False

        def light(t):
            ramp(t)
            scene.view_settings.exposure = sky + args.day_exposure + (args.dusk_exposure - args.day_exposure) * t
        scene.render.resolution_percentage = args.volo_scale
        samples, scene.cycles.samples = scene.cycles.samples, args.volo_samples
        house = sum((Vector(f["targetMeters"]) for f in (last, pose_front)), Vector()) / 2
        times = volo.ritorno(scene, last, front, house, folder / f"ritorno-{home}", args.ritorno_frames, render, light)
        print("RITORNO fatto", home, sum(times), flush=True)
        scene.render.resolution_percentage, scene.cycles.samples = 100, samples
        back()
    for n, (name, floor) in enumerate(levels):
        key = f"{home}-{name}"
        upper = [lamp for later, _ in levels[n + 1:] for lamp in lamps[later]]
        lifted = lift_above(scene, floor + CUT, grid.centre, grid.side * 1.2) + upper
        top = volo.top_camera(scene, grid, angle, floor, CUT)
        if "alto" in args.volo:
            for light in args.lights:
                print("ALTO", key, light, shoot(top, folder / f"{key}-{light}-alto.png", light, lamps[name]), flush=True)
        if "volo" in args.volo:
            back = dusk(scene)
            for lamp in every:
                lamp.hide_render = False
            scene.view_settings.exposure = sky + args.dusk_exposure
            scene.render.resolution_percentage = args.volo_scale
            samples, scene.cycles.samples = scene.cycles.samples, args.volo_samples
            times = volo.fly(scene, front, top, lifted, floor, CUT, folder / f"volo-{key}", args.frames, render)
            print("VOLO fatto", key, sum(times), flush=True)
            scene.render.resolution_percentage, scene.cycles.samples = 100, samples
            back()
        for ob in lifted:
            ob.hide_render = ob.type == "LIGHT"
        bpy.data.objects.remove(top)
    for lamp in every:
        bpy.data.objects.remove(lamp)
    bpy.data.objects.remove(front)


def render(scene, target):
    start = time.monotonic()
    scene.render.filepath = str(target.with_suffix(".tmp.png"))
    bpy.ops.render.render(write_still=True)
    target.with_suffix(".tmp.png").replace(target)
    return round(time.monotonic() - start, 1)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--homes", nargs="+", choices=sorted(HOMES), default=sorted(HOMES))
    parser.add_argument("--lights", nargs="+", choices=("giorno", "sera"), default=("giorno", "sera"))
    parser.add_argument("--size", type=int, default=2048)
    parser.add_argument("--samples", type=int, default=64)
    parser.add_argument("--day-exposure", type=float, default=.55)
    parser.add_argument("--out", default="")
    parser.add_argument("--survey-only", action="store_true")
    parser.add_argument("--volo", nargs="*", choices=("facciata", "alto", "volo", "ritorno"),
                        help="dusk facade, top views and flights instead of the plans (the first three if empty);"
                             " ritorno: from the end of the visit back to the dusk facade")
    parser.add_argument("--ritorno-frames", type=int, default=72)
    parser.add_argument("--frames", type=int, default=48)
    parser.add_argument("--dusk-exposure", type=float, default=.7)
    parser.add_argument("--volo-scale", type=int, default=67, help="flight frames, percent of 1920 x 1080")
    parser.add_argument("--volo-samples", type=int, default=20)
    parser.add_argument("--senza-arredo", dest="arredo", action="store_false",
                        help="render only the studio's furniture")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    if args.volo == []:
        args.volo = ["facciata", "alto", "volo"]
    scene = bpy.context.scene
    style(scene)
    route_look(scene)
    photographic(scene, .2)
    for kind in "DE":
        ROUTE.extend(f["cameraMeters"] for f in json.loads((POSES / f"camere-{kind}.json").read_text())["frames"])
    for room in sorted(ROOMS):
        detail(scene, room)
    graph = bpy.context.evaluated_depsgraph_get()
    scene.render.engine, scene.cycles.device = "CYCLES", "CPU"
    scene.cycles.samples, scene.cycles.use_denoising = args.samples, True
    scene.render.resolution_x = scene.render.resolution_y = args.size
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format, scene.render.image_settings.color_mode = "PNG", "RGB"
    folder = OUT / args.out if args.out else OUT
    folder.mkdir(parents=True, exist_ok=True)
    index_file = folder / "piante.json"
    index = json.loads(index_file.read_text()) if index_file.exists() else {}
    sky = scene.view_settings.exposure
    for home in args.homes:
        spec = HOMES[home]
        angle = wall_angle(scene, graph, ROOMS[f"soggiorno-{home}"])
        big = Grid(spec["centre"], 24., angle)
        started = time.monotonic()
        caster = Caster(scene, graph, spec["centre"], 24.)
        print("RILIEVO indice", len(caster.owner), "facce", round(time.monotonic() - started, 1), "s", flush=True)
        surveyed = {}
        for name, floor in spec["floors"].items():
            inside = Vector(ROOMS[f"{INSIDE[name]}-{home}"]["inside"])
            outside = [Vector(p["cameraMeters"][:2]) for _, p in poses(home) if on_floor(p, floor)]
            surveyed[name] = survey(caster, big, floor, inside, outside)
            print("RILIEVO", home, name, [(r["kind"], round(len(r["cells"]) * CELL * CELL, 1))
                                          for r in surveyed[name]], flush=True)
        # Frame the rooms only: the D porch runs on into the garden and would
        # shrink the home to a fifth of the picture. Terraces are cut at the frame.
        everything = set().union(*(r["cells"] for rs in surveyed.values() for r in rs if r["kind"] == "interno"))
        grid, (i0, j0) = sub_grid(big, everything, angle)
        per_floor = {}
        for name, floor in spec["floors"].items():
            rooms = [{**r, "cells": {(i - i0, j - j0) for i, j in r["cells"]
                                     if 0 <= i - i0 < grid.n and 0 <= j - j0 < grid.n}} for r in surveyed[name]]
            rooms = [r for r in rooms if len(r["cells"]) * CELL * CELL >= 1.5]
            if args.arredo:
                route = json.loads((POSES / f"camere-{home}.json").read_text())["frames"]
                eyes = [f["cameraMeters"] for f in route if on_floor(f, floor)]
                for r in rooms:  # the studio's own furniture and stairs stay as they are
                    r["contains"] = contents(scene, grid, r["cells"], floor)
                furnish(scene, caster, grid, rooms, floor, eyes, home, name)
            cam = camera(scene, grid, angle, floor)
            key = f"{home}-{name}"
            spots = []
            for chapter, pose in poses(home):
                eye, aim = Vector(pose["cameraMeters"]), Vector(pose["targetMeters"])
                uv = world_to_camera_view(scene, cam, eye)
                # A pose just past the frame (the D loggia) is pinned to its edge.
                if on_floor(pose, floor) and -.15 <= uv.x <= 1.15 and -.15 <= uv.y <= 1.15:
                    look = aim - eye
                    ahead = Vector((look.x, look.y, 0))
                    # The room a pose shows is the one 1.6 m ahead of the lens:
                    # the D bedroom is framed from the loggia door.
                    focus = eye + ahead.normalized() * 1.6 if ahead.length > 1e-6 else eye
                    spots.append({"chapter": chapter, "x": round(min(.97, max(.03, uv.x)), 4),
                                  "y": round(min(.97, max(.03, 1 - uv.y)), 4),
                                  "heading": round(math.degrees(math.atan2(look.x, look.y) + angle) % 360, 1),
                                  "cell": grid.cell(eye), "focus": grid.cell(focus)})
            for s in spots:
                shown = any(tuple(s["focus"]) in r["cells"] for r in rooms)
                s["cell"] = s["focus"] if shown else s["cell"]
            entries = []
            for n, r in enumerate(sorted(rooms, key=lambda r: (r["kind"] != "interno", -len(r["cells"])))):
                x, y = centroid(grid, r["cells"])
                entries.append({"id": f"{key}-{n + 1:02d}", "kind": r["kind"],
                                "area": round(len(r["cells"]) * CELL * CELL, 1),
                                "label": [x, y], "outline": outline(grid, r["cells"]),
                                "contains": contents(scene, grid, r["cells"], floor),
                                "chapters": [s["chapter"] for s in spots if tuple(s["cell"]) in r["cells"]]})
            for s in spots:
                s.pop("cell"), s.pop("focus")
            index[key] = {"home": home, "floor": name, "level": floor, "cut": CUT, "size": args.size,
                          "centre": [round(v, 3) for v in grid.centre], "side": round(grid.side, 2),
                          "angle": round(math.degrees(angle), 2), "rooms": entries, "spots": spots}
            index_file.write_text(json.dumps(index, indent=1))
            per_floor[name] = rooms
            if args.survey_only or args.volo:
                bpy.data.objects.remove(cam)
                continue
            lamps = downlights(scene, grid, rooms, floor)
            hidden = lift_above(scene, floor + CUT, grid.centre, grid.side * 1.2)
            for light in args.lights:
                suns = [(ob, ob.data.energy, tuple(ob.data.color)) for ob in scene.objects
                        if ob.type == "LIGHT" and ob.data.type == "SUN"]
                backgrounds = [(n, n.inputs["Strength"].default_value) for n in scene.world.node_tree.nodes
                               if n.bl_idname == "ShaderNodeBackground"] if scene.world else []
                if light == "sera":
                    evening(scene)
                for lamp in lamps:
                    lamp.hide_render = light != "sera"
                scene.view_settings.exposure = sky + (args.day_exposure if light == "giorno" else 1.)
                seconds = render(scene, folder / f"{key}-{light}.png")
                print("PIANTA", key, light, seconds, "faretti", len(lamps), flush=True)
                for ob, energy, colour in suns:
                    ob.data.energy, ob.data.color = energy, colour
                for node, strength in backgrounds:
                    node.inputs["Strength"].default_value = strength
            for ob in hidden:
                ob.hide_render = False
            for lamp in lamps:
                bpy.data.objects.remove(lamp)
            bpy.data.objects.remove(cam)
        if args.volo:
            voli(scene, args, home, spec, grid, angle, per_floor, index, folder, sky)


if __name__ == "__main__":
    main()
