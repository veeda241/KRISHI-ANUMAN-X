FROM python:3.10-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1-mesa-glx libglib2.0-0 curl && \
    rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./backend/
COPY ai/ ./ai/
COPY digital_twin/ ./digital_twin/
COPY agentic_ai/ ./agentic_ai/
COPY simulation/ ./simulation/
COPY optimization/ ./optimization/
COPY knowledge_base/ ./knowledge_base/
COPY AgriSens/ ./AgriSens/
COPY Plant-Disease-Detection/ ./Plant-Disease-Detection/
COPY Pest-Classification-and-Detection-System-using-Deep-Learning/ ./Pest-Classification-and-Detection-System-using-Deep-Learning/

RUN mkdir -p data/raw/rgb data/processed static/uploads

EXPOSE 5000

CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "5000"]
