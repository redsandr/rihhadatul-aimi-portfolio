"""Who wears the feeling. The 19 feelings are the same for everybody; how much of
one reaches the face is not. One line of numbers a person (WHO), one table that
turns the numbers into a pose (poses), and the few faces that need their own (OWN).
Only lids, brows and mouth: never the head, the hair or the clothes."""
from functools import lru_cache
from typing import NamedTuple

class Who(NamedTuple):
    joy: float      # how far a smile goes
    held: float     # how much is kept in
    far: float      # the far brow, higher (-) or lower (+) than the near one
    eye: str        # where the eyes go when it gets difficult
    smile: str

WHO = {
    "sebas": Who(.76, .5, -.22, "low", "thin_smile"),
    "sebastian": Who(.32, .91, .2, "held", "thin_smile"),
    "ciri": Who(.94, .53, -.35, "aside", "smile"),
    "theresa": Who(.76, .6, .1, "held", "warm"),
    "guts": Who(.24, .98, .45, "held", "thin_smile"),
    "tenma": Who(.54, .73, .05, "fixed", "warm"),
    "cahara": Who(.83, .7, -.47, "aside", "smirk"),
    "andrew": Who(.37, .85, .22, "low", "thin_smile"),
    "ashley": Who(.96, .54, -.65, "aside", "smirk"),
    "fran": Who(.83, .47, -.1, "down", "smile"),
    "cook": Who(.97, .25, -.05, "fixed", "smile"),
    "barista": Who(.53, .79, .14, "held", "thin_smile"),
    "courier": Who(.96, .22, -.32, "fixed", "smile"),
    "nurse": Who(.74, .61, -.11, "fixed", "warm"),
    "guard": Who(.43, .71, .42, "held", "thin_smile"),
    "fisher": Who(.31, .88, .1, "aside", "thin_smile"),
    "nenek": Who(.77, .57, -.09, "soft", "warm"),
    "driver": Who(.86, .38, -.27, "fixed", "smile"),
    "photographer": Who(.91, .41, -.52, "aside", "smirk"),
    "student": Who(.71, .35, -.33, "low", "thin_smile"),
    "archivist": Who(.4, .82, .26, "held", "thin_smile"),
    "keeper": Who(.62, .67, .25, "fixed", "warm"),
    "stars": Who(.81, .45, -.33, "down", "smile"),
    "rider": Who(.28, .84, .11, "low", "thin_smile"),
    "dad": Who(.6, .75, .16, "aside", "warm"),
    "fomo": Who(.99, .19, -.5, "fixed", "smile"),
    "loss": Who(.4, .61, .28, "low", "thin_smile"),
    "calm": Who(.63, .82, .08, "soft", "warm"),
    "sure": Who(.76, .7, -.61, "held", "smirk"),
}
class Pose(NamedTuple):
    lid: str
    near: tuple     # brow: inner end, outer end
    far: tuple
    rest: str       # mouth: closed, between two sounds, open
    mid: str
    wide: str
    blush: int = 0

