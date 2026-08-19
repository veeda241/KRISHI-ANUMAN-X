from simulation.scenario_engine import run_scenario

ZONE = {"id": "zone_A", "ndvi": 0.4, "moisture": 22, "area_hectares": 3}


def test_irrigation_raises_moisture():
    out = run_scenario("irrigation", ZONE, water_mm=20)
    assert out["projected_moisture"] > ZONE["moisture"]


def test_no_action_can_reduce_ndvi():
    out = run_scenario("no_action", ZONE)
    assert out["projected_ndvi"] <= ZONE["ndvi"]
