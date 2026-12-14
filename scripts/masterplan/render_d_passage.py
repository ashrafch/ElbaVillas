"""Light and furnish the D threshold using the animated studio cameras."""
import argparse
import json
import math
import os
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
from geometry import material
from render_seccheto_study import area, micro_surface

ROOT = Path(os.environ["ELBA_STUDIO_PROJECT"])
OUT = ROOT / "assets/seccheto-soglia-d"
FIRST, LAST = 147, 231


def mesh(name, verts, faces, mat):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    data.materials.append(mat)
    for face in data.polygons:
        face.use_smooth = True
    return obj


def spun(name, center, profile, mat, pleats=0):
    verts, faces = [], []
    sides = 144
    for radius, z in profile:
        for i in range(sides):
            angle = i * math.tau / sides
            r = radius * (1 + pleats * math.cos(angle * 48))
            verts.append((r * math.cos(angle), r * math.sin(angle), z))
    for row in range(len(profile) - 1):
        for i in range(sides):
            a, b = row*sides+i, row*sides+(i+1)%sides
            faces.append((a, b, b+sides, a+sides))
    obj = mesh(name, verts, faces, mat)
    obj.location = center
    return obj


def cushion(name, center, size, mat, pitch=0, roll=0):
    def curve(value, exponent):
        return math.copysign(abs(value)**exponent, value)
    verts, faces = [], []
    nr, nc = 28, 64
    for j in range(nr + 1):
        lat = math.pi * (j/nr-.5)
        for i in range(nc):
            angle = math.tau*i/nc
            x = curve(math.cos(lat),.43)*curve(math.cos(angle),.37)
            y = curve(math.cos(lat),.43)*curve(math.sin(angle),.37)
            z = curve(math.sin(lat),.46)
            crease = .027*math.cos(13*x+5*z)*math.sin(5*z+2*x)*(abs(x)**2+abs(z)**3)
            verts.append((x*size[0]/2, (y+crease)*size[1]/2, z*size[2]/2))
    for j in range(nr):
        for i in range(nc):
            a,b = j*nc+i,j*nc+(i+1)%nc
            faces.append((a,b,b+nc,a+nc))
    obj = mesh(name,verts,faces,mat)
    obj.location = center
    obj.rotation_euler = (pitch, roll, 0)
    return obj


def woven(name, dark, light, frequency):
    mat = material(name, dark, .88)
    tree = mat.node_tree
    shader = tree.nodes["Principled BSDF"]
    shader.inputs["Sheen Weight"].default_value = .38
    pos = tree.nodes.new("ShaderNodeNewGeometry").outputs["Position"]
    noise = tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = frequency
    noise.inputs["Detail"].default_value = 2
    tree.links.new(pos,noise.inputs[0])
    ramp = tree.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = mat.diffuse_color
    ramp.color_ramp.elements[1].color = (*light,1)
    tree.links.new(noise.outputs["Fac"],ramp.inputs[0])
    tree.links.new(ramp.outputs[0],shader.inputs["Base Color"])
    micro_surface(mat, frequency*2,.0014,.86)
    return mat


def throw(linen, stripe):
    verts, faces = [], []
    cols, rows = 54, 60
    # A folded throw rests across the right arm, with its hem falling outside.
    for j in range(rows+1):
        t = j/rows
        x = -13.49 + min(t,.54)*.59 + .017*math.sin(math.pi*t)
        for i in range(cols+1):
            u = i/cols
            folds = .019*math.sin(20*u+3*t)+.010*math.sin(40*u-t)
            verts.append((x+folds*max(0,(t-.52)*2),-29.4+.46*u,
                          6.213 - .49*max(0,(t-.51)*2) + folds*(1-min(1,max(0,(t-.52)*2)))))
    for j in range(rows):
        for i in range(cols):
            k = j*(cols+1)+i
            faces.append((k,k+1,k+cols+2,k+cols+1))
    cloth = mesh("Plaid in lino a righe",verts,faces,linen)
    cloth.data.materials.append(stripe)
    for face in cloth.data.polygons:
        if face.index//cols in (4,5,8,50,53,54):
            face.material_index = 1
    hem = cloth.modifiers.new("Spessore del bordo","SOLIDIFY")
    hem.thickness = .002


