TOOLS = [
    {"name": "get_farm_snapshot", "description": "Current digital-twin soil, weather, crop, zones"},
    {"name": "retrieve_knowledge", "description": "RAG search over ICAR and disease knowledge"},
    {"name": "run_what_if", "description": "Simulate irrigation / fertilizer / treatment / no-action"},
]


def available_tools():
    return TOOLS
