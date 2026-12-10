#!/usr/bin/env python3
"""
Generate 6 watertight, support-free 3D-printable Mystery Mass toppers (.stl)
for the Jumpeez Pop-Up Energy Challenge lab.

Features:
- Exact 3.0 mm diameter cylindrical through-hole (r = 1.5 mm) along Z-axis
  for snug friction fit with an unused aluminum pop rivet.
- Flat bottom and <= 45 deg overhangs (prints 100% support-free on FDM printers).
- Radially balanced around the Z-axis so Jumpeez launch straight up without wobbling.
- Six visually distinct shapes spanning ~3 g to ~20 g in solid (100% infill) PLA
  (density = 1.24 g/cm^3).

Run:
    python generate_jumpeez_models.py
"""

import math
import os
import struct
from collections import Counter

# Core parameters
HOLE_DIAMETER_MM = 3.0
HOLE_RADIUS_MM = HOLE_DIAMETER_MM / 2.0
PLA_DENSITY_G_CM3 = 1.24
N_THETA = 240  # Divisible by 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 30, 40, 48, 60

OUT_DIR = os.path.dirname(os.path.abspath(__file__))


def vec_sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def vec_cross(a, b):
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def vec_dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def vec_norm(v):
    mag = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
    if mag < 1e-12:
        return (0.0, 0.0, 0.0)
    return (v[0] / mag, v[1] / mag, v[2] / mag)


def build_annular_mesh(profile_fn, n_theta=N_THETA):
    """
    Build a guaranteed-watertight toroidal/annular mesh from a closed cross-section
    profile function:
        profile_fn(theta) -> list of (r, z) tuples forming a closed loop
    Every (r, z) list must have the same length M for all theta.
    The loop should wind counter-clockwise in the (r, z) plane:
      (r_hole, 0) -> (r_outer, 0) -> ... outer wall ... -> (r_hole, z_top) -> back to (r_hole, 0).
    """
    rings = []
    for i in range(n_theta):
        theta = 2.0 * math.pi * i / n_theta
        ct = math.cos(theta)
        st = math.sin(theta)
        pts = profile_fn(theta)
        ring = [(r * ct, r * st, z) for (r, z) in pts]
        rings.append(ring)

    m = len(rings[0])
    triangles = []
    for i in range(n_theta):
        i_next = (i + 1) % n_theta
        r0 = rings[i]
        r1 = rings[i_next]
        for j in range(m):
            j_next = (j + 1) % m
            v00 = r0[j]
            v10 = r1[j]
            v11 = r1[j_next]
            v01 = r0[j_next]
            # Two triangles per quad, outward winding for CCW (r, z) profile
            triangles.append((v00, v10, v11))
            triangles.append((v00, v11, v01))

    # Ensure positive signed volume (outward normals)
    vol = signed_volume_mm3(triangles)
    if vol < 0:
        triangles = [(a, c, b) for (a, b, c) in triangles]
        vol = -vol
    return triangles, vol


def signed_volume_mm3(triangles):
    total = 0.0
    for a, b, c in triangles:
        total += vec_dot(a, vec_cross(b, c))
    return total / 6.0


def verify_watertight(triangles):
    """Verify every directed edge (u, v) has an exact opposite partner (v, u)."""
    edge_counts = Counter()

    def q(v):
        return (round(v[0], 5), round(v[1], 5), round(v[2], 5))

    for a, b, c in triangles:
        qa, qb, qc = q(a), q(b), q(c)
        if qa == qb or qb == qc or qc == qa:
            continue
        edge_counts[(qa, qb)] += 1
        edge_counts[(qb, qc)] += 1
        edge_counts[(qc, qa)] += 1

    bad = 0
    for (u, v), cnt in edge_counts.items():
        if cnt != 1 or edge_counts.get((v, u), 0) != 1:
            bad += 1
    return bad == 0


def bounding_box(triangles):
    xs, ys, zs = [], [], []
    for a, b, c in triangles:
        for v in (a, b, c):
            xs.append(v[0])
            ys.append(v[1])
            zs.append(v[2])
    return (min(xs), max(xs), min(ys), max(ys), min(zs), max(zs))