def interiors(scene):
    flax = woven("Lino fiammato naturale","96846b",(.54,.44,.32), 165)
    olive = woven("Lino oliva slavato","494c39",(.20,.20,.095), 128)
    ochre = woven("Ruggine in lana","865b45",(.31,.14,.08), 138)
    for name in ("Cuscino","Cuscino.001","Sphere","Sphere.001"):
        bpy.data.objects[name].hide_render = True
    for name in ("Bracciolo","Bracciolo.001","Schienale","Divano"):
        bpy.data.objects[name].material_slots[0].material = flax
    for x in (-14.70,-13.80):
        cushion("Seduta imbottita",(x,-29.055,5.935),(.88,.70,.20),flax)
        cushion("Cuscino di schienale",(x,-28.87,6.17),(.87,.24,.46),flax,-.15)
    cushion("Cuscino oliva",(-14.86,-29.05,6.14),(.48,.18,.39),olive,-.26,-.16)
    cushion("Cuscino ruggine",(-13.65,-29.03,6.13),(.44,.19,.36),ochre,-.25,.12)
    throw(flax,olive)
    rug = bpy.data.objects["Tappeto"]
    rug.material_slots[0].link = "OBJECT"
    rug.material_slots[0].material = woven("Stuoia intrecciata","88765a",(.30,.23,.15), 89)
    # Grain follows the length of the cabinet. Keep the existing furniture footprint.
    for object_name, label, base, vein, scales, roughness in (
        ("Consolle","Noce oliato",(.055,.027,.012),(.29,.144,.062),(19,23,1.45),.41),
        ("Tavolo basso","Travertino spazzolato",(.21,.158,.092),(.59,.48,.34),(1.6,16,24),.57),
    ):
        finish = material(label,"947453",roughness)
        graph = finish.node_tree
        pattern = graph.nodes.new("ShaderNodeTexNoise")
        pattern.inputs["Scale"].default_value = 3.2
        pattern.inputs["Detail"].default_value = 4
        pattern.inputs["Distortion"].default_value = .38
        mapping = graph.nodes.new("ShaderNodeVectorMath")
        mapping.operation = "MULTIPLY"
        mapping.inputs[1].default_value = scales
        graph.links.new(graph.nodes.new("ShaderNodeNewGeometry").outputs["Position"],mapping.inputs[0])
        graph.links.new(mapping.outputs[0],pattern.inputs["Vector"])
        colors = graph.nodes.new("ShaderNodeValToRGB")
        for element, value, color in zip(colors.color_ramp.elements,(.25,.78),(base,vein)):
            element.position, element.color = value, (*color,1)
        graph.links.new(pattern.outputs["Fac"],colors.inputs[0])
        graph.links.new(colors.outputs[0],graph.nodes["Principled BSDF"].inputs["Base Color"])
        micro_surface(finish,130,.001,roughness)
        slot = bpy.data.objects[object_name].material_slots[0]
        slot.link = "OBJECT"
        slot.material = finish
    clay = material("Grès sabbia satinato","aa8261",.43)
    micro_surface(clay,145,.0013,.43)
    spun("Coppa in grès",(-13.99,-30.28,5.905),
         [(.001,0),(.059,.002),(.065,.014),(.12,.043),(.136,.072),(.13,.075),(.112,.044),(.04,.023),(.001,.022)], clay)
    spun("Lampada, piede tornito",(-12.95,-29.07,6.33),
         [(.001,0),(.083,0),(.096,.018),(.104,.07),(.091,.123),(.053,.169),(.04,.23)], clay)
    shade = woven("Paralume in lino plissettato","dac39e",(.89,.76,.53), 200)
    bsdf = shade.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Emission Color"].default_value = (1,.66,.35,1)
    bsdf.inputs["Emission Strength"].default_value = .33
    spun("Paralume plissettato",(-12.95,-29.07,6.33),
         [(.168,.205),(.17,.21),(.109,.377),(.106,.38)],shade,.016)
    area(scene,"Luce sotto il paralume",(-12.95,-29.07,6.54),(0,0,-1),3,.14,(1,.72,.44))
    # Give the underside of the actual floor slab a distinct soffit finish.
    paving = bpy.data.materials["Lastre in pietra levigata · studio"]
    tree = paving.node_tree
    normal = tree.nodes.new("ShaderNodeSeparateXYZ")
    tree.links.new(tree.nodes.new("ShaderNodeNewGeometry").outputs["Normal"], normal.inputs[0])
    below = tree.nodes.new("ShaderNodeMath")
    below.operation = "LESS_THAN"
    below.inputs[1].default_value = -.65
    tree.links.new(normal.outputs["Z"], below.inputs[0])
    plaster = tree.nodes.new("ShaderNodeBsdfDiffuse")
    plaster.inputs["Color"].default_value = (.57,.53,.46,1)
    mix = tree.nodes.new("ShaderNodeMixShader")
    tree.links.new(below.outputs[0],mix.inputs[0])
    tree.links.new(tree.nodes["Principled BSDF"].outputs[0],mix.inputs[1])
    tree.links.new(plaster.outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes["Material Output"].inputs["Surface"])
    area(scene,"Luce diffusa dalla vetrata",(-13.65,-32.88,7.15),(-.13,1,.10),98,2.65,(.88,.93,1))
    area(scene,"Rimbalzo del calcare",(-14.2,-30.4,5.64),(-.32,.15,1),24,1.9,(1,.87,.7))


