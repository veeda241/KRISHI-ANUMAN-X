from .irrigation import simulate_irrigation
from .fertilizer import simulate_fertilizer
from .treatment import simulate_treatment
from .no_action import simulate_no_action


def run_scenario(scenario: str, zone: dict, **kwargs) -> dict:
    if scenario == "irrigation":
        return simulate_irrigation(zone, water_mm=kwargs.get("water_mm", 20.0))
    if scenario == "fertilizer":
        return simulate_fertilizer(zone, fertilizer_kg_ha=kwargs.get("fertilizer_kg_ha", 40.0))
    if scenario == "treatment":
        return simulate_treatment(zone, treatment=kwargs.get("treatment", "ipm"))
    return simulate_no_action(zone)
