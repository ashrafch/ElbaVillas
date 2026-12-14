"""Render the published Seccheto cameras using the studio Blender scene."""

import argparse
import json
import math
import os
from pathlib import Path
from random import Random
import sys
import time

import bpy
from mathutils import Matrix, Vector

ROOT = Path(os.environ.get("ELBA_STUDIO_PROJECT", Path(__file__).resolve().parents[2])).resolve()
CAMERAS = ROOT / "assets/seccheto-cinema"
OUTPUT = ROOT / "assets/seccheto-fotografico"
FRAMES = {
    "aerea": ("D", 1, 1),
    "facciata-e": ("E", 63, 83),
    "living-d": ("D", 203, 225),
    "camera-d": ("D", 433, 433),
    "loggia-d": ("D", 505, 505),
    "affaccio-e": ("E", 433, 433),
}

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
from geometry import material
from seccheto_landscape import contextualize


def micro_surface(mat, scale, depth, roughness):
    tree = mat.node_tree
    shader = tree.nodes.get("Principled BSDF")
    if not shader:
        return
    shader.inputs["Roughness"].default_value = roughness
    noise = tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    tree.links.new(tree.nodes.new("ShaderNodeNewGeometry").outputs["Position"], noise.inputs["Vector"])
    relief = tree.nodes.new("ShaderNodeBump")
    relief.inputs["Strength"].default_value = .24
    relief.inputs["Distance"].default_value = depth
    tree.links.new(noise.outputs["Fac"], relief.inputs["Height"])
    normal = shader.inputs["Normal"]
    if normal.is_linked:
        tree.links.new(normal.links[0].from_socket, relief.inputs["Normal"])
    tree.links.new(relief.outputs[0], normal)


def plaster(name, color):
    mat = material(name, color, .86)
    shader = mat.node_tree.nodes["Principled BSDF"]
    shader.inputs["Specular IOR Level"].default_value = .24
    micro_surface(mat, 110, .0018, .86)
    return mat


def stone_floor():
    mat = material("Lastre in pietra levigata · studio", "b6aa95", .62)
    graph = mat.node_tree
    shader = graph.nodes["Principled BSDF"]
    position = graph.nodes.new("ShaderNodeNewGeometry").outputs["Position"]
    slabs = graph.nodes.new("ShaderNodeTexBrick")
    slabs.inputs["Scale"].default_value = 1
    slabs.inputs["Brick Width"].default_value = 1.20
    slabs.inputs["Row Height"].default_value = .58
    slabs.inputs["Mortar Size"].default_value = .002
    slabs.inputs["Mortar Smooth"].default_value = .001
    slabs.inputs["Color1"].default_value = (.31,.273,.225,1)
    slabs.inputs["Color2"].default_value = (.247,.216,.177,1)
    slabs.inputs["Mortar"].default_value = (.162,.144,.123,1)
    graph.links.new(position, slabs.inputs["Vector"])
    grain = graph.nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 15
    grain.inputs["Detail"].default_value = 4
    graph.links.new(position, grain.inputs["Vector"])
    tint = graph.nodes.new("ShaderNodeMixRGB")
    tint.blend_type = "MULTIPLY"
    tint.inputs[0].default_value = .22
    graph.links.new(slabs.outputs["Color"], tint.inputs[1])
    graph.links.new(grain.outputs["Fac"], tint.inputs[2])
    graph.links.new(tint.outputs[0], shader.inputs["Base Color"])
    relief = graph.nodes.new("ShaderNodeBump")
    relief.inputs["Distance"].default_value = .0025
    relief.invert = True
    graph.links.new(slabs.outputs["Fac"], relief.inputs["Height"])
    graph.links.new(relief.outputs[0], shader.inputs["Normal"])
    micro_surface(mat, 83, .0011, .61)
    return mat


