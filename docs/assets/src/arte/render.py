"""Recompone la portada de Ramons-Dev con recortes locales y exporta GIF y WebP."""
import math
import os
from pathlib import Path
import re
import subprocess
import tempfile

import cairo

SRC = Path(__file__).resolve().parent
OUT = SRC.parents[1] / 'arte'
W, H = 1120, 630
BRAND_W, LOGO_SIZE = 320, 304
LOGO = OUT.parents[1] / 'brand' / 'calvodev-logo.png'
FPS, FRAMES = 12, 60

# Recortes a 1120 × 630. Cada punta se inclina sobre su propia bisagra;
# la franja inferior de la cresta, la frente y la oreja quedan en la base.
HAIR = (
    ([(634, 71), (656, 62), (670, 73), (682, 77), (697, 89), (716, 113),
      (722, 134), (706, 144), (686, 132), (664, 109), (649, 91)], (709, 141), -13, .00),
    ([(677, 38), (694, 40), (713, 40), (724, 66), (734, 76), (744, 103),
      (746, 128), (734, 143), (717, 135), (704, 113), (692, 94), (685, 67)], (733, 141), 6, .05),
    ([(735, 79), (738, 48), (736, 29), (753, 37), (765, 45), (771, 69),
      (779, 81), (780, 104), (787, 130), (769, 149), (744, 143), (739, 116)], (764, 145), 14, .10),
    ([(770, 85), (786, 57), (792, 44), (807, 48), (812, 49), (807, 70),
      (810, 83), (801, 108), (800, 129), (792, 149), (778, 148), (773, 132)], (787, 145), -8, .13),
    ([(796, 109), (815, 88), (831, 75), (838, 69), (853, 78), (847, 95),
      (840, 104), (834, 122), (819, 139), (809, 149), (795, 147), (791, 134)], (807, 145), 17, .18),
)
ROLLER = [(442, 320), (452, 308), (470, 294), (498, 274), (536, 250), (551, 245),
          (566, 249), (575, 257), (582, 254), (594, 268), (606, 285), (611, 295),
          (608, 304), (584, 337), (568, 358), (565, 362), (575, 378), (568, 387),
          (558, 376), (554, 365), (557, 353), (578, 324), (598, 296), (596, 288),
          (582, 267), (580, 269), (585, 284), (585, 295), (578, 302), (568, 310),
          (565, 325), (559, 331), (555, 325), (554, 318), (536, 332), (524, 340),
          (517, 352), (515, 374), (510, 380), (506, 375), (506, 356), (501, 360),
          (497, 382), (487, 384), (485, 372), (480, 368), (476, 378), (474, 386),
          (468, 384), (465, 375), (458, 370), (451, 364), (446, 360), (441, 353),
          (439, 345), (439, 332)]
ROLLER_REPAIR = [(429, 321), (461, 294), (487, 273), (529, 239), (549, 232), (579, 240),
                 (593, 250), (619, 284), (621, 304), (606, 327), (580, 358), (578, 378),
                 (557, 391), (541, 390), (531, 382), (517, 388), (513, 409), (510, 432),
                 (507, 454), (504, 479), (488, 482), (481, 465), (470, 422), (460, 409),
                 (455, 445), (441, 463), (433, 454), (435, 412), (437, 381), (431, 368),
                 (425, 346)]
GRIP = [(552, 391), (562, 385), (569, 382), (579, 379), (586, 371), (592, 369),
        (600, 371), (608, 385), (620, 390), (631, 406), (604, 421), (576, 418),
        (554, 410), (549, 403)]
SCRAP = [(889, 114), (894, 100), (897, 89), (899, 73), (907, 78), (910, 88),
         (905, 95), (905, 101), (900, 107), (893, 113)]
TAPE = [(931, 148), (940, 132), (948, 120), (957, 102), (973, 82), (985, 56),
        (1006, 71), (1017, 79), (1005, 94), (993, 105), (983, 124), (973, 136),
        (963, 147), (953, 152), (945, 154)]


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-hide_banner', '-loglevel', 'error',
                    '-filter_threads', '1', '-filter_complex_threads', '1', *map(str, args)], check=True)


def trace(ctx, points):
    ctx.move_to(*points[0])
    for point in points[1:]:
        ctx.line_to(*point)
    ctx.close_path()


