"""Parametric 3D model of the A-frame house (approximate dimensions in meters).
Axes: X = across the house, Y = along the ridge (front gable at y=0), Z = up."""
import numpy as np
import trimesh

WOOD = [62, 42, 30, 255]
WOOD_LINE = [45, 30, 22, 255]
ROOF = [58, 40, 29, 255]
STONE = [178, 168, 152, 255]
CHIMNEY = [192, 182, 166, 255]
GLASS = [45, 58, 70, 170]
FRAME = [35, 25, 18, 255]
DECK = [112, 82, 58, 255]
GRASS = [72, 118, 52, 255]
PATH = [150, 145, 135, 255]

parts = {}  # name -> list of meshes


def add(name, mesh, color):
    mesh.visual.face_colors = color
    parts.setdefault(name, []).append(mesh)


def box(x0, x1, y0, y1, z0, z1):
    return trimesh.creation.box(bounds=[[min(x0, x1), min(y0, y1), min(z0, z1)],
                                        [max(x0, x1), max(y0, y1), max(z0, z1)]])


def prism_xz(pts_xz, y0, y1):
    """Convex polygon in the XZ plane extruded along Y."""
    pts = [[x, y, z] for (x, z) in pts_xz for y in (y0, y1)]
    return trimesh.convex.convex_hull(np.array(pts))


# ---------------- main dimensions ----------------
BASE = 1.2          # stone plinth height
APEX = 9.7          # inner apex height
D = 8.0             # A-frame depth along ridge
HW_IN = 3.65        # inner half-width at plinth level


def hw(z):  # inner half-width of the A at height z
    return HW_IN * (APEX - z) / (APEX - BASE)


# ---------------- ground ----------------
add("ground", box(-25, 20, -18, 25, -0.05, 0.0), GRASS)
add("ground", box(-13.5, -9.5, -4.0, 0.35, 0.0, 0.02), PATH)

# ---------------- stone plinths ----------------
add("plinth", box(-3.75, 3.75, 0.0, D, 0, BASE), STONE)
add("plinth", box(-9.0, -2.6, 1.6, D, 0, BASE), STONE)
# basement door in front plinth
add("door", box(2.2, 3.0, -0.03, 0.0, 0.0, 1.05), [150, 135, 110, 255])
add("door", box(2.15, 3.05, -0.04, -0.01, 1.05, 1.1), FRAME)

# ---------------- A-frame roof ----------------
Y0, Y1 = -0.45, D + 0.4
OUT_APEX, OUT_BASE = APEX + 0.35, 4.05
for s in (1, -1):
    add("roof", prism_xz([(0, OUT_APEX), (s * OUT_BASE, BASE + 0.05),
                          (s * HW_IN, BASE + 0.05), (0, APEX)], Y0, Y1), ROOF)
    # vertical roof boards (ribs running down the slope)
    d = np.array([s * OUT_BASE, BASE + 0.05 - OUT_APEX])
    n = np.array([d[1], -d[0]]) * (-s)
    n = n / np.linalg.norm(n) * 0.05
    a, b = np.array([0, OUT_APEX]), np.array([s * OUT_BASE, BASE + 0.05])
    for y in np.arange(Y0 + 0.1, Y1 - 0.05, 0.32):
        add("roof_boards", prism_xz([tuple(a), tuple(b), tuple(a + n), tuple(b + n)],
                                    y, y + 0.07), [50, 34, 24, 255])
# ridge cap
add("roof", prism_xz([(0, OUT_APEX + 0.12), (0.25, OUT_APEX - 0.4),
                      (-0.25, OUT_APEX - 0.4)], Y0, Y1), [48, 33, 24, 255])

# ---------------- front gable ----------------
ZL = 3.9  # top of the lower clad wall
add("gable_wall", prism_xz([(-hw(BASE), BASE), (hw(BASE), BASE),
                            (hw(ZL), ZL), (-hw(ZL), ZL)], 0.05, 0.3), WOOD)
for z in np.arange(BASE + 0.22, ZL, 0.22):  # horizontal boards
    w = hw(z) - 0.02
    add("gable_boards", box(-w, w, 0.02, 0.05, z, z + 0.03), WOOD_LINE)
add("gable_wall", box(-hw(ZL), hw(ZL), -0.05, 0.3, ZL, ZL + 0.08), FRAME)  # ledge
# big triangular glazing
add("gable_glass", prism_xz([(-hw(ZL + 0.1) + 0.1, ZL + 0.1), (hw(ZL + 0.1) - 0.1, ZL + 0.1),
                             (0, APEX - 0.35)], 0.45, 0.5), GLASS)
add("gable_wall", box(-0.04, 0.04, 0.4, 0.45, ZL + 0.1, APEX - 0.5), FRAME)  # mullion
# two small windows
for cx in (-1.35, 1.35):
    add("windows", box(cx - 0.42, cx + 0.42, -0.04, 0.05, 2.35, 3.35), FRAME)
    add("windows", box(cx - 0.32, cx + 0.32, -0.06, -0.03, 2.45, 3.25), GLASS)
# back gable (closed)
add("gable_wall", prism_xz([(-HW_IN, BASE), (HW_IN, BASE), (0, APEX)], D - 0.3, D - 0.05), WOOD)

