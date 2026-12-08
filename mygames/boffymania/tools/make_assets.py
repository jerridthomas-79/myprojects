#!/usr/bin/env python3
"""Boffymania asset list + placeholder art generator.

The ASSETS list below is the single source of truth. Running this script:
  * writes assets/manifest.js  (what the game loads: files, sizes, animations)
  * writes ASSETS.md           (the asset list with ChatGPT prompts)
  * draws a simple placeholder PNG for every asset that does NOT exist yet

Your own art is never overwritten unless you pass --force.

    python3 tools/make_assets.py            # fill in missing placeholders
    python3 tools/make_assets.py --force    # redraw every placeholder
    python3 tools/make_assets.py --docs     # only rewrite manifest.js + ASSETS.md

Needs Pillow (pip install pillow).
"""
import json, math, os, random, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSET_DIR = os.path.join(ROOT, "assets")

# --------------------------------------------------------------------------
# Shared art direction (pasted at the top of every ChatGPT prompt)
# --------------------------------------------------------------------------
STYLE = (
    "Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, "
    "thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), "
    "no text, no shadow on the ground, centered on a square canvas."
)
BOFFY = (
    "Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, "
    "short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile."
)
BOFFY_RULES = (
    "Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas "
    "(leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated."
)

# --------------------------------------------------------------------------
# Asset list
#   key, file, category, placeholder size, game draw height (px in a 540x960 game),
#   description, pose/prompt detail, placeholder drawing spec
# --------------------------------------------------------------------------
ASSETS = []

def add(key, folder, cat, size, h, desc, prompt, draw, rec=None):
    ASSETS.append(dict(key=key, file=f"assets/{folder}/{key}.png", cat=cat, size=size,
                       rec=rec or size, h=h, desc=desc, prompt=prompt, draw=draw))

B = (256, 256)
BR = (512, 512)
BH = 128  # Boffy height on screen

# ---- Boffy -------------------------------------------------------------
add("boffy_idle_01", "boffy", "Boffy", B, BH, "Idle 1/4: standing, arms hanging, soft smile",
    "standing relaxed, long arms hanging straight down beside the body, soft smile",
    dict(arms=(8, 8), bob=0), BR)
add("boffy_idle_02", "boffy", "Boffy", B, BH, "Idle 2/4: breathe in (body 2% taller)",
    "same as idle 1 but breathing in: body very slightly taller, arms swaying a tiny bit outward",
    dict(arms=(11, 11), bob=-2), BR)
add("boffy_idle_03", "boffy", "Boffy", B, BH, "Idle 3/4: slow blink",
    "same as idle 1 with eyes gently closed in a slow blink",
    dict(arms=(12, 12), bob=-3, face="blink"), BR)
add("boffy_idle_04", "boffy", "Boffy", B, BH, "Idle 4/4: breathe out",
    "same as idle 1, breathing out, arms back to hanging",
    dict(arms=(9, 9), bob=-1), BR)

walk = [((-6, 22), (6, 0), (-20, 20)), ((-3, 10), (3, 4), (-10, 10)), ((0, 0), (0, 0), (0, 0)),
        ((6, 0), (-6, 22), (20, -20)), ((3, 4), (-3, 10), (10, -10)), ((0, 0), (0, 0), (0, 0))]
names = ["left leg lifted high, right arm swinging forward", "left leg coming down",
         "both feet passing (contact pose)", "right leg lifted high, left arm swinging forward",
         "right leg coming down", "both feet passing (contact pose)"]
