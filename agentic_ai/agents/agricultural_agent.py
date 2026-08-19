from backend.services.weather_service import advisory_engine
from digital_twin.state_updater import twin
from .verification_agent import verification_agent
from .recommendation_agent import recommendation_agent


class AgriculturalAgent:
    def advise(self, weather=None, soil=None, crop=None, query=None, prediction=None):
        """Rule advisories + RAG + verification consuming Stage-4 prediction."""
        snapshot = twin.snapshot()
        weather = weather or snapshot["weather"]
        soil = soil or snapshot["soil"]
        crop = crop or snapshot["crop"]
        advisories = advisory_engine.generate_advisory(weather=weather, soil=soil, crop=crop)
        rag = recommendation_agent.recommend(
            query or "crop health irrigation disease risk",
            {**snapshot, "crop": crop, "soil": soil, "weather": weather},
            prediction=prediction,
        )
        verification = verification_agent.verify(
            advisories,
            soil=soil,
            weather=weather,
            prediction=prediction,
            rag_sources=rag.get("sources"),
        )
        return {
            "advisories": advisories,
            "verification": verification,
            "rag": rag,
        }


agricultural_agent = AgriculturalAgent()
