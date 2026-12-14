"""Apply the metric photographic finishes to both animated studio cameras."""
import argparse
import json
import os
from pathlib import Path
import sys
import time

import bpy
from mathutils import Vector

ROOT = Path(os.environ["ELBA_STUDIO_PROJECT"])
OUT = ROOT / "assets/seccheto-integrale"
PROJECT = Path(__file__).resolve().parents[2]
sys.path.insert(0,str(PROJECT/"scripts/masterplan"))
sys.dont_write_bytecode = True
from render_seccheto_study import area


def finish(mat, name, metres, weight, relief):
    graph = mat.node_tree
    surface = graph.nodes.get("Principled BSDF")
    if not surface:
        return
    point = graph.nodes.new("ShaderNodeNewGeometry")
    scale = graph.nodes.new("ShaderNodeVectorMath")
    scale.operation = "SCALE"
    scale.inputs["Scale"].default_value = 1/metres
    graph.links.new(point.outputs["Position"],scale.inputs[0])
    photo = graph.nodes.new("ShaderNodeTexImage")
    photo.image = bpy.data.images.load(str(OUT / (name+".jpg")),check_existing=True)
    photo.projection, photo.projection_blend = "BOX", .24
    graph.links.new(scale.outputs[0],photo.inputs[0])
    base = surface.inputs["Base Color"]
    blend = graph.nodes.new("ShaderNodeMixRGB")
    blend.blend_type = "MULTIPLY"
    blend.inputs[0].default_value = weight
    if base.is_linked:
        graph.links.new(base.links[0].from_socket,blend.inputs[1])
    else:
        blend.inputs[1].default_value = base.default_value
    desat = graph.nodes.new("ShaderNodeHueSaturation")
    desat.inputs["Saturation"].default_value = .18 if name == "rough_linen" else .62
    desat.inputs["Value"].default_value = 1.65
    graph.links.new(photo.outputs["Color"],desat.inputs["Color"])
    graph.links.new(desat.outputs[0],blend.inputs[2])
    graph.links.new(blend.outputs[0],base)
    bump = graph.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .46
    bump.inputs["Distance"].default_value = relief
    normal = surface.inputs["Normal"]
    if normal.is_linked:
        graph.links.new(normal.links[0].from_socket,bump.inputs["Normal"])
    graph.links.new(photo.outputs["Color"],bump.inputs["Height"])
    graph.links.new(bump.outputs[0],normal)


def style(scene):
    options = [
        (("lino","stuoia","ruggine","atelier cotto","atelier tessuto"),"rough_linen",.271,.56,.001),
        (("rovere","noce oliato","betulla ·"),"oak_veneer_01",1.83,.56,.002),
        (("calce naturale","finitura esterna"),"white_plaster_02",1,.38,.0015),
        (("travertino","lastre in pietra"),"marble_rock_01",2,.34,.002),
        (("macchia mediterranea",),"rocky_terrain_02",26,.61,.062),
        (("pietra dei terrazzamenti",),"coast_land_rocks_01",17,.35,.027),
    ]
    for mat in list(bpy.data.materials):
        if not mat.node_tree:
            continue
        for keys,*params in options:
            if any(k in mat.name.lower() for k in keys):
                finish(mat,*params)
                break
    data = bpy.data.lights.new("Lampada da tavolo E","POINT")
    data.energy, data.shadow_soft_size = 8, .14
    data.color = (1,.74,.46)
    lamp = bpy.data.objects.new(data.name,data)
    lamp.location = (23.37,-30.12,5.98)
    scene.collection.objects.link(lamp)
    area(scene,"Vetrata verso il divano E",(20.6,-31.85,6.81),(.45,1,-.28),186,2.4,(.96,.97,1))
    area(scene,"Rimbalzo sul soffitto E",(19.58,-29.65,7.44),(1,-.2,-.55),112,2.1,(1,.91,.77))
    area(scene,"Luce diffusa sulla scala E",(21.3,-25.72,9.37),(-.1,.2,-1),48,1.3,(1,.89,.73))
    area(scene,"Luce diffusa sulla scala D",(-16.58,-26.35,10.2),(-.2,-.2,-1),48,1.3,(1,.89,.73))
    area(scene,"Vetrata della camera D",(-13.23,-31.05,10.35),(.19,1,-.25),101,2.1,(1,.93,.84))
    for obj in scene.objects:
        if obj.type == "LIGHT" and obj.name.startswith(("Vetrata verso","Rimbalzo sul soffitto","Vetrata della camera","Luce diffusa sulla scala")):
            obj.visible_glossy = False
            obj.visible_transmission = False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--route",choices=("D","E"),default="E")
    parser.add_argument("--frames",nargs="+",type=int)
    parser.add_argument("--samples",type=int,default=12)
    parser.add_argument("--save",action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    scene = bpy.context.scene
    style(scene)
    scene.camera = bpy.data.objects["Percorso "+args.route+" · 24 fps"]
    poses = json.loads((ROOT / f"assets/seccheto-cinema/camere-{args.route}.json").read_text())["frames"]
    scene.frame_end = len(poses)
    scene.cycles.device = "CPU"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.cycles.use_animated_seed = False
    scene.cycles.max_bounces = 5
    scene.render.use_persistent_data = True
    scene.render.resolution_percentage = 100
    # Open gate: 1120 x 600 at sensor height 22.5 mm, or a full 31 mm portrait crop.
    scene.camera.data.sensor_height = 31
    scene.render.resolution_x, scene.render.resolution_y = 1120, 827
    scene.render.image_settings.file_format = "PNG"
    folder = OUT / f"{args.route}-{args.samples}sp"
    folder.mkdir(exist_ok=True)
    if args.save:
        scene.frame_set(args.frames[0] if args.frames else 1)
        bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "Seccheto-fotografico.blend"),copy=True,compress=True)
    for frame in args.frames or range(1,len(poses)+1):
        assert 1 <= frame <= len(poses)
        target = folder / f"{frame:04d}.png"
        if target.exists() and target.read_bytes()[-8:] == b"IEND\xaeB\x60\x82":
            continue
        scene.frame_set(frame)
        assert (scene.camera.location-Vector(poses[frame-1]["cameraMeters"])).length < .00004
        scene.render.filepath = str(target)
        start = time.monotonic()
        bpy.ops.render.render(write_still=True)
        print("PHOTO",args.route,frame,round(time.monotonic()-start,1),flush=True)


if __name__ == "__main__":
    main()
