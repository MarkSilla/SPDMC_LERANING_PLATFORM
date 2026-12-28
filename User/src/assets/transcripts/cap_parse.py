# -*- coding: utf-8 -*-
"""Parse caption OCR JSONL -> phrase timeline (cluster consecutive samples into captions)."""
import os, sys, json, io, re, difflib
from collections import Counter, defaultdict
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

D = r"D:\documents\SPDMC\User\src\assets\transcripts"
# per-video geometry: tokens' y are relative to the OCR crop
GEO = {
    "story-1": {"Y_LO": 5.0, "Y_HI": 33.0, "H_MIN": 7.0, "H_MAX": 27.0, "C_MIN": 0.30},
    "story-2": {"Y_LO": 8.0, "Y_HI": 84.0, "H_MIN": 12.0, "H_MAX": 75.0, "C_MIN": 0.30},
}


def norm_tok(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def frame_words(rec, g):
    toks = []
    for t in rec["toks"]:
        if t["c"] < g["C_MIN"]:
            continue
        yc = 0.5 * (t["y0"] + t["y1"])
        h = t["y1"] - t["y0"]
        if not (g["Y_LO"] <= yc <= g["Y_HI"] and g["H_MIN"] <= h <= g["H_MAX"]):
            continue
        toks.append(t)
    toks.sort(key=lambda t: 0.5 * (t["x0"] + t["x1"]))
    kept = []
    for t in toks:
        w = t["x1"] - t["x0"]
        dup = False
        for k in kept:
            ov = min(t["x1"], k["x1"]) - max(t["x0"], k["x0"])
            if ov > 0.65 * w and (k["y1"] - k["y0"]) >= 0.6 * (t["y1"] - t["y0"]):
                dup = True
                break
        if not dup:
            kept.append(t)
    kept.sort(key=lambda t: t["x0"])
    words = []  # [text, confsum, n, h]
    for t in kept:
        txt = t["t"].strip()
        if not txt:
            continue
        h = t["y1"] - t["y0"]
        if words and len(txt) == 1:
            gap = t["x0"] - words[-1]["x1"]
            if gap <= 0.55 * max(h, words[-1]["h"]):
                words[-1]["txt"] += txt
                words[-1]["conf"].append(t["c"])
                words[-1]["x1"] = max(words[-1]["x1"], t["x1"])
                continue
        words.append({"txt": txt, "conf": [t["c"]], "x0": t["x0"], "x1": t["x1"], "h": h})
    out = []
    for w in words:
        out.append({"w": w["txt"], "c": round(sum(w["conf"]) / len(w["conf"]), 2), "x0": w["x0"], "x1": w["x1"]})
    return out


def nkey(words):
    return " ".join(norm_tok(w["w"]) for w in words if norm_tok(w["w"]))


def sim(a, b):
    if not a or not b:
        return 0.0
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()


def main(name):
    g = GEO[name]
    rows = []
    with open(os.path.join(D, name + ".cap_ocr.jsonl"), encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line:
                continue
            rec = json.loads(line)
            ws = frame_words(rec, g)
            rows.append({"t": rec["t"], "words": ws, "key": nkey(ws)})
    print(f"== {name}: {len(rows)} samples")
    # cluster
    clusters = []
    cur = None
    for r in rows:
        if not r["key"]:
            if cur is not None:
                cur["blanks"] += 1
                cur["last"] = r["t"]
                if cur["blanks"] >= 3:      # >= ~0.6 s empty -> close
                    clusters.append(cur); cur = None
            continue
        if cur is None:
            cur = {"start": r["t"], "last": r["t"], "blanks": 0, "items": [r]}
        else:
            # similarity against the last non-blank sample (and best over recent)
            best = max(sim(r["key"], it["key"]) for it in cur["items"][-6:])
            if best >= 0.62:
                cur["items"].append(r)
                cur["last"] = r["t"]
                cur["blanks"] = 0
            else:
                clusters.append(cur)
                cur = {"start": r["t"], "last": r["t"], "blanks": 0, "items": [r]}
    if cur is not None:
        clusters.append(cur)
    # report
    out = []
    for ci, c in enumerate(clusters):
        keys = Counter(it["key"] for it in c["items"])
        mode_key, mode_n = keys.most_common(1)[0]
        mode_words = next(it["words"] for it in c["items"] if it["key"] == mode_key)
        dur = c["items"][-1]["t"] - c["items"][0]["t"]
        out.append({"i": ci, "start": round(c["start"], 2), "end": round(c["last"] + 0.2, 2), "n": len(c["items"]),
                    "nvar": len(keys), "text": " ".join(w["w"] for w in mode_words),
                    "conf": round(sum(w["c"] for w in mode_words) / max(1, len(mode_words)), 2),
                    "variants": [[k, v] for k, v in keys.most_common(4)]})
    json.dump(out, open(os.path.join(D, name + ".cap_phrases.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for p in out:
        print(f"[{p['start']:6.2f}-{p['end']:6.2f}] n={p['n']:2d} v={p['nvar']:2d} c={p['conf']:.2f} | {p['text']}")
    print("phrases:", len(out))


if __name__ == "__main__":
    for nm in sys.argv[1:] or ["story-1", "story-2"]:
        main(nm)
