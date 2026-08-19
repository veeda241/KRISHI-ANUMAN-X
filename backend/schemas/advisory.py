from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class AdvisoryItem(BaseModel):
    category: str
    severity: str
    icon: str
    title: str
    problem: str
    solutions: List[str]
    timing: str


class AdvisoryOut(BaseModel):
    advisories: List[AdvisoryItem]
    weather: Dict[str, Any]
    soil: Dict[str, Any]
    crop: Dict[str, Any]
    forecast: Optional[List[Dict[str, Any]]] = None
    data_source: str
    timestamp: str
    verified: Optional[bool] = None
    confidence: Optional[float] = None


class ScenarioRequest(BaseModel):
    scenario: str = "irrigation"
    zone_id: Optional[str] = None
    water_mm: float = 20.0
    fertilizer_kg_ha: float = 40.0
    treatment: Optional[str] = None
