#!/usr/bin/env python3
"""
Parametric 3D-printable slide-on clipboard slingshot anchor STL generator.
Produces 100% watertight, manifold binary STL files (zero supports, print flat on Z=0).
"""
import math
import os
import struct


def cross2(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def poly_area(pts):
    a = 0.0
    n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        a += x1 * y2 - x2 * y1
    return 0.5 * a


def point_in_tri(p, a, b, c):
    c1 = cross2(a, b, p)
    c2 = cross2(b, c, p)
    c3 = cross2(c, a, p)
    return (c1 >= -1e-9 and c2 >= -1e-9 and c3 >= -1e-9)


def triangulate_ccw(pts):
    """Ear-clipping triangulation for a simple CCW 2D polygon. Returns list of (i, j, k) index triples."""
    idx = list(range(len(pts)))
    tris = []
    guard = 0
    while len(idx) > 3:
        guard += 1
        if guard > len(pts) * len(pts) + 50:
            raise RuntimeError("Ear-clipping failed; check polygon simplicity/winding.")
        ear_found = False
        m = len(idx)
        for k in range(m):
            i_prev = idx[(k - 1) % m]
            i_curr = idx[k]
            i_next = idx[(k + 1) % m]
            a, b, c = pts[i_prev], pts[i_curr], pts[i_next]
            if cross2(a, b, c) <= 1e-9:
                continue
            inside = False
            for j in idx:
                if j in (i_prev, i_curr, i_next):
                    continue
                if point_in_tri(pts[j], a, b, c):
                    inside = True
                    break
            if not inside:
                tris.append((i_prev, i_curr, i_next))
                idx.pop(k)
                ear_found = True
                break
        if not ear_found:
            raise RuntimeError("No ear found in polygon.")
    tris.append((idx[0], idx[1], idx[2]))
    return tris


def build_anchor_mesh(
    slot_back=3.4,
    slot_mouth=3.9,
    clip_depth=26.0,
    clip_width=22.0,
    post_width=10.0,
    mirror_z=False,
    x_offset=0.0,
    y_offset=0.0,
):
    """
    Build a watertight manifold mesh for one clipboard slingshot anchor.
    XY plane = U-clip + top retaining hook post profile (printed flat on Z=0, zero supports).
    Z = width along clipboard edge (0 .. clip_width).
    Post spans z = 0 .. post_width (touching build plate -> zero supports).
    """
    spine = 4.0
    bot_t = 3.2
    top_y = bot_t + slot_mouth + 2.8  # ~9.9 mm top jaw surface

    slot_bot = bot_t
    slot_top_back = bot_t + slot_back
    slot_top_mouth = bot_t + slot_mouth
    mouth_x = clip_depth - 2.0  # 24.0 mm, last 2 mm is lead-in chamfer

    # Base U-clip 2D profile (CCW), with explicit split vertices at the post base (x=9.0 and x=2.5 on top_y)
    # Vertex indices 0..11
    base_pts = [
        (0.0, 0.0),                        # 0: outer bottom-left
        (clip_depth, 0.0),                 # 1: bottom jaw tip outer
        (clip_depth, slot_bot - 0.8),      # 2: bottom jaw chamfer start
        (mouth_x, slot_bot),               # 3: slot bottom mouth
        (spine, slot_bot),                 # 4: slot bottom back
        (spine, slot_top_back),            # 5: slot top back
        (mouth_x, slot_top_mouth),         # 6: slot top mouth
        (clip_depth, slot_top_mouth + 0.8),# 7: top jaw chamfer end
        (clip_depth, top_y),               # 8: top jaw tip outer
        (9.0, top_y),                      # 9: post base right (shared)
        (2.5, top_y),                      # 10: post base left (shared)
        (0.0, top_y),                      # 11: outer top-left
    ]

    # Post 2D profile rising from (9.0, top_y) -> around mushroom/hook -> (2.5, top_y) (CCW)
    neck_top = top_y + 6.5
    head_top = top_y + 9.8
    post_chain = [
        (9.0, neck_top),                   # neck right
        (10.6, neck_top + 1.3),            # right lip flare
        (10.6, head_top),                  # right head top
        (0.4, head_top),                   # left head top (overhang lip retains band)
        (0.4, neck_top + 1.3),             # left lip flare
        (2.5, neck_top),                   # neck left
    ]

    # Full profile for z = 0..post_width: insert post_chain between idx 9 and idx 10
    full_pts = base_pts[:10] + post_chain + base_pts[10:]
    # Post-only cap polygon at z = post_width (CCW): [base_pts[9]] + post_chain + [base_pts[10]]
    post_cap_pts = [base_pts[9]] + post_chain + [base_pts[10]]

    assert poly_area(base_pts) > 0, "base_pts must be CCW"
    assert poly_area(full_pts) > 0, "full_pts must be CCW"
    assert poly_area(post_cap_pts) > 0, "post_cap_pts must be CCW"

    # Build vertex list cleanly with exact shared vertices so mesh is 100% manifold
    # Map (x, y, z) rounded -> index
    verts = []
    vmap = {}

    def vid(x, y, z):
        if mirror_z:
            # Mirror across X so Left and Right clips are true mirror pairs, keeping Z >= 0
            x = clip_depth - x
        x += x_offset
        y += y_offset
        key = (round(x, 5), round(y, 5), round(z, 5))
        if key not in vmap:
            vmap[key] = len(verts)
            verts.append(key)
        return vmap[key]

    tris = []

    def add_tri(a, b, c):
        if mirror_z:
            tris.append((a, c, b))  # flip winding when X is mirrored
        else:
            tris.append((a, b, c))

    # 1. Bottom cap at z = 0 (outward normal -Z -> CW in XY)
    for i, j, k in triangulate_ccw(full_pts):
        add_tri(
            vid(full_pts[i][0], full_pts[i][1], 0.0),
            vid(full_pts[k][0], full_pts[k][1], 0.0),
            vid(full_pts[j][0], full_pts[j][1], 0.0),
        )

    # 2. Side walls of full_pts from z = 0 to z = post_width
    nf = len(full_pts)
    for i in range(nf):
        p0 = full_pts[i]
        p1 = full_pts[(i + 1) % nf]
        v00 = vid(p0[0], p0[1], 0.0)
        v10 = vid(p1[0], p1[1], 0.0)
        v11 = vid(p1[0], p1[1], post_width)
        v01 = vid(p0[0], p0[1], post_width)
        add_tri(v00, v10, v11)
        add_tri(v00, v11, v01)

    # 3. Post top cap at z = post_width (outward normal +Z -> CCW in XY)
    for i, j, k in triangulate_ccw(post_cap_pts):
        add_tri(
            vid(post_cap_pts[i][0], post_cap_pts[i][1], post_width),
            vid(post_cap_pts[j][0], post_cap_pts[j][1], post_width),
            vid(post_cap_pts[k][0], post_cap_pts[k][1], post_width),
        )

    # 4. Side walls of base_pts from z = post_width to z = clip_width
    nb = len(base_pts)
    for i in range(nb):
        p0 = base_pts[i]
        p1 = base_pts[(i + 1) % nb]
        v00 = vid(p0[0], p0[1], post_width)
        v10 = vid(p1[0], p1[1], post_width)
        v11 = vid(p1[0], p1[1], clip_width)
        v01 = vid(p0[0], p0[1], clip_width)
        add_tri(v00, v10, v11)
        add_tri(v00, v11, v01)

    # 5. Top cap of base_pts at z = clip_width (outward normal +Z -> CCW in XY)
    for i, j, k in triangulate_ccw(base_pts):
        add_tri(
            vid(base_pts[i][0], base_pts[i][1], clip_width),
            vid(base_pts[j][0], base_pts[j][1], clip_width),
            vid(base_pts[k][0], base_pts[k][1], clip_width),
        )

    return verts, tris


def verify_manifold(verts, tris, label=""):
    edges = {}
    vol = 0.0
    for a, b, c in tris:
        for u, v in ((a, b), (b, c), (c, a)):
            edges[(u, v)] = edges.get((u, v), 0) + 1
        va, vb, vc = verts[a], verts[b], verts[c]
        vol += (
            va[0] * (vb[1] * vc[2] - vb[2] * vc[1])
            - va[1] * (vb[0] * vc[2] - vb[2] * vc[0])
            + va[2] * (vb[0] * vc[1] - vb[1] * vc[0])
        ) / 6.0

    bad = [e for e, cnt in edges.items() if cnt != 1 or edges.get((e[1], e[0]), 0) != 1]
    if bad:
        raise RuntimeError(f"[{label}] Non-manifold mesh! {len(bad)} unmatched edges.")
    if vol <= 0:
        raise RuntimeError(f"[{label}] Inverted normals! Signed volume = {vol:.2f} mm^3")
    cm3 = vol / 1000.0
    grams_pla = cm3 * 1.24
    print(f"[OK] {label}: {len(tris)} tris, 0 manifold errors, vol={cm3:.2f} cm^3 (~{grams_pla:.1f} g PLA)")


def write_binary_stl(path, meshes):
    all_tris = []
    for verts, tris in meshes:
        for a, b, c in tris:
            all_tris.append((verts[a], verts[b], verts[c]))

    header = b"Clipboard Slingshot Anchor Pair - Zero-Support Print Flat on Z=0".ljust(80, b"\x00")[:80]
    with open(path, "wb") as f:
        f.write(header)
        f.write(struct.pack("<I", len(all_tris)))
        for v0, v1, v2 in all_tris:
            ux, uy, uz = v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]
            vx, vy, vz = v2[0] - v0[0], v2[1] - v0[1], v2[2] - v0[2]
            nx = uy * vz - uz * vy
            ny = uz * vx - ux * vz
            nz = ux * vy - uy * vx
            mag = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
            f.write(
                struct.pack(
                    "<12fH",
                    nx / mag, ny / mag, nz / mag,
                    v0[0], v0[1], v0[2],
                    v1[0], v1[1], v1[2],
                    v2[0], v2[1], v2[2],
                    0,
                )
            )


