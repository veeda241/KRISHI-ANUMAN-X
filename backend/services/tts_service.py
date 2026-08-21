"""Multilingual TTS service using Microsoft Edge TTS (edge-tts).

High-quality neural voices for 12 Indian languages + English.
Audio files are cached to avoid re-synthesis.
Uses CLI subprocess to avoid event-loop conflicts with edge-tts websockets.

Run: python -c "from backend.services.tts_service import tts_service; print(tts_service.synthesize_sync('नमस्ते', 'hi'))"
"""
from __future__ import annotations

import asyncio
import hashlib
import os
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Optional

# ─── Voice mapping ─────────────────────────────────────────
# Maps language code → (voice_name, gender)
VOICE_MAP: dict[str, tuple[str, str]] = {
    "en": ("en-IN-PrabhatNeural", "male"),
    "hi": ("hi-IN-MadhurNeural", "male"),
    "ta": ("ta-IN-PallaviNeural", "female"),
    "te": ("te-IN-ShrutiNeural", "female"),
    "mr": ("mr-IN-ManoharNeural", "male"),
    "bn": ("bn-IN-TanishaaNeural", "female"),
    "gu": ("gu-IN-DhwaniNeural", "female"),
    "kn": ("kn-IN-SapnaNeural", "female"),
    "ml": ("ml-IN-SobhanaNeural", "female"),
    "pa": ("hi-IN-MadhurNeural", "male"),       # fallback to Hindi (has gTTS native support)
    "or": ("bn-IN-BashkarNeural", "male"),       # fallback to Bengali (closest to Odia)
    "as": ("bn-IN-BashkarNeural", "male"),       # fallback to Bengali
}

VOICE_ALT: dict[str, dict[str, str]] = {
    "en": {"female": "en-IN-NeerjaExpressiveNeural", "male": "en-IN-PrabhatNeural"},
    "hi": {"female": "hi-IN-SwaraNeural", "male": "hi-IN-MadhurNeural"},
    "ta": {"female": "ta-IN-PallaviNeural", "male": "ta-IN-ValluvarNeural"},
    "te": {"female": "te-IN-ShrutiNeural", "male": "te-IN-MohanNeural"},
    "mr": {"female": "mr-IN-AarohiNeural", "male": "mr-IN-ManoharNeural"},
    "bn": {"female": "bn-IN-TanishaaNeural", "male": "bn-IN-BashkarNeural"},
    "gu": {"female": "gu-IN-DhwaniNeural", "male": "gu-IN-NiranjanNeural"},
    "kn": {"female": "kn-IN-SapnaNeural", "male": "kn-IN-GaganNeural"},
    "ml": {"female": "ml-IN-SobhanaNeural", "male": "ml-IN-MidhunNeural"},
    "pa": {"female": "hi-IN-SwaraNeural", "male": "hi-IN-MadhurNeural", "gtts": "pa"},
    "or": {"female": "bn-IN-TanishaaNeural", "male": "bn-IN-BashkarNeural"},
    "as": {"female": "bn-IN-TanishaaNeural", "male": "bn-IN-BashkarNeural"},
}

CACHE_DIR = Path(__file__).resolve().parent.parent.parent / "data" / "tts_cache"
MAX_CACHE_SIZE_MB = 200
MAX_CACHE_AGE_DAYS = 30


def _log(msg: str):
    print(f"[tts] {msg}", flush=True)


def _cache_key(text: str, lang: str, voice: str) -> str:
    raw = f"{lang}:{voice}:{text}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:24]


def _get_cached(key: str) -> Optional[Path]:
    p = CACHE_DIR / f"{key}.mp3"
    if p.exists():
        return p
    return None


def _set_cached(key: str, data: bytes) -> Path:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    p = CACHE_DIR / f"{key}.mp3"
    p.write_bytes(data)
    _prune_cache()
    return p


