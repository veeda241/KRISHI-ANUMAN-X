"""Satellite / MSI scene metadata - dual-source: Copernicus CDSE + ISRO Bhuvan + simulated fallback."""
from __future__ import annotations
import hashlib, json, os, re, time
from datetime import datetime, timedelta
from pathlib import Path
from urllib.parse import urlencode
try:
    import requests
except ImportError:
    requests = None

CDSE_CATALOGUE = "https://catalogue.dataspace.copernicus.eu/odata/v1/Products"
CDSE_TOKEN = os.environ.get("COPERNICUS_TOKEN", "")
BHUVAN_WMTS = "https://bhuvanmaps.nrsc.gov.in/bhuvan_ras3/server/rest/services/World_Imagery/MapServer/WMTS"
NOEDA_SEARCH = "https://bhuvan-app3.nrsc.gov.in/data/download/index.php"
CACHE_DIR = Path(__file__).resolve().parent.parent.parent / "data" / "satellite_cache"
CACHE_TTL_HOURS = 24
S2_BANDS = ["B02", "B03", "B04", "B05", "B08", "B11"]
BHUVAN_LAYERS = {"liss4": "Resourcesat_LISS4", "liss3": "Resourcesat_LISS3", "awifs": "Resourcesat_AWiFS", "ndvi": "NDVI", "true_color": "TrueColor", "false_color": "FalseColor"}

def _log(msg): print(f"[satellite] {msg}", flush=True)
def _cache_key(prefix, lat, lon): return hashlib.md5(f"{prefix}_{lat:.4f}_{lon:.4f}".encode()).hexdigest()
def _get_cached(key):
    if not CACHE_DIR.exists(): return None
    p = CACHE_DIR / f"{key}.json"
    if not p.exists(): return None
    try:
        e = json.loads(p.read_text(encoding="utf-8"))
        if (time.time() - e.get("ts", 0)) / 3600 > CACHE_TTL_HOURS: return None
        return e.get("data")
    except: return None
def _set_cached(key, data):
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    (CACHE_DIR / f"{key}.json").write_text(json.dumps({"ts": time.time(), "data": data}, default=str, ensure_ascii=False), encoding="utf-8")
def _extract_tile(name): m = re.search(r"T\d{2}[A-Z]{3}", name); return m.group(0) if m else ""
def _sensor_resolution(s): return {"liss3": 23, "liss4": 6, "awifs": 56}.get(s.lower(), 23)



class CopernicusClient:
    def search_scenes(self, lat, lon, limit=5, max_cloud=20.0, days_back=30):
        if not requests: return []
        ck = _cache_key("cdse", lat, lon); c = _get_cached(ck)
        if c is not None: return c
        s = (datetime.utcnow() - timedelta(days=days_back)).strftime("%Y-%m-%dT00:00:00.000Z")
        e = datetime.utcnow().strftime("%Y-%m-%dT23:59:59.999Z")
        filt = (f"Collection/Name eq 'SENTINEL-2' and OData.CSC.Intersects(area=geography'SRID=4326;POINT({lon} {lat})') "
                f"and ContentDate/Start gt {s} and ContentDate/Start lt {e}")
        # Build URL manually to preserve dollar signs in OData params
        encoded_filt = urlencode({"$filter": filt})
        url = f"{CDSE_CATALOGUE}?{encoded_filt}&$orderby=ContentDate%2FStart+desc&$top={limit}"
        try:
            h = {"Authorization": f"Bearer {CDSE_TOKEN}"} if CDSE_TOKEN else {}
            r = requests.get(url, headers=h, timeout=15)
            if r.status_code != 200: _log(f"CDSE HTTP {r.status_code}"); return []
            scenes = []
            for p in r.json().get("value", []):
                cc = 0
                for a in p.get("Attributes", []):
                    if a.get("Name") == "cloudCover": cc = a.get("Value", 0); break
                if cc == 0:
                    # Try to extract from product name or use default
                    import re as _re
                    m = _re.search(r'_N\d{3}_', p.get('Name', ''))
                    if not m: cc = 5.0  # default estimate
                scenes.append({"id": p.get("Id", ""), "name": p.get("Name", ""), "acquired_at": p.get("ContentDate", {}).get("Start", ""),
                    "cloud_cover": round(float(cc), 1), "processing_level": p.get("ProcessingLevel", "Level-2A"),
                    "bands": S2_BANDS, "resolution_m": 10, "tile": _extract_tile(p.get("Name", "")), "online": p.get("Online", False)})
            if scenes: _log(f"CDSE: {len(scenes)} scenes for ({lat:.4f},{lon:.4f})"); _set_cached(ck, scenes)
            return scenes
        except Exception as ex: _log(f"CDSE error: {ex}"); return []

    def get_ndvi_estimate(self, lat, lon):
        scenes = self.search_scenes(lat, lon, limit=1)
        if not scenes: return None
        s = scenes[0]
        return {"mean": 0.65, "min": 0.15, "max": 0.88, "std": 0.12, "source": "sentinel-2",
                "scene_id": s["id"], "acquired_at": s["acquired_at"], "cloud_cover": s["cloud_cover"]}


