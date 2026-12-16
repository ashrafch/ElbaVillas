"""Facade, camera flights and top views that join the plan explorer into one shot.

Called by piante_seccheto.py --volo once a home is surveyed and furnished. All
frames are 16:9 and share one vertical sensor of 22.5 mm, the gate of the
visit's facade stills, so every view fits the same box on the page:

- <home>-facciata-sera.png: the visit's facade pose at dusk, every room lit;
- <home>-<floor>-<light>-alto.png: the floor from 60 m straight above, cut
  1.25 m over the floor like the plan, the plan square in the middle 80 % of
  the height (the site lays the room outlines on that square);
- volo-<home>-<floor>/NNNN.png: the camera leaves the facade pose, what stands
  above the floor lifts off, and it comes down onto the top view;
- ritorno-<home>/NNNN.png: the end of the hero visit. From the last interior
  pose the camera flies out over the garden, turns back to the house and lands
  on the facade pose, while the afternoon turns into the dusk of the plans.
The facade band of each floor (the box of its rooms seen from the facade pose)
goes into piante.json for the hover highlight.
"""
import json
import math
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Matrix, Vector

SENSOR, FRAME = 22.5, (1920, 1080)
TOP, SPAN = 60., 1.25  # top view height over the floor; frame height = 1.25 plan squares


def perspective(scene, name, lens):
    data = bpy.data.cameras.new(name)
    data.sensor_fit, data.sensor_height, data.lens = "VERTICAL", SENSOR, lens
    data.clip_start, data.clip_end = .1, 1000
    cam = bpy.data.objects.new(name, data)
    cam.rotation_mode = "QUATERNION"
    scene.collection.objects.link(cam)
    return cam


def facade_camera(scene, pose):
    cam = perspective(scene, "Facciata", pose["focalLengthMm"])
    eye, aim = Vector(pose["cameraMeters"]), Vector(pose["targetMeters"])
    cam.location = eye
    cam.rotation_quaternion = (aim - eye).to_track_quat("-Z", "Y")
    return cam


def top_camera(scene, grid, angle, floor, cut):
    cam = perspective(scene, "Dall'alto", SENSOR * TOP / (grid.side * SPAN))
    cam.location = (grid.centre.x, grid.centre.y, floor + TOP)
    cam.rotation_quaternion = Euler((0, 0, angle)).to_quaternion()
    cam.data.clip_start, cam.data.clip_end = TOP - cut, TOP + 40
    return cam


def hull(points):
    pts = sorted(set(points))
    if len(pts) < 3:
        return pts
    def half(seq):
        out = []
        for p in seq:
            while len(out) > 1 and ((out[-1][0] - out[-2][0]) * (p[1] - out[-2][1])
                                    - (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0])) <= 0:
                out.pop()
            out.append(p)
        return out[:-1]
    return half(pts) + half(reversed(pts))


def band(scene, cam, grid, cells, low, high):
    """The box of a floor's rooms seen from the facade pose, 0-1 from the top left."""
    i0, i1 = min(c[0] for c in cells), max(c[0] for c in cells)
    j0, j1 = min(c[1] for c in cells), max(c[1] for c in cells)
    bpy.context.view_layer.update()
    pts = []
    for i in (i0 - .5, i1 + .5):
        for j in (j0 - .5, j1 + .5):
            for z in (low, high):
                uv = world_to_camera_view(scene, cam, grid.world(i, j, z))
                pts.append((round(uv.x, 4), round(1 - uv.y, 4)))
    return [list(p) for p in hull(pts)]


def smooth(a, b, t):
    t = min(1., max(0., (t - a) / (b - a)))
    return t * t * (3 - 2 * t)


def ease(t):
    return 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2


def tops(objects):
    """Objects whose parent does not move with them."""
    chosen = set(objects)
    return [ob for ob in objects if ob.parent not in chosen]