def surface():
    return cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)


def paint(ctx, image, x=0, y=0):
    ctx.set_source_surface(image, x, y)
    ctx.paint()


def cutout(base, outline):
    layer = surface()
    ctx = cairo.Context(layer)
    trace(ctx, outline)
    ctx.clip()
    paint(ctx, base)
    return layer


def paper_patch(ctx, base, outline, dx, dy, margin=0):
    ctx.save()
    trace(ctx, outline)
    ctx.set_source_surface(base, dx, dy)
    if margin:
        ctx.set_line_width(margin)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke_preserve()
    ctx.fill()
    ctx.restore()


def ink(ctx, points, color):
    trace(ctx, points)
    ctx.set_source_rgba(*color)
    ctx.fill()


def place(ctx, layer, pivot, angle, dx=0, dy=0):
    ctx.save()
    ctx.translate(pivot[0]+dx, pivot[1]+dy)
    ctx.rotate(math.radians(angle))
    ctx.translate(-pivot[0], -pivot[1])
    paint(ctx, layer)
    ctx.restore()


def bend(ctx, layer, hinge, lean, stretch):
    # La cizalla y la escala convergen en la bisagra, lejos de la oreja.
    ctx.save()
    ctx.transform(cairo.Matrix(xy=-lean, x0=hinge[1]*lean,
                               yy=1+stretch, y0=-hinge[1]*stretch))
    paint(ctx, layer)
    ctx.restore()


def drip(ctx, x, y, dx, travel, t, phase, duration, rose):
    u = (t-phase) / duration
    if not 0 < u < 1:
        return
    alpha = min(1, u*20, (1-u)*18)
    yy = y + travel*u**1.48
    xx = x + dx*u
    ctx.save()
    ctx.translate(xx, yy)
    ctx.rotate(-math.atan2(dx, travel))
    ctx.move_to(0, -13-13*u)
    ctx.curve_to(2, -8, 8, -2, 7, 5)
    ctx.curve_to(6, 14, -8, 13, -8, 5)
    ctx.curve_to(-8, -1, -3, -6, 0, -13-13*u)
    ctx.set_source_rgba(*rose, alpha)
    ctx.fill_preserve()
    ctx.set_source_rgba(.19, .07, .15, alpha*.84)
    ctx.set_line_width(1.8)
    ctx.stroke()
    ctx.move_to(-2, -2)
    ctx.line_to(-3, 6)
    ctx.set_line_width(2.1)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_source_rgba(1, .79, .82, alpha*.92)
    ctx.stroke()
    ctx.restore()


def wash(ctx, mask, phase, strength):
    if not .09 < phase < 1.46:
        return
    grow = smooth((phase-.09)/.48)
    end = smooth((phase-.92)/.53)
    alpha = 1 - end
    ctx.save()
    ctx.translate(497, 361)
    ctx.rotate(math.radians(-8))
    ctx.scale(strength, strength)
    # El frente de la tinta sigue al rodillo durante el golpe y se disuelve al volver.
    ctx.rectangle(-426*grow, -102, 426*grow+17, 188)
    ctx.clip()
    ctx.set_source_surface(mask, -496, -98)
    ctx.paint_with_alpha(alpha)
    ctx.restore()


