"""Photographic pass on the Seccheto studio scene, rendered on the surveyed scroll poses.

The production scroll (render_seccheto_routes.py) uses 6 samples, two diffuse
bounces and area lights that imitate bounce light. This study keeps the same
scene, cameras and finishes, then:

- lets Cycles compute the bounce light (more bounces, path guiding) and switches
  off the imitation fills and the lights left over from the Cinema 4D export;
- adds roughness and normal maps from the same CC0 Poly Haven surfaces;
- makes metals metallic.

--baseline renders the same frames with the production settings, so the two
folders can be compared pose by pose.
"""
import argparse
import json
import sys
import time
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
from photograph_seccheto import ROOT, style
from seccheto_route_look import route_look
from dettagli_interni import ROOMS, ROUTE, detail

STUDY = ROOT / "assets/seccheto-realismo"
PBR = STUDY / "pbr"
POSES = ROOT / "assets/seccheto-cinema"

# Leftovers from the Cinema 4D export and the fills that imitate bounce light.
EXPORT_LIGHTS = ("Luce_Omni_ambiente", "Luce_infinito_standard")
FILL_LIGHTS = ("Rimbalzo", "Luce diffusa", "Vetrata verso", "Vetrata della camera")

# Material name keys → Poly Haven asset, tile size in metres, roughness range.
SURFACES = [
    (("calce naturale", "finitura esterna"), "white_plaster_02", 1.0, (.78, .96)),
    (("rovere", "noce oliato", "betulla"), "oak_veneer_01", 1.83, (.32, .62)),
    (("lino", "stuoia", "atelier tessuto"), "rough_linen", .271, (.72, .96)),
    (("travertino", "lastre in pietra", "grès"), "marble_rock_01", 2.0, (.38, .72)),
]
METALS = ("metal aluminum", "acciaio", "metallo", "aluminum")


def texture(graph, name, vector, colour=False):
    node = graph.nodes.new("ShaderNodeTexImage")
    node.image = bpy.data.images.load(str(PBR / name), check_existing=True)
    node.image.colorspace_settings.name = "sRGB" if colour else "Non-Color"
    node.projection, node.projection_blend = "BOX", .24
    graph.links.new(vector, node.inputs[0])
    return node


def surface_maps(mat, asset, metres, roughness):
    graph = mat.node_tree
    bsdf = graph.nodes.get("Principled BSDF")
    if not bsdf:
        return False
    point = graph.nodes.new("ShaderNodeNewGeometry")
    scale = graph.nodes.new("ShaderNodeVectorMath")
    scale.operation = "SCALE"
    scale.inputs["Scale"].default_value = 1 / metres
    graph.links.new(point.outputs["Position"], scale.inputs[0])
    rough = texture(graph, f"{asset}_rough_2k.jpg", scale.outputs[0])
    remap = graph.nodes.new("ShaderNodeMapRange")
    remap.inputs["To Min"].default_value, remap.inputs["To Max"].default_value = roughness
    graph.links.new(rough.outputs["Color"], remap.inputs["Value"])
    graph.links.new(remap.outputs["Result"], bsdf.inputs["Roughness"])
    normal_tex = texture(graph, f"{asset}_nor_gl_2k.jpg", scale.outputs[0])
    normal = graph.nodes.new("ShaderNodeNormalMap")
    normal.inputs["Strength"].default_value = .7
    graph.links.new(normal_tex.outputs["Color"], normal.inputs["Color"])
    # style() feeds a photo-driven bump into Normal: put the real normal map under it.
    current = bsdf.inputs["Normal"]
    bump = current.links[0].from_node if current.is_linked else None
    if bump and bump.bl_idname == "ShaderNodeBump":
        graph.links.new(normal.outputs["Normal"], bump.inputs["Normal"])
        bump.inputs["Strength"].default_value = .18
    else:
        graph.links.new(normal.outputs["Normal"], current)
    return True


def photographic(scene, fill):
    # Fills act like a photographer's bounce boards on top of the computed light.
    for obj in scene.objects:
        if obj.type != "LIGHT":
            continue
        if obj.name.startswith(EXPORT_LIGHTS) or (fill == 0 and obj.name.startswith(FILL_LIGHTS)):
            obj.hide_render = True
        elif obj.name.startswith(FILL_LIGHTS):
            obj.data.energy *= fill
    touched = []
    for mat in bpy.data.materials:
        if not mat.node_tree or not mat.users:
            continue
        name = mat.name.lower()
        for keys, asset, metres, roughness in SURFACES:
            if any(k in name for k in keys) and surface_maps(mat, asset, metres, roughness):
                touched.append(mat.name)
                break
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf and any(k in name for k in METALS) and "paint" not in name:
            bsdf.inputs["Metallic"].default_value = 1.0
            if not bsdf.inputs["Roughness"].is_linked:
                bsdf.inputs["Roughness"].default_value = .42 if "annerito" in name or "black" in name else .3
            touched.append(mat.name)
    cycles = scene.cycles
    cycles.samples = 128
    cycles.adaptive_threshold = .015
    cycles.max_bounces, cycles.diffuse_bounces, cycles.glossy_bounces = 12, 6, 4
    cycles.transmission_bounces, cycles.transparent_max_bounces = 12, 16
    cycles.use_guiding = True
    cycles.denoising_prefilter = "ACCURATE"
    return touched