def main():
    out_dir = os.path.dirname(os.path.abspath(__file__))

    # 1. Standard clipboard + laminated mat (tapered slot 3.4 -> 3.9 mm)
    left_std = build_anchor_mesh(slot_back=3.4, slot_mouth=3.9, mirror_z=False, x_offset=0.0)
    right_std = build_anchor_mesh(slot_back=3.4, slot_mouth=3.9, mirror_z=True, x_offset=34.0)
    verify_manifold(*left_std, "std_left")
    verify_manifold(*right_std, "std_right")
    write_binary_stl(os.path.join(out_dir, "clipboard_anchor_pair_standard.stl"), [left_std, right_std])

    # 2. Thicker plastic clipboard + laminated mat (tapered slot 4.0 -> 4.5 mm)
    left_thk = build_anchor_mesh(slot_back=4.0, slot_mouth=4.5, mirror_z=False, x_offset=0.0)
    right_thk = build_anchor_mesh(slot_back=4.0, slot_mouth=4.5, mirror_z=True, x_offset=34.0)
    verify_manifold(*left_thk, "thick_left")
    verify_manifold(*right_thk, "thick_right")
    write_binary_stl(os.path.join(out_dir, "clipboard_anchor_pair_thick.stl"), [left_thk, right_thk])

    # 3. Tight fit for standard hardboard clipboards (tapered slot 2.8 -> 3.2 mm)
    left_tight = build_anchor_mesh(slot_back=2.8, slot_mouth=3.2, mirror_z=False, x_offset=0.0)
    right_tight = build_anchor_mesh(slot_back=2.8, slot_mouth=3.2, mirror_z=True, x_offset=34.0)
    verify_manifold(*left_tight, "tight_left")
    verify_manifold(*right_tight, "tight_right")
    write_binary_stl(os.path.join(out_dir, "clipboard_anchor_pair_tight.stl"), [left_tight, right_tight])

    # 4. Extra-tight press-fit for thin/slippery clipboards (tapered slot 2.3 -> 2.7 mm)
    left_xtight = build_anchor_mesh(slot_back=2.3, slot_mouth=2.7, mirror_z=False, x_offset=0.0)
    right_xtight = build_anchor_mesh(slot_back=2.3, slot_mouth=2.7, mirror_z=True, x_offset=34.0)
    verify_manifold(*left_xtight, "extra_tight_left")
    verify_manifold(*right_xtight, "extra_tight_right")
    write_binary_stl(os.path.join(out_dir, "clipboard_anchor_pair_extra_tight.stl"), [left_xtight, right_xtight])


if __name__ == "__main__":
    main()
