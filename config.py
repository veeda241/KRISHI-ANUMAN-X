import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    SECRET_KEY = 'agrovision-ai-secret-key-2026'
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'static', 'uploads')
    DATABASE = os.path.join(BASE_DIR, 'data', 'agrovision.db')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max upload
    
    # Disease info CSVs
    DISEASE_INFO_CSV = os.path.join(BASE_DIR, 'Plant-Disease-Detection', 'Flask Deployed App', 'disease_info.csv')
    SUPPLEMENT_INFO_CSV = os.path.join(BASE_DIR, 'Plant-Disease-Detection', 'Flask Deployed App', 'supplement_info.csv')
    
    # Model paths
    DISEASE_MODEL_PATH = os.path.join(BASE_DIR, 'Plant-Disease-Detection', 'Flask Deployed App', 'plant_disease_model_1_latest.pt')
    PEST_MODEL_PATH = os.path.join(BASE_DIR, 'Pest-Classification-and-Detection-System-using-Deep-Learning', 'models', 'pest_model.pth')