def sea(scene):
    water = bpy.data.objects["Mare di ambientazione"]
    mat = material("Acqua costiera e increspature","396978",.16)
    water.data.materials[0] = mat
    tree = mat.node_tree
    bsdf = tree.nodes["Principled BSDF"]
    bsdf.inputs["IOR"].default_value = 1.333
    pos = tree.nodes.new("ShaderNodeNewGeometry").outputs["Position"]
    last = None
    for scale, stretch, height in ((.8,(.5,2.4,1),.065),(3.8,(1.9,.85,1),.019)):
        axes = tree.nodes.new("ShaderNodeVectorMath")
        axes.operation = "MULTIPLY"
        axes.inputs[1].default_value = stretch
        tree.links.new(pos,axes.inputs[0])
        wave = tree.nodes.new("ShaderNodeTexNoise")
        wave.noise_dimensions = "4D"
        wave.inputs["Scale"].default_value = scale
        tree.links.new(axes.outputs[0],wave.inputs["Vector"])
        wave.inputs["W"].driver_add("default_value").driver.expression = "frame * .004"
        bump = tree.nodes.new("ShaderNodeBump")
        bump.inputs["Distance"].default_value = height
        bump.inputs["Strength"].default_value = .55
        tree.links.new(wave.outputs["Fac"],bump.inputs["Height"])
        if last:
            tree.links.new(last,bump.inputs["Normal"])
        last = bump.outputs["Normal"]
    tree.links.new(last,bsdf.inputs["Normal"])