def paint_streak():
    layer = surface()
    ctx = cairo.Context(layer)
    # La franja se forma a la izquierda del rodillo. Los recortes del título
    # tapan su centro, pero se ve el papel pintado por arriba y por abajo.
    ctx.translate(70, 98)
    points = [(7, -13), (-21, -25), (-73, -35), (-99, -63), (-163, -56),
              (-208, -61), (-262, -42), (-318, -45), (-369, -26), (-419, -22),
              (-402, -10), (-421, 4), (-393, 8), (-419, 20), (-392, 27),
              (-386, 37), (-412, 44), (-360, 51), (-368, 67), (-319, 62),
              (-271, 68), (-240, 55), (-181, 58), (-151, 47), (-98, 41),
              (-72, 32), (-33, 34), (-7, 17), (15, 12)]
    # Coordenadas positivas: el origen de la pincelada queda en x=496.
    ctx.translate(426, 0)
    ink(ctx, points, (.78, .25, .45, .98))
    ink(ctx, [(-404, 10), (-351, -12), (-308, -16), (-268, -25), (-193, -32),
              (-119, -28), (-65, -19), (-13, -7), (-16, 13), (-67, 22),
              (-136, 29), (-179, 33), (-248, 39), (-294, 43), (-347, 32),
              (-361, 39), (-380, 31)], (.93, .35, .55, 1))
    ink(ctx, [(-402, 4), (-340, -9), (-285, -7), (-227, -21), (-167, -23),
              (-98, -19), (-43, -14), (-69, -4), (-124, -6), (-189, 1),
              (-260, 5), (-320, 15), (-363, 12)], (1, .63, .69, .9))
    ink(ctx, [(-375, 43), (-312, 42), (-290, 47), (-246, 40), (-214, 42),
              (-171, 35), (-122, 32), (-54, 20), (-76, 32), (-135, 39),
              (-175, 47), (-243, 52), (-298, 53)], (.43, .13, .29, .58))
    # Trama fija dentro de la pintura, para que la tinta no parezca plástico.
    ctx.save()
    trace(ctx, points)
    ctx.clip()
    ctx.set_source_rgba(.26, .08, .19, .22)
    for y in range(-56, 68, 5):
        for x in range(-417, 13, 6):
            if (x*17+y*13) % 29 < 18:
                ctx.new_sub_path()
                ctx.arc(x + (y % 3), y, .85 + ((x+y) % 3)*.30, 0, 2*math.pi)
    ctx.fill()
    ctx.restore()
    return layer


def smooth(u):
    u = min(max(u, 0), 1)
    return u*u*(3-2*u)


def pulse(t, lead, hold, trail):
    return smooth(t/lead) * (1-smooth((t-hold)/trail))


def pose(t):
    # La escena descansa en ambos extremos. Los recortes se actualizan a saltos.
    if t < .5 or t >= 4.5:
        return 0., 0., 0.
    start, strength = (.5, 1.) if t < 2.75 else (2.75, .78)
    phase = t-start
    stop = int(phase*9)/9
    kick = pulse(stop, .30, .59, .55) - .24*pulse(stop-1.00, .12, .19, .32)
    return phase, strength, kick*strength


def brand_paper(base):
    layer = cairo.ImageSurface(cairo.FORMAT_ARGB32, W + BRAND_W, H)
    ctx = cairo.Context(layer)
    # El borde de unión cruza el corte de la imagen en lugar de seguirlo.
    paper_patch(ctx, base, [
        (1109, 0), (1440, 0), (1440, 630), (1044, 630), (1054, 621),
        (1059, 609), (1075, 603), (1082, 586), (1090, 583), (1093, 556),
        (1104, 543), (1098, 526), (1106, 500), (1099, 481), (1108, 463),
        (1100, 448), (1103, 426), (1095, 399), (1102, 382), (1095, 363),
        (1103, 344), (1095, 320), (1102, 307), (1098, 280), (1107, 259),
        (1100, 240), (1106, 218), (1096, 204), (1090, 185), (1100, 164),
        (1091, 141), (1080, 138), (1085, 118), (1074, 98), (1083, 81),
        (1080, 68), (1095, 51), (1094, 39), (1107, 25), (1104, 12),
    ], 1040, 0)

    # Tiras tomadas de la orilla crema y del pie entintado del collage.
    cream = cutout(base, [(410, 4), (428, 0), (582, 0), (593, 4), (574, 10),
                          (543, 15), (505, 10), (476, 12), (450, 22), (416, 24)])
    inked = cutout(base, [(392, 629), (410, 610), (430, 608), (437, 600),
                          (454, 601), (468, 590), (487, 592), (508, 579), (538, 576),
                          (556, 585), (566, 605), (576, 630)])
    place(ctx, inked, (392, 629), -15, 673, 22)
    place(ctx, cream, (410, 4), -24, 881, 631)

    # Papel ciruela oscuro, con el grano del original debajo del logo.
    patch = [(1174, 122), (1190, 120), (1204, 111), (1229, 116), (1247, 109),
             (1266, 116), (1298, 112), (1328, 122), (1344, 117), (1360, 126),
             (1386, 130), (1396, 143), (1423, 148), (1433, 166), (1440, 169),
             (1440, 466), (1428, 473), (1421, 493), (1399, 490), (1380, 511),
             (1359, 514), (1341, 522), (1319, 519), (1295, 532), (1276, 526),
             (1249, 529), (1231, 517), (1211, 521), (1194, 508), (1172, 506),
             (1159, 486), (1140, 478), (1136, 457), (1122, 446), (1125, 427),
             (1116, 412), (1122, 389), (1113, 368), (1118, 350), (1110, 327),
             (1117, 304), (1109, 290), (1119, 265), (1115, 246), (1129, 226),
             (1128, 203), (1140, 192), (1139, 174), (1151, 159), (1150, 147)]
    ink(ctx, [(x + 1, y + 4) for x, y in patch], (.12, .06, .10, .62))
    paper_patch(ctx, base, patch, 1068, -14)
    ink(ctx, patch, (.09, .04, .10, .64))

    logo = cairo.ImageSurface.create_from_png(str(LOGO))
    ctx.translate(W + (BRAND_W - LOGO_SIZE) / 2, (H - LOGO_SIZE) / 2)
    ctx.scale(LOGO_SIZE / logo.get_width(), LOGO_SIZE / logo.get_height())
    paint(ctx, logo)
    return layer