def poses(w):
    j, g, f = w.joy, w.held, w.far
    bright, still = j >= .83, g >= .75
    lid = "held" if still else "soft"
    wide = "talk_low" if g >= .58 else "mid"
    mid = "murmur" if g >= .70 else "talk_close"
    kind = "warm" if w.smile in ("warm", "smile") else "thin_smile"
    laugh = "laugh" if bright else "laugh_small" if j >= .50 else kind
    return {
        "calm": Pose("open", (0, 0), (0, 0), "flat", mid, wide),
        "happy": Pose(lid, (-.5 - .9 * j, -.5), (-.6 - j + f, -.6), w.smile, "talk_close", "grin" if bright else wide, int(bright and g < .45)),
        "warm": Pose(lid, (-.6, .3), (-.7 + f / 2, .2), kind, mid, wide),
        "laughing": Pose("joy" if bright else lid, (-.7 - j, -.5), (-.9 - j + f, -.4), laugh, "grin" if bright else "talk_close", laugh if j >= .50 else wide, int(bright)),
        "excited": Pose("wide" if bright and g < .55 else "fixed", (-.8 - 1.6 * j, -.4 - j), (-1.1 - j + f, -.4 - j), "grin" if bright else w.smile, "mid", "laugh_small" if bright else wide, int(bright and g < .50)),
        "shy": Pose(w.eye if w.eye in ("aside", "down", "low") else "low", (-.5 - j, .5 + j / 2), (-.7 + f, .7), "thin_smile" if j >= .58 else "press", "murmur", "talk_close", int(j > .67 and g < .65)),
        "sad": Pose("low", (-.7 - .8 * (1 - g), 1.2 - g / 2), (-.8 + f, .9), "dry", "murmur", "talk_close"),
        "worried": Pose(w.eye, (-.95 + g / 2, .35), (-.8 + f, .5), "press", mid, wide),
        "scared": Pose("fixed" if g > .50 else "wide", (-1.3 - j, .30), (-1.45 - .5 * j + f, .30), "press" if g > .82 else "ready", mid, wide),
        "angry": Pose("glare" if g < .68 else "held", (.85 + g, -.15), (1.1 + f + g / 2, -.35), "press", "talk_close", "talk_low" if g >= .60 else "talk"),
        "smug": Pose(lid, (.45, .10), (-.9 + f, -.25), "smirk" if w.smile == "smirk" else "thin_smile", mid, wide),
        "surprised": Pose("fixed" if g > .57 else "wide", (-1.1 - j, -.45), (-1.35 - j + f, -.40), "pause" if g > .44 else "ready", "murmur", "talk_low"),
        "curious": Pose(w.eye, (.45, .23), (-1.1 + f, -.25), "small", mid, wide),
        "tired": Pose("weary" if g > .72 else "low", (.2, .95), (-.1 + f, .75), "press", "murmur", "talk_close"),
        "hurt": Pose("wince", (1.05 + g / 2, .30), (.85 + f / 2, .40), "press", "murmur", "talk_close"),
        "crying": Pose("low" if g > .67 else "tears", (-1.3 - j / 2, 1.35), (-1.3 + f / 2, 1.1), "dry" if g > .70 else "sorrow", "murmur", "talk_close" if still else "sobbing"),
        "cold": Pose("cold" if j >= .82 else "held", (.27, .80), (-.32 + f, .60), "cold_press", "chatter2" if g < .65 else "murmur", "breath_low"),
        "sleepy": Pose("drowsy", (.24, 1.20), (-.38 + f, .90), "small", "murmur", "yawn_small"),
        "eating": Pose("open", (-.3 - j / 2, .10), (-.45 + f, .15), "chew_hold", "chew_talk", "full"),
    }