def export_furniture():
    """Export the furnished room only from the saved passage scene."""
    names = ("Bracciolo","Schienale","Divano","Volume","Tavolo basso","Piede tavolo","Tappeto",
             "Consolle","Seduta imbottita","Cuscino di schienale","Cuscino oliva","Cuscino ruggine",
             "Plaid in lino a righe","Coppa in grès","Lampada, piede tornito","Paralume plissettato",
             "Cornice soggiorno D","Stampa soggiorno D","Bracciolo.001","Volume.001","Volume.002",
             "Seduta imbottita.001","Cuscino di schienale.001")
    objects = [bpy.data.objects[name] for name in names]
    assert all(obj.type == "MESH" and not obj.hide_render for obj in objects)
    from mathutils.bvhtree import BVHTree
    verts, faces = [], []
    depsgraph = bpy.context.evaluated_depsgraph_get()
    for obj in objects:
        obj = obj.evaluated_get(depsgraph)
        start = len(verts)
        verts.extend(obj.matrix_world @ vertex.co for vertex in obj.data.vertices)
        faces.extend([start + i for i in face.vertices] for face in obj.data.polygons)
    surface = BVHTree.FromPolygons(verts, faces)
    poses = json.loads((ROOT / "assets/seccheto-cinema/camere-D.json").read_text())["frames"]
    clearance, frame = min((surface.find_nearest(Vector(pose["cameraMeters"]))[3], pose["frame"]) for pose in poses)
    assert clearance > .14, (clearance, frame)
    print(f"D: camera-to-furniture clearance {clearance:.3f} m, frame {frame}, {len(poses)} poses", flush=True)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
        for slot in obj.material_slots:
            mat = slot.material
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if not bsdf:
                continue
            base = bsdf.inputs["Base Color"]
            if not base.is_linked:
                continue
            src = base.links[0].from_node
            if src.type == "VALTORGB":
                color = src.color_ramp.evaluate(.5)
                mat.node_tree.links.remove(base.links[0])
                base.default_value = color
            elif obj.name == "Stampa soggiorno D":
                image = next(node for node in mat.node_tree.nodes if node.type == "TEX_IMAGE")
                mat.node_tree.links.new(image.outputs["Color"],base)
    bpy.ops.export_scene.gltf(filepath=str(OUT/"arredo-living-d.glb"),use_selection=True,
                              export_format="GLB",export_animations=False,export_apply=True,
                              export_meshopt_compression_enable=True,export_meshopt_extension="EXT_meshopt_compression")


def rendered(path, resolution):
    """Resume interrupted jobs only for complete files of the current film gate."""
    if not path.is_file() or path.stat().st_size < 45:
        return False
    with path.open("rb") as png:
        header = png.read(24)
        if header[:8] != b"\x89PNG\r\n\x1a\n" or struct.unpack(">II", header[16:]) != resolution:
            return False
        png.seek(-12, 2)
        return png.read(12) == b"\x00\x00\x00\x00IEND\xaeB`\x82"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--probe", action="store_true")
    parser.add_argument("--save", action="store_true")
    parser.add_argument("--export-web", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    if args.export_web:
        export_furniture()
        return
    scene = bpy.context.scene
    camera = bpy.data.objects["Percorso D · 24 fps"]
    scene.camera = camera
    scene.view_settings.exposure = -.48
    if not bpy.data.objects.get("Paralume plissettato"):
        interiors(scene)
        sea(scene)
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.cycles.use_animated_seed = False
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "HIP"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "HIP"
    scene.cycles.device = "GPU" if any(d.use for d in prefs.devices) else "CPU"
    scene.render.use_persistent_data = True
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    OUT.mkdir(exist_ok=True, parents=True)
    data = json.loads((ROOT / "assets/seccheto-cinema/camere-D.json").read_text())
    for fmt in data["formats"]:
        name = fmt["name"]
        folder = OUT / name
        folder.mkdir(exist_ok=True)
        camera.data.sensor_height = fmt["sensorHeightMm"]
        scene.render.resolution_x, scene.render.resolution_y = (840,450) if name=="desktop" else (512,690)
        if args.save and name=="desktop":
            scene.frame_set(214)
            bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"Seccheto-soglia-D.blend"),copy=True,compress=True)
        for frame in ([180,214] if args.probe else range(FIRST,LAST+1)):
            path = folder / f"{frame:04d}.png"
            if not args.probe and rendered(path, (scene.render.resolution_x, scene.render.resolution_y)):
                continue
            scene.frame_set(frame)
            pose = data["frames"][frame-1]
            assert (camera.location-Vector(pose["cameraMeters"])).length < .00004
            scene.render.filepath = str(path)
            bpy.ops.render.render(write_still=True)
            print(f"PASSAGE {name} {frame}",flush=True)


if __name__ == "__main__":
    main()
