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
# Reduce glare over the sea without changing the surveyed rail or the sashes.
water = bpy.data.objects["Mare di ambientazione"].data.materials[0]
bsdf = water.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (.009,.118,.165,1.)
bsdf.inputs["Specular IOR Level"].default_value = .25
bsdf.inputs["Roughness"].default_value = .22
for mat in bpy.data.materials:
    if mat.name.startswith("Vetro chiaro"):
        graph = mat.node_tree
        mix = next((n for n in graph.nodes if n.bl_idname == "ShaderNodeMixShader"), None)
        if not mix or not mix.inputs[0].is_linked:
            continue
        factor = graph.nodes.new("ShaderNodeMath")
        factor.operation = "MINIMUM"
        factor.inputs[1].default_value = .125
        graph.links.new(mix.inputs[0].links[0].from_socket,factor.inputs[0])
        graph.links.new(factor.outputs[0],mix.inputs[0])
    if mat.name.startswith("Cytisus"):
        graph = mat.node_tree
        color = graph.nodes["Principled BSDF"].inputs["Base Color"]
        if color.is_linked:
            tone = graph.nodes.new("ShaderNodeHueSaturation")
            tone.inputs["Hue"].default_value = .56
            tone.inputs["Saturation"].default_value = .77
            tone.inputs["Value"].default_value = .40
            graph.links.new(color.links[0].from_socket,tone.inputs["Color"])
            graph.links.new(tone.outputs[0],color)
# Grade only the auxiliary terrain below the FBX parcel.
hill = bpy.data.objects["Pendio di contesto"].data
for _ in range(6):
    heights = [v.co.z for v in hill.vertices]
    for j in range(1,74):
        for i in range(1,140):
            n = j*141+i
            hill.vertices[n].co.z = min(heights[n], min(heights[k] for k in (n-1,n+1,n-141,n+141))+1.7)
hill.update()
grass = bpy.data.materials["Macchia mediterranea"].node_tree
ramp = grass.nodes["Color Ramp.001"].color_ramp
for item, color in zip(ramp.elements,[(.065,.083,.034,1),(.157,.176,.092,1),(.34,.27,.15,1)]):
    item.color = color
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