def reflective_glass():
    mat = bpy.data.materials.new("Vetro chiaro · ipotesi di presentazione")
    mat.use_nodes = True
    tree = mat.node_tree
    reflect = tree.nodes.new("ShaderNodeBsdfGlossy")
    reflect.inputs["Roughness"].default_value = .055
    transmit = tree.nodes.new("ShaderNodeBsdfTransparent")
    transmit.inputs[0].default_value = (.961, .98, .978, 1)
    fresnel = tree.nodes.new("ShaderNodeFresnel")
    fresnel.inputs["IOR"].default_value = 1.48
    mix = tree.nodes.new("ShaderNodeMixShader")
    tree.links.new(fresnel.outputs[0], mix.inputs[0])
    tree.links.new(transmit.outputs[0], mix.inputs[1])
    tree.links.new(reflect.outputs[0], mix.inputs[2])
    tree.links.new(mix.outputs[0], tree.nodes["Material Output"].inputs["Surface"])
    return mat


def assign(slot, mat):
    slot.link = "OBJECT"
    slot.material = mat


def terrace_stone():
    mat = material("Pietra dei terrazzamenti · studio", "a49a85", .88)
    graph = mat.node_tree
    shader = graph.nodes["Principled BSDF"]
    position = graph.nodes.new("ShaderNodeNewGeometry").outputs["Position"]
    mapping = graph.nodes.new("ShaderNodeVectorMath")
    mapping.operation = "SCALE"
    mapping.inputs["Scale"].default_value = 1.15
    graph.links.new(position, mapping.inputs[0])
    image = graph.nodes.new("ShaderNodeTexImage")
    image.image = bpy.data.images["Pietra muraria muri giardini Colore.png"]
    image.projection = "BOX"
    image.projection_blend = .20
    graph.links.new(mapping.outputs[0], image.inputs["Vector"])
    graph.links.new(image.outputs["Color"], shader.inputs["Base Color"])
    micro_surface(mat, 38, .006, .88)
    return mat


def style_architecture():
    inside = plaster("Calce naturale · studio", "e7dfd1")
    paving = stone_floor()
    glazing = reflective_glass()
    revetment = terrace_stone()
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH" and obj.name.lower().startswith("pavimento_3d_solai_terrazzamenti"):
            for slot in obj.material_slots:
                if slot.material and slot.material.name == "Texture-3":
                    assign(slot, revetment)
    for mat in list(bpy.data.materials):
        if "coppi" in mat.name.lower():
            micro_surface(mat, 95, .0028, .79)
        if mat.name == "White Grey Rock RT":
            micro_surface(mat, 37, .007, .85)
        if "finitura esterna" in mat.name:
            shader = mat.node_tree.nodes["Principled BSDF"]
            shader.inputs["Base Color"].default_value = (.49, .425, .36, 1)
            micro_surface(mat, 85, .0028, .79)
        if mat.name.startswith("Lonicera_Blade"):
            tree = mat.node_tree
            shader = tree.nodes["Principled BSDF"]
            leaf = shader.inputs["Base Color"].links[0].from_socket
            key = tree.nodes.new("ShaderNodeMath")
            key.operation = "GREATER_THAN"
            key.inputs[1].default_value = .012
            tree.links.new(leaf, key.inputs[0])
            tree.links.new(key.outputs[0], shader.inputs["Alpha"])

    for kind in ("D", "E"):
        root = bpy.data.objects["Viewport_riferimenti_villa_tipo_" + kind]
        for obj in root.children_recursive:
            if obj.type != "MESH":
                continue
            name = obj.name.lower()
            for slot in obj.material_slots:
                if "finestre" in name and slot.material and "vetro" in slot.material.name.lower():
                    assign(slot, glazing)
                elif name in {"polygon_786", "polygon_934", "polygon_937"}:
                    assign(slot, inside)
                elif obj.parent and "muri_interni" in obj.parent.name.lower() and slot.material and "paint metallic" in slot.material.name.lower():
                    assign(slot, inside)
                elif "solai_interni" in name and "pavimento" in name:
                    assign(slot, paving)


