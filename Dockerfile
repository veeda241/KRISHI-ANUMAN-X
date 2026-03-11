# ──────────────────────────────────────────────────────────────
# AgriPulse AI — Backend (Flask + PyTorch)
# ──────────────────────────────────────────────────────────────
FROM python:3.10-slim

WORKDIR /app

# Install system dependencies for OpenCV
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1-mesa-glx libglib2.0-0 && \
    rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && \
    pip install --no-cache-dir requests flask-cors scikit-learn gunicorn

# Copy application code
COPY app.py config.py ./
COPY utils/ ./utils/
COPY templates/ ./templates/
COPY static/ ./static/

# Copy sub-projects (models, data, CSVs)
COPY AgriSens/ ./AgriSens/
COPY Plant-Disease-Detection/ ./Plant-Disease-Detection/
COPY Pest-Classification-and-Detection-System-using-Deep-Learning/ ./Pest-Classification-and-Detection-System-using-Deep-Learning/

# Create required directories
RUN mkdir -p static/uploads data

EXPOSE 5000

# Run with gunicorn for production
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "--timeout", "120", "app:app"]
