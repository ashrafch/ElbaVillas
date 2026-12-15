"""Scene adjustments shared by the Cycles scroll and the photographic studies."""
import bpy
from mathutils import Vector


def _footprint(ob):
    corners = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    return (min(c.x for c in corners), min(c.y for c in corners), min(c.z for c in corners),
            max(c.x for c in corners), max(c.y for c in corners))


def separate_slabs(scene, gap=.003):
    """Raise the underside of balcony slabs that the export left coplanar with a ceiling.

    The Cinema 4D export places some balcony slabs inside the interior slabs,
    with the two undersides in the same plane. Coincident faces trap the light
    and render as a black band on the ceiling (living room D, under the loggia).
    Only the underside moves, by three millimetres; the walking surface stays.
    Returns the plane heights that were separated, for reporting.
    """
    slabs = [o for o in scene.objects if o.type == "MESH" and o.parent and "solai_interni" in o.parent.name]
    planes = []
    for ob in scene.objects:
        if ob.type != "MESH" or not ob.parent or "solai_balconi" not in ob.parent.name:
            continue
        x0, y0, z0, x1, y1 = _footprint(ob)
        for other in slabs:
            a0, b0, c0, a1, b1 = _footprint(other)
            if abs(c0 - z0) < .001 and a0 < x1 and x0 < a1 and b0 < y1 and y0 < b1:
                break
        else:
            continue
        if ob.data.users > 1:
            ob.data = ob.data.copy()
        lift = ob.matrix_world.inverted().to_3x3() @ Vector((0, 0, gap))
        world = ob.matrix_world
        for v in ob.data.vertices:
            if abs((world @ v.co).z - z0) < .001:
                v.co += lift
        ob.data.update()
        planes.append((ob.name, round(z0, 3), (round(x0, 2), round(y0, 2), round(x1, 2), round(y1, 2))))
    return planes


def route_look(scene):
    separate_slabs(scene)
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
