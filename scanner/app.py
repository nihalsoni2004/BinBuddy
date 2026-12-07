"""Local CPU inference API for the EcoScanner waste detector."""

from __future__ import annotations

import base64
import io
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from huggingface_hub import hf_hub_download
from PIL import Image, UnidentifiedImageError
from starlette.concurrency import run_in_threadpool
from ultralytics import YOLO


MODEL_REPO = os.getenv("ECOSCANNER_MODEL_REPO", "khanhromvn/waste-detection-yolo11")
MODEL_FILE = os.getenv("ECOSCANNER_MODEL_FILE", "waste_detection_yolo11m.pt")
CONFIDENCE = float(os.getenv("ECOSCANNER_CONFIDENCE", "0.25"))
MAX_IMAGE_BYTES = 10 * 1024 * 1024

MODEL_CATEGORY = {
    "organic": "Organic",
    "recyclable": "Recyclable",
    # Residual is only an approximate match to General Waste. This model does
    # not distinguish batteries, chemicals, electronics, or other special waste.
    "residual": "General Waste",
}


@asynccontextmanager
async def lifespan(app: FastAPI):
    weights = hf_hub_download(repo_id=MODEL_REPO, filename=MODEL_FILE)
    app.state.model = YOLO(weights)
    yield


app = FastAPI(title="EcoScanner inference service", version="1.0.0", lifespan=lifespan)


@app.get("/health")
def health():
    return {"status": "ready", "model": MODEL_REPO, "classes": list(MODEL_CATEGORY)}


def _scan(model: YOLO, image: Image.Image) -> dict:
    result = model.predict(source=image, conf=CONFIDENCE, imgsz=640, device="cpu", verbose=False)[0]
    detections: list[dict] = []
    counts: dict[str, dict] = {}

    if result.boxes is not None:
        for box in result.boxes:
            class_id = int(box.cls.item())
            model_label = str(result.names.get(class_id, class_id)).strip().lower()
            category = MODEL_CATEGORY.get(model_label)
            if category is None:
                continue
            confidence = float(box.conf.item())
            coordinates = [round(float(value), 1) for value in box.xyxy[0].tolist()]
            detections.append({
                "label": model_label,
                "category": category,
                "confidence": round(confidence, 4),
                "box": coordinates,
            })
            entry = counts.setdefault(model_label, {"label": model_label, "category": category,
                                                    "count": 0, "confidence": 0.0})
            entry["count"] += 1
            entry["confidence"] = max(entry["confidence"], confidence)

    recommendations = [
        {**item, "confidence": round(item["confidence"], 4)}
        for item in counts.values()
    ]

    plotted_bgr = result.plot()
    plotted_rgb = plotted_bgr[:, :, ::-1]
    output = io.BytesIO()
    Image.fromarray(plotted_rgb).save(output, format="JPEG", quality=88)

    warnings = [
        "Predictions are suggestions; check the image and confirm the category before booking.",
        "This model detects organic, recyclable, and residual waste only. It is not trained to reliably identify e-waste, chemicals, paint, or bulk items.",
    ]
    if any(item["label"] == "residual" for item in recommendations):
        warnings.append(
            "Residual is a broad class. Batteries, broken glass, and other special items may need a Hazardous or E-Waste booking instead of General Waste."
        )

    return {
        "model": MODEL_REPO,
        "confidenceThreshold": CONFIDENCE,
        "detections": detections,
        "recommendations": recommendations,
        "warnings": warnings,
        "annotatedImage": base64.b64encode(output.getvalue()).decode("ascii"),
        "annotatedImageMimeType": "image/jpeg",
    }


@app.post("/scan")
async def scan(request: Request):
    content_type = request.headers.get("content-type", "").split(";", 1)[0].strip().lower()
    if content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="Use a JPEG, PNG, or WebP image")
    data = await request.body()
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded image is empty")
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image must be 10 MB or smaller")
    try:
        decoded = Image.open(io.BytesIO(data))
        decoded.verify()
        decoded = Image.open(io.BytesIO(data)).convert("RGB")
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid image")

    return await run_in_threadpool(_scan, app.state.model, decoded)