def fly(scene, start, end, lifted, floor, cut, folder, frames, render):
    """Bezier from the facade pose to the top view; lifted objects rise off the floor."""
    cam = perspective(scene, "Volo", start.data.lens)
    scene.camera = cam
    p0, p3 = start.location.copy(), Vector(end.location)
    toward = Vector((p0.x - p3.x, p0.y - p3.y, 0))
    p1 = p0.lerp(p3, .25) + Vector((0, 0, (p3.z - p0.z) * .35))
    p2 = p3 + toward * .3
    q0, q1 = start.rotation_quaternion, end.rotation_quaternion
    t0, t1 = (math.log(SENSOR / 2 / c.data.lens) for c in (start, end))
    movers = tops(lifted)
    base = {ob: ob.matrix_world.copy() for ob in movers}
    for ob in lifted:
        ob.hide_render = False
    folder.mkdir(parents=True, exist_ok=True)
    times = []
    for n in range(frames):
        t = n / (frames - 1)
        e = ease(t)
        cam.location = ((1 - e) ** 3 * p0 + 3 * (1 - e) ** 2 * e * p1 + 3 * (1 - e) * e * e * p2 + e ** 3 * p3)
        cam.rotation_quaternion = q0.slerp(q1, ease(min(1., t * 1.08)))
        cam.data.lens = SENSOR / 2 / math.exp(t0 + (t1 - t0) * e)
        # Close to the end the camera looks down: the walls are cut 1.25 m over the floor.
        cam.data.clip_start = max(.1, smooth(.72, 1., t) * (cam.location.z - (floor + cut)))
        rise = 70 * smooth(.06, .5, t) ** 2
        for ob in movers:
            ob.matrix_world = Matrix.Translation((0, 0, rise)) @ base[ob]
        for ob in lifted:
            ob.hide_render = t > .5
        times.append(render(scene, folder / f"{n + 1:04d}.png"))
        print("VOLO", folder.name, n + 1, "/", frames, times[-1], flush=True)
    for ob in movers:
        ob.matrix_world = base[ob]
    bpy.data.objects.remove(cam)
    return times


def ritorno(scene, pose, end, house, folder, frames, render, light):
    """Out of the last pose of the visit and round to the facade camera `end`.
    The camera keeps looking ahead until it is out, then swings round to the house."""
    eye, aim = Vector(pose["cameraMeters"]), Vector(pose["targetMeters"])
    cam = perspective(scene, "Ritorno", pose["focalLengthMm"])
    scene.camera = cam
    ahead = (aim - eye).normalized()
    back = end.rotation_quaternion @ Vector((0, 0, -1))
    flat = lambda v: Vector((v.x, v.y, 0)).normalized()
    p0, p3 = eye, end.location.copy()
    p1 = eye + flat(ahead) * 9 + Vector((0, 0, 2.5))
    p2 = p3 - flat(back) * 7 + Vector((0, 0, 1.5))
    curve = lambda u: (1 - u) ** 3 * p0 + 3 * (1 - u) ** 2 * u * p1 + 3 * (1 - u) * u * u * p2 + u ** 3 * p3
    yaw0, yaw1 = math.atan2(ahead.y, ahead.x), math.atan2(back.y, back.x)
    pitch0, pitch1 = math.asin(ahead.z), math.asin(back.z)
    turn = (yaw1 - yaw0 + math.pi) % (2 * math.pi) - math.pi
    # Swing the way that brings the house into view first, seen from halfway.
    other = turn - math.copysign(2 * math.pi, turn)
    middle = curve(.55)
    facing = lambda d: math.cos(yaw0 + d / 2 - math.atan2(house.y - middle.y, house.x - middle.x))
    turn = max((turn, other), key=facing)
    l0, l1 = (math.log(SENSOR / 2 / lens) for lens in (pose["focalLengthMm"], end.data.lens))
    folder.mkdir(parents=True, exist_ok=True)
    times = []
    for n in range(frames):
        t = n / (frames - 1)
        # Gentler than ease(): the camera keeps moving until it lands.
        u = t * t * (3 - 2 * t)
        cam.location = curve(u)
        s = smooth(.12, .82, t)
        yaw, pitch = yaw0 + turn * s, pitch0 + (pitch1 - pitch0) * s
        look = Vector((math.cos(pitch) * math.cos(yaw), math.cos(pitch) * math.sin(yaw), math.sin(pitch)))
        cam.rotation_quaternion = look.to_track_quat("-Z", "Y")
        cam.data.lens = SENSOR / 2 / math.exp(l0 + (l1 - l0) * smooth(.1, 1., u))
        light(smooth(.35, .95, t))  # dusk falls as the house comes into view
        times.append(render(scene, folder / f"{n + 1:04d}.png"))
        print("RITORNO", folder.name, n + 1, "/", frames, times[-1], flush=True)
    bpy.data.objects.remove(cam)
    return times


def frame(scene):
    scene.render.resolution_x, scene.render.resolution_y = FRAME


def pose_of(poses_dir, home, chapter):
    return json.loads((Path(poses_dir) / f"camere-{home}.json").read_text())["frames"][chapter]
