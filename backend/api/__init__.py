from fastapi import APIRouter

from . import (
    advisory,
    auth,
    farms,
    images,
    legacy,
    pipeline,
    predictions,
    simulation,
    spectral,
    weather,
    zones,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(farms.router)
api_router.include_router(zones.router)
api_router.include_router(images.router)
api_router.include_router(predictions.router)
api_router.include_router(weather.router)
api_router.include_router(spectral.router)
api_router.include_router(simulation.router)
api_router.include_router(advisory.router)
api_router.include_router(pipeline.router)
api_router.include_router(legacy.router)
