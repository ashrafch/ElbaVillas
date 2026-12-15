"""One Cycles negative per original pose. The browser uses two centred gates."""
import argparse
import json
import sys
import time
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).parent))
sys.dont_write_bytecode = True
from photograph_seccheto import ROOT, style
from seccheto_route_look import route_look

source = ROOT / "assets/seccheto-cinema"
out = ROOT / "assets/seccheto-cycles"
parser = argparse.ArgumentParser()
mode=parser.add_mutually_exclusive_group()
mode.add_argument("--probe",action="store_true")
mode.add_argument("--panoramas",action="store_true")
parser.add_argument("--samples",type=int,default=6)
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
scene = bpy.context.scene
style(scene)
route_look(scene)
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = args.samples
scene.cycles.max_bounces = 4
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 2
scene.cycles.use_denoising = True
scene.cycles.use_animated_seed = False
scene.render.use_persistent_data = True
scene.render.resolution_percentage = 100
scene.render.resolution_x, scene.render.resolution_y = 840,620
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.compression = 12
scene.render.use_motion_blur = False
if args.panoramas:
    scene.render.resolution_x, scene.render.resolution_y = 2560,1280
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 94
    folder = out / "panorami"
    folder.mkdir(exist_ok=True,parents=True)
    for kind in ("D","E"):
        scene.camera = bpy.data.objects["Percorso "+kind+" · 24 fps"]
        scene.camera.data.type = "PANO"
        scene.camera.data.panorama_type = "EQUIRECTANGULAR"
        for index in (range(8) if kind=="D" else range(1,7)):
            frame = 1+index*72
            scene.frame_set(frame)
            target = folder / f"{kind}-{index}.jpg"
            if target.exists() and target.read_bytes()[-2:] == b"\xff\xd9":
                continue
            start = time.monotonic()
            tmp = target.with_suffix(".tmp.jpg")
            scene.render.filepath = str(tmp)
            bpy.ops.render.render(write_still=True)
            tmp.replace(target)
            print("PANORAMA",kind,frame,round(time.monotonic()-start,2),flush=True)

# Render all chapter heads first so both branches can be reviewed during production.
queue = [("D",True),("E",True)] if args.probe else [(k,h) for h in (True,False) for k in ("D","E")]
for kind, heads in ([] if args.panoramas else queue):
    scene.camera = bpy.data.objects["Percorso "+kind+" · 24 fps"]
    scene.camera.data.sensor_height = 31
    poses = json.loads((source / f"camere-{kind}.json").read_text())["frames"]
    frames = ([1,534] if kind=="D" else [433]) if args.probe else range(1,len(poses)+1,72 if heads else 1)
    folder = out / f"master-{kind}-{args.samples}"
    folder.mkdir(exist_ok=True,parents=True)
    for frame in frames:
        target = folder / f"{frame:04d}.png"
        if target.exists() and target.read_bytes()[-8:] == b"IEND\xaeB\x60\x82":
            continue
        start = time.monotonic()
        scene.frame_set(frame)
        pose = poses[frame-1]
        assert (scene.camera.location-Vector(pose["cameraMeters"])).length < .00004
        assert abs(scene.camera.data.lens-pose["focalLengthMm"]) < .0001
        tmp = target.with_suffix(".tmp.png")
        scene.render.filepath = str(tmp)
        bpy.ops.render.render(write_still=True)
        tmp.replace(target)
        print("CYCLES",kind,frame,round(time.monotonic()-start,2),flush=True)