for i, (l, r, sw) in enumerate(walk):
    add(f"boffy_walk_{i+1:02d}", "boffy", "Boffy", B, BH, f"Walk {i+1}/6: {names[i]}",
        f"walking toward the viewer, frame {i+1} of a 6-frame loop: {names[i]}, happy expression",
        dict(arms=(10 + sw[0] // 2, 10 + sw[1] // 2), legs=(l, r), bob=-3 if i in (0, 3) else 0,
             armswing=sw), BR)

add("boffy_hug_01", "boffy", "Boffy", B, BH, "Hug 1/2: arms wide open",
    "arms stretched wide open to both sides ready for a big hug, big open happy smile",
    dict(arms=(110, 110), face="big"), BR)
add("boffy_hug_02", "boffy", "Boffy", B, BH, "Hug 2/2: arms wrapped around (hugging)",
    "arms wrapped around in front of the chest giving a warm hug, eyes happily closed",
    dict(arms=(("pt", 160, 150), ("pt", 96, 150)), face="closed"), BR)
add("boffy_five_01", "boffy", "Boffy", B, BH, "High five 1/2: right paw raised high",
    "right paw raised high above the head, palm out, ready for a high five, excited smile",
    dict(arms=(10, 165), face="big"), BR)
add("boffy_five_02", "boffy", "Boffy", B, BH, "High five 2/2: paw slapping sideways",
    "right paw swinging out to the side at head height mid high-five slap, eyes squeezed happily",
    dict(arms=(10, 125), face="closed", star=True), BR)
add("boffy_candy_01", "boffy", "Boffy", B, BH, "Give candy 1/2: holding out a lollipop",
    "holding a pink swirl lollipop in the right paw, arm stretched out to the side, smiling",
    dict(arms=(12, 95), prop="lolly"), BR)
add("boffy_candy_02", "boffy", "Boffy", B, BH, "Give candy 2/2: offering the lollipop",
    "arm reaching further out offering the lollipop, head tilted, eyes happily closed",
    dict(arms=(20, 80), prop="lolly", face="closed"), BR)
add("boffy_cheer_01", "boffy", "Boffy", B, BH, "Cheer 1/2: both arms up",
    "both arms thrown up in the air cheering, big open smile",
    dict(arms=(160, 160), face="big"), BR)
add("boffy_cheer_02", "boffy", "Boffy", B, BH, "Cheer 2/2: little jump, arms up",
    "small happy hop with both feet off the ground, arms up in a V, eyes closed happily",
    dict(arms=(145, 145), face="closed", bob=-10), BR)
add("boffy_ouch", "boffy", "Boffy", B, BH, "Ouch: bumped into something (facepalm)",
    "dazed after bumping into something, one paw on the forehead, wobbly swirly eyes",
    dict(arms=(15, ("pt", 140, 52)), face="dizzy"), BR)
add("boffy_sad", "boffy", "Boffy", B, BH, "Sad: a kid was missed",
    "standing sad with drooping shoulders, arms hanging, small frown, eyebrows tilted up",
    dict(arms=(4, 4), face="sad", bob=3), BR)
add("boffy_cry_01", "boffy", "Boffy", B, BH, "Game over 1/2: crying",
    "crying with a couple of tears, paws near the face, frown",
    dict(arms=(("pt", 104, 100), ("pt", 152, 100)), face="cry", bob=4), BR)
add("boffy_cry_02", "boffy", "Boffy", B, BH, "Game over 2/2: crying (tears lower)",
    "same as crying frame 1 with the tears further down the cheeks, shoulders shaking slightly",
    dict(arms=(("pt", 102, 104), ("pt", 154, 104)), face="cry2", bob=5), BR)
for i, a in enumerate([150, 172, 140]):
    add(f"boffy_wave_{i+1:02d}", "boffy", "Boffy", B, BH, f"Title wave {i+1}/3",
        f"waving hello with the right paw raised (frame {i+1} of 3: paw {['tilted left','straight up','tilted right'][i]}), big friendly smile",
        dict(arms=(8, a), face="big" if i == 1 else "smile"), BR)
add("boffy_bust_happy", "boffy", "Boffy", (128, 128), 56, "HUD portrait: happy",
    "head and shoulders portrait of Boffy, happy smile, square crop", dict(arms=(8, 8), bust=True), (256, 256))
add("boffy_bust_sad", "boffy", "Boffy", (128, 128), 56, "HUD portrait: sad",
    "head and shoulders portrait of Boffy, sad frown, square crop", dict(arms=(8, 8), face="sad", bust=True), (256, 256))

# ---- Kids --------------------------------------------------------------
KIDS = [
    ("kid1", "a boy with short brown hair, light skin, red t-shirt and blue jeans", dict(skin=(250, 214, 180), hair=(110, 70, 40), style="short", shirt=(225, 60, 60), pants=(60, 90, 170))),
    ("kid2", "a girl with a black ponytail, brown skin, yellow dress-shirt and purple leggings", dict(skin=(160, 105, 70), hair=(30, 25, 25), style="pony", shirt=(250, 200, 40), pants=(140, 80, 170))),
    ("kid3", "a boy with curly black hair, dark skin, green hoodie and grey shorts", dict(skin=(110, 70, 45), hair=(25, 20, 20), style="curly", shirt=(60, 170, 90), pants=(130, 130, 140))),
    ("kid4", "a girl with blonde pigtails, fair skin, pink shirt and denim overalls", dict(skin=(255, 222, 196), hair=(240, 200, 90), style="pigtails", shirt=(245, 120, 170), pants=(80, 120, 190))),
    ("kid5", "a boy in an orange baseball cap, tan skin, white t-shirt and green shorts", dict(skin=(215, 160, 115), hair=(70, 40, 20), style="cap", shirt=(245, 245, 245), pants=(70, 140, 80), cap=(250, 130, 40))),
    ("kid6", "a girl with a red hair bun, freckles, light skin, teal sweater and orange skirt", dict(skin=(250, 205, 170), hair=(200, 80, 40), style="bun", shirt=(40, 170, 170), pants=(250, 150, 60))),
]
KID_STATES = [
    ("wait", "standing on the sidewalk waiting hopefully, one hand raised a little, curious smile"),
    ("happy", "jumping with joy, both arms up, huge grin, eyes closed happily"),
    ("sad", "disappointed, arms down, small frown, looking down"),
]
for k, look, spec in KIDS:
    for st, pose in KID_STATES:
        add(f"{k}_{st}", "kids", "Kids", B, 112, f"{k.upper()} ({look.split(',')[0]}): {st}",
            f"a cute plush-toy style child character: {look}. Pose: {pose}. Full body, feet at the bottom center.",
            dict(kid=spec, state=st), BR)

# ---- Request icons (bubble + 3 kinds) ----------------------------------
add("icon_hug", "icons", "Icons", (128, 128), 40, "Request icon: hug (red heart)",
    "a puffy glossy red heart icon", dict(icon="heart"), (256, 256))
add("icon_five", "icons", "Icons", (128, 128), 40, "Request icon: high five (open paw/hand)",
    "a friendly open hand icon, palm facing the viewer, golden yellow, fingers spread for a high five", dict(icon="hand"), (256, 256))
add("icon_candy", "icons", "Icons", (128, 128), 40, "Request icon: candy (wrapped sweet)",
    "a wrapped candy sweet icon, pink and white stripes, twisted wrapper ends", dict(icon="candy"), (256, 256))
add("bubble", "icons", "Icons", (160, 160), 64, "Speech bubble behind request icons",
    "an empty rounded white speech bubble with a small tail pointing down, light blue outline, leave the inside empty", dict(icon="bubble"), (256, 256))
add("icon_star", "icons", "Icons", (96, 96), 24, "Sparkle particle (success effect)",
    "a small shiny yellow five-pointed star sparkle", dict(icon="star"), (128, 128))

# ---- Pickups ------------------------------------------------------------
add("pickup_candy_bag", "items", "Pickups", (160, 160), 56, "Candy bag pickup (+3 candy)",
    "a small paper treat bag overflowing with colorful candies, lying on the street", dict(item="bag"), (256, 256))
add("pickup_heart", "items", "Pickups", (128, 128), 44, "Heart pickup (+1 life) and HUD life icon",
    "a glowing golden-outlined red heart power-up with a soft shine", dict(item="heart"), (256, 256))

# ---- Obstacles ----------------------------------------------------------
add("obstacle_puddle", "obstacles", "Obstacles", (192, 192), 50, "Puddle on the road (seen from above)",
    "a shallow blue rain puddle on the ground seen from a high 3/4 view, wide oval with reflections", dict(ob="puddle"), (384, 384))
add("obstacle_cone", "obstacles", "Obstacles", (192, 192), 70, "Traffic cone",
    "an orange traffic cone with white stripes", dict(ob="cone"), (384, 384))
add("obstacle_skateboard", "obstacles", "Obstacles", (192, 192), 40, "Runaway skateboard (rolls sideways)",
    "a colorful skateboard with green wheels, side view, rolling", dict(ob="skate"), (384, 384))
add("obstacle_banana", "obstacles", "Obstacles", (192, 192), 44, "Banana peel",
    "a slippery yellow banana peel lying on the ground", dict(ob="banana"), (384, 384))

# ---- Scenery ------------------------------------------------------------
add("bg_street", "scenery", "Scenery", (540, 960), 960, "Scrolling street background (must tile top-to-bottom)",
    "top-down view of a cheerful neighborhood street for a vertical scrolling game, 9:16 portrait. "
    "Layout from left to right: grass strip 0-11%, light sidewalk 11-26%, curb, two-lane asphalt road 26-74% "
    "with a dashed yellow center line, curb, sidewalk 74-89%, grass strip 89-100%. "
    "The top and bottom edges must match exactly so the image tiles seamlessly vertically. No cars, no people, no trees "
    "(those are separate sprites). Opaque, no sticker outline.", dict(bg=True), (1080, 1920))
add("tree", "scenery", "Scenery", B, 170, "Tree on the grass edge",
    "a round leafy cartoon tree with a short brown trunk", dict(sc="tree"), BR)
add("bush", "scenery", "Scenery", (192, 192), 70, "Flower bush on the grass edge",
    "a round green bush with a few pink flowers", dict(sc="bush"), (384, 384))
add("lamp", "scenery", "Scenery", B, 190, "Street lamp on the sidewalk edge",
    "a friendly old-fashioned street lamp, dark teal post, warm glowing lamp", dict(sc="lamp"), BR)

# ---- Achievement badges -------------------------------------------------
# id, name, how to unlock, badge color, badge symbol (icon name or short text)
# The game reads names/descriptions from here (via manifest.js); the unlock rules live in game.js.
ACHIEVEMENTS = [
    ("first_hug",   "First Hug",          "Give your first hug",                         (235, 80, 110), "heart",  "a red heart"),
    ("first_five",  "Up Top!",            "Give your first high five",                   (250, 190, 50), "hand",   "an open hand"),
    ("first_candy", "Sweet Tooth",        "Give your first candy",                       (245, 120, 180), "candy", "a wrapped candy"),
    ("combo5",      "On a Roll",          "Make 5 kids happy in a row",                  (90, 170, 240), "5",      "the number 5"),
    ("combo10",     "Unstoppable",        "Make 10 kids happy in a row",                 (60, 120, 230), "10",     "the number 10"),
    ("combo20",     "Boffymaniac",        "Make 20 kids happy in a row",                 (120, 70, 210), "20",     "the number 20"),
    ("kids25",      "Neighborhood Friend", "Make 25 kids happy in one walk",             (90, 190, 110), "25",     "a smiling kid face with the number 25"),
    ("kids50",      "Street Hero",        "Make 50 kids happy in one walk",              (40, 150, 80), "50",      "a little superhero cape with the number 50"),
    ("score1000",   "Rising Star",        "Score 1,000 points",                          (250, 200, 60), "star",   "a single gold star"),
    ("score5000",   "Superstar",          "Score 5,000 points",                          (250, 160, 40), "5K",     "two gold stars and the text 5K"),
    ("score10000",  "Legend",             "Score 10,000 points",                         (230, 110, 30), "10K",    "a golden crown and the text 10K"),
    ("tiptoe",      "Tiptoe",             "Reach 1,000 points without bumping into anything", (120, 200, 200), "✓", "a little feather"),
    ("big_heart",   "Big Heart",          "Have 5 hearts at once",                       (220, 50, 70), "heart",   "a big glowing heart with a plus sign"),
    ("marathon",    "Slow and Steady",    "Keep walking for 2 minutes in one go",        (150, 120, 90), "2:00",   "a small stopwatch"),
    ("hugs100",     "Hug Machine",        "Give 100 hugs in total",                      (240, 100, 150), "100",   "two arms hugging a heart with the number 100"),
    ("bags50",      "Candy Collector",    "Pick up 50 candy bags in total",              (200, 140, 90), "bag",    "a candy bag"),
    ("games10",     "Regular",            "Play 10 games",                               (110, 130, 160), "10",    "a little street sign with the number 10"),
]
for aid, name, how, col, sym, look in ACHIEVEMENTS:
    add(f"badge_{aid}", "badges", "Achievements", (128, 128), 64, f"Badge: {name} ({how.lower()})",
        f"a round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face "
        f"(rgb{col}) showing {look}, gold rim, glossy", dict(badge=(col, sym)), (256, 256))
add("badge_locked", "badges", "Achievements", (128, 128), 64, "Badge: not unlocked yet",
    "a round grey achievement medal badge with a short grey ribbon, a big question mark in the middle, slightly faded", dict(badge=((170, 170, 180), "?")), (256, 256))

# ---- UI -----------------------------------------------------------------
add("logo", "ui", "UI", (512, 192), 150, "Title logo 'Boffymania'",
    "game title logo reading exactly 'Boffymania' in chunky rounded bubbly letters, white letters with royal-blue outline, "
    "on a blue ribbon banner, wide 8:3 shape. (This one DOES contain text.)", dict(logo=True), (1024, 384))

ANIMS = {
    "idle":  dict(frames=[f"boffy_idle_0{i}" for i in (1, 2, 3, 4)], fps=4, loop=True),
    "walk":  dict(frames=[f"boffy_walk_0{i}" for i in range(1, 7)], fps=10, loop=True),
    "hug":   dict(frames=["boffy_hug_01", "boffy_hug_02", "boffy_hug_02"], fps=6, loop=False),
    "five":  dict(frames=["boffy_five_01", "boffy_five_02", "boffy_five_02"], fps=8, loop=False),
    "candy": dict(frames=["boffy_candy_01", "boffy_candy_02", "boffy_candy_02"], fps=7, loop=False),
    "cheer": dict(frames=["boffy_cheer_01", "boffy_cheer_02"], fps=6, loop=True),
    "ouch":  dict(frames=["boffy_ouch"], fps=1, loop=True),
    "sad":   dict(frames=["boffy_sad"], fps=1, loop=True),
    "cry":   dict(frames=["boffy_cry_01", "boffy_cry_02"], fps=3, loop=True),
    "wave":  dict(frames=["boffy_wave_01", "boffy_wave_02", "boffy_wave_03", "boffy_wave_02"], fps=5, loop=True),
}

# ==========================================================================
# Placeholder drawing (Pillow). Everything is drawn at 2x then shrunk.
# ==========================================================================
SS = 2
FUR, FUR_D, FUR_L = (36, 92, 205), (18, 52, 140), (70, 130, 235)
CREAM, PATCH, CLAW = (238, 224, 198), (92, 72, 60), (215, 180, 130)


def _img(size):
    from PIL import Image, ImageDraw
    im = Image.new("RGBA", (size[0] * SS, size[1] * SS), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def _finish(im, size, outline=6):
    from PIL import Image, ImageFilter
    if outline:
        a = im.getchannel("A").point(lambda v: 255 if v > 40 else 0)
        a = a.filter(ImageFilter.MaxFilter(outline * SS * 2 + 1)).filter(ImageFilter.GaussianBlur(SS))
        base = Image.new("RGBA", im.size, (255, 255, 255, 0))
        base.putalpha(a)
        base.alpha_composite(im)
        im = base
    return im.resize(size, Image.LANCZOS)


def S(*v):
    return [x * SS for x in v]


def ell(d, cx, cy, rx, ry, fill, outline=None, w=0):
    d.ellipse(S(cx - rx, cy - ry, cx + rx, cy + ry), fill=fill, outline=outline, width=w * SS)


def limb(d, a, b, w, fill, dark=None):
    if dark:
        d.line(S(*a, *b), fill=dark, width=(w + 4) * SS)
        for p in (a, b):
            ell(d, p[0], p[1], (w + 4) / 2, (w + 4) / 2, dark)
    d.line(S(*a, *b), fill=fill, width=w * SS)
    for p in (a, b):
        ell(d, p[0], p[1], w / 2, w / 2, fill)


def claws(d, p, ang):
    for k in (-0.5, 0, 0.5):
        aa = ang + k
        q = (p[0] + math.sin(aa) * 16, p[1] + math.cos(aa) * 16)
        d.line(S(p[0] + math.sin(aa) * 8, p[1] + math.cos(aa) * 8, *q), fill=CLAW, width=4 * SS)


def face(d, cx, cy, kind):
    ell(d, cx, cy + 4, 34, 30, CREAM)
    for sx in (-1, 1):
        # tilted eye patches
        d.polygon([tuple(S(cx + sx * 7, cy - 9)), tuple(S(cx + sx * 21, cy - 9)), tuple(S(cx + sx * 31, cy + 12)),
                   tuple(S(cx + sx * 22, cy + 15)), tuple(S(cx + sx * 9, cy + 5))], fill=PATCH)
        ex, ey = cx + sx * 16, cy - 2
        if kind in ("blink", "closed"):
            d.arc(S(ex - 6, ey - 4, ex + 6, ey + 6), 200, 340, fill=(20, 15, 15), width=3 * SS)
        elif kind == "dizzy":
            d.arc(S(ex - 6, ey - 6, ex + 6, ey + 6), 0, 300, fill=(245, 245, 245), width=2 * SS)
            d.arc(S(ex - 3, ey - 3, ex + 3, ey + 3), 0, 300, fill=(245, 245, 245), width=2 * SS)
        else:
            ell(d, ex, ey, 5.5, 6, (15, 12, 12))
            ell(d, ex + 2, ey - 2, 1.8, 1.8, (255, 255, 255))
        if kind in ("sad", "cry", "cry2"):
            d.line(S(cx + sx * 9, cy - 16, cx + sx * 24, cy - 12), fill=PATCH, width=3 * SS)
    ell(d, cx, cy + 12, 6, 4, (60, 40, 35))
    my = cy + 22
    if kind == "big":
        d.chord(S(cx - 10, my - 8, cx + 10, my + 10), 0, 180, fill=(120, 40, 50))
        ell(d, cx, my + 5, 5, 3, (235, 110, 120))
    elif kind in ("sad", "cry", "cry2"):
        d.arc(S(cx - 8, my, cx + 8, my + 10), 200, 340, fill=(60, 40, 35), width=3 * SS)
    elif kind == "dizzy":
        ell(d, cx, my + 2, 4, 5, (120, 40, 50))
    else:
        d.arc(S(cx - 8, my - 8, cx + 8, my + 4), 20, 160, fill=(60, 40, 35), width=3 * SS)
    if kind in ("cry", "cry2"):
        off = 14 if kind == "cry2" else 4
        for sx in (-1, 1):
            tx, ty = cx + sx * 20, cy + 6 + off
            d.polygon([tuple(S(tx, ty - 7)), tuple(S(tx - 4, ty + 1)), tuple(S(tx + 4, ty + 1))], fill=(120, 200, 255))
            ell(d, tx, ty + 2, 4, 4, (120, 200, 255))


def lolly(d, p):
    d.line(S(p[0], p[1], p[0] + 4, p[1] - 34), fill=(250, 250, 250), width=4 * SS)
    ell(d, p[0] + 5, p[1] - 44, 15, 15, (245, 90, 160), (255, 255, 255), 2)
    d.arc(S(p[0] - 4, p[1] - 53, p[0] + 14, p[1] - 35), 0, 270, fill=(255, 255, 255), width=3 * SS)


def star(d, cx, cy, r, fill=(255, 215, 60)):
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.45
        a = -math.pi / 2 + i * math.pi / 5
        pts.append(tuple(S(cx + math.cos(a) * rr, cy + math.sin(a) * rr)))
    d.polygon(pts, fill=fill)


def draw_boffy(spec, size):
    im, d = _img((256, 256))
    bob = spec.get("bob", 0)
    legs = spec.get("legs", ((0, 0), (0, 0)))
    # legs
    for sx, (dx, lift) in zip((-1, 1), legs):
        hip = (128 + sx * 22, 186 + bob)
        foot = (128 + sx * 26 + dx, 228 - lift + min(bob, 0) * 0)
        if bob < -6:
            foot = (foot[0], foot[1] + bob)
        limb(d, hip, foot, 32, FUR, FUR_D)
        claws(d, (foot[0], foot[1] + 10), 0)
    # body
    ell(d, 128, 152 + bob, 50, 58, FUR_D)
    ell(d, 128, 152 + bob, 46, 54, FUR)
    ell(d, 120, 140 + bob, 22, 28, FUR_L)
    head = (128, 72 + bob)
    late = []
    for sx, a in zip((-1, 1), spec.get("arms", (8, 8))):
        sh = (128 + sx * 38, 112 + bob)
        if isinstance(a, tuple):
            hand = (a[1], a[2] + bob)
            ang = math.atan2(hand[0] - sh[0], hand[1] - sh[1])
        else:
            sw = spec.get("armswing", (0, 0))[0 if sx < 0 else 1]
            ang = sx * math.radians(a)
            L = (88 if a < 50 or a > 140 else 66) - abs(sw) * 0.4
            hand = (sh[0] + math.sin(ang) * L, sh[1] + math.cos(ang) * L)
        item = (sh, hand, ang)
        if isinstance(a, tuple) and hand[1] < 110:
            late.append(item)
        else:
            limb(d, sh, hand, 26, FUR, FUR_D)
            claws(d, hand, ang)
    ell(d, head[0], head[1], 48, 46, FUR_D)
    ell(d, head[0], head[1], 45, 43, FUR)
    face(d, head[0], head[1] + 2, spec.get("face", "smile"))
    for sh, hand, ang in late:
        limb(d, sh, hand, 26, FUR, FUR_D)
        claws(d, hand, ang)
    arms = spec.get("arms", (8, 8))
    if spec.get("prop") == "lolly":
        sh = (166, 112 + bob)
        ang = math.radians(arms[1])
        L = 88 if arms[1] < 50 else 66
        lolly(d, (sh[0] + math.sin(ang) * (L - 4), sh[1] + math.cos(ang) * (L - 4)))
    if spec.get("star"):
        star(d, 222, 60, 16)
        star(d, 240, 92, 9)
    if spec.get("face") == "dizzy":
        star(d, 80, 20, 9)
        star(d, 176, 16, 8)
    if spec.get("bust"):
        im = im.crop(S(30, 8, 226, 204))
        from PIL import Image
        im2 = Image.new("RGBA", (256 * SS, 256 * SS))
        im2.paste(im.resize((256 * SS, 256 * SS)), (0, 0))
        im = im2
    return _finish(im, size)


def draw_kid(spec, state, size):
    im, d = _img((256, 256))
    sk, hair, shirt, pants = spec["skin"], spec["hair"], spec["shirt"], spec["pants"]
    st = spec["style"]
    lift = 14 if state == "happy" else 0
    dark = tuple(max(0, c - 60) for c in shirt)
    # legs
    for sx in (-1, 1):
        limb(d, (128 + sx * 14, 178 - lift), (128 + sx * (16 + (6 if state == "happy" else 0)), 232 - lift), 20, pants)
        ell(d, 128 + sx * 18, 238 - lift, 14, 8, (60, 60, 70))
    # arms
    if state == "happy":
        arms = [(-1, (86, 70)), (1, (170, 70))]
    elif state == "wait":
        arms = [(-1, (92, 172)), (1, (176, 96))]
    else:
        arms = [(-1, (100, 178)), (1, (156, 178))]
    for sx, hand in arms:
        sh = (128 + sx * 26, 120 - lift)
        hand = (hand[0], hand[1] - lift)
        limb(d, sh, hand, 15, shirt)
        ell(d, hand[0], hand[1], 9, 9, sk)
    d.rounded_rectangle(S(98, 112 - lift, 158, 186 - lift), radius=18 * SS, fill=shirt, outline=dark, width=2 * SS)
    if st == "pigtails":
        d.rectangle(S(108, 150 - lift, 148, 186 - lift), fill=pants)
    hx, hy = 128, 74 - lift
    if st == "pony":
        ell(d, hx + 40, hy - 4, 14, 22, hair)
    if st == "pigtails":
        ell(d, hx - 42, hy, 14, 18, hair); ell(d, hx + 42, hy, 14, 18, hair)
    if st == "bun":
        ell(d, hx, hy - 44, 18, 16, hair)
    if st == "curly":
        for i in range(9):
            a = math.pi + i * math.pi / 8
            ell(d, hx + math.cos(a) * 36, hy + math.sin(a) * 34 + 4, 13, 13, hair)
    ell(d, hx, hy, 38, 38, sk)
    # hair cap
    if st in ("short", "pony", "pigtails", "bun"):
        d.chord(S(hx - 40, hy - 42, hx + 40, hy + 20), 180, 360, fill=hair)
        d.pieslice(S(hx - 40, hy - 42, hx + 10, hy + 6), 180, 270, fill=hair)
    if st == "cap":
        cap = spec.get("cap", (250, 130, 40))
        d.chord(S(hx - 39, hy - 42, hx + 39, hy + 16), 180, 360, fill=cap)
        d.rounded_rectangle(S(hx - 6, hy - 18, hx + 52, hy - 8), radius=5 * SS, fill=cap)
    if st == "bun":
        for i in range(5):
            ell(d, hx - 16 + i * 7, hy + 12 + (i % 2) * 3, 1.5, 1.5, (190, 110, 70))
    # face
    ey = hy + 2
    for sx in (-1, 1):
        if state == "happy":
            d.arc(S(hx + sx * 13 - 6, ey - 4, hx + sx * 13 + 6, ey + 6), 200, 340, fill=(30, 20, 20), width=3 * SS)
        else:
            ell(d, hx + sx * 13, ey, 4.5, 5.5, (30, 20, 20))
            ell(d, hx + sx * 13 + 1.5, ey - 2, 1.5, 1.5, (255, 255, 255))
        ell(d, hx + sx * 24, ey + 12, 6, 4, (255, 140, 140, 160))
    my = hy + 18
    if state == "happy":
        d.chord(S(hx - 12, my - 6, hx + 12, my + 12), 0, 180, fill=(140, 40, 50))
    elif state == "sad":
        d.arc(S(hx - 9, my + 2, hx + 9, my + 12), 200, 340, fill=(80, 30, 30), width=3 * SS)
    else:
        d.arc(S(hx - 9, my - 6, hx + 9, my + 6), 20, 160, fill=(80, 30, 30), width=3 * SS)
    return _finish(im, size)


def heart_pts(cx, cy, r):
    pts = []
    for i in range(60):
        t = i / 60 * 2 * math.pi
        x = 16 * math.sin(t) ** 3
        y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        pts.append(tuple(S(cx + x * r / 16, cy + y * r / 16)))
    return pts


def draw_icon(kind, size):
    im, d = _img((128, 128))
    if kind == "heart":
        d.polygon(heart_pts(64, 66, 50), fill=(235, 50, 75))
        ell(d, 42, 46, 10, 7, (255, 170, 180))
    elif kind == "hand":
        col, dk = (250, 200, 70), (200, 140, 30)
        for i, (x, h) in enumerate([(38, 40), (56, 48), (74, 46), (92, 36)]):
            d.rounded_rectangle(S(x - 8, 70 - h, x + 8, 80), radius=8 * SS, fill=col, outline=dk, width=SS)
        d.rounded_rectangle(S(28, 56, 100, 116), radius=22 * SS, fill=col, outline=dk, width=SS)
        limb(d, (34, 92), (14, 66), 16, col)
        d.arc(S(46, 74, 82, 100), 20, 160, fill=dk, width=2 * SS)
    elif kind == "candy":
        for sx in (-1, 1):
            d.polygon([tuple(S(64 + sx * 30, 64)), tuple(S(64 + sx * 58, 40)), tuple(S(64 + sx * 58, 88))], fill=(250, 120, 180))
        ell(d, 64, 64, 34, 28, (250, 90, 160))
        for k in (-16, 0, 16):
            d.line(S(64 + k - 10, 40, 64 + k + 10, 88), fill=(255, 255, 255), width=5 * SS)
        im2, _ = _img((128, 128))
        from PIL import ImageDraw
        m = ImageDraw.Draw(im2)
        m.ellipse(S(30, 36, 98, 92), fill=(255, 255, 255, 255))
        mask = im2.getchannel("A")
        stripes, sd = _img((128, 128))
        sd.ellipse(S(30, 36, 98, 92), fill=(250, 90, 160))
        for k in (-20, 0, 20):
            sd.line(S(64 + k - 12, 34, 64 + k + 12, 94), fill=(255, 255, 255), width=6 * SS)
        im.paste(stripes, (0, 0), mask)
        ell(d, 50, 52, 8, 5, (255, 220, 235))
    elif kind == "bubble":
        d.rounded_rectangle(S(6, 6, 122, 106), radius=30 * SS, fill=(255, 255, 255), outline=(120, 180, 240), width=4 * SS)
        d.polygon([tuple(S(52, 102)), tuple(S(76, 102)), tuple(S(64, 124))], fill=(255, 255, 255))
        d.line(S(52, 104, 64, 124, 76, 104), fill=(120, 180, 240), width=4 * SS)
        return _finish(im, size, outline=0)
    elif kind == "star":
        star(d, 64, 66, 56)
        star(d, 64, 66, 30, (255, 245, 170))
    return _finish(im, size, outline=4)


def draw_item(kind, size):
    im, d = _img((128, 128))
    if kind == "bag":
        for i, c in enumerate([(240, 70, 90), (70, 170, 240), (250, 200, 50), (120, 210, 90), (200, 90, 220)]):
            ell(d, 36 + i * 14, 40 + (i % 2) * 8, 12, 12, c)
        d.polygon([tuple(S(26, 46)), tuple(S(102, 46)), tuple(S(94, 118)), tuple(S(34, 118))], fill=(205, 160, 105), outline=(150, 110, 70))
        d.line(S(30, 58, 98, 58), fill=(150, 110, 70), width=3 * SS)
        d.polygon(heart_pts(64, 88, 16), fill=(235, 60, 90))
    elif kind == "heart":
        d.polygon(heart_pts(64, 66, 54), fill=(250, 200, 60))
        d.polygon(heart_pts(64, 66, 46), fill=(235, 45, 70))
        ell(d, 44, 48, 9, 6, (255, 180, 190))
    return _finish(im, size, outline=4)


def draw_ob(kind, size):
    im, d = _img((192, 192))
    if kind == "puddle":
        ell(d, 96, 120, 88, 46, (70, 140, 215))
        ell(d, 96, 118, 76, 38, (110, 180, 240))
        ell(d, 70, 108, 20, 6, (220, 240, 255))
        ell(d, 124, 130, 12, 4, (220, 240, 255))
        return _finish(im, size, outline=0)
    if kind == "cone":
        ell(d, 96, 176, 70, 14, (230, 100, 20))
        d.polygon([tuple(S(96, 14)), tuple(S(140, 172)), tuple(S(52, 172))], fill=(250, 130, 30))
        d.polygon([tuple(S(84, 56)), tuple(S(108, 56)), tuple(S(116, 84)), tuple(S(76, 84))], fill=(255, 255, 255))
        d.polygon([tuple(S(70, 110)), tuple(S(122, 110)), tuple(S(130, 138)), tuple(S(62, 138))], fill=(255, 255, 255))
    elif kind == "skate":
        d.rounded_rectangle(S(14, 96, 178, 120), radius=12 * SS, fill=(150, 60, 200), outline=(90, 30, 130), width=2 * SS)
        d.line(S(40, 108, 150, 108), fill=(250, 210, 60), width=5 * SS)
        for x in (48, 144):
            ell(d, x, 134, 15, 15, (60, 200, 110), (30, 120, 60), 2)
    elif kind == "banana":
        d.pieslice(S(30, 70, 162, 170), 200, 340, fill=(250, 220, 60))
        for a in (-1, 0, 1):
            d.polygon([tuple(S(96, 120)), tuple(S(96 + a * 50 - 14, 160)), tuple(S(96 + a * 50 + 14, 166))], fill=(245, 205, 50), outline=(180, 140, 30))
        ell(d, 96, 124, 14, 10, (240, 235, 200))
    return _finish(im, size, outline=5)


def draw_sc(kind, size):
    w, h = size
    im, d = _img((256, 256))
    if kind == "tree":
        d.rectangle(S(114, 160, 142, 248), fill=(130, 85, 50))
        for (x, y, r) in [(128, 100, 70), (80, 120, 46), (176, 120, 46), (128, 60, 50)]:
            ell(d, x, y, r, r, (60, 160, 70))
        for (x, y, r) in [(110, 80, 22), (150, 110, 18), (90, 120, 14)]:
            ell(d, x, y, r, r, (100, 200, 100))
    elif kind == "bush":
        for (x, y, r) in [(128, 170, 70), (70, 190, 50), (186, 190, 50)]:
            ell(d, x, y, r, r * 0.8, (50, 150, 70))
        for (x, y) in [(96, 150), (150, 140), (120, 196), (180, 180), (70, 186)]:
            ell(d, x, y, 9, 9, (250, 130, 180)); ell(d, x, y, 3, 3, (255, 230, 120))
    elif kind == "lamp":
        d.rectangle(S(122, 60, 134, 248), fill=(30, 100, 110))
        d.rectangle(S(108, 236, 148, 250), fill=(30, 100, 110))
        ell(d, 128, 52, 30, 30, (255, 230, 140, 120))
        d.polygon([tuple(S(108, 34)), tuple(S(148, 34)), tuple(S(140, 70)), tuple(S(116, 70))], fill=(255, 225, 120), outline=(30, 100, 110))
        d.polygon([tuple(S(102, 36)), tuple(S(154, 36)), tuple(S(128, 18))], fill=(30, 100, 110))
    return _finish(im, size, outline=4)


def draw_bg(size):
    from PIL import Image, ImageDraw
    w, h = size
    im = Image.new("RGBA", size, (0, 0, 0, 255))
    d = ImageDraw.Draw(im)
    g1, g2 = (120, 200, 100), (105, 185, 90)
    X = lambda f: int(w * f)
    d.rectangle((0, 0, X(.11), h), fill=g1); d.rectangle((X(.89), 0, w, h), fill=g1)
    rnd = random.Random(7)
    for _ in range(160):
        x = rnd.choice([rnd.uniform(0, X(.11) - 6), rnd.uniform(X(.89), w - 6)]); y = rnd.uniform(0, h - 6)
        d.ellipse((x, y, x + 5, y + 3), fill=g2)
    for a, b in ((.11, .26), (.74, .89)):
        d.rectangle((X(a), 0, X(b), h), fill=(222, 216, 204))
        for y in range(0, h, 80):
            d.line((X(a), y, X(b), y), fill=(195, 188, 175), width=3)
    d.rectangle((X(.26), 0, X(.74), h), fill=(88, 92, 104))
    for x in (X(.26), X(.74) - 8):
        d.rectangle((x, 0, x + 8, h), fill=(240, 240, 240))
    for y in range(0, h, 120):
        d.rounded_rectangle((w // 2 - 5, y + 20, w // 2 + 5, y + 80), radius=4, fill=(250, 210, 60))
    for _ in range(300):
        x = rnd.uniform(X(.27), X(.73)); y = rnd.uniform(0, h)
        c = rnd.choice([(80, 84, 96), (98, 102, 114)])
        d.point((x, y), fill=c)
    return im


def draw_logo(size):
    from PIL import ImageFont
    im, d = _img((512, 192))
    d.polygon([tuple(S(10, 60)), tuple(S(70, 60)), tuple(S(70, 140)), tuple(S(10, 140)), tuple(S(36, 100))], fill=(20, 70, 190))
    d.polygon([tuple(S(502, 60)), tuple(S(442, 60)), tuple(S(442, 140)), tuple(S(502, 140)), tuple(S(476, 100))], fill=(20, 70, 190))
    d.rounded_rectangle(S(46, 36, 466, 150), radius=20 * SS, fill=(40, 100, 225))
    font = None
    for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/Library/Fonts/Arial Bold.ttf",
              "C:/Windows/Fonts/arialbd.ttf"]:
        if os.path.exists(f):
            font = ImageFont.truetype(f, 76 * SS)
            break
    font = font or ImageFont.load_default()
    d.text(S(256, 92), "Boffymania", font=font, anchor="mm", fill=(255, 255, 255),
           stroke_width=6 * SS, stroke_fill=(15, 50, 150))
    return _finish(im, size, outline=5)


def draw_badge(spec, size):
    from PIL import ImageFont
    col, sym = spec
    im, d = _img((128, 128))
    for sx, c in ((-1, (220, 60, 70)), (1, (60, 110, 220))):
        d.polygon([tuple(S(64 + sx * 4, 2)), tuple(S(64 + sx * 26, 2)), tuple(S(64 + sx * 14, 40)), tuple(S(64 - sx * 6, 40))], fill=c)
    ell(d, 64, 72, 52, 52, (240, 190, 60))
    ell(d, 64, 72, 44, 44, col)
    ell(d, 50, 56, 14, 8, tuple(min(255, c + 50) for c in col))
    icon = {"heart": lambda: draw_icon("heart", (60, 60)), "hand": lambda: draw_icon("hand", (60, 60)),
            "candy": lambda: draw_icon("candy", (64, 64)), "star": lambda: draw_icon("star", (60, 60)),
            "bag": lambda: draw_item("bag", (60, 60))}.get(sym)
    if icon:
        ic = icon().resize((60 * SS, 60 * SS))
        im.alpha_composite(ic, (34 * SS, 42 * SS))
    else:
        fp = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
        n = 40 if len(sym) <= 2 else 26 if len(sym) == 3 else 22
        font = ImageFont.truetype(fp, n * SS) if os.path.exists(fp) else ImageFont.load_default()
        d.text(S(64, 74), sym, font=font, anchor="mm", fill=(255, 255, 255), stroke_width=3 * SS, stroke_fill=(40, 40, 60))
    return _finish(im, size, outline=4)


def draw(a):
    s, sp = a["size"], a["draw"]
    if "kid" in sp: return draw_kid(sp["kid"], sp["state"], s)
    if "icon" in sp: return draw_icon(sp["icon"], s)
    if "item" in sp: return draw_item(sp["item"], s)
    if "ob" in sp: return draw_ob(sp["ob"], s)
    if "sc" in sp: return draw_sc(sp["sc"], s)
    if sp.get("bg"): return draw_bg(s)
    if sp.get("logo"): return draw_logo(s)
    if "badge" in sp: return draw_badge(sp["badge"], s)
    return draw_boffy(sp, s)


# ==========================================================================
# Writers
# ==========================================================================
def prompt_for(a):
    if a["cat"] == "Boffy":
        body = f"{BOFFY} {a['prompt'].capitalize()}. {BOFFY_RULES}"
    else:
        body = a["prompt"][0].upper() + a["prompt"][1:] + "."
    style = STYLE if a["key"] != "bg_street" else "Cute bright cartoon style matching a plush-toy game."
    return f"{body} {style} Size {a['rec'][0]}x{a['rec'][1]} px."


def write_manifest():
    # cat/desc feed the in-game Art preview; ph = placeholder size, so the preview can tell new art apart
    data = {a["key"]: dict(file=a["file"], h=a["h"], cat=a["cat"], desc=a["desc"], ph=list(a["size"]), rec=list(a["rec"]))
            for a in ASSETS}
    js = ("// Generated by tools/make_assets.py. Edit the ASSETS list there, not this file.\n"
          "// h = height in game pixels (the game is 540x960). Any image resolution works;\n"
          "// it is scaled to this height, keeping its shape, anchored at the bottom center.\n"
          "// If a .png is missing the game also tries the same name as .webp, .jpg and .jpeg.\n"
          f"window.BOFFY_ASSETS = {json.dumps(data, indent=1)};\n"
          f"window.BOFFY_ANIMS = {json.dumps(ANIMS, indent=1)};\n"
          f"window.BOFFY_ACHIEVEMENTS = {json.dumps([dict(id=a[0], name=a[1], desc=a[2]) for a in ACHIEVEMENTS], indent=1)};\n")
    open(os.path.join(ASSET_DIR, "manifest.js"), "w").write(js)


def write_docs():
    L = ["# Boffymania asset list", "",
         "Every picture in the game is a separate PNG listed here. They are all **placeholders** drawn by",
         "`tools/make_assets.py`. To replace one, generate it with ChatGPT (or anything else) and save it over the",
         "file with **the same name**. Reload the game: nothing else needs to change.", "",
         "## How to make a replacement with ChatGPT", "",
         "1. Start a chat and attach your Boffy reference sheet so every frame matches the same character.",
         "2. Paste the asset's prompt from the tables below.",
         "3. Download the PNG. Make sure the background is **transparent** (except `bg_street`).",
         "4. Save it at the path shown, e.g. `boffymania/assets/boffy/boffy_walk_01.png`. A `.webp` or `.jpg` with the",
         "   same name also works (the game tries those if the `.png` is missing).",
         "5. Check it in the game: title screen → **🎨 Art**. Each picture shows *new art*, *placeholder* or *missing*,",
         "   and the Animations tab plays every animation on the street at game size. **↻ Reload art** picks up",
         "   files you just replaced without the browser's cached copy.", "",
         "Tips",
         "- Any resolution works; the recommended size is listed. The game scales each picture to the height shown in",
         "  the **Game h** column, keeps its shape, and stands it on its bottom-center point. So keep characters' feet",
         "  touching the bottom of the canvas and use the same canvas size for every frame of one animation.",
         "- Animations: generate all frames of one animation in the same chat (\"now the next frame…\") so they stay consistent.",
         "- `bg_street` must tile top-to-bottom. Kids stand on the sidewalks at about 18% and 82% of the width, so keep",
         "  the road/sidewalk layout described in its prompt.",
         "- To add more frames, add rows to `ASSETS`/`ANIMS` in `tools/make_assets.py` and run",
         "  `python3 tools/make_assets.py` (it only draws placeholders for files that are missing, and rewrites this list",
         "  and `assets/manifest.js`).", "",
         "### Shared style (already included in every prompt)", "", f"> {STYLE}", "",
         "### Boffy (already included in every Boffy prompt)", "", f"> {BOFFY} {BOFFY_RULES}", ""]
    L += ["## Animations", "", "| Animation | Frames | FPS | Used for |", "|---|---|---|---|"]
    uses = dict(idle="standing still (pause screen)", walk="moving along the street", hug="Hug button", five="High-five button",
                candy="Candy button", cheer="every 5 kids in a row", ouch="bumping into an obstacle",
                sad="a kid was missed", cry="game over screen", wave="title screen")
    for k, v in ANIMS.items():
        L.append(f"| `{k}` | {', '.join('`'+f+'`' for f in v['frames'])} | {v['fps']} | {uses.get(k,'')} |")
    L.append("")
    cats = []
    for a in ASSETS:
        if a["cat"] not in cats:
            cats.append(a["cat"])
    L += ["## Checklist", ""]
    for c in cats:
        n = sum(1 for a in ASSETS if a["cat"] == c)
        L.append(f"- {c}: {n} files")
    L.append(f"- **Total: {len(ASSETS)} files**")
    L.append("")
    for c in cats:
        L += [f"## {c}", "", "| ✓ | File | What it is | Rec. size | Game h | ChatGPT prompt |", "|---|---|---|---|---|---|"]
        for a in ASSETS:
            if a["cat"] != c:
                continue
            p = prompt_for(a).replace("|", "\\|")
            L.append(f"| ☐ | `{a['file']}` | {a['desc']} | {a['rec'][0]}×{a['rec'][1]} | {a['h']} | {p} |")
        L.append("")
    open(os.path.join(ROOT, "ASSETS.md"), "w").write("\n".join(L))


def main():
    force = "--force" in sys.argv
    docs_only = "--docs" in sys.argv
    write_manifest()
    write_docs()
    if docs_only:
        return
    made = 0
    for a in ASSETS:
        path = os.path.join(ROOT, a["file"])
        if os.path.exists(path) and not force:
            continue
        os.makedirs(os.path.dirname(path), exist_ok=True)
        draw(a).save(path)
        made += 1
    print(f"{len(ASSETS)} assets listed, {made} placeholder(s) drawn.")


if __name__ == "__main__":
    main()
