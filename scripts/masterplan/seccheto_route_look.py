"""Scene adjustments shared by the Cycles scroll and the photographic studies."""
import bpy


def route_look(scene):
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