# Faces the numbers can't find: lids, near brow, far brow, closed mouth, blush.
OWN = {
    "sebas": {
        "worried": ("low", (-1.5, 1), (-2, .5), "press"),
        "scared": ("wide", (-3, .5), (-3.5, .25), "ready"),
        "shy": ("aside", (-1, 1), (-.5, 1.5), "thin_smile", 1),
        "warm": ("soft", (-.5, 0), (-1, 0), "thin_smile", 1),
        "sad": ("low", (-1.8, 1.6), (-2.2, 1), "dry"),
    },
    "sebastian": {
        "worried": ("held", (.5, 0), (.2, 0), "press"),
        "scared": ("fixed", (-1.1, .2), (-.7, 0), "ready"),
        "surprised": ("fixed", (-1.7, 0), (-1.4, -.4), "pause"),
        "sad": ("low", (-.8, .6), (-.4, .6), "pause"),
        "angry": ("held", (1.2, -.4), (1.4, 0), "press"),
        "warm": ("held", (-.3, .4), (0, .4), "thin_smile"),
    },
    "ciri": {
        "worried": ("aside", (-.7, .4), (-.4, .5), "press"),
        "scared": ("fixed", (-1, .2), (-1.25, -.25), "ready"),
        "sad": ("low", (-1.2, 1), (-.7, .8), "press"),
        "laughing": ("joy", (-2, -.75), (-2.5, -.75), "laugh", 1),
        "shy": ("aside", (-2, .75), (-1, 1), "thin_smile", 1),
        "hurt": ("wince", (1.3, .5), (.9, .7), "press"),
    },
    "theresa": {
        "worried": ("held", (-1.2, .6), (-1.1, .5), "dry"),
        "sad": ("low", (-1.3, 1.2), (-1.1, 1.1), "press"),
        "scared": ("fixed", (-1.8, .2), (-2, .3), "ready"),
        "warm": ("soft", (-.9, .5), (-.7, .5), "warm"),
        "shy": ("low", (-.8, .75), (-1.3, 1), "thin_smile", 1),
    },
    "guts": {
        "worried": ("held", (0, .1), (.7, .1), "press"),
        "sad": ("low", (0, .7), (-.7, 1.2), "press"),
        "scared": ("fixed", (.8, .4), (-.1, -.3), "press"),
        "warm": ("held", (.3, .2), (0, .2), "thin_smile"),
        "angry": ("glare", (1.3, -.3), (1.7, -.7), "press"),
    },
    "tenma": {
        "worried": ("fixed", (-1, .25), (-.7, .5), "press"),
        "scared": ("fixed", (-1.4, -.3), (-1.5, -.4), "ready"),
        "sad": ("low", (-1.3, 1.7), (-1.1, 1), "dry"),
        "shy": ("aside", (-.6, 1), (-.8, .5), "thin_smile"),
        "warm": ("soft", (-.6, .8), (-.7, .5), "thin_smile"),
    },
    "cahara": {
        "worried": ("aside", (-.3, 1), (-1.4, 0), "thin_smile"),
        "scared": ("aside", (-1.4, .3), (-2.2, -.25), "thin_smile"),
        "sad": ("low", (-.9, 1.4), (-1.2, 1.3), "press"),
        "shy": ("low", (-1.1, .5), (-.7, 1), "pause"),
        "smug": ("held", (.1, 0), (-1.8, -.5), "smirk"),
    },
    "andrew": {
        "worried": ("aside", (.2, .4), (-.7, .5), "press"),
        "scared": ("fixed", (-.7, .3), (-1.4, .2), "ready"),
        "angry": ("held", (1.2, .4), (1.1, -.25), "dry"),
        "sad": ("low", (-.6, .9), (-.5, .9), "press"),
        "smug": ("held", (.4, 0), (-.6, -.9), "thin_smile"),
    },
    "ashley": {
        "worried": ("aside", (-.6, .4), (-1.3, -.2), "thin_smile"),
        "scared": ("fixed", (-1.8, .2), (-2.2, .7), "ready"),
        "shy": ("low", (-.9, .8), (-1.6, .5), "press"),
        "sad": ("low", (-1.1, 1.2), (-.7, .8), "pause"),
        "smug": ("held", (.4, 0), (-2.2, -.5), "smirk"),
    },
    "fran": {
        "worried": ("down", (-1.2, 1.1), (-1.5, .8), "press"),
        "scared": ("down", (-2.6, .75), (-2.8, .6), "ready"),
        "sad": ("low", (-1.8, 1.5), (-1.9, 1.3), "dry"),
        "curious": ("open", (.25, .6), (-1.6, -.8), "small"),
        "warm": ("soft", (-1, .2), (-.6, .5), "warm"),
    },
    "cook": {"worried": ("fixed", (-1.9, .35), (-2.2, .35), "ready")},
    "barista": {"worried": ("held", (-.6, .7), (-.2, .4), "press")},
    "courier": {"worried": ("wide", (-2.3, -.25), (-2.7, -.1), "ready")},
    "nurse": {"worried": ("fixed", (-.6, .35), (-.85, .4), "press")},
    "guard": {"worried": ("held", (1, -.2), (-.3, .6), "press")},
    "fisher": {"worried": ("aside", (.15, .15), (.2, .1), "press")},
    "nenek": {"worried": ("soft", (-.85, .5), (-1.05, .7), "dry")},
    "driver": {"worried": ("fixed", (-1.3, .5), (-1.4, .3), "ready")},
    "photographer": {"worried": ("aside", (-.2, .3), (-1.25, -.25), "pause")},
    "student": {"worried": ("low", (-1.8, 1), (-2.2, .8), "press")},
    "archivist": {"worried": ("held", (.85, .2), (-.1, .8), "press")},
    "keeper": {"worried": ("fixed", (.6, .7), (-.15, .4), "dry")},
    "stars": {"worried": ("down", (-1.1, .7), (-1.3, 1), "pause")},
    "rider": {"worried": ("low", (-.5, 1), (-.65, .8), "dry")},
    "dad": {"worried": ("aside", (-.3, .9), (-.4, 1), "press")},
    "fomo": {"worried": ("wide", (-3.1, 0), (-3.2, -.15), "ready")},
    "loss": {"worried": ("low", (-1, 1.4), (-1.25, 1.65), "dry")},
    "calm": {"worried": ("soft", (-.35, .15), (-.45, .25), "press")},
    "sure": {"worried": ("fixed", (.5, .2), (-.7, -.65), "pause")},
}
@lru_cache(None)
def pose(id, mood):
    """How this person wears this feeling."""
    p = poses(WHO[id])[mood]; own = OWN.get(id, {}).get(mood)
    if not own: return p
    lid, near, far, rest, *blush = own
    return p._replace(lid=lid, near=near, far=far, rest=rest, blush=blush[0] if blush else 0)