# ---------------- side annex (flat roof) ----------------
AX0, AX1, AY0, AY1, AZ = -9.0, -2.6, 1.6, D, 4.3
add("annex", box(AX0, AX1, AY0, AY1, BASE, AZ), WOOD)
add("annex_roof", box(AX0 - 0.45, AX1 + 0.2, AY0 - 0.45, AY1 + 0.3, AZ, AZ + 0.28), ROOF)
for x in np.arange(AX0 + 0.15, AX1, 0.3):            # vertical battens, front face
    add("annex_battens", box(x, x + 0.06, AY0 - 0.05, AY0, BASE, AZ), WOOD_LINE)
for y in np.arange(AY0 + 0.15, AY1, 0.3):            # vertical battens, end face
    if not (1.85 < y < 4.05):
        add("annex_battens", box(AX0 - 0.05, AX0, y, y + 0.06, BASE, AZ), WOOD_LINE)
# glazing on the annex end (towards the deck)
add("annex_windows", box(AX0 - 0.08, AX0 + 0.01, 1.9, 4.0, BASE + 0.3, AZ - 0.2), FRAME)
for (ya, yb) in ((2.0, 2.9), (3.0, 3.9)):
    add("annex_windows", box(AX0 - 0.1, AX0 - 0.07, ya, yb, BASE + 0.4, AZ - 0.3), GLASS)
add("annex_windows", box(AX0 - 0.11, AX0 - 0.08, 1.9, 4.0, 2.75, 2.85), FRAME)

# ---------------- chimney ----------------
CX0, CX1, CY0, CY1 = -4.3, -3.55, 4.6, 5.35
add("chimney", box(CX0, CX1, CY0, CY1, AZ, 8.4), CHIMNEY)
for i in range(4):  # stacked cap slats
    z = 8.4 + i * 0.14
    add("chimney", box(CX0 - 0.05, CX1 + 0.05, CY0 - 0.05, CY1 + 0.05, z, z + 0.07), CHIMNEY)
add("chimney", box(CX0 - 0.08, CX1 + 0.08, CY0 - 0.08, CY1 + 0.08, 8.96, 9.06), CHIMNEY)

# ---------------- deck + stairs ----------------
DX0, DX1, DY0, DY1, DZ = -12.2, -9.0, 1.6, 6.0, BASE
add("deck", box(DX0, DX1, DY0, DY1, DZ - 0.15, DZ), DECK)
for x in (DX0 + 0.1, DX1 - 0.15):
    for y in (DY0 + 0.1, DY1 - 0.15):
        add("deck", box(x, x + 0.12, y, y + 0.12, 0, DZ - 0.15), DECK)
RH = DZ + 1.0
SX0, SX1 = -12.1, -10.4  # stair opening on the front edge
rails = [((DX0, DX0 + 0.08), (DY0, DY1)),           # left side
         ((DX0, DX1), (DY1 - 0.08, DY1)),           # back side
         ((SX1, DX1), (DY0, DY0 + 0.08))]           # front side right of stairs
for (xr, yr) in rails:
    add("railing", box(xr[0], xr[1], yr[0], yr[1], RH - 0.08, RH), DECK)
    lx, ly = xr[1] - xr[0], yr[1] - yr[0]
    along_x = lx > ly
    L = lx if along_x else ly
    for t in np.arange(0.0, L, 0.14):
        if along_x:
            add("railing", box(xr[0] + t, xr[0] + t + 0.04, yr[0], yr[1], DZ, RH), DECK)
        else:
            add("railing", box(xr[0], xr[1], yr[0] + t, yr[0] + t + 0.04, DZ, RH), DECK)
add("railing", box(SX1 - 0.1, SX1, DY0, DY0 + 0.1, DZ, RH + 0.05), DECK)  # newel post
STEPS, RISE, RUN = 5, BASE / 5, 0.3
for i in range(1, STEPS):
    y1 = DY0 - (i - 1) * RUN
    add("stairs", box(SX0, SX1, y1 - RUN, y1, 0, DZ - i * RISE), DECK)
# stair side walls (stringers) with handrail on the right
add("stairs", prism_xz([(0, 0)], 0, 0) if False else
    box(SX1, SX1 + 0.08, DY0 - (STEPS - 1) * RUN, DY0, 0, 0.25), DECK)
add("railing", trimesh.convex.convex_hull(np.array([
    [SX1, DY0, RH], [SX1 + 0.08, DY0, RH], [SX1, DY0, RH - 0.08], [SX1 + 0.08, DY0, RH - 0.08],
    [SX1, DY0 - (STEPS - 1) * RUN, 1.0], [SX1 + 0.08, DY0 - (STEPS - 1) * RUN, 1.0],
    [SX1, DY0 - (STEPS - 1) * RUN, 0.92], [SX1 + 0.08, DY0 - (STEPS - 1) * RUN, 0.92]])), DECK)

# ---------------- export ----------------
scene = trimesh.Scene()
R = trimesh.transformations.rotation_matrix(-np.pi / 2, [1, 0, 0])  # Z-up -> Y-up for glTF
for name, meshes in parts.items():
    m = trimesh.util.concatenate(meshes)
    scene.add_geometry(m, node_name=name, geom_name=name)

scene_yup = scene.copy()
scene_yup.apply_transform(R)
scene_yup.export("out/a_frame_kuca.glb")
scene_yup.export("out/a_frame_kuca.obj")
trimesh.util.concatenate([g for g in scene.dump()]).export("out/a_frame_kuca.stl")
print({k: len(v) for k, v in parts.items()})
print("bounds (Z-up):", scene.bounds)