def furnish():
    for file in ("arredo-living", "camera-vestita", "arredo-e"):
        old_materials = set(bpy.data.materials)
        old_objects = set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(ROOT / "public/seccheto" / (file + ".glb")))
        if file == "arredo-living":
            for obj in set(bpy.context.scene.objects) - old_objects:
                if obj.name.startswith("Sphere"):
                    obj.scale *= .56
                    obj.location.z -= .058
                    for face in obj.data.polygons:
                        face.use_smooth = True
        for mat in set(bpy.data.materials) - old_materials:
            label = mat.name.lower()
            if any(name in label for name in ("lino", "tessuto", "tappeto", "cuscino")):
                micro_surface(mat, 145, .0012, .86)
                mat.node_tree.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = .29
            elif any(name in label for name in ("rovere", "legno", "betulla")):
                micro_surface(mat, 68, .001, .46)

    frame = material("Rovere scuro · cornice", "51412d", .62)
    paper = material("Stampa satinata · archivio di progetto", "eee0cb", .85)
    graph = paper.node_tree
    photo = graph.nodes.new("ShaderNodeTexImage")
    photo.image = bpy.data.images.load(str(ROOT / "public/images/progetto/costa-elba.webp"), check_existing=True)
    photo.image.pack()
    tone = graph.nodes.new("ShaderNodeHueSaturation")
    tone.inputs["Saturation"].default_value = .58
    graph.links.new(photo.outputs["Color"], tone.inputs["Color"])
    graph.links.new(tone.outputs[0], graph.nodes["Principled BSDF"].inputs["Base Color"])
    center = Vector((-16.053, -31.27, 7.12))
    normal = Vector((.996,-.092,0))
    for label, offset, size, mat in (
        ("Cornice soggiorno D", 0, (1.63,.88), frame),
        ("Stampa soggiorno D", .009, (1.57,.82), paper),
    ):
        bpy.ops.mesh.primitive_plane_add(size=1, location=center+normal*offset)
        obj = bpy.context.object
        obj.name = label
        obj.rotation_euler = normal.to_track_quat("Z", "Y").to_euler()
        obj.scale = (*size, 1)
        obj.data.materials.append(mat)


def area(scene, name, location, direction, energy, size, tint):
    light = bpy.data.lights.new(name, "AREA")
    light.energy, light.size, light.color = energy, size, tint
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = Vector(direction).to_track_quat("-Z", "Y").to_euler()


def setup(scene, samples, device):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    if device == "HIP":
        preferences = bpy.context.preferences.addons["cycles"].preferences
        preferences.compute_device_type = "HIP"
        preferences.refresh_devices()
        for current in preferences.devices:
            current.use = current.type == "HIP"
        if not any(item.use for item in preferences.devices):
            raise RuntimeError("Nessuna GPU HIP disponibile")
        scene.cycles.device = "GPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.use_animated_seed = False
    scene.cycles.max_bounces = 7
    scene.cycles.transparent_max_bounces = 40
    scene.render.use_persistent_data = True
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.compression = 12
    scene.render.fps = 24
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = -.08
    for old in [obj for obj in scene.objects if obj.type == "LIGHT"]:
        old.hide_render = True
    sun_direction = Vector((.61,.71,-.47))
    world = bpy.data.worlds.new("Cielo di Seccheto · studio di luce")
    scene.world = world
    world.use_nodes = True
    tree = world.node_tree
    sky = tree.nodes.new("ShaderNodeTexSky")
    sky.sun_disc = False
    sky.sun_elevation = math.asin(-sun_direction.normalized().z)
    sky.sun_rotation = math.atan2(-sun_direction.y, -sun_direction.x)
    balance = tree.nodes.new("ShaderNodeMixRGB")
    balance.blend_type = "MULTIPLY"
    balance.inputs[0].default_value = 1
    balance.inputs[2].default_value = (.97,.86,.72,1)
    tree.links.new(sky.outputs[0], balance.inputs[1])
    tree.links.new(balance.outputs[0], tree.nodes["Background"].inputs[0])
    tree.nodes["Background"].inputs[1].default_value = .24
    sun = bpy.data.lights.new("Sole tardo pomeriggio", "SUN")
    sun.energy, sun.angle, sun.color = 2.85, math.radians(1.25), (1, .855, .715)
    sun_object = bpy.data.objects.new(sun.name, sun)
    scene.collection.objects.link(sun_object)
    sun_object.rotation_euler = sun_direction.to_track_quat("-Z", "Y").to_euler()
    area(scene, "Rimbalzo terrazzo D", (-13.4,-33,7.65), (-.12,1,-.28), 155, 2.4, (1,.94,.85))
    area(scene, "Rimbalzo soggiorno E", (18.7,-32.2,7.4), (.06,1,-.3), 145, 2.1, (.92,.96,1))
    area(scene, "Rimbalzo loggia D", (-13,-34,11.0), (.1,1,-.38), 90, 2.2, (.94,.96,1))

    bpy.ops.mesh.primitive_plane_add(size=3500, location=(0,0,-6.2))
    water = bpy.context.object
    water.name = "Mare di ambientazione"
    water.data.materials.append(material("Acqua marina · studio", "466d78", .27, .12))
    micro_surface(water.data.materials[0], 1.65, .025, .27)


