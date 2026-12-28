# -*- coding: utf-8 -*-
"""OCR the burned-in caption line of story-1 / story-2 every `step` frames -> JSONL of tokens (resumable)."""
import os, sys, json, time, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
from rapidocr_onnxruntime import RapidOCR
import cv2

D = r"D:\documents\SPDMC\User\src\assets"
OUT = os.path.join(D, "transcripts")
CFG = {
    "story-1": {"crop": (0, 264, 360, 300), "scale": 4.0, "step": 10},
    "story-2": {"crop": (0, 962, 720, 1046), "scale": 2.0, "step": 10},
}
PARAMS = {"Global.use_cls": False, "Global.intra_op_num_threads": 2, "Global.inter_op_num_threads": 1,
          "Det.limit_type": "max", "Det.limit_side_len": 960,
          "Det.intra_op_num_threads": 2, "Rec.intra_op_num_threads": 2}

name = sys.argv[1]
cfg = CFG[name]
step = int(sys.argv[2]) if len(sys.argv) > 2 else cfg["step"]
x0, y0, x1, y1 = cfg["crop"]
sc = cfg["scale"]
cap = cv2.VideoCapture(os.path.join(D, name + ".mp4"))
fps = cap.get(cv2.CAP_PROP_FPS)
out_path = os.path.join(OUT, name + ".cap_ocr.jsonl")

done = set()
if os.path.exists(out_path):
    raw = open(out_path, encoding="utf-8").read()
    if raw and not raw.endswith("\n"):
        with open(out_path, "a", encoding="utf-8") as fh:
            fh.write("\n")
    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            rec = json.loads(line)
            done.add(int(round(rec["t"] * fps)))
        except Exception:
            pass
print(f"{name}: resuming with {len(done)} samples done, step={step}", flush=True)

ocr = RapidOCR(params=PARAMS)
t0 = time.time()
n = 0
i = 0
with open(out_path, "a", encoding="utf-8") as fh:
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        if i % step == 0 and i not in done:
            crop = fr[y0:y1, x0:x1]
            img = cv2.resize(crop, None, fx=sc, fy=sc, interpolation=cv2.INTER_CUBIC)
            res, elapse = ocr(img)
            toks = []
            for box, txt, conf in (res or []):
                xs = [p[0] / sc for p in box]
                ys = [p[1] / sc for p in box]
                toks.append({"t": txt, "c": round(float(conf), 3),
                             "x0": round(min(xs), 1), "x1": round(max(xs), 1),
                             "y0": round(min(ys), 1), "y1": round(max(ys), 1)})
            fh.write(json.dumps({"t": round(i / fps, 3), "f": i, "toks": toks}, ensure_ascii=False) + "\n")
            fh.flush()
            n += 1
            if n % 50 == 0:
                print(f"{name} frame {i} t={i/fps:.1f}s new={n} elapsed {time.time()-t0:.0f}s", flush=True)
        i += 1
cap.release()
print(f"{name} done: +{n} samples in {time.time()-t0:.0f}s, total frames {i}", flush=True)
