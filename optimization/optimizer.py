from simulation.scenario_engine import run_scenario
from .intervention_ranker import rank


def optimize_interventions(zone: dict) -> dict:
    candidates = [
        run_scenario("irrigation", zone, water_mm=15),
        run_scenario("irrigation", zone, water_mm=25),
        run_scenario("fertilizer", zone, fertilizer_kg_ha=35),
        run_scenario("treatment", zone, treatment="ipm"),
        run_scenario("no_action", zone),
    ]
    ranked = rank(candidates)
    return {
        "recommended": ranked[0] if ranked else candidates[-1],
        "ranked": ranked,
    }
