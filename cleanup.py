import shutil
import os
import stat

def remove_readonly(func, path, _):
    try:
        os.chmod(path, stat.S_IWRITE)
        func(path)
    except Exception as e:
        print(f"Failed to remove {path}: {e}")

dirs_to_remove = [
    'AgriSens', 
    'Intelligent-Integrated-System-for-Weather-Forecast-and-Crop-Recommendation', 
    'Pest-Classification-and-Detection-System-using-Deep-Learning', 
    'Plant-Disease-Detection', 
    'PlantDoc-Dataset', 
    'Precision_Agriculture', 
    'Weather_Advisory', 
    'stitch_crop_health_imagery_analysis', 
    'venv'
]

files_to_remove = [
    'package-lock.json', 
    'plant_disease_model_1_latest.pt'
]

for d in dirs_to_remove:
    if os.path.exists(d):
        print(f"Removing directory {d}...")
        try:
            shutil.rmtree(d, onerror=remove_readonly)
        except Exception as e:
            print(f"Error removing {d}: {e}")

for f in files_to_remove:
    if os.path.exists(f):
        print(f"Removing file {f}...")
        try:
            os.chmod(f, stat.S_IWRITE)
            os.remove(f)
        except Exception as e:
            print(f"Error removing {f}: {e}")

print("Cleanup script finished.")