def tears(id): return 1 if WHO[id].held >= .70 else 2

# Small corrections of the build itself: the far eye (x, y, columns taken off its
# outer edge) and the mouth (x).
BUILD = {"sebas": (0, 0, 0, 1), "sebastian": (-1, 0, 1, 0), "fran": (0, 0, 2, 0)}
def build(id): return BUILD.get(id, (0, 0, 0, 0))

LIDS = {
    "held": (
        ["..............", "..kkkkkkkkkk..", ".kkkkkkkkkkkkk", "k..wwiiiiwwwk.", "...wwiIIIwww..", "....wkkkkkk...", ".....dddd....."],
        ["..........", "..kkkkkkkk", ".kkkkkkkkk", "..wiiiiwkk", "..wiIIiw..", "...kkkk...", "...ddd...."],
    ),
    "fixed": (
        ["..............", "..kkkkkkkkk...", "kkkkkkkkkkkkkk", "...wwwiiiiwwk.", "...wwwiIIIww..", "....wwiIIIw...", ".....wiiii....", ".....dddd....."],
        ["..........", "...kkkkkkk", ".kkkkkkkkk", "..wwiiiiwk", "..wwiIIiw.", "...wiIIw..", "...dddd..."],
    ),
    "low": (
        ["..............", "..............", "..kkkkkkkkk...", ".kkkkkkkkkkkk.", "k..wwwiiiiwwk.", "...wwwiIIIww..", "....wwkkkkk...", "......dddd...."],
        ["..........", "..........", "..kkkkkkkk", ".kkkkkkkkk", "..wwiiiiwk", "...wiIIiw.", "...kkkk..."],
    ),
}
MOUTHS = {
    "press": (55, 68, ["mmmmmmmm", "....d..."]),
    "pause": (55, 68, [".mmmmm..", "mttttom.", ".mmmm...", "..dd...."]),
    "thin_smile": (55, 67, [".......m", "mmmmmmm.", "...dd..."]),
    "dry": (55, 68, ["mmmmmm..", "......mm", "....dd.."]),
    "ready": (56, 68, [".mmmmm.", ".tttoo.", "..mmm..", "..dd..."]),
    "talk_close": (55, 68, [".mmmmmm.", "mmoommmm", "...dd..."]),
    "talk_low": (55, 67, [".mmmmmm.", "mttttoom", ".moooom.", "..mmm...", "...d...."]),
    "breath_low": (56, 68, [".mmmm.", "momoom", "..dd.."]),
    "laugh_small": (54, 67, ["m........m", ".mmmmmmmm.", "..moooom..", "...mmmm..."]),
    "chew_hold": (55, 68, ["..mm....", "mm..mmmm", "...ddd.."]),
    "chew_talk": (55, 67, ["..mmmm..", ".mossom.", "..mmmm.."]),
    "yawn_small": (56, 67, [".mmmmm.", "mooooom", "mooooom", ".mmmmmm", "...dd.."]),
    "cold_press": (55, 68, ["..mmmm..", "mm....mm", "...dd..."]),
    "sorrow": (55, 68, ["..mmmm..", ".moooom.", "m......m", "..dddd.."]),
}
