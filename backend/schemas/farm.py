from typing import List, Optional
from pydantic import BaseModel, Field


class FarmCreate(BaseModel):
    name: str
    crop: str = "rice"
    area_hectares: float = Field(gt=0)
    lat: Optional[float] = None
    lon: Optional[float] = None


class ZoneOut(BaseModel):
    id: str
    name: str
    ndvi: float
    health: str
    color: str
    area_hectares: float
    moisture: float
    last_irrigated: str
    next_action: str


class FarmOut(BaseModel):
    id: str
    name: str
    crop: str
    area_hectares: float
    lat: Optional[float] = None
    lon: Optional[float] = None
    zones: List[ZoneOut] = []