def open_door(name, xy, angle):
    obj = bpy.data.objects[name]
    pivot = Vector((*xy, 0))
    obj.matrix_world = (Matrix.Translation(pivot) @ Matrix.Rotation(angle, 4, "Z")
                        @ Matrix.Translation(-pivot) @ obj.matrix_world)


def animated_openings():
    open_door("Solido_generico_NNA_3_3D_aperture_porte_26", (-14.25,-28.52), math.pi/2)
    open_door("Solido_generico_NNA_4_3D_aperture_porte_49", (19.42,-28.19), -math.pi/2)
    for number in (230, 231):
        leaf = bpy.data.objects[f"Solido_generico_NNA_3_3D_aperture_finestre_{number}"]
        leaf.matrix_world = Matrix.Translation((.75,-.015,0)) @ leaf.matrix_world
    output = {}
    for kind, prefix, numbers, travel in (
        ("D", "Solido_generico_NNA_3_3D_aperture_finestre_", (68,69), (.77,-.018,0)),
        ("E", "Solido_generico_NNA_4_Aperture_Finestre_", (20,21), (.85,.285,0)),
    ):
        leaves = [bpy.data.objects[prefix + str(number)] for number in numbers]
        output[kind] = [(leaf, leaf.matrix_world.copy(), Vector(travel)) for leaf in leaves]
    return output


