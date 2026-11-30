#!/usr/bin/env python3
"""Creator Store CHARACTER models (brainrots etc.) -> assets/rbxmodels/<id>/model.glb KEEPING their real textures.
  python3 tools/roblox/charmodel.py get <assetId> [...]
Unlike models.py (furniture, textures stripped by design), every MeshPart keeps its UVs and its colour texture
(SurfaceAppearance ColorMap > MeshPart TextureID), exported as a glb node named 'tex~<n>' that engine/rbxmodel.js
loads with the texture bound. Plain Parts still come out as 'mat~...' nodes and get our library materials.
Same space rules as models.py: 1 stud = 0.34 m, turned 180 deg about y, floor at y 0, centred in x/z."""
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch, rbxm, rbxmesh, models

STUD = 0.34


def tex_of(p, kids):
    """texture asset id for a MeshPart: its SurfaceAppearance's ColorMap, else its own TextureID."""
    for k in kids:
        if k['class'] == 'SurfaceAppearance':
            tid = rbxm.asset_id(k['props'].get('ColorMap') or k['props'].get('ColorMapContent'))
            if tid: return tid
    return rbxm.asset_id(p['props'].get('TextureID') or p['props'].get('TextureContent'))


def convert(aid):
    import trimesh
    from PIL import Image
    import io
    inst = rbxm.parse(fetch.raw(aid)); kids = {}
    for i in inst: kids.setdefault(i['parent'], []).append(i)
    top = next((i for i in inst if i['parent'] == -1), None)
    warn, plain, textured = [], {}, []
    for p in inst:
        if p['class'] not in models.PART_CLASSES: continue
        pr = p['props']
        if (pr.get('Transparency') or 0) >= .95: continue
        cf = pr.get('CFrame') or {'pos': (0, 0, 0), 'rot': None}
        M = np.eye(4); M[:3, :3] = np.array(cf['rot'] or np.eye(3).ravel(), float).reshape(3, 3); M[:3, 3] = cf['pos']
        tid = tex_of(p, kids.get(p['id'], [])) if p['class'] == 'MeshPart' else None
        if p['class'] == 'MeshPart' and tid:
            mid = rbxm.asset_id(pr.get('MeshId') or pr.get('MeshContent'))
            if not mid: continue
            try:
                m = rbxmesh.parse(fetch.raw(mid))
                img = Image.open(io.BytesIO(fetch.raw(tid))).convert('RGBA')
            except Exception as e:
                warn.append(f'{mid}/{tid}: {e}'); continue
            v = m['v'].astype(float)
            size = np.array(pr.get('size') or pr.get('Size') or (1, 1, 1), float)
            init = np.array(pr.get('InitialSize') or (v.max(0) - v.min(0)), float)
            v *= size / np.where(init == 0, 1, init)
            g = trimesh.Trimesh(v, m['f'], vertex_normals=m['n'].astype(float), process=False)   # authored normals: no fix_normals (it would scramble nothing, but winding is CW-ish and recomputation lights them black)
            g.apply_transform(M)
            g.visual = trimesh.visual.TextureVisuals(uv=m['uv'].astype(float), image=img)
            textured.append(g)
        else:
            g = models.part_mesh(p, kids.get(p['id'], []), warn)
            if g is None or not len(g.faces): continue
            g.apply_transform(M)
            mat = models.MATERIALS.get(pr.get('Material'), 'Plastic'); col = pr.get('Color3uint8') or (163, 162, 165)
            tr = int(round((pr.get('Transparency') or 0) * 10))
            key = f'mat~{mat}~{"%02x%02x%02x" % tuple(col)}' + (f'~t{tr}' if tr else '')
            plain.setdefault(key, []).append(g)
    if not textured and not plain: raise RuntimeError('no readable parts')
    import trimesh
    allv = np.vstack([g.vertices for g in textured] + [g.vertices for v in plain.values() for g in v])
    lo, hi = allv.min(0), allv.max(0); c = (lo + hi) / 2
    T = np.diag([-STUD, STUD, -STUD, 1.0]); T[:3, 3] = [c[0] * STUD, -lo[1] * STUD, c[2] * STUD]
    sc = trimesh.Scene()
    for i, g in enumerate(textured):
        g.apply_transform(T); k = f'tex~{i}'
        sc.add_geometry(g, node_name=k, geom_name=k)
    for k, v in plain.items():
        g = trimesh.util.concatenate(v); g.apply_transform(T); g.fix_normals()
        sc.add_geometry(g, node_name=k, geom_name=k)
    d = os.path.join(models.OUT, str(aid)); os.makedirs(d, exist_ok=True)
    sc.export(os.path.join(d, 'model.glb'))
    size = ((hi - lo) * STUD).round(3).tolist()
    meta = {'id': aid, 'name': (top or {}).get('props', {}).get('Name'), 'size_m': size, 'char': True,
            'textured_parts': len(textured), 'plain_groups': len(plain), 'warnings': warn[:10]}
    json.dump(meta, open(os.path.join(d, 'meta.json'), 'w'), indent=1)
    lib = json.load(open(models.LIB)) if os.path.exists(models.LIB) else {}
    lib[str(aid)] = {'name': meta['name'], 'size_m': size, 'char': True}
    json.dump(lib, open(models.LIB, 'w'), indent=1)
    print(aid, meta['name'], 'size', size, 'textured', len(textured), 'plain', len(plain), 'warn', warn[:3])
    return meta


if __name__ == '__main__':
    for aid in models.ids_of(sys.argv[2:] if sys.argv[1] == 'get' else sys.argv[1:]):
        convert(aid)
