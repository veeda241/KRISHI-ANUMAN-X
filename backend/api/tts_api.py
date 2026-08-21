"""TTS API endpoints — text-to-speech for multilingual farmer advisories."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response
from pydantic import BaseModel
from typing import Optional

from backend.services.tts_service import tts_service

router = APIRouter(tags=["tts"])


class SynthesizeRequest(BaseModel):
    text: str
    lang: str = "en"
    voice: Optional[str] = None
    rate: str = "+0%"
    pitch: str = "+0Hz"


@router.post("/tts/synthesize")
async def synthesize_speech(req: SynthesizeRequest):
    """Synthesize text to speech and return MP3 audio.

    Request body:
    - text: Text to speak
    - lang: Language code (en, hi, ta, te, mr, bn, gu, kn, ml, pa, or, as)
    - voice: Override voice name (optional)
    - rate: Speed adjustment (+10%, -20%, etc.)
    - pitch: Pitch adjustment (+5Hz, -10Hz, etc.)
    """
    if not req.text.strip():
        raise HTTPException(400, "Text is required")
    if not tts_service.available:
        raise HTTPException(503, "TTS service not available — install edge-tts")

    try:
        audio = await tts_service.synthesize(
            text=req.text,
            lang=req.lang,
            voice=req.voice,
            rate=req.rate,
            pitch=req.pitch,
        )
        if not audio:
            raise HTTPException(500, "Failed to generate audio")
        return Response(
            content=audio,
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": f"inline; filename=tts_{req.lang}.mp3",
                "X-TTS-Voice": tts_service.get_default_voice(req.lang),
                "X-TTS-Lang": req.lang,
            },
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"TTS error: {str(e)[:200]}")


@router.get("/tts/voices")
def list_voices():
    """List all available TTS voices and supported languages."""
    return {
        "available": tts_service.available,
        "languages": tts_service.supported_languages(),
        "fallback_to_web_speech": True,
        "note": "Edge TTS provides neural voices for most Indian languages. "
                "For Punjabi, Odia, and Assamese, the frontend falls back to Web Speech API.",
    }


@router.get("/tts/synthesize")
async def synthesize_speech_get(
    text: str = Query(..., description="Text to speak"),
    lang: str = Query("en", description="Language code"),
    voice: Optional[str] = Query(None, description="Voice name override"),
    rate: str = Query("+0%", description="Speed (+10%, -20%)"),
    pitch: str = Query("+0Hz", description="Pitch (+5Hz, -10Hz)"),
):
    """GET endpoint for TTS — useful for quick testing and <audio> tags."""
    if not tts_service.available:
        raise HTTPException(503, "TTS service not available")
    try:
        audio = await tts_service.synthesize(text, lang, voice, rate, pitch)
        if not audio:
            raise HTTPException(500, "Failed to generate audio")
        return Response(
            content=audio,
            media_type="audio/mpeg",
            headers={"X-TTS-Voice": tts_service.get_default_voice(lang)},
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"TTS error: {str(e)[:200]}")
