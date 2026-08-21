"""Satellite data endpoints — Sentinel-2 (CDSE) + ISRO Bhuvan."""
from fastapi import APIRouter, Query
from backend.services.satellite_service import satellite_service

router = APIRouter(tags=["satellite"])


@router.get("/satellite/scenes")
def search_scenes(
    lat: float = Query(17.385, description="Latitude"),
    lon: float = Query(78.4867, description="Longitude"),
    limit: int = Query(5, ge=1, le=20),
    max_cloud: float = Query(20.0, ge=0, le=100),
):
    """Search Sentinel-2 scenes via Copernicus CDSE."""
    scenes = satellite_service.cdse.search_scenes(lat, lon, limit=limit, max_cloud=max_cloud)
    ndvi = satellite_service.cdse.get_ndvi_estimate(lat, lon)
    return {
        "provider": "sentinel-2",
        "lat": lat,
        "lon": lon,
        "scenes": scenes,
        "ndvi": ndvi,
        "count": len(scenes),
        "fallback": len(scenes) == 0,
    }


@router.get("/satellite/bhuvan")
def bhuvan_info(
    lat: float = Query(17.385),
    lon: float = Query(78.4867),
):
    """Get ISRO Bhuvan WMS layers and metadata for a location in India."""
    if not satellite_service.bhuvan.is_india(lat, lon):
        return {"error": "Location is outside India", "is_india": False}
    caps = satellite_service.bhuvan.get_capabilities()
    noeda = satellite_service.bhuvan.search_noeda(lat, lon)
    return {
        "provider": "isro-bhuvan",
        "lat": lat,
        "lon": lon,
        "wms_url": caps.get("wms_url", ""),
        "layers": caps.get("layers", []),
        "ndvi_layer_url": satellite_service.bhuvan.get_ndvi_layer_url(lat, lon),
        "true_color_url": satellite_service.bhuvan.get_wms_map_url(lat, lon, layer="TrueColor"),
        "noeda": noeda,
        "is_india": True,
    }


@router.get("/satellite/search")
def search_all(
    lat: float = Query(17.385),
    lon: float = Query(78.4867),
):
    """Search both CDSE and Bhuvan, return combined results."""
    return satellite_service.search_all(lat, lon)
