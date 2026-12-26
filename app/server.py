"""Local MaskLab demo. Run from the repository with python app/server.py."""
import json
import os
from io import BytesIO
from pathlib import Path
from threading import Lock
from time import perf_counter

ROOT = Path(__file__).resolve().parents[1]
os.environ.setdefault("YOLO_OFFLINE", "true")
os.environ.setdefault("YOLO_CONFIG_DIR", str(ROOT / ".venv/yolo"))

from flask import Flask, abort, render_template, request, send_file
from PIL import Image, ImageOps
from ultralytics import YOLO

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 12 * 1024 * 1024
model = YOLO(ROOT / "models/best.pt")
labels = ["with_mask", "without_mask"]
if model.names != dict(enumerate(labels)):
    raise RuntimeError(f"Unexpected checkpoint labels: {model.names}")
lock = Lock()
samples = [
    "images (3).jpg", "deo-khau-trang-2-1605146451513760115085.jpg",
    "images (1).jpg", "anh_4_vov_qjmj.jpg",
]
annotations = json.loads((ROOT / "results/metrics/prepared/clean_annotations.json").read_text())
gallery = []
for name, entry in annotations.items():
    boxes = [{
        "label": box["label"],
        "xy": [box[key] / entry[axis] for key, axis in
               zip(("xmin", "ymin", "xmax", "ymax"), ("width", "height") * 2)]
    } for box in entry["objects"]]
    gallery.append({"name": name, "boxes": boxes})

# Start with readable examples, keeping every cleaned image accessible.
gallery.sort(key=lambda row: (abs(len(row["boxes"]) - 2),
                              -len(set(b["label"] for b in row["boxes"])),
                              -sum((b["xy"][2]-b["xy"][0]) for b in row["boxes"])))

@app.get("/")
def home():
    return render_template("index.html", labels=labels, samples=samples)

@app.get("/samples/<int:index>")
def sample(index):
    if index >= len(samples):
        abort(404)
    return send_file(ROOT / "data/test_data" / samples[index])

@app.get("/api/gallery")
def dataset():
    return gallery

@app.get("/dataset/<name>")
def photo(name):
    if name not in annotations:
        abort(404)
    return send_file(ROOT / "data/MaskFaceDataset/images" / name)

@app.post("/api/predict")
def predict():
    upload = request.files.get("image")
    if upload is None:
        return {"error": "Choose an image first."}, 400
    try:
        with Image.open(BytesIO(upload.read()), formats=["JPEG", "PNG", "WEBP"]) as src:
            if src.width * src.height > 24000000:
                return {"error": "Choose an image under 24 megapixels."}, 413
            image = ImageOps.exif_transpose(src).convert("RGB")
    except (Image.DecompressionBombError, OSError, ValueError, SyntaxError):
        return {"error": "Use a valid JPG, PNG or WebP image."}, 400
    with lock:
        start = perf_counter()
        result = model.predict(image, imgsz=640, conf=0.1, verbose=False)[0]
        boxes = [{"label": labels[int(cls)], "score": score, "xy": xy}
                 for cls, score, xy in zip(result.boxes.cls.tolist(),
                                           result.boxes.conf.tolist(),
                                           result.boxes.xyxyn.tolist())]
        elapsed = round((perf_counter() - start) * 1000)
    return {"boxes": boxes, "ms": elapsed}

@app.errorhandler(413)
def too_large(_):
    return {"error": "Choose a file smaller than 12 MB."}, 413

if __name__ == "__main__":
    print(f"Loaded best.pt {model.names} | {len(gallery)} cleaned images", flush=True)
    model.predict(ROOT / "data/test_data" / samples[0], verbose=False)
    app.run(host="127.0.0.1", port=5050)
