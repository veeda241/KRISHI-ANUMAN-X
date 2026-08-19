from fastapi import APIRouter, HTTPException

from digital_twin.state_updater import twin
from optimization.optimizer import optimize_interventions
from simulation.scenario_engine import run_scenario

router = APIRouter(tags=["simulation"])


def _zone(zone_id: str | None):
    zones = twin.zones()
    if not zones:
        raise HTTPException(status_code=404, detail="No zones")
    if zone_id:
        for zone in zones:
            if zone["id"] == zone_id:
                return zone
        raise HTTPException(status_code=404, detail="Zone not found")
    return zones[0]


@router.post("/simulation")
def simulate(payload: dict):
    zone = _zone(payload.get("zone_id"))
    return run_scenario(
        payload.get("scenario", "irrigation"),
        zone,
        water_mm=payload.get("water_mm", 20.0),
        fertilizer_kg_ha=payload.get("fertilizer_kg_ha", 40.0),
        treatment=payload.get("treatment", "ipm"),
    )


@router.get("/optimization")
def optimization(zone_id: str | None = None):
    return optimize_interventions(_zone(zone_id))