def _prune_cache():
    if not CACHE_DIR.exists():
        return
    files = sorted(CACHE_DIR.glob("*.mp3"), key=lambda f: f.stat().st_mtime)
    total = sum(f.stat().st_size for f in files) / (1024 * 1024)
    while total > MAX_CACHE_SIZE_MB and files:
        oldest = files.pop(0)
        total -= oldest.stat().st_size / (1024 * 1024)
        oldest.unlink(missing_ok=True)
    cutoff = time.time() - (MAX_CACHE_AGE_DAYS * 86400)
    for f in files:
        if f.stat().st_mtime < cutoff:
            f.unlink(missing_ok=True)


# Languages that need gTTS fallback (edge-tts voices reject their scripts)
# Maps app lang code → gTTS lang code (may differ)
GTTS_FALLBACK_LANGS: dict[str, str] = {"pa": "pa", "or": "hi"}  # or→hi because gTTS lacks Odia

def _gtts_synthesize(text: str, lang: str) -> bytes:
    """Use Google TTS for languages not supported by edge-tts."""
    try:
        from gtts import gTTS
        import io
        tts = gTTS(text, lang=lang)
        buf = io.BytesIO()
        tts.write_to_fp(buf)
        return buf.getvalue()
    except Exception as e:
        _log(f"gTTS fallback failed for {lang}: {e}")
        return b""


def _find_edge_tts() -> str:
    """Find edge-tts executable path."""
    # Try common locations
    for name in ["edge-tts", "edge-tts.exe"]:
        path = shutil.which(name)
        if path:
            return path
    # Try pip-installed script location
    import sys
    scripts = Path(sys.prefix) / "Scripts" / "edge-tts.exe"
    if scripts.exists():
        return str(scripts)
    scripts = Path(sys.prefix) / "bin" / "edge-tts"
    if scripts.exists():
        return str(scripts)
    # Fallback: use python -m edge_tts
    return "python -m edge_tts"


