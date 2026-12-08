#!/usr/bin/env python3
"""Boffymania asset list + placeholder art generator.

The ASSETS list below is the single source of truth. Running this script:
  * writes assets/manifest.js  (what the game loads: files, sizes, animations, achievements)
  * writes ASSETS.md           (the asset list with ChatGPT prompts)
  * writes CHATGPT_BRIEF.md    (step-by-step hand-off for ChatGPT, one chat per batch)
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
# Shared art direction (pasted into every ChatGPT prompt)
# --------------------------------------------------------------------------
STYLE = (
    "Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, "
    "thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), "
    "no text, no logos, no shadow on the ground, centered on a square canvas."
)
TOPDOWN = (
    "Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object "
    "faces the top edge of the canvas. Centered on the canvas with a small margin."
)
BOFFY = (
    "Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, "
    "short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile."
)
BOFFY_FRONT = (
    "Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas "
    "(leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated."
)
BOFFY_TOP = (
    "Show Boffy from directly above (top-down game view), walking toward the TOP of the canvas: we see the top of "
    "his fuzzy head with his face mask peeking toward the top edge, his shoulders, arms and feet. Centered, same "
    "size in every frame so frames line up when animated."
)

# --------------------------------------------------------------------------
# Asset list
#   key, folder, category, placeholder size, game size (px in the 540x960 game),
#   description, prompt detail, placeholder drawing spec, recommended size,
#   anchor: "b" = stands on its bottom-center point, "c" = drawn around its center (top-down, can rotate)
# --------------------------------------------------------------------------
ASSETS = []

def add(key, folder, cat, size, h, desc, prompt, draw, rec=None, anchor="b", top=False):
    ASSETS.append(dict(key=key, file=f"assets/{folder}/{key}.png", cat=cat, size=size,
                       rec=rec or size, h=h, desc=desc, prompt=prompt, draw=draw, anchor=anchor, top=top))

B, BR = (256, 256), (512, 512)

# ---- Boffy, top-down (gameplay) -----------------------------------------
TOP_H = 100
for i, (desc, pose) in enumerate([
        ("left foot forward, right arm reaching forward", "left foot stepping forward, right arm swinging forward, left arm back"),
        ("feet together, arms at sides", "both feet together mid-stride, arms close to the sides"),
        ("right foot forward, left arm reaching forward", "right foot stepping forward, left arm swinging forward, right arm back"),
        ("feet together, arms at sides", "both feet together mid-stride, arms close to the sides (slightly different from frame 2)")]):
    add(f"boffy_top_walk_{i+1:02d}", "boffy", "Boffy (top-down)", B, TOP_H, f"Top-down walk {i+1}/4: {desc}",
        f"walk cycle frame {i+1} of 4: {pose}", dict(top=("walk", i)), BR, "c", True)
add("boffy_top_idle", "boffy", "Boffy (top-down)", B, TOP_H, "Top-down idle: standing, arms resting",
    "standing still, long arms resting at the sides, feet together", dict(top=("idle", 0)), BR, "c", True)
add("boffy_top_grab", "boffy", "Boffy (top-down)", B, TOP_H, "Top-down grab: both paws reaching forward",
    "both long arms stretched forward toward the top of the canvas grabbing a candy, happy", dict(top=("grab", 0)), BR, "c", True)
add("boffy_top_hurt", "boffy", "Boffy (top-down)", B, TOP_H, "Top-down hurt: dazed, arms flung out",
    "dazed after stepping on a toy, arms flung out to the sides, little swirly stars around his head", dict(top=("hurt", 0)), BR, "c", True)

# ---- Boffy, front view (screens) ----------------------------------------
BH = 150
for i, (bob, arms, face) in enumerate([(0, (8, 8), "smile"), (-2, (11, 11), "smile"), (-3, (12, 12), "blink"), (-1, (9, 9), "smile")]):
    add(f"boffy_idle_{i+1:02d}", "boffy", "Boffy (screens)", B, BH, f"Card idle {i+1}/4 (level intro + pause cards)",
        ["standing relaxed, long arms hanging straight down beside the body, soft smile",
         "same as idle 1 but breathing in: body very slightly taller, arms swaying a tiny bit outward",
         "same as idle 1 with eyes gently closed in a slow blink",
         "same as idle 1, breathing out, arms back to hanging"][i], dict(arms=arms, bob=bob, face=face), BR)
add("boffy_sad", "boffy", "Boffy (screens)", B, BH, "Time's up: sad (game over when the goal was missed)",
    "standing sad with drooping shoulders, arms hanging, small frown, eyebrows tilted up", dict(arms=(4, 4), face="sad", bob=3), BR)
add("boffy_cheer_01", "boffy", "Boffy (screens)", B, BH, "Level clear 1/2: both arms up",
    "both arms thrown up in the air cheering, big open smile", dict(arms=(160, 160), face="big"), BR)
add("boffy_cheer_02", "boffy", "Boffy (screens)", B, BH, "Level clear 2/2: little hop, arms up",
    "small happy hop with both feet off the ground, arms up in a V, eyes closed happily",
    dict(arms=(145, 145), face="closed", bob=-10), BR)
add("boffy_cry_01", "boffy", "Boffy (screens)", B, BH, "Game over 1/2: crying",
    "crying with a couple of tears, paws near the face, frown",
    dict(arms=(("pt", 104, 100), ("pt", 152, 100)), face="cry", bob=4), BR)
add("boffy_cry_02", "boffy", "Boffy (screens)", B, BH, "Game over 2/2: crying (tears lower)",
    "same as crying frame 1 with the tears further down the cheeks, shoulders shaking slightly",
    dict(arms=(("pt", 102, 104), ("pt", 154, 104)), face="cry2", bob=5), BR)
for i, a in enumerate([150, 172, 140]):
    add(f"boffy_wave_{i+1:02d}", "boffy", "Boffy (screens)", B, BH, f"Title wave {i+1}/3",
        f"waving hello with the right paw raised (frame {i+1} of 3: paw {['tilted left','straight up','tilted right'][i]}), big friendly smile",
        dict(arms=(8, a), face="big" if i == 1 else "smile"), BR)
add("boffy_bust_happy", "boffy", "Boffy (screens)", (128, 128), 56, "Score bar portrait: happy",
    "head and shoulders portrait of Boffy, happy smile, square crop", dict(arms=(8, 8), bust=True), (256, 256))
add("boffy_bust_sad", "boffy", "Boffy (screens)", (128, 128), 56, "Score bar portrait: hurt/sad",
    "head and shoulders portrait of Boffy, sad frown, square crop", dict(arms=(8, 8), face="sad", bust=True), (256, 256))

# ---- Candy + pickups ------------------------------------------------------
MINI = ("a fun-size mini candy bar (crispy peanut-butter crunch bar) in a shiny bright yellow wrapper with orange and "
        "blue stripes and crimped silver ends, no logo or text")
add("mini", "candy", "Candy + pickups", (128, 128), 30, "Candy bar mini (the main thing to grab, 1 mini)",
    f"{MINI}, lying flat, seen from above", dict(pk="mini"), (256, 256), "c")
add("mini_gold", "candy", "Candy + pickups", (128, 128), 36, "Golden mini (rare, 50 points, disappears after a few seconds)",
    "the same fun-size mini candy bar but in a sparkling GOLD foil wrapper with little shine stars, no logo or text",
    dict(pk="gold"), (256, 256), "c")
add("mini_bag", "candy", "Candy + pickups", (160, 160), 56, "Bag of minis (counts as 5 minis)",
    f"a small open party bag overflowing with several {MINI.split(' (')[0]}s in yellow wrappers", dict(pk="bag"), (256, 256), "c")
add("pickup_clock", "candy", "Candy + pickups", (128, 128), 46, "Alarm clock (+5 seconds)",
    "a cute red twin-bell alarm clock with a happy face dial", dict(pk="clock"), (256, 256), "c")
add("pickup_heart", "candy", "Candy + pickups", (128, 128), 44, "Heart (+1 life) and the life icon in the score bar",
    "a glowing golden-outlined red heart power-up with a soft shine", dict(pk="heart"), (256, 256), "c")
add("pickup_sneaker", "candy", "Candy + pickups", (128, 128), 46, "Speedy sneaker (run faster for 6 seconds)",
    "a bright blue-and-white kids' sneaker with little speed lines and a lightning bolt on the side", dict(pk="sneaker"), (256, 256), "c")
add("icon_star", "candy", "Candy + pickups", (96, 96), 24, "Sparkle particle (effects)",
    "a small shiny yellow five-pointed star sparkle", dict(pk="star"), (128, 128), "c")

# ---- Toys (obstacles) -----------------------------------------------------
# key, game size, name, tip shown in-game, prompt, top-down?
TOYS = [
    ("toy_brick_red", 64, "Building brick", "Ouch! Don't step on them.",
     "a single red plastic toy building brick (2x4 studs), generic, no logo"),
    ("toy_brick_blue", 38, "Building brick", "Ouch! Don't step on them.",
     "a single blue plastic toy building brick (2x2 studs), generic, no logo"),
    ("toy_brick_yellow", 52, "Building brick", "Ouch! Don't step on them.",
     "a single yellow plastic toy building brick (2x3 studs), generic, no logo"),
    ("toy_racecar", 74, "Race car", "Zooms across the floor and bounces off the walls.",
     "a small die-cast toy race car with flame decals, bright orange with black wheels, generic, no logo"),
    ("toy_ball", 50, "Bouncy ball", "Bounces all over the room.",
     "a shiny rubber bouncy ball with a red and yellow star pattern"),
    ("toy_marbles", 66, "Marbles", "Slippery! Boffy slides when he steps on them.",
     "a small scattered cluster of six colorful glass marbles with swirls"),
    ("toy_soldier", 70, "Army figure", "Stops and shoots foam darts at Boffy.",
     "a 1980s-style toy army action figure in green camo with a helmet, holding a chunky toy dart blaster pointing "
     "forward, generic original character, no logo"),
    ("toy_dart", 36, "Foam dart", "Fired by the army figure.",
     "a single orange foam toy dart with a blue rubber tip pointing up"),
    ("toy_barbarian", 78, "Barbarian figure", "Slowly marches after Boffy.",
     "a 1980s-style muscular toy barbarian action figure with a blonde bob haircut, tan skin, fur loincloth, chest "
     "harness and a raised toy sword pointing forward, generic original character, no logo"),
    ("toy_top", 58, "Spinning top", "Wanders around wherever it likes.",
     "a colorful wooden spinning top with rainbow spiral stripes"),
    ("toy_teeth", 52, "Wind-up teeth", "Hop, hop, chomp! Hops toward Boffy.",
     "a pair of wind-up chattering toy teeth with big white teeth, pink gums, orange feet and a metal wind-up key"),
    ("toy_robot", 66, "Tin robot", "Marches around in squares.",
     "a retro silver tin wind-up toy robot with a red antenna, round eyes and a dial on its chest"),
    ("toy_block", 70, "Wooden block", "Solid. Walk around it.",
     "a chunky wooden alphabet toy block with a big colorful letter A on top, painted edges"),
    ("toy_dino", 86, "Rubber dino", "Shakes, then charges!",
     "a green rubber toy T-rex dinosaur with a big head and tiny arms, generic"),
]
for key, h, name, tip, prompt in TOYS:
    add(key, "toys", "Toys", (160, 160), h, f"{name}: {tip}", f"{prompt}, seen from directly above",
        dict(toy=key), (384, 384), "c", True)

# ---- Floors (one per level, cycling) ---------------------------------------
FLOORS = [
    ("bg_floor_1", "warm honey-colored wooden floorboards with a soft baseboard frame around the edge of the room"),
    ("bg_floor_2", "a big round colorful kids' rug with rings of color on a light wooden floor, baseboard frame around the edge"),
    ("bg_floor_3", "interlocking foam play-mat tiles in bright primary colors (plain, no letters), baseboard frame around the edge"),
]
for key, look in FLOORS:
    add(key, "floors", "Floors", (540, 960), 960, f"Level floor ({look.split(' with')[0]})",
        f"top-down view of a cozy kids' playroom floor for a mobile game, 9:16 portrait, {look}. Leave the floor "
        "fairly plain and evenly lit so toys and candy stand out. No toys, no furniture, no people. Opaque, fills the "
        "whole image, no sticker outline", dict(floor=key), (1080, 1920))

# ---- Achievement badges -----------------------------------------------------
# id, name, how to unlock, badge color, placeholder symbol, what the badge shows
# The game reads names/descriptions from here (via manifest.js); the unlock rules live in RULES in game.js.
ACHIEVEMENTS = [
    ("first_mini",  "First Bite",        "Grab your first mini",                      (250, 190, 50), "mini",   "a yellow-wrapped mini candy bar"),
    ("minis50",     "Sugar Rush",        "Grab 50 minis in one game",                 (245, 150, 50), "50",     "the number 50 and a candy bar"),
    ("minis150",    "Candy Hoarder",     "Grab 150 minis in one game",                (225, 100, 40), "150",    "a pile of candy bars with the number 150"),
    ("gold",        "Gold Rush",         "Grab a golden mini",                        (240, 200, 60), "gold",   "a golden candy bar"),
    ("chain10",     "Chomp Chain",       "Build a 10-mini chain",                     (90, 170, 240), "x10",    "a chain link and x10"),
    ("level3",      "Toy Box Explorer",  "Clear level 3",                             (90, 190, 110), "3",      "an open toy box with the number 3"),
    ("level5",      "Playroom Pro",      "Clear level 5",                             (50, 150, 90), "5",       "a toy trophy with the number 5"),
    ("level10",     "Toy Box Champion",  "Clear level 10",                            (120, 70, 210), "10",     "a golden crown with the number 10"),
    ("perfect",     "Untouchable",       "Clear a level without getting hit",         (120, 200, 200), "✓",     "a little feather"),
    ("speedy",      "Speedy Sloth",      "Reach a level's goal with 20+ seconds left", (60, 120, 230), "sneaker", "a winged sneaker"),
    ("score2000",   "Rising Star",       "Score 2,000 points",                        (250, 200, 60), "star",   "a single gold star"),
    ("score10000",  "Superstar",         "Score 10,000 points",                       (250, 160, 40), "10K",    "two gold stars and the text 10K"),
    ("score25000",  "Legend",            "Score 25,000 points",                       (230, 110, 30), "25K",    "a golden crown and the text 25K"),
    ("big_heart",   "Big Heart",         "Have 5 hearts at once",                     (220, 50, 70), "heart",   "a big glowing heart with a plus sign"),
    ("bricks10",    "Ouch Ouch Ouch",    "Step on 10 building bricks in total",       (210, 60, 60), "brick",   "a red toy brick with a little bandage"),
    ("minis1000",   "Mini Mountain",     "Grab 1,000 minis in total",                 (200, 140, 90), "1K",     "a mountain of candy bars"),
    ("games10",     "Regular",           "Play 10 games",                             (110, 130, 160), "10",    "a little play-room door sign with the number 10"),
]
for aid, name, how, col, sym, look in ACHIEVEMENTS:
    add(f"badge_{aid}", "badges", "Achievements", (128, 128), 64, f"Badge: {name} ({how[0].lower() + how[1:]})",
        f"a round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face "
        f"(rgb{col}) showing {look}, gold rim, glossy", dict(badge=(col, sym)), (256, 256))
add("badge_locked", "badges", "Achievements", (128, 128), 64, "Badge: not unlocked yet",
    "a round grey achievement medal badge with a short grey ribbon, a big question mark in the middle, slightly faded",
    dict(badge=((170, 170, 180), "?")), (256, 256))

# ---- UI -----------------------------------------------------------------
add("logo", "ui", "UI", (512, 192), 150, "Title logo 'Boffymania'",
    "game title logo reading exactly 'Boffymania' in chunky rounded bubbly letters, white letters with royal-blue outline, "
    "on a blue ribbon banner, wide 8:3 shape. (This one DOES contain text.)", dict(logo=True), (1024, 384))

ANIMS = {
    "walk":  dict(frames=[f"boffy_top_walk_0{i}" for i in range(1, 5)], fps=8, loop=True),
    "idle":  dict(frames=["boffy_top_idle"], fps=1, loop=True),
    "grab":  dict(frames=["boffy_top_grab"], fps=1, loop=True),
    "hurt":  dict(frames=["boffy_top_hurt"], fps=1, loop=True),
    "cheer": dict(frames=["boffy_cheer_01", "boffy_cheer_02"], fps=4, loop=True),
    "cry":   dict(frames=["boffy_cry_01", "boffy_cry_02"], fps=3, loop=True),
    "rest":  dict(frames=["boffy_idle_01", "boffy_idle_02", "boffy_idle_03", "boffy_idle_04"], fps=3, loop=True),
    "sad":   dict(frames=["boffy_sad"], fps=1, loop=True),
    "wave":  dict(frames=["boffy_wave_01", "boffy_wave_02", "boffy_wave_03", "boffy_wave_02"], fps=5, loop=True),
}
ANIM_USES = dict(walk="moving (top-down; the game rotates it to face the direction of travel)",
                 idle="standing still", grab="the moment Boffy grabs a mini", hurt="stepping on / getting hit by a toy",
                 cheer="level cleared screen", cry="game over: out of hearts",
                 rest="level intro + pause cards", sad="game over: time's up", wave="title screen")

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




def draw_top(spec, size):
    """Boffy seen from above, walking toward the top of the canvas."""
    kind, i = spec
    im, d = _img((256, 256))
    cx = 128
    stride = [16, 0, -16, 0][i] if kind == "walk" else 0
    # feet
    for sx, off in ((-1, stride), (1, -stride)):
        ell(d, cx + sx * 24, 186 - off, 16, 22, FUR_D)
        ell(d, cx + sx * 24, 186 - off, 13, 19, FUR)
        for k in (-6, 0, 6):
            ell(d, cx + sx * 24 + k, 166 - off, 2.5, 4, CLAW)
    # arms (shoulder -> hand)
    if kind == "walk":
        arms = [(-1, (cx - 60, 112 + stride * 2.2)), (1, (cx + 60, 112 - stride * 2.2))]
    elif kind == "grab":
        arms = [(-1, (cx - 26, 34)), (1, (cx + 26, 34))]
    elif kind == "hurt":
        arms = [(-1, (cx - 104, 128)), (1, (cx + 104, 100))]
    else:
        arms = [(-1, (cx - 66, 150)), (1, (cx + 66, 150))]
    # body
    ell(d, cx, 140, 50, 56, FUR_D)
    ell(d, cx, 140, 46, 52, FUR)
    ell(d, cx, 150, 26, 30, FUR_L)
    for sx, hand in arms:
        sh = (cx + sx * 40, 116)
        limb(d, sh, hand, 24, FUR, FUR_D)
        ang = math.atan2(hand[0] - sh[0], hand[1] - sh[1])
        claws(d, hand, ang)
    # head (top of head + face peeking forward)
    ell(d, cx, 86, 42, 40, FUR_D)
    ell(d, cx, 86, 39, 37, FUR)
    ell(d, cx, 64, 28, 19, CREAM)
    for sx in (-1, 1):
        d.polygon([tuple(S(cx + sx * 6, 62)), tuple(S(cx + sx * 22, 58)), tuple(S(cx + sx * 26, 68)), tuple(S(cx + sx * 9, 70))], fill=PATCH)
        if kind == "hurt":
            d.arc(S(cx + sx * 15 - 5, 58, cx + sx * 15 + 5, 68), 0, 300, fill=(245, 245, 245), width=2 * SS)
        else:
            ell(d, cx + sx * 15, 63, 4, 4, (15, 12, 12))
            ell(d, cx + sx * 15 + 1.5, 61.5, 1.3, 1.3, (255, 255, 255))
    ell(d, cx, 52, 5, 3.5, (60, 40, 35))
    ell(d, cx - 10, 96, 12, 9, FUR_L)  # fur shine on the crown
    if kind == "hurt":
        for (x, y, r) in [(70, 40, 12), (186, 44, 10), (128, 18, 9)]:
            star(d, x, y, r)
    return _finish(im, size)


def draw_mini_bar(d, cx, cy, w, h, ang, body, stripe, dark):
    """A small wrapped candy bar (rotated rectangle with crimped ends)."""
    ca, sa = math.cos(ang), math.sin(ang)
    P = lambda x, y: tuple(S(cx + x * ca - y * sa, cy + x * sa + y * ca))
    for e in (-1, 1):  # crimped ends
        d.polygon([P(e * w / 2, -h / 2), P(e * (w / 2 + 9), -h / 2 - 3), P(e * (w / 2 + 9), h / 2 + 3), P(e * w / 2, h / 2)],
                  fill=(205, 210, 220))
    d.polygon([P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)], fill=body, outline=dark)
    d.polygon([P(-w / 2, -h / 6), P(w / 2, -h / 6), P(w / 2, h / 6), P(-w / 2, h / 6)], fill=stripe)
    d.polygon([P(-w / 6, -h / 2), P(w / 12, -h / 2), P(w / 12, h / 2), P(-w / 6, h / 2)], fill=(40, 90, 200))


def draw_pickup(kind, size):
    im, d = _img((128, 128))
    if kind == "mini":
        draw_mini_bar(d, 64, 64, 70, 34, -0.35, (252, 214, 40), (245, 140, 30), (200, 150, 20))
    elif kind == "gold":
        draw_mini_bar(d, 64, 64, 70, 34, -0.35, (240, 200, 70), (255, 235, 150), (180, 130, 30))
        star(d, 28, 30, 12, (255, 255, 220)); star(d, 104, 96, 9, (255, 255, 220))
    elif kind == "bag":
        for i, a in enumerate([-0.6, 0.1, 0.7]):
            draw_mini_bar(d, 44 + i * 20, 40 + (i % 2) * 6, 40, 20, a, (252, 214, 40), (245, 140, 30), (200, 150, 20))
        d.polygon([tuple(S(22, 52)), tuple(S(106, 52)), tuple(S(96, 120)), tuple(S(32, 120))], fill=(80, 170, 240), outline=(40, 110, 190))
        d.line(S(26, 64, 102, 64), fill=(40, 110, 190), width=3 * SS)
        star(d, 64, 92, 16, (255, 230, 90))
    elif kind == "clock":
        for sx in (-1, 1):
            ell(d, 64 + sx * 30, 26, 14, 12, (230, 60, 60))
        limb(d, (40, 110), (30, 122), 8, (230, 60, 60)); limb(d, (88, 110), (98, 122), 8, (230, 60, 60))
        ell(d, 64, 70, 46, 46, (230, 60, 60))
        ell(d, 64, 70, 36, 36, (255, 252, 240))
        d.line(S(64, 70, 64, 46), fill=(40, 40, 50), width=4 * SS)
        d.line(S(64, 70, 82, 76), fill=(40, 40, 50), width=4 * SS)
        ell(d, 64, 70, 4, 4, (40, 40, 50))
    elif kind == "heart":
        d.polygon(heart_pts(64, 66, 54), fill=(250, 200, 60))
        d.polygon(heart_pts(64, 66, 46), fill=(235, 45, 70))
        ell(d, 44, 48, 9, 6, (255, 180, 190))
    elif kind == "sneaker":
        d.rounded_rectangle(S(14, 66, 114, 96), radius=12 * SS, fill=(255, 255, 255), outline=(150, 160, 180), width=2 * SS)
        d.chord(S(18, 30, 92, 100), 180, 360, fill=(50, 120, 230))
        d.polygon([tuple(S(60, 40)), tuple(S(50, 62)), tuple(S(62, 62)), tuple(S(54, 84)), tuple(S(76, 54)), tuple(S(64, 54)), tuple(S(70, 40))],
                  fill=(255, 220, 60))
        for y in (44, 58, 72):
            d.line(S(102, y, 124, y), fill=(120, 180, 250), width=4 * SS)
    elif kind == "star":
        star(d, 64, 66, 56)
        star(d, 64, 66, 30, (255, 245, 170))
    return _finish(im, size, outline=4)


def brick(d, cx, cy, cols, rows, col):
    dark = tuple(max(0, c - 70) for c in col)
    light = tuple(min(255, c + 60) for c in col)
    u = 18
    w, h = cols * u, rows * u
    d.rounded_rectangle(S(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), radius=4 * SS, fill=col, outline=dark, width=2 * SS)
    for i in range(cols):
        for j in range(rows):
            x, y = cx - w / 2 + u / 2 + i * u, cy - h / 2 + u / 2 + j * u
            ell(d, x, y, 6, 6, dark); ell(d, x - 0.8, y - 0.8, 5, 5, col); ell(d, x - 2, y - 2, 1.8, 1.8, light)


def figure(d, cx, cy, skin, body, hair, extra):
    """Generic action figure seen from above, facing up."""
    for sx in (-1, 1):  # feet
        ell(d, cx + sx * 12, cy + 34, 8, 11, extra.get("boots", body))
    d.rounded_rectangle(S(cx - 30, cy - 12, cx + 30, cy + 26), radius=12 * SS, fill=body)  # shoulders/torso
    if extra.get("harness"):
        d.line(S(cx - 24, cy - 8, cx + 24, cy + 22), fill=(110, 70, 40), width=5 * SS)
        d.line(S(cx + 24, cy - 8, cx - 24, cy + 22), fill=(110, 70, 40), width=5 * SS)
    for sx in (-1, 1):  # arms forward
        limb(d, (cx + sx * 30, cy - 2), (cx + sx * 20, cy - 34), 13, skin)
    if extra.get("sword"):
        d.line(S(cx + 20, cy - 34, cx + 22, cy - 76), fill=(215, 220, 230), width=7 * SS)
        d.line(S(cx + 10, cy - 34, cx + 30, cy - 34), fill=(200, 160, 40), width=5 * SS)
    if extra.get("blaster"):
        d.rounded_rectangle(S(cx - 10, cy - 62, cx + 10, cy - 26), radius=4 * SS, fill=(250, 140, 30), outline=(150, 70, 10), width=SS)
        ell(d, cx, cy - 62, 6, 4, (60, 120, 230))
    ell(d, cx, cy - 4, 17, 17, skin)  # head
    if extra.get("helmet"):
        ell(d, cx, cy - 2, 19, 19, hair)
        ell(d, cx - 6, cy - 8, 6, 4, tuple(min(255, c + 50) for c in hair))
    else:
        d.chord(S(cx - 18, cy - 20, cx + 18, cy + 18), 0, 360, fill=hair)
        d.chord(S(cx - 16, cy - 24, cx + 16, cy + 4), 180, 360, fill=skin)  # forehead toward the front


def draw_toy(key, size):
    im, d = _img((160, 160))
    c = 80
    if key.startswith("toy_brick"):
        col = {"red": (230, 50, 50), "blue": (40, 110, 230), "yellow": (250, 205, 40)}[key.split("_")[-1]]
        cols = {"red": 4, "blue": 2, "yellow": 3}[key.split("_")[-1]]
        brick(d, c, c, 2, cols, col)
    elif key == "toy_racecar":
        for sx in (-1, 1):
            for y in (40, 116):
                d.rounded_rectangle(S(c + sx * 30 - 9, y - 14, c + sx * 30 + 9, y + 14), radius=4 * SS, fill=(30, 30, 35))
        d.rounded_rectangle(S(c - 28, 14, c + 28, 146), radius=22 * SS, fill=(250, 120, 30), outline=(170, 60, 10), width=2 * SS)
        d.polygon([tuple(S(c - 20, 46)), tuple(S(c + 20, 46)), tuple(S(c + 16, 70)), tuple(S(c - 16, 70))], fill=(120, 190, 240))
        d.rounded_rectangle(S(c - 18, 74, c + 18, 112), radius=6 * SS, fill=(230, 100, 20))
        for sx in (-1, 1):
            d.polygon([tuple(S(c + sx * 6, 116)), tuple(S(c + sx * 20, 140)), tuple(S(c + sx * 2, 132))], fill=(255, 220, 50))
        d.rectangle(S(c - 30, 136, c + 30, 146), fill=(40, 40, 45))
    elif key == "toy_ball":
        ell(d, c, c, 58, 58, (235, 60, 60))
        star(d, c, c, 40, (255, 215, 50))
        ell(d, c - 22, c - 26, 14, 9, (255, 170, 170))
    elif key == "toy_marbles":
        rnd = random.Random(3)
        for i in range(6):
            x, y = c + rnd.uniform(-46, 46), c + rnd.uniform(-46, 46)
            col = [(80, 160, 240), (240, 90, 120), (90, 210, 130), (250, 200, 60), (170, 110, 240), (60, 210, 220)][i]
            ell(d, x, y, 16, 16, col, (255, 255, 255), 1)
            d.arc(S(x - 9, y - 9, x + 9, y + 9), 200, 330, fill=(255, 255, 255), width=3 * SS)
    elif key == "toy_soldier":
        figure(d, c, c + 18, (230, 180, 140), (80, 120, 60), (70, 100, 50), dict(helmet=True, blaster=True, boots=(50, 50, 40)))
    elif key == "toy_dart":
        d.rounded_rectangle(S(c - 9, 40, c + 9, 128), radius=6 * SS, fill=(250, 140, 30))
        ell(d, c, 40, 10, 12, (50, 110, 230))
        for y in (70, 96):
            d.line(S(c - 9, y, c + 9, y), fill=(210, 100, 20), width=2 * SS)
    elif key == "toy_barbarian":
        figure(d, c, c + 18, (225, 160, 110), (225, 160, 110), (250, 210, 80), dict(harness=True, sword=True, boots=(120, 80, 50)))
    elif key == "toy_top":
        ell(d, c, c, 62, 62, (250, 250, 250))
        cols = [(240, 70, 70), (250, 160, 40), (250, 220, 60), (80, 190, 100), (60, 130, 230), (160, 90, 220)]
        for i, col in enumerate(cols):
            d.pieslice(S(c - 60, c - 60, c + 60, c + 60), i * 60, i * 60 + 40, fill=col)
        ell(d, c, c, 16, 16, (180, 120, 70)); ell(d, c - 4, c - 4, 5, 5, (230, 190, 140))
    elif key == "toy_teeth":
        for sx in (-1, 1):
            ell(d, c + sx * 22, c + 46, 12, 9, (250, 140, 40))
        d.chord(S(c - 52, c - 50, c + 52, c + 40), 180, 360, fill=(240, 120, 150))
        d.chord(S(c - 44, c - 40, c + 44, c + 30), 180, 360, fill=(255, 255, 255))
        for i in range(-3, 4):
            d.line(S(c + i * 11, c - 38 + abs(i) * 3, c + i * 11, c - 5), fill=(220, 220, 225), width=2 * SS)
        d.rounded_rectangle(S(c - 48, c - 6, c + 48, c + 30), radius=12 * SS, fill=(240, 120, 150))
        d.rectangle(S(c - 4, c + 30, c + 4, c + 46), fill=(170, 170, 180))
        ell(d, c - 12, c + 52, 10, 6, (170, 170, 180)); ell(d, c + 12, c + 52, 10, 6, (170, 170, 180))
    elif key == "toy_robot":
        for sx in (-1, 1):
            d.rounded_rectangle(S(c + sx * 26 - 10, c + 30, c + sx * 26 + 10, c + 58), radius=4 * SS, fill=(150, 155, 165))
            limb(d, (c + sx * 40, c), (c + sx * 46, c - 34), 12, (170, 175, 185))
        d.rounded_rectangle(S(c - 40, c - 20, c + 40, c + 36), radius=8 * SS, fill=(195, 200, 210), outline=(120, 125, 135), width=2 * SS)
        ell(d, c, c + 10, 12, 12, (60, 200, 220))
        d.rounded_rectangle(S(c - 26, c - 58, c + 26, c - 18), radius=8 * SS, fill=(210, 215, 225), outline=(120, 125, 135), width=2 * SS)
        for sx in (-1, 1):
            ell(d, c + sx * 11, c - 44, 6, 6, (255, 230, 90))
        d.line(S(c, c - 58, c, c - 74), fill=(120, 125, 135), width=3 * SS)
        ell(d, c, c - 76, 6, 6, (230, 60, 60))
    elif key == "toy_block":
        from PIL import ImageFont
        d.rounded_rectangle(S(18, 18, 142, 142), radius=10 * SS, fill=(225, 185, 120), outline=(160, 120, 70), width=3 * SS)
        d.rounded_rectangle(S(32, 32, 128, 128), radius=8 * SS, outline=(60, 130, 230), width=5 * SS)
        fp = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
        font = ImageFont.truetype(fp, 64 * SS) if os.path.exists(fp) else ImageFont.load_default()
        d.text(S(80, 82), "A", font=font, anchor="mm", fill=(230, 60, 60))
    elif key == "toy_dino":
        g, gd = (90, 180, 80), (50, 120, 50)
        d.polygon([tuple(S(c - 14, 100)), tuple(S(c + 14, 100)), tuple(S(c + 4, 154)), tuple(S(c - 4, 154))], fill=g)  # tail
        for sx in (-1, 1):
            ell(d, c + sx * 26, 104, 12, 16, gd)
        ell(d, c, 86, 34, 40, g)
        for y in (66, 84, 102, 120, 138):
            d.polygon([tuple(S(c - 6, y)), tuple(S(c + 6, y)), tuple(S(c, y - 10))], fill=(250, 200, 60))
        for sx in (-1, 1):
            limb(d, (c + sx * 20, 62), (c + sx * 22, 50), 7, g)
        ell(d, c, 34, 24, 28, g)
        for sx in (-1, 1):
            ell(d, c + sx * 12, 24, 5, 5, (255, 255, 255)); ell(d, c + sx * 12, 22, 2.5, 2.5, (20, 20, 20))
    return _finish(im, size, outline=5)


def draw_floor(key, size):
    from PIL import Image, ImageDraw
    w, h = size
    im = Image.new("RGBA", size, (0, 0, 0, 255))
    d = ImageDraw.Draw(im)
    rnd = random.Random(key)
    if key == "bg_floor_1":
        for i, x in enumerate(range(0, w, 60)):
            base = (214 + rnd.randint(-10, 8), 168 + rnd.randint(-10, 8), 110 + rnd.randint(-8, 8))
            d.rectangle((x, 0, x + 60, h), fill=base)
            d.line((x, 0, x, h), fill=(170, 125, 75), width=2)
            y = rnd.randint(0, 300)
            while y < h:
                d.line((x, y, x + 60, y), fill=(175, 130, 80), width=2)
                y += rnd.randint(260, 420)
            for _ in range(6):
                yy = rnd.uniform(0, h)
                d.arc((x + 10, yy, x + 50, yy + 24), 180, 360, fill=(195, 150, 95), width=1)
    elif key == "bg_floor_2":
        for x in range(0, w, 60):
            d.rectangle((x, 0, x + 60, h), fill=(225, 190, 140))
            d.line((x, 0, x, h), fill=(190, 150, 100), width=2)
        cx, cy = w / 2, h / 2 + 20
        cols = [(240, 120, 120), (250, 190, 90), (250, 230, 130), (140, 210, 150), (120, 180, 240), (190, 150, 230), (250, 245, 235)]
        for i, col in enumerate(cols):
            r = 250 - i * 36
            d.ellipse((cx - r, cy - r * 1.6, cx + r, cy + r * 1.6), fill=col)
    else:
        cols = [(246, 170, 170), (160, 200, 245), (252, 226, 150), (170, 220, 180)]
        t = 108
        for j, y in enumerate(range(0, h, t)):
            for i, x in enumerate(range(0, w, t)):
                d.rectangle((x, y, x + t, y + t), fill=cols[(i + j) % 4])
                for k in range(0, t, 18):
                    d.rectangle((x + k, y - 3, x + k + 9, y + 3), fill=cols[(i + j + 1) % 4])
    # baseboard frame
    d.rectangle((0, 0, w, 14), fill=(250, 248, 240)); d.rectangle((0, h - 14, w, h), fill=(250, 248, 240))
    d.rectangle((0, 0, 14, h), fill=(250, 248, 240)); d.rectangle((w - 14, 0, w, h), fill=(250, 248, 240))
    d.rectangle((14, 14, w - 14, h - 14), outline=(200, 195, 185), width=3)
    return im


def draw_badge(spec, size):
    from PIL import ImageFont
    col, sym = spec
    im, d = _img((128, 128))
    for sx, c in ((-1, (220, 60, 70)), (1, (60, 110, 220))):
        d.polygon([tuple(S(64 + sx * 4, 2)), tuple(S(64 + sx * 26, 2)), tuple(S(64 + sx * 14, 40)), tuple(S(64 - sx * 6, 40))], fill=c)
    ell(d, 64, 72, 52, 52, (240, 190, 60))
    ell(d, 64, 72, 44, 44, col)
    ell(d, 50, 56, 14, 8, tuple(min(255, c + 50) for c in col))
    icon = {"heart": lambda: draw_pickup("heart", (60, 60)), "star": lambda: draw_pickup("star", (60, 60)),
            "mini": lambda: draw_pickup("mini", (68, 68)), "gold": lambda: draw_pickup("gold", (68, 68)),
            "sneaker": lambda: draw_pickup("sneaker", (64, 64)), "brick": lambda: draw_toy("toy_brick_red", (64, 64))}.get(sym)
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
    im = _draw(a)
    # Centered sprites (toys, candy) are trimmed to their outline so their game size matches what you see.
    # Boffy's top-down frames keep their full canvas so all frames line up.
    if a["anchor"] == "c" and "top" not in a["draw"]:
        from PIL import Image
        box = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
        if box:
            im = im.crop(box)
            pad = 4
            out = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
            out.paste(im, (pad, pad))
            im = out
    return im


def _draw(a):
    s, sp = a["size"], a["draw"]
    if "top" in sp: return draw_top(sp["top"], s)
    if "pk" in sp: return draw_pickup(sp["pk"], s)
    if "toy" in sp: return draw_toy(sp["toy"], s)
    if "floor" in sp: return draw_floor(sp["floor"], s)
    if sp.get("logo"): return draw_logo(s)
    if "badge" in sp: return draw_badge(sp["badge"], s)
    return draw_boffy(sp, s)


# ==========================================================================
# Writers
# ==========================================================================
def prompt_for(a):
    p = a["prompt"][0].upper() + a["prompt"][1:]
    if a["cat"].startswith("Boffy"):
        body = f"{BOFFY} {p}. {BOFFY_TOP if a['top'] else BOFFY_FRONT}"
    elif a["top"]:
        body = f"{p}. {TOPDOWN}"
    else:
        body = p + "."
    style = STYLE if a["cat"] != "Floors" else "Cute bright cartoon style matching a plush-toy game."
    return f"{body} {style} Size {a['rec'][0]}x{a['rec'][1]} px."


def write_manifest():
    os.makedirs(ASSET_DIR, exist_ok=True)
    # cat/desc feed the in-game Art preview; ph = placeholder size, so the preview can tell new art apart
    data = {a["key"]: dict(file=a["file"], h=a["h"], anchor=a["anchor"], cat=a["cat"], desc=a["desc"],
                           ph=list(a["size"]), rec=list(a["rec"])) for a in ASSETS}
    toys = {k: dict(name=n, tip=t) for k, h, n, t, p in TOYS}
    js = ("// Generated by tools/make_assets.py. Edit the lists there, not this file.\n"
          "// h = size in game pixels (the game is 540x960); any image resolution works, it is scaled to this height.\n"
          "// anchor 'b' = stands on its bottom-center point; 'c' = drawn around its center (top-down sprites, rotated in game).\n"
          "// If a .png is missing the game also tries the same name as .webp, .jpg and .jpeg.\n"
          f"window.BOFFY_ASSETS = {json.dumps(data, indent=1)};\n"
          f"window.BOFFY_ANIMS = {json.dumps(ANIMS, indent=1)};\n"
          f"window.BOFFY_TOYS = {json.dumps(toys, indent=1)};\n"
          f"window.BOFFY_ACHIEVEMENTS = {json.dumps([dict(id=a[0], name=a[1], desc=a[2]) for a in ACHIEVEMENTS], indent=1)};\n")
    open(os.path.join(ASSET_DIR, "manifest.js"), "w").write(js)


def write_docs():
    L = ["# Boffymania asset list", "",
         "Every picture in the game is a separate PNG listed here. They are all **placeholders** drawn by",
         "`tools/make_assets.py`. To replace one, generate it with ChatGPT (or anything else) and save it over the",
         "file with **the same name**. Reload the game: nothing else needs to change.", "",
         "## How to make a replacement with ChatGPT", "",
         "1. Start a chat and attach your Boffy reference sheet so every Boffy picture matches the same character.",
         "2. Paste the asset's prompt from the tables below.",
         "3. Download the PNG. Make sure the background is **transparent** (except the floors).",
         "4. Save it at the path shown, e.g. `boffymania/assets/boffy/boffy_top_walk_01.png`. A `.webp` or `.jpg` with the",
         "   same name also works (the game tries those if the `.png` is missing).",
         "5. Check it in the game: title screen → **🎨 Art**. Each picture shows *new art*, *placeholder* or *missing*,",
         "   and the Animations tab plays every animation at game size. **↻ Reload art** picks up files you just",
         "   replaced without the browser's cached copy.", "",
         "Tips",
         "- **Top-down pictures point UP.** Boffy's gameplay frames, the moving toys and the candy are seen from directly",
         "  above with their front toward the top of the canvas. The game rotates them to face the way they move, so",
         "  don't draw them tilted. They're scaled so their height matches the **Game size** column and drawn around their center.",
         "- Screen pictures of Boffy (title, level clear, game over) are front views standing on the bottom of the canvas.",
         "- Use the same canvas size for every frame of one animation, and make all frames in one chat",
         "  (\"now the next frame…\") so they stay consistent.",
         "- Floors fill the whole 9:16 screen; keep them fairly plain so toys and candy stand out.",
         "- Toy prompts describe generic toys on purpose (no brand names or logos).",
         "- `assets/boffy/spare/` holds front-view Boffy poses from the first version of the game (walk, hug, high",
         "  five, candy, ouch). The game doesn't use them, but they make good reference pictures to attach in ChatGPT.",
         "- To add frames or toys, edit the lists in `tools/make_assets.py` and run `python3 tools/make_assets.py`",
         "  (it only draws placeholders for files that are missing, and rewrites this list and `assets/manifest.js`).", "",
         "### Shared style (already included in every prompt)", "", f"> {STYLE}", "",
         "### Boffy (already included in every Boffy prompt)", "", f"> {BOFFY}", "",
         f"> Top-down frames: {BOFFY_TOP}", "", f"> Screen frames: {BOFFY_FRONT}", ""]
    L += ["## Animations", "", "| Animation | Frames | FPS | Used for |", "|---|---|---|---|"]
    for k, v in ANIMS.items():
        L.append(f"| `{k}` | {', '.join('`'+f+'`' for f in v['frames'])} | {v['fps']} | {ANIM_USES.get(k,'')} |")
    L.append("")
    cats = []
    for a in ASSETS:
        if a["cat"] not in cats:
            cats.append(a["cat"])
    L += ["## Checklist", ""]
    for c in cats:
        L.append(f"- {c}: {sum(1 for a in ASSETS if a['cat'] == c)} files")
    L += [f"- **Total: {len(ASSETS)} files**", ""]
    for c in cats:
        L += [f"## {c}", "", "| ✓ | File | What it is | Rec. size | Game size | ChatGPT prompt |", "|---|---|---|---|---|---|"]
        for a in ASSETS:
            if a["cat"] != c:
                continue
            p = prompt_for(a).replace("|", "\\|")
            L.append(f"| ☐ | `{a['file']}` | {a['desc']} | {a['rec'][0]}×{a['rec'][1]} | {a['h']} | {p} |")
        L.append("")
    open(os.path.join(ROOT, "ASSETS.md"), "w").write("\n".join(L))


# ==========================================================================
# ChatGPT hand-off brief (CHATGPT_BRIEF.md)
# ==========================================================================
BATCHES = [
    ("Boffy (top-down)", "Boffy, top-down gameplay frames",
     "Attach your Boffy reference sheet (or a couple of the finished pictures in assets/boffy/, e.g. boffy_idle_01.png) "
     "so he looks the same as the screen art.",
     ["512×512 PNG, fully transparent background",
      "Seen from directly above; Boffy walks toward the TOP edge (his face peeks toward the top)",
      "Centered, whole body inside the canvas with about 6% margin on every side",
      "Same size, position and proportions in every frame (they're shown one after another)",
      "Thick white sticker outline, no ground shadow, no text"]),
    ("Boffy (screens)", "Boffy, front-view poses for the title, cards and score bar",
     "Attach your Boffy reference sheet so every pose matches.",
     ["512×512 PNG (portraits 256×256), fully transparent background",
      "Front view, facing the viewer; full body with feet touching the bottom of the canvas (about 4% margin)",
      "Centered left-to-right; same size and scale as the other frames of the same animation",
      "Portraits: head and shoulders filling the square",
      "Thick white sticker outline, no ground shadow, no text"]),
    ("Candy + pickups", "Candy bar minis and pickups",
     "No reference needed. Ask for one image at a time.",
     ["256×256 PNG, fully transparent background",
      "The object fills the canvas with only a small margin (about 5%) — the game sizes it by the whole picture",
      "Seen from above (lying on the floor), centered",
      "No logos, brand names or text on wrappers",
      "Thick white sticker outline, no ground shadow"]),
    ("Toys", "Toy obstacles",
     "No reference needed. Ask for one image at a time. Keep every toy generic: no brand names, logos or real characters.",
     ["384×384 PNG, fully transparent background",
      "Seen from directly above; anything that moves (car, figures, robot, dino, dart, teeth) points its FRONT toward the TOP edge",
      "The toy fills the canvas with only a small margin (about 5%)",
      "No logos, brand names or text (the wooden block's single letter A is the only exception)",
      "Thick white sticker outline, no ground shadow"]),
    ("Floors", "Level floors (one per level, they take turns)",
     "No reference needed.",
     ["1080×1920 PNG or JPG (9:16 portrait), OPAQUE — no transparency, no sticker outline",
      "Top-down view filling the whole image, with a light baseboard frame about 1.5% wide around all four edges",
      "Fairly plain and evenly lit so candy and toys stand out; no toys, furniture or people",
      "The top ~13% sits under the score bar, so nothing important there"]),
    ("Achievements", "Achievement badges",
     "No reference needed. Ask for them one at a time but say they're a matching set.",
     ["256×256 PNG, fully transparent background",
      "A round medal with a short red-and-blue ribbon on top, centered, filling most of the canvas",
      "One big simple picture in the middle that still reads at small size; numbers only where the prompt asks",
      "All badges the same shape, size and gold rim so they look like a set",
      "Thick white sticker outline, no ground shadow"]),
    ("UI", "Title logo",
     "No reference needed.",
     ["1024×384 PNG (8:3), fully transparent background",
      "Reads exactly Boffymania — check the spelling",
      "Chunky rounded white letters with a royal-blue outline on a blue ribbon banner",
      "Thick white sticker outline around the whole logo"]),
]


def art_status(a):
    """'done' if the file is not the generated placeholder (different size than the placeholder)."""
    path = os.path.join(ROOT, a["file"])
    if not os.path.exists(path):
        return "missing"
    try:
        from PIL import Image
        w, h = Image.open(path).size
    except Exception:
        return "done"
    pw, ph = a["size"]
    if (w, h) == (pw, ph) or (a["anchor"] == "c" and w <= pw + 8 and h <= ph + 8):
        return "todo"
    return "done"


def write_brief():
    st = {a["key"]: art_status(a) for a in ASSETS}
    todo = sum(1 for v in st.values() if v != "done")
    L = ["# Boffymania: art brief for ChatGPT", "",
         f"Hand this to ChatGPT to (re)make the game's pictures. {len(ASSETS)} pictures in all: "
         f"**{len(ASSETS) - todo} done**, **{todo} still placeholders** (marked ⬜). Redo the done ones too if you like.", "",
         "## How to use it", "",
         "1. Work through the batches below, **one ChatGPT chat per batch** so each set stays consistent.",
         "2. At the start of the chat, paste the batch's **setup message** (and attach the reference it mentions).",
         "3. Then paste one picture's **prompt** at a time. Check the result against the batch's **must have** list;",
         "   if it misses something, say what to fix (\"make the background transparent\", \"point it up\", \"less margin\").",
         "4. Download it and save it with the **exact file name** shown, into the folder shown",
         "   (`.png` preferred; `.webp` or `.jpg` with the same name also work).",
         "5. Check it in the game: title screen → **🎨 Art** → **↻ Reload art**. The picture should say *new art*,",
         "   and the Animations tab shows it moving at game size.", "",
         "If you're handing this to Codex or another agent instead: the same rules apply; it must save each file over",
         "the existing one in `boffymania/assets/…` without renaming anything, and must not edit `manifest.js`.", "",
         "## Contents", ""]
    for cat, title, _, _ in BATCHES:
        items = [a for a in ASSETS if a["cat"] == cat]
        left = sum(1 for a in items if st[a["key"]] != "done")
        L.append(f"- [{title}](#{title.lower().replace(' ', '-').replace(',', '').replace('(', '').replace(')', '')}) — "
                 f"{len(items)} picture{'s' if len(items) != 1 else ''}, {left} to do")
    L.append("")
    for cat, title, ref, must in BATCHES:
        items = [a for a in ASSETS if a["cat"] == cat]
        folder = os.path.dirname(items[0]["file"])
        L += [f"## {title}", "", f"Folder: `boffymania/{folder}/`", "", "**Setup message** (paste once at the start of the chat):", "", "```"]
        style = ("Cute bright cartoon style matching a plush-toy game, soft lighting." if cat == "Floors"
                 else STYLE.replace("no text, ", "") if cat in ("Achievements", "UI") else STYLE)
        setup = ("I'm making art for a cute mobile game called Boffymania. I'll ask for one picture at a time. "
                 f"Every picture in this chat must follow these rules: {'; '.join(m.replace('—', '-') for m in must)}. "
                 f"Art style: {style}")
        if cat.startswith("Boffy"):
            setup += f" The character is {BOFFY[len('Boffy: '):]}"
        L += [setup, "```", "", f"Reference: {ref}", "", "**Must have** (check every picture):", ""]
        L += [f"- {m}" for m in must]
        L.append("")
        for a in items:
            mark = "✅ done" if st[a["key"]] == "done" else "⬜ to do"
            name = os.path.basename(a["file"])
            L += [f"### {mark} · `{name}`", "", f"{a['desc']}. Recommended size {a['rec'][0]}×{a['rec'][1]}; "
                  f"shown {a['h']} px tall in the 540×960 game.", "", "```", prompt_for(a), "```", ""]
    open(os.path.join(ROOT, "CHATGPT_BRIEF.md"), "w").write("\n".join(L))


def main():
    force = "--force" in sys.argv
    docs_only = "--docs" in sys.argv
    write_manifest()
    write_docs()
    write_brief()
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
    write_brief()
    print(f"{len(ASSETS)} assets listed, {made} placeholder(s) drawn.")


if __name__ == "__main__":
    main()
