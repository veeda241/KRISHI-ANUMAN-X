from fastapi import APIRouter, HTTPException

from digital_twin.state_updater import twin

router = APIRouter(tags=["zones"])


@router.get("/field-zones")
def field_zones():
    return twin.zones()


@router.get("/zones/{zone_id}")
def get_zone(zone_id: str):
    for zone in twin.zones():
        if zone["id"] == zone_id:
            return zone
    raise HTTPException(status_code=404, detail="Zone not found")
