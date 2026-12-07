# EcoScanner model service

EcoScanner runs the Hugging Face YOLO11 model locally on the CPU. It makes no
Hugging Face inference API calls; the model weights download from the Hub once
on the first scanner startup and are cached in the current Windows user's
Hugging Face cache (`%USERPROFILE%\\.cache\\huggingface\\hub`).

## Windows setup

Open a new PowerShell window in the project folder and run:

```powershell
cd F:\Downloads\ecoloop-nexus-main\scanner
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8090
```

Keep this window open. On its first start, it downloads the model weights
(about 39 MB) and loads them. The Java backend proxies authenticated image
uploads to this local service at `http://localhost:8090`.

Run the scanner service, Spring Boot backend, and Vite frontend in three
separate terminals. The scanner accepts JPEG, PNG, and WebP images up to 10 MB.

## Mapping and limitations

The model detects multiple bounding boxes with three labels: `organic`,
`recyclable`, and `residual`. EcoScanner maps these to the project categories
**Organic**, **Recyclable**, and **General Waste**. `residual` is only an
approximate match: it cannot reliably distinguish batteries, broken glass,
chemicals, electronics, or bulky items. The model card reports mAP50 0.495 and
warns that e-waste, textiles, shoes, and light bulbs were not part of its
training. Treat its output as a suggestion, inspect every result, and select
**Hazardous**, **E-Waste**, or **Bulk Waste** manually when appropriate.

Model: [khanhromvn/waste-detection-yolo11](https://huggingface.co/khanhromvn/waste-detection-yolo11)
(the supplied `waste_classification` link points to this model's current Hub
listing). License shown on the Hub: MIT; review the upstream dataset licenses
before any commercial use.
