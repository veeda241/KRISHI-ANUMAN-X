"""Runtime paths and settings for KRISHI-ANUMAN-X."""
import os
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
BASE_DIR = str(ROOT_DIR)

SECRET_KEY = os.environ.get("SECRET_KEY", "krishi-anuman-x-2026")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "data", "raw", "rgb")
MAX_CONTENT_LENGTH = 16 * 1024 * 1024

DISEASE_INFO_CSV = os.path.join(
    BASE_DIR, "Plant-Disease-Detection", "Flask Deployed App", "disease_info.csv"
)
SUPPLEMENT_INFO_CSV = os.path.join(
    BASE_DIR, "Plant-Disease-Detection", "Flask Deployed App", "supplement_info.csv"
)
DISEASE_MODEL_PATH = os.path.join(
    BASE_DIR, "Plant-Disease-Detection", "Flask Deployed App", "plant_disease_model_1_latest.pt"
)
PEST_MODEL_PATH = os.path.join(
    BASE_DIR,
    "Pest-Classification-and-Detection-System-using-Deep-Learning",
    "models",
    "pest_model.pth",
)
CROP_RF_MODEL_PATH = os.path.join(
    BASE_DIR, "AgriSens", "CROP-RECOMMENDATION", "RF.pkl"
)
OPENWEATHER_API_KEY = os.environ.get("OPENWEATHER_API_KEY", "")
BHASHINI_API_KEY = os.environ.get("BHASHINI_API_KEY", "")
QWEN_BASE_URL = os.environ.get("QWEN_BASE_URL", "http://localhost:11434/v1")
# Prefer fine-tuned lightweight tag after Unsloth+Ollama; fall back to base Qwen.
QWEN_MODEL = os.environ.get("QWEN_MODEL", "qwen2.5:1.5b")
QWEN_API_KEY = os.environ.get("QWEN_API_KEY") or os.environ.get("HF_TOKEN", "local")
COPERNICUS_TOKEN = os.environ.get("COPERNICUS_TOKEN", "")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "data", "processed"), exist_ok=True)