def write_binary_stl(filepath, triangles, header_text="Jumpeez Mystery Mass Topper"):
    header = header_text.encode("ascii", errors="ignore")[:80].ljust(80, b" ")
    with open(filepath, "wb") as f:
        f.write(header)
        f.write(struct.pack("<I", len(triangles)))
        for a, b, c in triangles:
            n = vec_norm(vec_cross(vec_sub(b, a), vec_sub(c, a)))
            f.write(
                struct.pack(
                    "<12fH",
                    n[0], n[1], n[2],
                    a[0], a[1], a[2],
                    b[0], b[1], b[2],
                    c[0], c[1], c[2],
                    0,
                )
            )


# ---------------------------------------------------------------------------
# Polar radius helpers for exact polygons, stars, and gears
# ---------------------------------------------------------------------------

def regular_polygon_r(theta, sides, circumradius, phase=0.0):
    """Exact polar radius r(theta) of a regular N-gon with given circumradius."""
    sector = 2.0 * math.pi / sides
    a = ((theta - phase) % sector) - sector / 2.0
    inradius = circumradius * math.cos(math.pi / sides)
    return inradius / math.cos(a)


def star_r(theta, points, r_outer, r_inner):
    """Exact straight-edged N-pointed star polar radius r(theta)."""
    half_sector = math.pi / points
    a = theta % (2.0 * half_sector)
    if a > half_sector:
        a = 2.0 * half_sector - a
    # Segment from (r_outer, 0) to (r_inner * cos(half_sector), r_inner * sin(half_sector))
    x0, y0 = r_outer, 0.0
    x1, y1 = r_inner * math.cos(half_sector), r_inner * math.sin(half_sector)
    # Ray (r*cos(a), r*sin(a)) intersects segment P0 -> P1
    dx, dy = x1 - x0, y1 - y0
    ca, sa = math.cos(a), math.sin(a)
    denom = ca * dy - sa * dx
    if abs(denom) < 1e-12:
        return r_outer
    # Cross product formula: r = (x0*y1 - y0*x1) / (ca*dy - sa*dx)
    return (x0 * y1 - y0 * x1) / denom


def gear_r(theta, teeth, r_root, r_tip):
    """Trapezoidal spur gear polar radius r(theta)."""
    sector = 2.0 * math.pi / teeth
    u = (theta % sector) / sector  # 0..1 within one tooth pitch
    # 0.00..0.28: root valley
    # 0.28..0.38: rising flank
    # 0.38..0.62: tooth tip
    # 0.62..0.72: falling flank
    # 0.72..1.00: root valley
    if u < 0.28 or u >= 0.72:
        return r_root
    elif u < 0.38:
        t = (u - 0.28) / 0.10
        return r_root + t * (r_tip - r_root)
    elif u < 0.62:
        return r_tip
    else:
        t = (0.72 - u) / 0.10
        return r_root + t * (r_tip - r_root)


# ---------------------------------------------------------------------------
# 6 Mystery Mass Topper Profiles (all with exact 3.0 mm center through-hole)
# ---------------------------------------------------------------------------