def exposures(scene, camera, count, outside, inside, reach=18):
    """Exposure for every pose, like an operator riding the iris across the threshold.

    A pose is indoors when an interior slab or a roof is within 7 m above the
    camera, which covers double-height living rooms; balconies and pergolas do
    not count. The indicator is averaged over +-`reach` poses (0.75 s at 24 fps)
    so the change is gradual.
    """
    graph = bpy.context.evaluated_depsgraph_get()
    roofed = []
    for frame in range(1, count + 1):
        scene.frame_set(frame)
        origin = camera.matrix_world.translation
        hit, where, _, _, ob, _ = scene.ray_cast(graph, origin, Vector((0, 0, 1)), distance=7.)
        names = (ob.name + " " + (ob.parent.name if ob.parent else "")).lower() if hit else ""
        roofed.append(1. if "solai" in names and "balconi" not in names else 0.)
    values = {}
    for frame in range(1, count + 1):
        window = roofed[max(0, frame - 1 - reach):frame + reach]
        share = sum(window) / len(window)
        values[frame] = outside + (inside - outside) * share * share * (3 - 2 * share)
    return values


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--route", choices=("D", "E"), default="D")
    parser.add_argument("--frames", nargs="+", default=["145", "181", "217"],
                        help="poses or ranges such as 1-534; existing images are kept")
    parser.add_argument("--baseline", action="store_true")
    parser.add_argument("--exposure", type=float, default=1.1, help="indoor exposure; outdoors keeps the scene's")
    parser.add_argument("--fill", type=float, default=.2, help="share of the imitation fills kept as bounce boards")
    parser.add_argument("--dettagli", nargs="*", choices=sorted(ROOMS) + ["tutte"], default=[],
                        help="rooms that receive skirting, sheers and a window portal")
    parser.add_argument("--samples", type=int, default=128)
    parser.add_argument("--out", help="folder name under assets/seccheto-realismo")
    parser.add_argument("--scale", type=float, default=1., help="multiplies the 840 x 620 master size")
    parser.add_argument("--pose", nargs=8, metavar=("NAME", "X", "Y", "Z", "TX", "TY", "TZ", "LENS"),
                        help="a still off the route, lit like the first --frames pose; saved as NAME.png")
    parser.add_argument("--equirect", action="store_true", help="render --pose as a 2560 x 1280 360-degree panorama")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    scene = bpy.context.scene
    style(scene)
    route_look(scene)
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.use_denoising = True
    scene.cycles.use_animated_seed = False
    scene.render.use_persistent_data = True
    scene.render.resolution_percentage = 100
    scene.render.resolution_x, scene.render.resolution_y = round(840 * args.scale), round(620 * args.scale)
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    if args.baseline:
        scene.cycles.samples = 6
        scene.cycles.max_bounces, scene.cycles.diffuse_bounces, scene.cycles.glossy_bounces = 4, 2, 2
        folder = STUDY / (args.out or f"prima-{args.route}" + ("" if args.scale == 1 else f"-x{args.scale:g}"))
    else:
        touched = photographic(scene, args.fill)
        scene.cycles.samples = args.samples
        print("REALISMO materiali", len(touched), sorted(set(touched)), flush=True)
        for kind in "DE":
            frames = json.loads((POSES / f"camere-{kind}.json").read_text())["frames"]
            ROUTE.extend(f["cameraMeters"] for f in frames)
        for room in (sorted(ROOMS) if "tutte" in args.dettagli else args.dettagli):
            detail(scene, room)
        folder = STUDY / (args.out or f"dopo-{args.route}")
    outside = scene.view_settings.exposure
    folder.mkdir(parents=True, exist_ok=True)
    scene.camera = bpy.data.objects[f"Percorso {args.route} · 24 fps"]
    scene.camera.data.sensor_height = 31
    poses = json.loads((POSES / f"camere-{args.route}.json").read_text())["frames"]
    exposure = (exposures(scene, scene.camera, len(poses), outside, args.exposure)
                if not args.baseline else {})
    if args.pose:
        # A new camera, so the route camera's keyframes cannot pull it back at render time.
        name, *values = args.pose
        x, y, z, tx, ty, tz, lens = map(float, values)
        reference = int(args.frames[0].partition("-")[0])
        scene.frame_set(reference)
        if exposure:
            scene.view_settings.exposure = exposure[reference]
        data = scene.camera.data.copy()
        data.animation_data_clear()
        data.lens = lens
        still = bpy.data.objects.new(f"Posa {name}", data)
        scene.collection.objects.link(still)
        still.location = (x, y, z)
        still.rotation_euler = (Vector((tx, ty, tz)) - still.location).to_track_quat("-Z", "Y").to_euler()
        scene.camera = still
        if args.equirect:
            data.type, data.panorama_type = "PANO", "EQUIRECTANGULAR"
            scene.render.resolution_x, scene.render.resolution_y = 2560, 1280
        scene.render.filepath = str(folder / f"{name}.png")
        start = time.monotonic()
        bpy.ops.render.render(write_still=True)
        print("REALISMO posa", name, round(time.monotonic() - start, 1), flush=True)
        return
    frames = []
    for item in args.frames:
        first, _, last = item.partition("-")
        frames.extend(range(int(first), int(last or first) + 1))
    for frame in frames:
        target = folder / f"{frame:04d}.png"
        if target.exists() and target.read_bytes()[-8:] == b"IEND\xaeB\x60\x82":
            continue
        scene.frame_set(frame)
        if exposure:
            scene.view_settings.exposure = exposure[frame]
        assert (scene.camera.location - Vector(poses[frame - 1]["cameraMeters"])).length < .00004
        start = time.monotonic()
        partial = target.with_suffix(".tmp.png")
        scene.render.filepath = str(partial)
        bpy.ops.render.render(write_still=True)
        partial.replace(target)
        print("REALISMO", args.route, frame, round(time.monotonic() - start, 1),
              "esposizione", round(scene.view_settings.exposure, 2), flush=True)


if __name__ == "__main__":  # piante_seccheto.py imports photographic()
    main()
