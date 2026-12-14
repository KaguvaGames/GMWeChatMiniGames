"""Writes the demo project's .yy files (never run gm-cli resourcetool). Re-run after adding an object/room/script here.
GML event code (*.gml) is never overwritten once it exists.

    python tools/gen_project.py
"""
import json, os, re, struct, uuid, wave, math

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME = 'GMWeChatMiniGames'
PRJ = os.path.join(ROOT, 'source', NAME + '_gml')

CREATE, STEP, DRAW, DRAW_GUI, CLEANUP, ASYNC_SOCIAL = (0, 0), (3, 0), (8, 0), (8, 64), (12, 0), (7, 70)
EVENT_FILES = {CREATE: 'Create_0', STEP: 'Step_0', DRAW: 'Draw_0', DRAW_GUI: 'Draw_64', CLEANUP: 'CleanUp_0', ASYNC_SOCIAL: 'Other_70'}
OBJECTS = {
    'obj_wx_app': [CREATE, STEP, DRAW_GUI],
    'obj_wx_tests': [CREATE, STEP, DRAW_GUI],
}
ROOMS = {'rm_wx_tests': ['obj_wx_tests'], 'rm_wx_demo': ['obj_wx_app']}   # first room: the tests (they go on to the demo unless autotest=1)
SCRIPTS = ['scr_wx_demo_ui']
SPRITES = ['spr_wx_logo']
SOUNDS = ['snd_wx_tap']
ROOM_W, ROOM_H = 720, 1280   # portrait, like most mini games


