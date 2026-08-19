from typing import Optional
from pydantic import BaseModel


class DiseasePrediction(BaseModel):
    success: bool
    disease: str
    prediction: str
    confidence: float
    severity: str
    remedy: str
    prevention: Optional[str] = None
    description: Optional[str] = None
    model_used: str
    image_url: Optional[str] = None


class PestPrediction(BaseModel):
    success: bool
    pest_name: str
    description: str
    treatment: str
    severity: str
    confidence: float
    lifecycle_stage: str
    spread_risk: str
    model_used: str


class CropRecommendation(BaseModel):
    success: bool
    crop: str
    model: str
    confidence: float