def photograph_landscape(scene, instances):
    contextualize(instances=instances // 3)
    terrain = bpy.data.objects["terreno"]
    ground_meshes = [obj for obj in terrain.children_recursive if obj.type == "MESH"]
    context = bpy.data.objects["Pendio di contesto"]
    grass = bpy.data.materials["Macchia mediterranea"]
    shader = grass.node_tree.nodes["Principled BSDF"]
    graph = grass.node_tree
    coordinates = graph.nodes.new("ShaderNodeNewGeometry").outputs["Position"]
    macro = graph.nodes.new("ShaderNodeTexNoise")
    macro.inputs["Scale"].default_value = .28
    macro.inputs["Detail"].default_value = 5
    graph.links.new(coordinates, macro.inputs["Vector"])
    ramp = graph.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (.016,.029,.012,1)
    ramp.color_ramp.elements[1].color = (.155,.116,.057,1)
    ramp.color_ramp.elements.new(.47).color = (.053,.078,.025,1)
    graph.links.new(macro.outputs["Fac"], ramp.inputs[0])
    graph.links.new(ramp.outputs[0], shader.inputs["Base Color"])
    micro_surface(grass, 14, .065, .94)
    for obj in [*ground_meshes, context]:
        for face in obj.data.polygons:
            face.use_smooth = True
    for obj in ground_meshes:
        if obj.name.endswith("_SDF"):
            for slot in obj.material_slots:
                assign(slot, grass)

    rng = Random(21)
    sources = []
    for name in ("Mesh_3d_alberi", "Mesh_3d_alberi_2", "Mesh_3d_alberi_11", "Mesh_3d_alberi_13"):
        src = bpy.data.objects[name]
        points = [src.matrix_world @ Vector(vertex) for vertex in src.bound_box]
        root = sum(points, Vector()) / len(points)
        root.z = min(point.z for point in points)
        sources.append((src, root))
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    positions = []
    for index in range(instances):
        x = rng.uniform(-76,75)
        y = rng.uniform(-14,62) if index % 4 else rng.uniform(-66,-19)
        if -40 < x < 42 and -46 < y < -12:
            continue
        if .6*math.sin(x*.18) + .4*math.cos(y*.25) < -.24:
            continue
        hit, base, _, _, obj, _ = scene.ray_cast(depsgraph, (x,y,80), (0,0,-1), distance=84)
        if hit and (obj in ground_meshes or obj == context):
            positions.append((x, y, base.z))
    cluster = bpy.data.collections.new("Macchia sul pendio · ambientazione")
    scene.collection.children.link(cluster)
    for index, (x,y,z) in enumerate(positions):
        src, root = rng.choice(sources if index % 5 == 0 else sources[2:])
        plant = bpy.data.objects.new("Macchia mediterranea", src.data)
        cluster.objects.link(plant)
        scale = rng.uniform(.47, 1.24)
        plant.matrix_world = (Matrix.Translation((x,y,z-.08)) @ Matrix.Rotation(rng.uniform(0,math.tau),4,"Z")
                              @ Matrix.Scale(scale,4) @ Matrix.Translation(-root) @ src.matrix_world)


def trees_for_breeze():
    output = []
    for obj in [tree for tree in bpy.context.scene.objects if tree.name.startswith("Mesh_3d_alberi")]:
        original = obj.matrix_world.copy()
        corners = [original @ Vector(point) for point in obj.bound_box]
        root = sum(corners, Vector()) / len(corners)
        root.z = min(point.z for point in corners)
        output.append((obj, original, Matrix.Translation(root), Matrix.Translation(-root)))
    return output


def save_studio(scene, camera, routes, leaves, current_route, current_frame):
    """Store both camera rails and their entrance sashes in the local scene copy."""
    original_frame, original_end = scene.frame_current, scene.frame_end
    collection = bpy.data.collections.new("Camere della visita")
    scene.collection.children.link(collection)
    cameras = {}
    for kind, route in routes.items():
        optics = camera.data.copy()
        optics.sensor_height = route["formats"][0]["sensorHeightMm"]
        obj = bpy.data.objects.new("Percorso " + kind + " · 24 fps", optics)
        obj.rotation_mode = "QUATERNION"
        collection.objects.link(obj)
        cameras[kind] = obj
        previous_rotation = None
        for pose in route["frames"]:
            frame = pose["frame"]
            obj.location = pose["cameraMeters"]
            rotation = (Vector(pose["targetMeters"])-obj.location).to_track_quat("-Z", "Y")
            if previous_rotation and rotation.dot(previous_rotation) < 0:
                rotation.negate()
            obj.rotation_quaternion = previous_rotation = rotation
            optics.lens = pose["focalLengthMm"]
            obj.keyframe_insert(data_path="location", frame=frame)
            obj.keyframe_insert(data_path="rotation_quaternion", frame=frame)
            optics.keyframe_insert(data_path="lens", frame=frame)
            for leaf, original, travel in leaves[kind]:
                leaf.matrix_world = Matrix.Translation(pose["slidingDoor"] * travel) @ original
                leaf.keyframe_insert(data_path="location", frame=frame)
    scene.frame_end = max(len(route["frames"]) for route in routes.values())
    scene.camera = cameras[current_route]
    scene.frame_set(current_frame)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT / "Seccheto-studio-luce.blend"), compress=True, copy=True)
    scene.camera, scene.frame_end = camera, original_end
    scene.frame_set(original_frame)
    for obj in cameras.values():
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(collection)
    for group in leaves.values():
        for leaf, original, _ in group:
            leaf.animation_data_clear()
            leaf.matrix_world = original


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("shots", nargs="+", choices=FRAMES)
    parser.add_argument("--format", action="append", choices=("desktop", "verticale"))
    parser.add_argument("--samples", type=int, default=14)
    parser.add_argument("--device", choices=("CPU", "HIP"), default="CPU")
    parser.add_argument("--scale", type=int, default=100)
    parser.add_argument("--trees", type=int, default=690)
    parser.add_argument("--motion", action="store_true")
    parser.add_argument("--save-scene", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    scene = bpy.context.scene
    setup(scene, args.samples, args.device)
    photograph_landscape(scene, args.trees)
    style_architecture()
    furnish()
    leaves = animated_openings()
    trees = trees_for_breeze()
    data = {kind: json.loads((CAMERAS / f"camere-{kind}.json").read_text()) for kind in ("D", "E")}
    camera_data = bpy.data.cameras.new("Camera del percorso")
    camera_data.sensor_fit = "VERTICAL"
    camera_data.clip_start, camera_data.clip_end = .035, 3200
    camera = bpy.data.objects.new(camera_data.name, camera_data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    scene.render.resolution_percentage = args.scale
    OUTPUT.mkdir(exist_ok=True, parents=True)
    for shot in args.shots:
        kind, first, last = FRAMES[shot]
        camera_frames = data[kind]["frames"]
        if args.motion:
            frames = camera_frames[first-1:last:2]
        else:
            frames = [camera_frames[(first+last)//2-1]]
        for gate in data[kind]["formats"]:
            fmt = gate["name"]
            if fmt not in (args.format or ["desktop", "verticale"]):
                continue
            camera_data.sensor_height = gate["sensorHeightMm"]
            scene.render.resolution_x, scene.render.resolution_y = (
                ((840,450) if fmt == "desktop" else (360,690)) if args.motion else (gate["width"], gate["height"])
            )
            folder = OUTPUT / ("motion" if args.motion else "stills") / shot / fmt
            folder.mkdir(exist_ok=True, parents=True)
            for pose in frames:
                started = time.monotonic()
                position = pose["scrollPosition"]
                camera.location = pose["cameraMeters"]
                camera.rotation_euler = (Vector(pose["targetMeters"])-camera.location).to_track_quat("-Z", "Y").to_euler()
                camera_data.lens = pose["focalLengthMm"]
                for branch, objects in leaves.items():
                    offset = pose["slidingDoor"] if branch == kind else 0
                    for leaf, original, travel in objects:
                        leaf.matrix_world = Matrix.Translation(offset * travel) @ original
                for index, (obj, original, to_root, from_root) in enumerate(trees):
                    tilt = .006 * math.sin(position*8 + index*1.35) + .003 * math.sin(position*15 + index)
                    obj.matrix_world = to_root @ Matrix.Rotation(tilt, 4, "Y") @ from_root @ original
                scene.render.filepath = str(folder / f'{pose["frame"]:04d}.png')
                if args.save_scene:
                    save_studio(scene, camera, data, leaves, kind, pose["frame"])
                    for leaf, original, travel in leaves[kind]:
                        leaf.matrix_world = Matrix.Translation(pose["slidingDoor"] * travel) @ original
                    args.save_scene = False
                bpy.ops.render.render(write_still=True)
                print(f"STUDIO {shot} {fmt} {pose['frame']} p={position} {time.monotonic()-started:.1f}s", flush=True)


if __name__ == "__main__":
    main()
