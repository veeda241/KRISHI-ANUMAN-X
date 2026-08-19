# KRISHI-ANUMAN X

## AI-Powered Crop Intelligence, Farm Digital Twin & Agentic Decision System

**SIH Problem Statement:** SIH25099 --- AI-powered monitoring of crop
health, soil condition, and pest risks using multispectral/hyperspectral
imaging and sensor data.

## 1. Overview

Krishi-Anuman X combines RGB, multispectral/hyperspectral, weather, soil
and farm-history data to provide crop intelligence, predictive risk
assessment, verification, simulation and farmer advisory.

**Core pipeline:** RGB/MSI → Spectral Features → Multimodal Fusion → KAN
Risk Prediction → Agentic RAG Verification → Digital Twin / What-If →
Farmer Advisory

## 2. Problem

The platform addresses late crop-stress detection, expensive monitoring,
fragmented agricultural data, reactive treatment and inefficient
resource usage.

## 3. Proposed Solution

-   AI crop intelligence using RGB, MSI/HSI, soil, weather and satellite
    data.
-   HSCNN+ / WASSaTT spectral reconstruction.
-   Multimodal fusion of spectral, image, soil, weather and temporal
    features.
-   Farm Digital Twin for zone-wise monitoring.
-   Agentic RAG for evidence-based prediction verification.
-   What-If simulation and intervention optimization.
-   Fine-tuned Qwen-based farmer advisory.

## 4. System Architecture

``` text
RGB / MSI / HSI + Soil + Weather + Farm History
                    ↓
            Data Preprocessing
                    ↓
          HSCNN+ / WASSaTT
                    ↓
       Spectral Feature Extraction
       NDVI / NDRE / NDWI / etc.
                    ↓
            Multimodal Fusion
                    ↓
          KAN + Temporal Models
                    ↓
             Predictive Risk
       Health / Disease / Pest / Stress
                    ↓
            Farm Digital Twin
                    ↓
         Agentic RAG Verification
       Retrieve → Rerank → Verify
                    ↓
             Confidence Engine
                    ↓
           What-If Simulation
                    ↓
         Intervention Optimization
                    ↓
             Qwen Agri Agent
                    ↓
             Farmer Advisory
```

## 5. Technology Stack

### Frontend

React.js, Vite, JavaScript, PWA

### Backend

Python, FastAPI, Pydantic

### AI / ML

PyTorch, OpenCV, HSCNN+, WASSaTT, KAN, CNN-LSTM, Temporal Transformer,
PlantVillage CNN

### Agentic AI

Agentic RAG, Qwen 1.5B, LoRA, Unsloth, Ollama/vLLM

### Database

PostgreSQL, PostGIS

### GIS / APIs

OpenWeather, Soil Data, ISRO Bhuvan (planned), Bhashini

### Decision Intelligence

Farm Digital Twin, What-If Simulation, Optimization Engine, Confidence
Engine

### Deployment

Docker, Docker Compose, GPU Model Serving

## 6. Six-Stage Implemented Pipeline

1.  **Data Acquisition** --- RGB upload, sample images, soil/weather
    twin and simulated satellite data.
2.  **Feature Extraction** --- HSCNN+/WASSaTT engines, MCARI/VARI,
    NDVI/NDRE and 14-day weather features.
3.  **Multimodal Fusion** --- late fusion of spatial, spectral, weather
    and soil features.
4.  **Predictive Risk** --- Tabular KAN as the primary Stage-4 risk
    model.
5.  **Agentic Verification** --- RAG retrieval, reranking, conflict
    detection and confidence checks.
6.  **Action Layer** --- Digital Twin, What-If simulation, optimization
    and Qwen advisory.

## 7. Project Modules

``` text
backend/           FastAPI APIs and services
frontend/          React + Vite interface
ai/                Spectral, multimodal, temporal and prediction models
agentic_ai/        Agents, RAG, verification and Qwen
digital_twin/      Farm and zone state
simulation/        What-If scenarios
optimization/      Intervention ranking
knowledge_base/    Agricultural knowledge
data/              Raw, processed and training data
database/          PostgreSQL/PostGIS resources
evaluation/        Model and RAG evaluation
deployment/        Docker and model-serving resources
tests/             Automated tests
```

## 8. Spectral Intelligence

### RGB path

``` text
RGB Image → HSCNN+ / WASSaTT → Estimated Spectral Representation → Spectral Features
```

### MSI path

``` text
MSI → Spectral Bands → NDVI / NDRE / NDWI → Crop Health Features
```