def render(scratch):
    ffmpeg('-threads', 1, '-i', SRC / 'portada-base.webp', '-frames:v', 1,
           '-update', 1, scratch / 'base.png')
    ffmpeg('-threads', 1, '-i', SRC / 'portada.svg', '-pix_fmt', 'rgba', '-frames:v', 1,
           '-update', 1, scratch / 'lettering.png')
    base = cairo.ImageSurface.create_from_png(str(scratch / 'base.png'))
    lettering = cairo.ImageSurface.create_from_png(str(scratch / 'lettering.png'))
    brand = brand_paper(base)
    roller, grip, scrap, tape = (cutout(base, points) for points in (ROLLER, GRIP, SCRAP, TAPE))
    hair = [(cutout(base, points), hinge, degrees, delay) for points, hinge, degrees, delay in HAIR]
    streak = paint_streak()

    backing = surface()
    bg = cairo.Context(backing)
    paint(bg, base)
    for points, _, _, _ in HAIR:
        paper_patch(bg, base, points, 355, -19, 3)
    # Conserva las raíces y todos los píxeles de la frente y la oreja.
    bg.save()
    bg.rectangle(620, 139, 270, 32)
    bg.clip()
    seam = cairo.LinearGradient(0, 139, 0, 153)
    seam.add_color_stop_rgba(0, 0, 0, 0, 0)
    seam.add_color_stop_rgba(1, 0, 0, 0, 1)
    bg.set_source_surface(base)
    bg.mask(seam)
    bg.restore()

    # El fondo se limita al área ocupada por el rodillo y sus gotas originales.
    # Se toma la textura crema de una zona limpia del mismo panel, no del rodillo.
    repair = surface()
    rc = cairo.Context(repair)
    rc.set_source_surface(base, 157, 115)
    rc.paint()
    cream = [(489, 210), (643, 211), (641, 366), (624, 372), (612, 381),
             (560, 373), (542, 377), (521, 381), (501, 377), (486, 369),
             (487, 352), (483, 331), (487, 279)]
    ctx = cairo.Context(repair)
    trace(ctx, cream)
    ctx.clip()
    texture = cairo.ImageSurface(cairo.FORMAT_ARGB32, 11, 10)
    tc = cairo.Context(texture)
    paint(tc, base, -600, -353)
    sample = cairo.SurfacePattern(texture)
    sample.set_extend(cairo.EXTEND_REFLECT)
    ctx.set_source(sample)
    ctx.paint()
    # Continúa la trama de impresión desde el borde de la viñeta.
    for y in range(235, 379, 4):
        for x in range(485, 577, 4):
            falloff = max(0, 1-(x-486+(y-249)*.26)/105)
            if falloff:
                ctx.new_path()
                ctx.arc(x+(y%7)*.44, y, .25+.82*falloff, 0, 2*math.pi)
                ctx.set_source_rgba(.35, .18, .17, .48*falloff)
                ctx.fill()
    paper_patch(bg, repair, ROLLER_REPAIR, 0, 0)
    paint(bg, grip)
    paper_patch(bg, base, SCRAP, 82, -22, 7)
    paper_patch(bg, base, TAPE, -91, -23, 7)

    for i in range(FRAMES):
        t = i / FPS
        phase, strength, roll = pose(t)
        stop = int(phase*9)/9
        fly = strength*pulse(stop-.10, .45, .66, .67)
        tips = [strength*pulse(stop-delay, .34, .54, .54) for _, _, _, delay in hair]
        frame = cairo.ImageSurface(cairo.FORMAT_ARGB32, W + BRAND_W, H)
        ctx = cairo.Context(frame)
        moving = roll or fly or any(tips)
        paint(ctx, backing if moving else base)
        paint(ctx, brand)
        if moving:
            for (layer, hinge, degrees, _), tip in zip(hair, tips, strict=True):
                ctx.save()
                # Justo por encima de la raíz fija, reduce el salto del recorte.
                ctx.rectangle(595, 0, 320, 147)
                ctx.clip()
                stretch = (.08 if degrees > 10 else -.05)*tip
                bend(ctx, layer, hinge, math.tan(math.radians(degrees))*tip, stretch)
                ctx.restore()
            place(ctx, scrap, (897, 99), 51*fly, 82*fly, -62*fly)
            place(ctx, tape, (973, 111), 32*fly, 74*fly, -33*fly)
        wash(ctx, streak, phase, strength)
        if moving:
            place(ctx, roller, (571, 382), -27*roll)
            paint(ctx, grip)
            # Astillas chicas siguen trayectorias separadas de los recortes de origen.
            for x, y, dx, dy, size, color in (
                    (619, 118, -100, -76, 14, (.95, .67, .71)),
                    (870, 104, 104, -73, 10, (.88, .81, .64)),
                    (865, 128, 56, 42, 11, (.93, .39, .52)),
                    (952, 149, 121, 45, 13, (.69, .84, .75))):
                ctx.save()
                ctx.translate(x+dx*fly, y+dy*fly)
                ctx.rotate(1.6*fly)
                ink(ctx, [(-size, 0), (3, -4), (size, 2), (1, 5)], (*color, min(1, fly*2)))
                ctx.restore()
        paint(ctx, lettering)
        if strength:
            drip(ctx, 458, 427, -8, 158, phase, .35, 1.15, (.99, .31, .53))
            drip(ctx, 477, 406, 12, 174, phase, .52, 1.19, (.82, .19, .42))
            drip(ctx, 449, 388, 12, 179, phase, .64, 1.05, (.94, .43, .63))
            drip(ctx, 511, 371, -4, 169, phase, .73, 1.07, (.71, .17, .40))
        frame.write_to_png(str(scratch / f'pose-{i:02}.png'))

    sequence = scratch / 'pose-%02d.png'
    palette = scratch / 'palette.png'
    ffmpeg('-framerate', FPS, '-i', sequence, '-vf', 'palettegen=stats_mode=full',
           '-frames:v', 1, '-update', 1, palette)
    ffmpeg('-framerate', FPS, '-i', sequence, '-i', palette,
           '-lavfi', 'paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
           '-gifflags', '+offsetting+transdiff', '-map_metadata', -1, '-loop', 0,
           OUT / 'portada.gif')
    ffmpeg('-threads', 1, '-i', scratch / 'pose-00.png', '-map_metadata', -1,
           '-frames:v', 1, '-c:v', 'libwebp', '-preset', 'picture', '-quality', 90,
           OUT / 'portada.webp')


if __name__ == '__main__':
    meminfo = Path('/proc/meminfo').read_text()
    if int(re.search(r'^MemAvailable:\s+(\d+)', meminfo, re.M)[1]) < 2500 * 1024:
        raise SystemExit('El render necesita 2500 MiB de memoria disponible.')
    tmp = Path(os.environ.get('TMPDIR', '/var/tmp')).resolve()
    if not tmp.is_relative_to('/var/tmp'):
        raise SystemExit('Usá un TMPDIR bajo /var/tmp.')
    with tempfile.TemporaryDirectory(prefix='ramons-portada-', dir=tmp) as folder:
        render(Path(folder))