def write(path, text, binary=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if binary:
        with open(path, 'wb') as f:
            f.write(text)
    else:
        with open(path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(text)


def uid(s):
    return str(uuid.uuid5(uuid.NAMESPACE_URL, 'gmwechat/' + s))


def obj_yy(name):
    evs = ''.join('    {"$GMEvent":"v1","%%Name":"","collisionObjectId":null,"eventNum":%d,"eventType":%d,"isDnD":false,"name":"","resourceType":"GMEvent","resourceVersion":"2.0",},\n' % (n, t) for (t, n) in OBJECTS[name])
    return ('{\n  "$GMObject":"",\n  "%%Name":"%s",\n  "eventList":[\n%s  ],\n  "managed":true,\n  "name":"%s",\n  "overriddenProperties":[],\n'
            '  "parent":{"name":"Objects","path":"folders/Demo/Objects.yy",},\n  "parentObjectId":null,\n  "persistent":false,\n  "physicsAngularDamping":0.1,\n'
            '  "physicsDensity":0.5,\n  "physicsFriction":0.2,\n  "physicsGroup":1,\n  "physicsKinematic":false,\n  "physicsLinearDamping":0.1,\n'
            '  "physicsObject":false,\n  "physicsRestitution":0.1,\n  "physicsSensor":false,\n  "physicsShape":1,\n  "physicsShapePoints":[],\n'
            '  "physicsStartAwake":true,\n  "properties":[],\n  "resourceType":"GMObject",\n  "resourceVersion":"2.0",\n  "solid":false,\n'
            '  "spriteId":null,\n  "spriteMaskId":null,\n  "visible":true,\n}') % (name, evs, name)


def room_yy(name, objs):
    inst, order = [], []
    for i, o in enumerate(objs):
        iname = 'inst_%s_%d' % (name[3:], i)
        inst.append('{"$GMRInstance":"v4","%%Name":"%s","colour":4294967295,"frozen":false,"hasCreationCode":false,"ignore":false,"imageIndex":0,"imageSpeed":1.0,"inheritCode":false,"inheritedItemId":null,"inheritItemSettings":false,"isDnd":false,"name":"%s","objectId":{"name":"%s","path":"objects/%s/%s.yy",},"properties":[],"resourceType":"GMRInstance","resourceVersion":"2.0","rotation":0.0,"scaleX":1.0,"scaleY":1.0,"x":0.0,"y":0.0,}' % (iname, iname, o, o, o))
        order.append('    {"name":"%s","path":"rooms/%s/%s.yy",},\n' % (iname, name, name))
    views = ''.join('    {"hborder":32,"hport":%d,"hspeed":-1,"hview":%d,"inherit":false,"objectId":null,"vborder":32,"visible":false,"vspeed":-1,"wport":%d,"wview":%d,"xport":0,"xview":0,"yport":0,"yview":0,},\n' % (ROOM_H, ROOM_H, ROOM_W, ROOM_W) for _ in range(8))
    return ('{\n  "$GMRoom":"v1",\n  "%%Name":"%s",\n  "creationCodeFile":"",\n  "inheritCode":false,\n  "inheritCreationOrder":false,\n  "inheritLayers":false,\n'
            '  "instanceCreationOrder":[\n%s  ],\n  "isDnd":false,\n  "layers":[\n'
            '    {"$GMRInstanceLayer":"","%%Name":"Instances","depth":0,"effectEnabled":true,"effectType":null,"gridX":32,"gridY":32,"hierarchyFrozen":false,"inheritLayerDepth":false,"inheritLayerSettings":false,"inheritSubLayers":true,"inheritVisibility":true,"instances":[\n        %s\n      ],"layers":[],"name":"Instances","properties":[],"resourceType":"GMRInstanceLayer","resourceVersion":"2.0","userdefinedDepth":false,"visible":true,},\n'
            '    {"$GMRBackgroundLayer":"","%%Name":"Background","animationFPS":15.0,"animationSpeedType":0,"colour":4281019179,"depth":100,"effectEnabled":true,"effectType":null,"gridX":32,"gridY":32,"hierarchyFrozen":false,"hspeed":0.0,"htiled":false,"inheritLayerDepth":false,"inheritLayerSettings":false,"inheritSubLayers":true,"inheritVisibility":true,"layers":[],"name":"Background","properties":[],"resourceType":"GMRBackgroundLayer","resourceVersion":"2.0","spriteId":null,"stretch":false,"userdefinedAnimFPS":false,"userdefinedDepth":false,"visible":true,"vspeed":0.0,"vtiled":false,"x":0,"y":0,},\n'
            '  ],\n  "name":"%s",\n  "parent":{"name":"Rooms","path":"folders/Demo/Rooms.yy",},\n  "parentRoom":null,\n  "physicsSettings":{"inheritPhysicsSettings":false,"PhysicsWorld":false,"PhysicsWorldGravityX":0.0,"PhysicsWorldGravityY":10.0,"PhysicsWorldPixToMetres":0.1,},\n'
            '  "resourceType":"GMRoom",\n  "resourceVersion":"2.0",\n  "roomSettings":{"Height":%d,"inheritRoomSettings":false,"persistent":false,"Width":%d,},\n  "sequenceId":null,\n'
            '  "views":[\n%s  ],\n  "viewSettings":{"clearDisplayBuffer":true,"clearViewBackground":false,"enableViews":false,"inheritViewSettings":false,},\n  "volume":1.0,\n}') % (
                name, ''.join(order), ',\n        '.join(inst), name, ROOM_H, ROOM_W, views)


def script_yy(name, folder='folders/Demo/Scripts.yy', parent='Scripts'):
    return '{\n  "$GMScript":"v1",\n  "%%Name":"%s",\n  "isCompatibility":false,\n  "isDnD":false,\n  "name":"%s",\n  "parent":{"name":"%s","path":"%s",},\n  "resourceType":"GMScript",\n  "resourceVersion":"2.0",\n}' % (name, name, parent, folder)


def sprite(name, size=128):
    from PIL import Image, ImageDraw
    d = os.path.join(PRJ, 'sprites', name)
    frame, layer = uid(name + '/frame'), uid(name + '/layer')
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    g = ImageDraw.Draw(img)
    g.ellipse((4, 4, size - 5, size - 5), fill=(7, 193, 96, 255), outline=(255, 255, 255, 255), width=6)  # WeChat-ish green
    g.ellipse((size * 0.28, size * 0.3, size * 0.42, size * 0.44), fill=(255, 255, 255, 255))
    g.ellipse((size * 0.58, size * 0.3, size * 0.72, size * 0.44), fill=(255, 255, 255, 255))
    g.arc((size * 0.28, size * 0.4, size * 0.72, size * 0.75), 20, 160, fill=(255, 255, 255, 255), width=6)
    os.makedirs(os.path.join(d, 'layers', frame), exist_ok=True)
    img.save(os.path.join(d, frame + '.png'))
    img.save(os.path.join(d, 'layers', frame, layer + '.png'))
    yy = {"$GMSprite": "v2", "%Name": name, "bboxMode": 0, "bbox_bottom": size - 1, "bbox_left": 0, "bbox_right": size - 1, "bbox_top": 0,
          "collisionKind": 1, "collisionTolerance": 0, "DynamicTexturePage": False, "edgeFiltering": False, "For3D": False,
          "frames": [{"$GMSpriteFrame": "v1", "%Name": frame, "name": frame, "resourceType": "GMSpriteFrame", "resourceVersion": "2.0"}],
          "gridX": 0, "gridY": 0, "height": size, "HTile": False,
          "layers": [{"$GMImageLayer": "", "%Name": layer, "blendMode": 0, "displayName": "default", "isLocked": False, "name": layer, "opacity": 100.0, "resourceType": "GMImageLayer", "resourceVersion": "2.0", "visible": True}],
          "name": name, "nineSlice": None, "origin": 4, "parent": {"name": "Sprites", "path": "folders/Demo/Sprites.yy"}, "preMultiplyAlpha": False,
          "resourceType": "GMSprite", "resourceVersion": "2.0",
          "sequence": {"$GMSequence": "v1", "%Name": name, "autoRecord": True, "backdropHeight": 768, "backdropImageOpacity": 0.5, "backdropImagePath": "", "backdropWidth": 1366,
                       "backdropXOffset": 0.0, "backdropYOffset": 0.0,
                       "events": {"$KeyframeStore<MessageEventKeyframe>": "", "Keyframes": [], "resourceType": "KeyframeStore<MessageEventKeyframe>", "resourceVersion": "2.0"},
                       "eventStubScript": None, "eventToFunction": {}, "length": 1.0, "lockOrigin": False,
                       "moments": {"$KeyframeStore<MomentsEventKeyframe>": "", "Keyframes": [], "resourceType": "KeyframeStore<MomentsEventKeyframe>", "resourceVersion": "2.0"},
                       "name": name, "playback": 1, "playbackSpeed": 30.0, "playbackSpeedType": 0, "resourceType": "GMSequence", "resourceVersion": "2.0",
                       "seqHeight": float(size), "seqWidth": float(size), "showBackdrop": True, "showBackdropImage": False, "timeUnits": 1,
                       "tracks": [{"$GMSpriteFramesTrack": "", "builtinName": 0, "events": [], "inheritsTrackColour": True, "interpolation": 1, "isCreationTrack": False,
                                   "keyframes": {"$KeyframeStore<SpriteFrameKeyframe>": "", "Keyframes": [
                                       {"$Keyframe<SpriteFrameKeyframe>": "", "Channels": {"0": {"$SpriteFrameKeyframe": "", "Id": {"name": frame, "path": "sprites/%s/%s.yy" % (name, name)}, "resourceType": "SpriteFrameKeyframe", "resourceVersion": "2.0"}},
                                        "Disabled": False, "id": uid(name + '/key'), "IsCreationKey": False, "Key": 0.0, "Length": 1.0, "resourceType": "Keyframe<SpriteFrameKeyframe>", "resourceVersion": "2.0", "Stretch": False}],
                                                 "resourceType": "KeyframeStore<SpriteFrameKeyframe>", "resourceVersion": "2.0"},
                                   "modifiers": [], "name": "frames", "resourceType": "GMSpriteFramesTrack", "resourceVersion": "2.0", "spriteId": None, "trackColour": 0, "tracks": [], "traits": 0}],
                       "visibleRange": None, "volume": 1.0, "xorigin": size // 2, "yorigin": size // 2},
          "swatchColours": None, "swfPrecision": 0.5, "textureGroupId": {"name": "Default", "path": "texturegroups/Default"}, "type": 0, "VTile": False, "width": size}
    write(os.path.join(d, name + '.yy'), json.dumps(yy, indent=2))


def sound(name):
    d = os.path.join(PRJ, 'sounds', name)
    os.makedirs(d, exist_ok=True)
    rate, n = 22050, 22050 // 6
    with wave.open(os.path.join(d, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(b''.join(struct.pack('<h', int(9000 * math.sin(2 * math.pi * (880 - 400 * i / n) * i / rate) * (1 - i / n))) for i in range(n)))
    yy = {"$GMSound": "v2", "%Name": name, "audioGroupId": {"name": "audiogroup_default", "path": "audiogroups/audiogroup_default"},
          "bitDepth": 1, "channelFormat": 0, "compression": 0, "compressionQuality": 4, "conversionMode": 0, "duration": 0.0, "exportDir": "",
          "name": name, "parent": {"name": "Sounds", "path": "folders/Demo/Sounds.yy"}, "preload": True, "resourceType": "GMSound",
          "resourceVersion": "2.0", "sampleRate": 22050, "soundFile": name + ".wav", "volume": 1.0}
    write(os.path.join(d, name + '.yy'), json.dumps(yy, indent=2))


def extension_resources():
    """Extension + its scripts, only those that exist on disk (the extension is added in a later step)."""
    res = []
    for e in ('ExtensionCore', NAME):
        if os.path.exists(os.path.join(PRJ, 'extensions', e, e + '.yy')):
            res.append((e, 'extensions/%s/%s.yy' % (e, e)))
    for s in sorted(os.listdir(os.path.join(PRJ, 'scripts'))) if os.path.isdir(os.path.join(PRJ, 'scripts')) else []:
        if s not in SCRIPTS:
            res.append((s, 'scripts/%s/%s.yy' % (s, s)))
    return res


def make_demo():
    for o, evs in OBJECTS.items():
        d = os.path.join(PRJ, 'objects', o)
        write(os.path.join(d, o + '.yy'), obj_yy(o))
        for ev in evs:
            p = os.path.join(d, EVENT_FILES[ev] + '.gml')
            if not os.path.exists(p):
                write(p, '')
    for r, objs in ROOMS.items():
        write(os.path.join(PRJ, 'rooms', r, r + '.yy'), room_yy(r, objs))
    for s in SCRIPTS:
        write(os.path.join(PRJ, 'scripts', s, s + '.yy'), script_yy(s))
        p = os.path.join(PRJ, 'scripts', s, s + '.gml')
        if not os.path.exists(p):
            write(p, '')
    for s in SPRITES:
        if not os.path.exists(os.path.join(PRJ, 'sprites', s, s + '.yy')):
            sprite(s)
    for s in SOUNDS:
        if not os.path.exists(os.path.join(PRJ, 'sounds', s, s + '.yy')):
            sound(s)


def make_yyp():
    res = extension_resources()
    res += [(o, 'objects/%s/%s.yy' % (o, o)) for o in OBJECTS]
    res += [(r, 'rooms/%s/%s.yy' % (r, r)) for r in ROOMS]
    res += [(s, 'scripts/%s/%s.yy' % (s, s)) for s in SCRIPTS]
    res += [(s, 'sprites/%s/%s.yy' % (s, s)) for s in SPRITES]
    res += [(s, 'sounds/%s/%s.yy' % (s, s)) for s in SOUNDS]
    lines = ''.join('    {"id":{"name":"%s","path":"%s",},},\n' % r for r in res)
    rooms = ''.join('    {"roomId":{"name":"%s","path":"rooms/%s/%s.yy",},},\n' % (r, r, r) for r in ROOMS)
    folders = [(NAME, 'folders/%s.yy' % NAME), ('ExtensionCore', 'folders/ExtensionCore.yy'), ('Demo', 'folders/Demo.yy'), ('Objects', 'folders/Demo/Objects.yy'), ('Rooms', 'folders/Demo/Rooms.yy'),
               ('Scripts', 'folders/Demo/Scripts.yy'), ('Sprites', 'folders/Demo/Sprites.yy'), ('Sounds', 'folders/Demo/Sounds.yy')]
    fl = ''.join('    {"$GMFolder":"","%%Name":"%s","folderPath":"%s","name":"%s","resourceType":"GMFolder","resourceVersion":"2.0",},\n' % (n, p, n) for n, p in folders)
    dd = os.path.join(PRJ, 'datafiles')
    inc = ''.join('    {"$GMIncludedFile":"","%%Name":"%s","CopyToMask":-1,"filePath":"datafiles","name":"%s","resourceType":"GMIncludedFile","resourceVersion":"2.0",},\n' % (n, n)
                  for n in sorted(os.listdir(dd)) if not n.startswith('.')) if os.path.isdir(dd) else ''
    yyp = ('{\n  "$GMProject":"v1",\n  "%%Name":"%s",\n  "AudioGroups":[\n'
           '    {"$GMAudioGroup":"v1","%%Name":"audiogroup_default","exportDir":"","name":"audiogroup_default","resourceType":"GMAudioGroup","resourceVersion":"2.0","targets":-1,},\n'
           '  ],\n  "configs":{"children":[],"name":"Default",},\n  "defaultScriptType":0,\n  "Folders":[\n%s  ],\n  "ForcedPrefabProjectReferences":[],\n'
           '  "IncludedFiles":[\n%s  ],\n  "isEcma":false,\n  "LibraryEmitters":[],\n  "MetaData":{\n    "IDEVersion":"2024.14.4.222",\n  },\n'
           '  "name":"%s",\n  "resources":[\n%s  ],\n  "resourceType":"GMProject",\n  "resourceVersion":"2.0",\n  "RoomOrderNodes":[\n%s  ],\n'
           '  "templateType":"game",\n  "TextureGroups":[\n'
           '    {"$GMTextureGroup":"","%%Name":"Default","autocrop":true,"border":2,"compressFormat":"bz2","customOptions":"","directory":"","groupParent":null,"isScaled":true,"loadType":"default","mipsToGenerate":0,"name":"Default","resourceType":"GMTextureGroup","resourceVersion":"2.0","targets":-1,},\n'
           '  ],\n}') % (NAME, fl, inc, NAME, lines, rooms)
    write(os.path.join(PRJ, NAME + '.yyp'), yyp)


if __name__ == '__main__':
    make_demo()
    make_yyp()
    print('ok')