class TTSService:
    """High-quality multilingual TTS using Microsoft Edge Neural voices.

    Uses the edge-tts CLI via subprocess to avoid event-loop conflicts
    between FastAPI's uvicorn loop and edge-tts's WebSocket internals.
    """

    def __init__(self):
        self._cli = _find_edge_tts()
        self.available = True
        _log(f"TTS service initialized (cli={self._cli})")

    def get_voice(self, lang: str, gender: str = "male") -> str:
        lang = lang.lower().split("-")[0]
        alt = VOICE_ALT.get(lang, VOICE_ALT["en"])
        return alt.get(gender, alt.get("male", VOICE_MAP.get(lang, ("en-IN-PrabhatNeural", "male"))[0]))

    def get_default_voice(self, lang: str) -> str:
        lang = lang.lower().split("-")[0]
        return VOICE_MAP.get(lang, VOICE_MAP["en"])[0]

    def supported_languages(self) -> list[dict]:
        return [
            {
                "code": lang,
                "voice": voice,
                "gender": gender,
                "fallback": lang in ("pa", "or", "as"),
                "note": {
                    "pa": "Uses Google TTS (edge-tts lacks Punjabi voice)",
                    "or": "Uses Google TTS via Hindi (Odia not available in edge-tts)",
                    "as": "Uses Bengali voice (Assamese not available in edge-tts)",
                }.get(lang, ""),
            }
            for lang, (voice, gender) in VOICE_MAP.items()
        ]

    def _synthesize_cli(
        self,
        text: str,
        voice: str,
        rate: str = "+0%",
        pitch: str = "+0Hz",
        timeout: int = 30,
    ) -> bytes:
        """Run edge-tts CLI subprocess to synthesize audio.

        This avoids event-loop conflicts that occur when edge-tts's
        WebSocket client runs inside FastAPI's asyncio loop.
        """
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
            tmp_path = tmp.name

        try:
            is_cli = not self._cli.startswith("python")
            if is_cli:
                cmd = [
                    self._cli,
                    "--voice", voice,
                    "--rate", rate,
                    "--pitch", pitch,
                    "--text", text,
                    "--write-media", tmp_path,
                ]
            else:
                # "python -m edge_tts" case
                cmd = [
                    "python", "-m", "edge_tts",
                    "--voice", voice,
                    "--rate", rate,
                    "--pitch", pitch,
                    "--text", text,
                    "--write-media", tmp_path,
                ]

            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=timeout,
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            )

            if result.returncode != 0:
                _log(f"edge-tts CLI error (rc={result.returncode}): {result.stderr[:200]}")
                return b""

            p = Path(tmp_path)
            if p.exists() and p.stat().st_size > 0:
                return p.read_bytes()
            else:
                _log(f"edge-tts produced empty file for voice={voice}")
                return b""

        except subprocess.TimeoutExpired:
            _log(f"edge-tts CLI timed out after {timeout}s for voice={voice}")
            return b""
        except FileNotFoundError:
            _log(f"edge-tts CLI not found: {self._cli}")
            self.available = False
            return b""
        finally:
            try:
                os.unlink(tmp_path)
            except OSError:
                pass

    async def synthesize(
        self,
        text: str,
        lang: str = "en",
        voice: Optional[str] = None,
        rate: str = "+0%",
        pitch: str = "+0Hz",
    ) -> bytes:
        """Synthesize text to MP3 audio bytes (async wrapper around CLI).

        Args:
            text: Text to synthesize
            lang: Language code (hi, ta, en, etc.)
            voice: Override voice name (optional)
            rate: Speed adjustment (+10%, -20%, etc.)
            pitch: Pitch adjustment (+5Hz, -10Hz, etc.)

        Returns:
            MP3 audio bytes
        """
        if not self.available:
            raise RuntimeError("edge-tts not available")

        if len(text) > 3000:
            text = text[:3000] + "..."

        voice_name = voice or self.get_default_voice(lang)

        # Check cache
        ck = _cache_key(text, lang, voice_name)
        cached = _get_cached(ck)
        if cached:
            data = cached.read_bytes()
            _log(f"Cache hit: {lang} ({len(data)} bytes)")
            return data

        # Use gTTS fallback for languages where edge-tts rejects the script
        clean_lang = lang.lower().split("-")[0]
        if clean_lang in GTTS_FALLBACK_LANGS:
            gtts_lang = GTTS_FALLBACK_LANGS[clean_lang]
            loop = asyncio.get_event_loop()
            audio_data = await loop.run_in_executor(
                None, lambda: _gtts_synthesize(text, gtts_lang),
            )
        else:
            # Run CLI in thread executor to keep the event loop responsive
            loop = asyncio.get_event_loop()
            audio_data = await loop.run_in_executor(
                None,
                lambda: self._synthesize_cli(text, voice_name, rate, pitch),
            )

        if audio_data:
            _set_cached(ck, audio_data)
            _log(f"Synthesized: {lang} voice={voice_name} ({len(audio_data)} bytes)")
        else:
            _log(f"WARNING: No audio generated for {lang} voice={voice_name}")

        return audio_data

    def synthesize_sync(
        self,
        text: str,
        lang: str = "en",
        voice: Optional[str] = None,
        rate: str = "+0%",
        pitch: str = "+0Hz",
    ) -> bytes:
        """Synchronous wrapper for synthesize()."""
        voice_name = voice or self.get_default_voice(lang)

        # Check cache
        ck = _cache_key(text, lang, voice_name)
        cached = _get_cached(ck)
        if cached:
            return cached.read_bytes()

        clean_lang = lang.lower().split("-")[0]
        if clean_lang in GTTS_FALLBACK_LANGS:
            gtts_lang = GTTS_FALLBACK_LANGS[clean_lang]
            audio_data = _gtts_synthesize(text, gtts_lang)
        else:
            audio_data = self._synthesize_cli(text, voice_name, rate, pitch)
        if audio_data:
            _set_cached(ck, audio_data)
            _log(f"Synthesized: {lang} voice={voice_name} ({len(audio_data)} bytes)")
        return audio_data

    def advisory_to_text(self, advisory: dict, lang: str = "en") -> str:
        """Convert an advisory dict to spoken text."""
        parts = []
        if title := advisory.get("title"):
            parts.append(title)
        if problem := advisory.get("problem"):
            parts.append(problem)
        if solutions := advisory.get("solutions"):
            parts.append(". ".join(solutions))
        if actions := advisory.get("actions"):
            parts.append(". ".join(str(a) for a in actions))
        text = ". ".join(parts)
        import re
        text = re.sub(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", "", text)
        return text.strip()


tts_service = TTSService()