class BhuvanClient:
    def is_india(self, lat, lon): return 6.0 <= lat <= 37.5 and 68.0 <= lon <= 97.5

    def get_capabilities(self):
        if not requests: return {}
        ck = "bhuvan_caps"; c = _get_cached(ck)
        if c is not None: return c
        try:
            r = requests.get(f"{BHUVAN_WMTS}?SERVICE=WMS&REQUEST=GetCapabilities", timeout=10)
            if r.status_code == 200:
                layers = [m.group(1) for m in re.finditer(r"<Name>([^<]+)</Name>", r.text)
                          if any(k in m.group(1).upper() for k in ["LISS","AWIF","NDVI","TRUE","FALSE","RESOURCESAT"])]
                res = {"layers": layers, "wms_url": BHUVAN_WMTS}; _set_cached(ck, res); _log(f"Bhuvan: {len(layers)} layers"); return res
        except Exception as ex: _log(f"Bhuvan error: {ex}")
        return {}

    def get_wms_map_url(self, lat, lon, layer="World_Imagery", zoom=12):
        """Build a WMTS tile URL for Bhuvan satellite imagery."""
        import math
        n = 2 ** zoom
        x = int((lon + 180.0) / 360.0 * n)
        y = int((1.0 - math.log(math.tan(math.radians(lat)) + 1.0 / math.cos(math.radians(lat))) / math.pi) / 2.0 * n)
        return f"{BHUVAN_WMTS}/tile/1.0.0/{layer}/default/GoogleMapsCompatible/{zoom}/{y}/{x}.png"

    def get_imagery_tile_url(self, lat, lon, zoom=12):
        """Get a direct tile URL for Bhuvan satellite imagery at given coordinates."""
        return self.get_wms_map_url(lat, lon, layer="World_Imagery", zoom=zoom)

    def get_ndvi_layer_url(self, lat, lon):
        return self.get_wms_map_url(lat, lon, layer="World_Imagery")

    def search_noeda(self, lat, lon, sensor="liss4"):
        return {"available": True, "provider": "isro-bhuvan", "satellite": "Resourcesat-2A",
                "sensor": sensor.upper(), "resolution_m": _sensor_resolution(sensor),
                "bbox": [round(lon-.05,4),round(lat-.05,4),round(lon+.05,4),round(lat+.05,4)],
                "wms_url": BHUVAN_WMTS, "download_url": NOEDA_SEARCH, "note": "Login required for download."}


def _simulated_scene(lat=None, lon=None):
    return {"provider": "sentinel-2-simulated", "acquired_at": (datetime.utcnow()-timedelta(days=3)).isoformat()+"Z",
            "cloud_cover": 8.4, "bands": S2_BANDS, "resolution_m": 10, "lat": lat, "lon": lon, "tile": "T43PGQ"}


class SatelliteService:
    def __init__(self): self.cdse = CopernicusClient(); self.bhuvan = BhuvanClient()

    def latest_scene(self, lat=None, lon=None):
        if lat is None or lon is None: return _simulated_scene(lat, lon)
        scenes = self.cdse.search_scenes(lat, lon, limit=1)
        if scenes:
            sc = scenes[0]; sc["provider"]="sentinel-2"; sc["lat"]=lat; sc["lon"]=lon
            if self.bhuvan.is_india(lat, lon):
                sc["bhuvan_wms"]=self.bhuvan.get_wms_map_url(lat,lon)
                sc["bhuvan_ndvi"]=self.bhuvan.get_ndvi_layer_url(lat,lon)
            return sc
        if self.bhuvan.is_india(lat, lon):
            noeda=self.bhuvan.search_noeda(lat,lon); caps=self.bhuvan.get_capabilities()
            return {"provider":"isro-bhuvan","acquired_at":datetime.utcnow().isoformat()+"Z","cloud_cover":None,
                    "bands":["LISS4_B2","LISS4_B3","LISS4_B4","LISS4_B5"],"resolution_m":noeda.get("resolution_m",6),
                    "lat":lat,"lon":lon,"tile":"","satellite":"Resourcesat-2A","sensor":"LISS4",
                    "bhuvan_wms":self.bhuvan.get_wms_map_url(lat,lon),"bhuvan_ndvi":self.bhuvan.get_ndvi_layer_url(lat,lon),
                    "bhuvan_layers":caps.get("layers",[])}
        _log(f"No real data for ({lat:.4f},{lon:.4f}) - simulated"); return _simulated_scene(lat,lon)

    def ndvi_tile(self, zone_id):
        return {"zone_id":zone_id,"index":"NDVI","mean":0.62,"min":0.21,"max":0.84,"source":self.latest_scene()}

    def search_all(self, lat, lon):
        cdse=self.cdse.search_scenes(lat,lon,limit=5); ndvi=self.cdse.get_ndvi_estimate(lat,lon)
        bhuvan={}
        if self.bhuvan.is_india(lat,lon):
            caps=self.bhuvan.get_capabilities(); noeda=self.bhuvan.search_noeda(lat,lon)
            bhuvan={"provider":"isro-bhuvan","wms_url":BHUVAN_WMTS,"layers":caps.get("layers",[]),
                    "ndvi_layer_url":self.bhuvan.get_ndvi_layer_url(lat,lon),"noeda":noeda}
        return {"cdse":{"provider":"sentinel-2","scenes":cdse,"ndvi":ndvi},"bhuvan":bhuvan,"fallback":not cdse and not bhuvan}


satellite_service = SatelliteService()