The system distinguishes the RGB visible-spectrum path from the MSI/NIR
path because a normal RGB camera does not directly capture true NIR
information.

## 9. Multimodal AI

The fusion layer combines:

-   Image features
-   Spectral features
-   Weather features
-   Soil features
-   Temporal information

The current implementation uses late fusion.

## 10. Predictive Risk

The live primary prediction model is a **Tabular KAN** with risk/stress
heads for fungal disease, water stress, nutrient stress and pest risk.

XGBoost is currently an inactive optional slot. Random Forest is
archived.

## 11. Agentic RAG

The verification flow is:

``` text
Prediction
    ↓
Retrieve Evidence
    ↓
Rerank
    ↓
Compare
    ↓
Conflict Detection
    ↓
Confidence Assessment
    ↓
Verified Result
```

The current RAG uses a Markdown knowledge base, lexical bag-of-words
retrieval, cosine scoring and lightweight reranking.

## 12. Farm Digital Twin

The Digital Twin stores zone-wise:

-   Crop health
-   Spectral state
-   Soil state
-   Weather state
-   Disease risk
-   Pest risk
-   Water stress
-   Historical observations
-   Risk history
-   Intervention history

## 13. What-If and Optimization

Scenarios include:

-   No action
-   Irrigation
-   Fertilizer
-   Targeted treatment

The optimization layer ranks interventions using crop benefit and
resource requirements.

## 14. Qwen Agricultural Agent

The project includes a fine-tuned Qwen 1.5B LoRA model for agricultural
advisory generation.

It is designed for risk explanation, timed actions, safety-aware
recommendations and farmer-friendly narratives.

The application uses an OpenAI-compatible endpoint through Ollama/vLLM
or another compatible inference server.

## 15. Frontend

Current routes include:

-   `/`
-   `/dashboard`
-   `/farm-map`
-   `/zone-monitoring`
-   `/risk`
-   `/what-if`
-   `/advisory`

Features include dashboards, farm maps, RGB upload, spectral
visualization, risk monitoring, simulation, advisory, TTS, language
support and PWA caching.

## 16. Backend

FastAPI provides APIs for:

-   Pipeline execution
-   Predictions
-   Spectral processing
-   Advisory
-   Simulation
-   Farms
-   Zones
-   Images
-   Weather
-   Authentication

Important endpoints:

``` text
POST /api/pipeline/run
GET  /api/pipeline/last
GET  /api/models
```

Default API: `http://localhost:5000`

## 17. Current Implementation Status

  Component               Status
  ----------------------- ----------------------------------
  Tabular KAN             Live Stage-4 model
  HSCNN+                  Architecture/demo engine
  WASSaTT                 Architecture/demo engine
  Multimodal Fusion       Demo engine
  PlantVillage CNN        Loads when weights are available
  Agentic RAG             Implemented lexical RAG
  Qwen 1.5B LoRA          Fine-tuned
  XGBoost                 Inactive
  Bhuvan WMS              Not live yet
  Satellite               Simulated Sentinel-2 stub
  Bhashini                Service/stub
  Neural RAG embeddings   Not implemented yet

## 18. Known Limitations

-   Real trained HSCNN+/WASSaTT weights are not yet integrated.
-   Live ISRO Bhuvan WMS is not yet integrated.
-   Current RAG uses lexical retrieval rather than neural embeddings.
-   Qwen requires a running compatible inference server for live
    generation.
-   Offline support currently focuses on PWA caching rather than full
    edge queue/synchronization.

## 19. Demo Flow

``` text
Dashboard
   ↓
Select Farm
   ↓
Upload Crop Image
   ↓
Spectral Analysis
   ↓
Multimodal Fusion
   ↓
KAN Risk Prediction
   ↓
Zone Risk
   ↓
Agentic RAG Verification
   ↓
Farm Digital Twin
   ↓
What-If Simulation
   ↓
Optimized Intervention
   ↓
Qwen Farmer Advisory
```

## 20. Running the Project

### Backend

``` bash
python -m backend.main
```

### Frontend

``` bash
cd frontend
npm install
npm run dev
```

### Docker

``` bash
docker-compose up --build
```

## 21. Final Positioning

**Krishi-Anuman X** is an AI agricultural decision-support platform
centered on multispectral/hyperspectral crop intelligence.

Its differentiating pipeline is:

**Spectral Intelligence → Multimodal Prediction → Farm Digital Twin →
Agentic Verification → What-If Optimization → AI Farmer Advisory**

The project should distinguish clearly between implemented components,
demo engines, stubs and planned integrations.