def profile_01_mini_star(theta):
    """5-pointed star (~3.0 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    r = star_r(theta, points=5, r_outer=14.6, r_inner=7.2)
    h = 8.8
    ch = 0.8
    return [
        (rh, 0.0),
        (r, 0.0),
        (r, h - ch),
        (r - ch, h),
        (rh, h),
    ]


def profile_02_hex_nut(theta):
    """Chunky 6-sided hex nut (~6.0 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    r = regular_polygon_r(theta, sides=6, circumradius=13.7)
    h = 10.8
    ch = 1.2
    return [
        (rh, 0.0),
        (r, 0.0),
        (r, h - ch),
        (r - ch, h),
        (rh, h),
    ]


def profile_03_royal_crown(theta):
    """6-point royal crown with recessed center hub for rivet head (~9.0 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    r_base = 13.6
    r_mid = 14.8
    r_inner_wall = 11.2
    # 6 smooth crown peaks around the rim
    wave = 0.5 * (1.0 + math.cos(6.0 * theta))  # 0..1
    z_rim = 11.5 + 4.8 * (wave ** 1.35)
    z_hub = 9.5
    return [
        (rh, 0.0),
        (r_base, 0.0),
        (r_mid, z_rim),
        (r_inner_wall, z_rim),
        (r_inner_wall - 0.8, z_hub),
        (rh, z_hub),
    ]


def profile_04_ufo_saucer(theta):
    """Flying saucer with beveled rim and smooth cockpit dome (~12.0 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    pts = [
        (rh, 0.0),
        (14.5, 0.0),
        (18.0, 4.2),   # 40 deg outward bevel (support-free)
        (18.0, 5.4),   # crisp saucer rim
        (13.2, 8.8),   # upper deck taper
    ]
    # Smooth dome from r=11.5, z=8.8 up to flat rivet pad r=4.2, z=14.6
    n_dome = 8
    for k in range(n_dome + 1):
        t = k / n_dome
        ang = t * (math.pi / 2.0)
        r = 4.2 + (11.5 - 4.2) * math.cos(ang)
        z = 8.8 + (14.6 - 8.8) * math.sin(ang)
        pts.append((r, z))
    pts.append((rh, 14.6))
    return pts


def profile_05_cog_gear(theta):
    """8-tooth mechanical gear with raised center boss (~16.0 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    r = gear_r(theta, teeth=8, r_root=15.0, r_tip=18.8)
    h = 14.2
    ch = 0.8
    return [
        (rh, 0.0),
        (r, 0.0),
        (r, h - ch),
        (r - ch, h),
        (8.6, h),
        (7.8, h + 1.2),  # raised center boss for rivet seating
        (rh, h + 1.2),
    ]


def profile_06_stepped_pyramid(theta):
    """3-tier square stepped pyramid / trophy podium (~18.4 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    # Square circumradius = (side / 2) * sqrt(2)
    s2 = math.sqrt(2.0)
    r1 = regular_polygon_r(theta, sides=4, circumradius=18.0 * s2, phase=math.pi / 4.0)  # 36x36 mm
    r2 = regular_polygon_r(theta, sides=4, circumradius=14.2 * s2, phase=math.pi / 4.0)  # 28.4x28.4 mm
    r3 = regular_polygon_r(theta, sides=4, circumradius=10.2 * s2, phase=math.pi / 4.0)  # 20.4x20.4 mm
    return [
        (rh, 0.0),
        (r1, 0.0),
        (r1, 7.0),
        (r2, 7.0),
        (r2, 12.2),
        (r3, 12.2),
        (r3, 16.2),
        (rh, 16.2),
    ]


def shuriken_r(theta, blades=4, r_inner=6.4, r_outer=17.4):
    """Swept 4-blade ninja shuriken polar curve (C4 radially symmetric)."""
    sector = 2.0 * math.pi / blades
    u = (theta % sector) / sector  # 0..1 within one blade
    if u < 0.24:
        # Sharp leading edge sweeping out to tip
        t = u / 0.24
        return r_inner + (r_outer - r_inner) * (t ** 0.72)
    else:
        # Curved trailing edge sweeping back into next valley
        t = (u - 0.24) / 0.76
        return r_inner + (r_outer - r_inner) * ((1.0 - t) ** 1.65)


def profile_07_ninja_shuriken(theta):
    """4-blade swept ninja shuriken with raised central rivet collar (~4.5 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    r = shuriken_r(theta, blades=4, r_inner=6.4, r_outer=17.6)
    h_blade = 6.2
    h_boss = 8.4
    return [
        (rh, 0.0),
        (r, 0.0),
        (r, h_blade - 1.2),
        (max(5.8, r - 1.4), h_blade),
        (5.6, h_blade),
        (4.8, h_boss),
        (rh, h_boss),
    ]


def profile_08_lucky_clover(theta):
    """4-leaf lucky clover with plump heart-notched leaves (~5.2 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    r = 10.8 + 4.4 * math.cos(4.0 * theta) - 1.6 * math.cos(8.0 * theta)
    h = 8.4
    ch = 1.0
    return [
        (rh, 0.0),
        (r, 0.0),
        (r, h - ch),
        (r - ch, h),
        (rh, h),
    ]


def profile_09_lotus_flower(theta):
    """6-petal sculpted lotus flower with recessed rivet center (~7.2 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    petal = 0.5 * (1.0 + math.cos(6.0 * theta))  # 0 at valley, 1 at petal tip
    r_base = 8.8 + 2.4 * (petal ** 0.7)
    r_mid = 10.6 + 4.2 * (petal ** 0.85)
    r_tip = 11.2 + 5.6 * (petal ** 1.0)
    z_rim = 10.4 + 4.0 * (petal ** 1.2)
    r_cup = 9.4 + 3.2 * (petal ** 1.0)
    z_hub = 8.6
    return [
        (rh, 0.0),
        (r_base, 0.0),
        (r_mid, 5.6),
        (r_tip, z_rim),
        (r_cup, z_rim),
        (6.4, z_hub),
        (rh, z_hub),
    ]


def profile_10_volcano_crater(theta):
    """Ridged volcanic cone with sunken caldera crater (~9.8 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    ridge = 1.0 + 0.08 * math.cos(8.0 * theta) + 0.03 * math.cos(16.0 * theta + 0.6)
    z_rim = 14.4 + 0.7 * math.cos(8.0 * theta)
    z_hub = 9.4
    return [
        (rh, 0.0),
        (17.4 * ridge, 0.0),
        (16.0 * ridge, 3.6),
        (13.8 * ridge, 7.6),
        (11.6 * ridge, 11.4),
        (10.0 * ridge, z_rim),
        (8.6 * ridge, z_rim),
        (6.2, z_hub),
        (rh, z_hub),
    ]


def profile_11_top_hat(theta):
    """Classic gentleman's top hat with brim, hatband, and flared crown (~11.0 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    return [
        (rh, 0.0),
        (17.5, 0.0),
        (17.5, 2.3),
        (16.8, 2.8),
        (12.2, 2.8),
        (12.2, 5.4),   # raised hatband
        (11.4, 5.8),
        (12.6, 15.4),  # classic subtle outward flare (< 8 deg, support-free)
        (12.0, 16.0),
        (10.4, 16.0),
        (9.8, 14.8),   # recessed flat top for rivet head
        (rh, 14.8),
    ]


def profile_12_twisted_vortex(theta):
    """Helically twisted 6-fin turbo vortex (~13.0 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    h = 15.2
    n_steps = 14
    twist_rad = math.radians(50.0)
    pts = [(rh, 0.0)]
    for k in range(n_steps + 1):
        t = k / n_steps
        z = t * h
        ang = theta + t * twist_rad
        r = 14.8 + 4.4 * math.cos(6.0 * ang) + 0.7 * math.cos(12.0 * ang)
        # Slight top chamfer on final step
        if k == n_steps:
            pts.append((r - 0.7, z))
        else:
            pts.append((r, z))
    pts.append((rh, h))
    return pts


def profile_13_cut_diamond(theta):
    """12-faceted brilliant-cut gemstone (~14.8 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    r_base = regular_polygon_r(theta, sides=12, circumradius=13.0)
    r_girdle = regular_polygon_r(theta, sides=12, circumradius=19.0)
    r_table = regular_polygon_r(theta, sides=12, circumradius=12.8)
    return [
        (rh, 0.0),
        (r_base, 0.0),
        (r_girdle, 7.6),   # 38 deg pavilion flare (support-free)
        (r_girdle, 9.0),   # crisp faceted girdle
        (r_table, 15.4),   # upper crown bezel facets
        (rh, 15.4),
    ]


def battlement_wave(theta, merlons=6):
    """Crisp trapezoidal battlement profile (0 = embrasure, 1 = merlon)."""
    sector = 2.0 * math.pi / merlons
    u = (theta % sector) / sector
    if u < 0.42:
        return 1.0
    elif u < 0.48:
        return 1.0 - (u - 0.42) / 0.06
    elif u < 0.94:
        return 0.0
    else:
        return (u - 0.94) / 0.06


def profile_14_castle_rook(theta):
    """Medieval castle turret / chess rook with 6 battlements (~16.5 g at 100% PLA)."""
    rh = HOLE_RADIUS_MM
    z_top = 13.4 + 3.2 * battlement_wave(theta, merlons=6)
    return [
        (rh, 0.0),
        (19.2, 0.0),
        (19.2, 2.8),
        (16.0, 4.8),
        (15.6, 9.4),
        (18.8, 13.0),  # 41 deg corbel flare (support-free)
        (18.8, z_top),
        (14.8, z_top),
        (14.2, 12.6),  # recessed turret floor for rivet head
        (rh, 12.6),
    ]


MODELS = [
    ("01_mini_star_3g.stl", "Mini Star", profile_01_mini_star),
    ("02_hex_nut_6g.stl", "Hex Nut", profile_02_hex_nut),
    ("03_royal_crown_9g.stl", "Royal Crown", profile_03_royal_crown),
    ("04_ufo_saucer_12g.stl", "UFO Saucer", profile_04_ufo_saucer),
    ("05_cog_gear_16g.stl", "8-Tooth Gear", profile_05_cog_gear),
    ("06_stepped_pyramid_20g.stl", "Stepped Pyramid", profile_06_stepped_pyramid),
    ("07_ninja_shuriken_4g.stl", "Ninja Shuriken", profile_07_ninja_shuriken),
    ("08_lucky_clover_5g.stl", "Lucky Clover", profile_08_lucky_clover),
    ("09_lotus_flower_7g.stl", "Lotus Flower", profile_09_lotus_flower),
    ("10_volcano_crater_10g.stl", "Volcano Crater", profile_10_volcano_crater),
    ("11_top_hat_11g.stl", "Top Hat", profile_11_top_hat),
    ("12_twisted_vortex_13g.stl", "Twisted Vortex", profile_12_twisted_vortex),
    ("13_cut_diamond_15g.stl", "Cut Diamond", profile_13_cut_diamond),
    ("14_castle_rook_17g.stl", "Castle Rook", profile_14_castle_rook),
]


def main():
    print(f"Generating {len(MODELS)} Jumpeez Mystery Mass STLs (hole = {HOLE_DIAMETER_MM:.1f} mm)...")
    print("-" * 88)
    print(f"{'Filename':<30} {'Dim (mm)':<20} {'Vol (cm3)':>9} {'100% PLA':>9} {'20% PLA*':>9} {'Manifold':>9}")
    print("-" * 88)
    for fname, label, fn in MODELS:
        tris, vol_mm3 = build_annular_mesh(fn)
        ok = verify_watertight(tris)
        if not ok:
            raise RuntimeError(f"Mesh {fname} failed watertight check!")
        xmin, xmax, ymin, ymax, zmin, zmax = bounding_box(tris)
        dx, dy, dz = xmax - xmin, ymax - ymin, zmax - zmin
        vol_cm3 = vol_mm3 / 1000.0
        mass_100 = vol_cm3 * PLA_DENSITY_G_CM3
        mass_20 = mass_100 * 0.55  # Typical estimate with 3 walls + 4 top/bottom + 20% infill
        out_path = os.path.join(OUT_DIR, fname)
        write_binary_stl(out_path, tris, header_text=f"Jumpeez {label} (3.0mm hole)")
        dim_str = f"{dx:.1f}x{dy:.1f}x{dz:.1f}"
        print(f"{fname:<30} {dim_str:<20} {vol_cm3:>9.2f} {mass_100:>8.1f}g {mass_20:>8.1f}g {'OK':>9}")
    print("-" * 88)
    print("*20% PLA mass is approximate; weigh each printed topper on a lab scale before class.")


if __name__ == "__main__":
    main()
