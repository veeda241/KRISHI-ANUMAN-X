"""
AgroVision AI - Real-World Weather Integration & Smart Advisory Engine
Fetches real weather data and generates actionable farming recommendations.
"""
import os
import requests
import math
from datetime import datetime, timedelta

# Free OpenWeatherMap API - users can get their own key at https://openweathermap.org/api
WEATHER_API_KEY = os.environ.get('OPENWEATHER_API_KEY', '')
WEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5'


class WeatherService:
    """Fetch real weather data from OpenWeatherMap API."""

    @staticmethod
    def get_current(lat, lon):
        """Get current weather for coordinates."""
        if not WEATHER_API_KEY:
            return None
        try:
            resp = requests.get(f'{WEATHER_BASE_URL}/weather', params={
                'lat': lat, 'lon': lon,
                'appid': WEATHER_API_KEY, 'units': 'metric'
            }, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                return {
                    'temperature': round(data['main']['temp'], 1),
                    'feels_like': round(data['main']['feels_like'], 1),
                    'humidity': data['main']['humidity'],
                    'pressure': data['main']['pressure'],
                    'wind_speed': round(data['wind']['speed'] * 3.6, 1),  # m/s to km/h
                    'wind_direction': data['wind'].get('deg', 0),
                    'description': data['weather'][0]['description'],
                    'icon': data['weather'][0]['icon'],
                    'clouds': data['clouds']['all'],
                    'visibility': data.get('visibility', 10000) / 1000,  # km
                    'rain_1h': data.get('rain', {}).get('1h', 0),
                    'city': data.get('name', 'Unknown'),
                    'sunrise': datetime.fromtimestamp(data['sys']['sunrise']).strftime('%H:%M'),
                    'sunset': datetime.fromtimestamp(data['sys']['sunset']).strftime('%H:%M'),
                }
        except Exception as e:
            print(f"[Weather API] Error: {e}")
        return None

    @staticmethod
    def get_forecast(lat, lon):
        """Get 5-day forecast."""
        if not WEATHER_API_KEY:
            return None
        try:
            resp = requests.get(f'{WEATHER_BASE_URL}/forecast', params={
                'lat': lat, 'lon': lon,
                'appid': WEATHER_API_KEY, 'units': 'metric'
            }, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                daily = {}
                for item in data['list']:
                    date = item['dt_txt'].split(' ')[0]
                    if date not in daily:
                        daily[date] = {
                            'date': date,
                            'temp_min': item['main']['temp_min'],
                            'temp_max': item['main']['temp_max'],
                            'humidity': item['main']['humidity'],
                            'description': item['weather'][0]['description'],
                            'wind_speed': round(item['wind']['speed'] * 3.6, 1),
                            'rain': item.get('rain', {}).get('3h', 0),
                            'clouds': item['clouds']['all'],
                        }
                    else:
                        daily[date]['temp_min'] = min(daily[date]['temp_min'], item['main']['temp_min'])
                        daily[date]['temp_max'] = max(daily[date]['temp_max'], item['main']['temp_max'])
                        daily[date]['rain'] += item.get('rain', {}).get('3h', 0)
                return list(daily.values())[:5]
        except Exception as e:
            print(f"[Weather API] Forecast error: {e}")
        return None


class FarmerAdvisory:
    """Generate real-world actionable advice based on environmental conditions."""

    @staticmethod
    def generate_advisory(weather=None, soil=None, crop=None):
        """
        Generate comprehensive farming advisory based on real conditions.
        Works with both real weather API data and simulator data.
        """
        advisories = []

        # ─── TEMPERATURE-BASED ADVISORIES ───
        if weather:
            temp = weather.get('temperature', 25)

            if temp > 40:
                advisories.append({
                    'category': 'Heat Emergency',
                    'severity': 'critical',
                    'icon': '🔥',
                    'title': f'Extreme Heat Alert — {temp}°C',
                    'problem': 'Crop wilting and heat stress imminent. Livestock at risk of heat stroke.',
                    'solutions': [
                        'Irrigate immediately during early morning (before 6 AM) or late evening (after 6 PM)',
                        'Apply reflective mulch or straw cover to reduce soil temperature by 5-8°C',
                        'Move livestock to shaded areas, ensure continuous water supply',
                        'Avoid any pesticide/fertilizer application — chemicals evaporate and burn leaves',
                        'Use shade nets (50% shade) over sensitive crops like vegetables',
                    ],
                    'timing': 'Immediate action required'
                })
            elif temp > 35:
                advisories.append({
                    'category': 'Heat Stress',
                    'severity': 'warning',
                    'icon': '🌡️',
                    'title': f'High Temperature Warning — {temp}°C',
                    'problem': 'Crops face transpiration stress, pollination may be affected.',
                    'solutions': [
                        'Increase irrigation frequency by 20-30%',
                        'Apply potassium-rich foliar spray for heat tolerance',
                        'Mulch around crop base to conserve soil moisture',
                        'Schedule field work for early morning hours only',
                    ],
                    'timing': 'Within 24 hours'
                })
            elif temp < 5:
                advisories.append({
                    'category': 'Frost Risk',
                    'severity': 'critical',
                    'icon': '❄️',
                    'title': f'Frost Warning — {temp}°C',
                    'problem': 'Ice crystal formation can damage cell structure of crops.',
                    'solutions': [
                        'Cover sensitive crops with frost blankets or polythene sheets',
                        'Light irrigation at night — water releases heat as it freezes, protecting roots',
                        'Create smoke screens using damp straw in field corners (wind direction matters)',
                        'Harvest any mature produce immediately before frost damage',
                    ],
                    'timing': 'Tonight / Before dawn'
                })
            elif temp < 10:
                advisories.append({
                    'category': 'Cold Stress',
                    'severity': 'info',
                    'icon': '🥶',
                    'title': f'Low Temperature Advisory — {temp}°C',
                    'problem': 'Growth slows, seedlings vulnerable.',
                    'solutions': [
                        'Delay transplanting of warm-season crops',
                        'Apply organic mulch to insulate soil',
                        'Avoid pruning — open wounds freeze easily',
                    ],
                    'timing': 'Next 48 hours'
                })

            # Wind advisories
            wind = weather.get('wind_speed', 0)
            if wind > 30:
                advisories.append({
                    'category': 'Wind Damage Risk',
                    'severity': 'warning',
                    'icon': '💨',
                    'title': f'High Wind Warning — {wind} km/h',
                    'problem': 'Tall crops (sugarcane, maize, banana) risk lodging. Spray drift dangerous.',
                    'solutions': [
                        'DO NOT spray any chemicals — drift will contaminate nearby fields',
                        'Stake tall plants and trellised crops',
                        'Secure plastic mulch and row covers immediately',
                        'Postpone irrigation — evaporation loss too high',
                    ],
                    'timing': 'Immediate'
                })
            elif wind < 8 and temp > 20:
                advisories.append({
                    'category': 'Spray Window',
                    'severity': 'success',
                    'icon': '✅',
                    'title': f'Good Spraying Conditions — Wind {wind} km/h',
                    'problem': 'None — conditions are currently favorable for spray application.',
                    'solutions': [
                        'Ideal window for pesticide or herbicide application',
                        'Apply foliar fertilizers for maximum leaf absorption',
                        'Best applied before 10 AM or after 4 PM to reduce evaporation',
                    ],
                    'timing': 'Now (next 2-4 hours)'
                })

            # Humidity advisories
            humidity = weather.get('humidity', 60)
            if humidity > 85 and temp > 20:
                advisories.append({
                    'category': 'Disease Risk',
                    'severity': 'warning',
                    'icon': '🦠',
                    'title': f'Fungal Disease Risk — {humidity}% Humidity',
                    'problem': 'High humidity + warm temperature = ideal conditions for fungal and bacterial diseases.',
                    'solutions': [
                        'Apply preventive fungicide (copper-based or mancozeb)',
                        'Improve air circulation — prune dense foliage',
                        'Avoid overhead irrigation, use drip instead',
                        'Scout for early signs: leaf spots, powdery mildew, blight',
                    ],
                    'timing': 'Within 24 hours'
                })

            # Rain advisories
            rain = weather.get('rain_1h', 0) or weather.get('rainfall', 0)
            if rain > 5:
                advisories.append({
                    'category': 'Waterlogging Risk',
                    'severity': 'warning',
                    'icon': '🌧️',
                    'title': f'Heavy Rainfall — {rain}mm',
                    'problem': 'Excess water can cause root rot and nutrient leaching.',
                    'solutions': [
                        'Ensure drainage channels are clear and functional',
                        'Do not apply any fertilizer — nutrients will wash away',
                        'Check for standing water in low-lying areas',
                        'Apply potash after rain stops to replace leached potassium',
                    ],
                    'timing': 'After rain stops'
                })

        # ─── SOIL-BASED ADVISORIES ───
        if soil:
            moisture = soil.get('moisture', 45)
            if moisture < 25:
                advisories.append({
                    'category': 'Drought Stress',
                    'severity': 'critical',
                    'icon': '🏜️',
                    'title': f'Critical Soil Moisture — {moisture}%',
                    'problem': 'Crops experiencing severe water deficit. Yield loss imminent.',
                    'solutions': [
                        'Activate drip irrigation immediately (most water-efficient)',
                        'Apply hydrogel crystals around crop roots to retain moisture',
                        'Mulch with organic material (straw, leaves) — 10cm layer',
                        'Prioritize water to flowering/fruiting crops first',
                        'Consider foliar spray of 0.5% KCl for drought tolerance',
                    ],
                    'timing': 'Immediate — within 6 hours'
                })
            elif moisture > 80:
                advisories.append({
                    'category': 'Over-Irrigation',
                    'severity': 'warning',
                    'icon': '💦',
                    'title': f'Excess Soil Moisture — {moisture}%',
                    'problem': 'Roots may suffocate. Fungal root diseases likely.',
                    'solutions': [
                        'Stop irrigation immediately',
                        'Improve drainage by creating furrows between rows',
                        'Apply Trichoderma (bio-fungicide) to prevent root rot',
                        'Avoid walking on waterlogged soil — compaction worsens flooding',
                    ],
                    'timing': 'Immediate'
                })

            ph = soil.get('ph', 6.5)
            if ph < 5.5:
                advisories.append({
                    'category': 'Soil Acidity',
                    'severity': 'warning',
                    'icon': '⚗️',
                    'title': f'Acidic Soil — pH {ph}',
                    'problem': 'Nutrient lockout. Aluminum toxicity risk for roots.',
                    'solutions': [
                        'Apply agricultural lime (CaCO₃) at 2-4 tonnes/ha',
                        'Use dolomite lime if magnesium is also low',
                        'Avoid ammonium-based fertilizers (they increase acidity)',
                        'Re-test pH after 3-4 weeks',
                    ],
                    'timing': 'This week'
                })
            elif ph > 8.0:
                advisories.append({
                    'category': 'Soil Alkalinity',
                    'severity': 'warning',
                    'icon': '⚗️',
                    'title': f'Alkaline Soil — pH {ph}',
                    'problem': 'Iron and zinc deficiency likely. Yellowing of new leaves.',
                    'solutions': [
                        'Apply gypsum (CaSO₄) or sulfur to reduce pH',
                        'Use ferrous sulfate for quick iron correction',
                        'Incorporate organic matter (compost) to buffer pH',
                        'Choose alkaline-tolerant crop varieties',
                    ],
                    'timing': 'This week'
                })

            nitrogen = soil.get('nitrogen', 40)
            if nitrogen < 25:
                advisories.append({
                    'category': 'Nitrogen Deficiency',
                    'severity': 'critical',
                    'icon': '🧪',
                    'title': f'Low Nitrogen — {nitrogen} mg/kg',
                    'problem': 'Yellowing of older leaves, stunted growth, poor grain filling.',
                    'solutions': [
                        'Apply urea (46-0-0) at 50-80 kg/ha immediately',
                        'For organic farming: apply neem cake or vermicompost',
                        'Split-apply to prevent leaching: 50% now, 50% in 2 weeks',
                        'Foliar spray of 2% urea for quick green-up',
                    ],
                    'timing': 'Within 3 days'
                })

        # ─── CROP HEALTH ADVISORIES ───
        if crop:
            ndvi = crop.get('ndvi', 0.6)
            if ndvi < 0.3:
                advisories.append({
                    'category': 'Crop Failure Risk',
                    'severity': 'critical',
                    'icon': '🌾',
                    'title': f'Very Low NDVI — {ndvi}',
                    'problem': 'Crop canopy severely degraded. Possible pest attack, disease, or water stress.',
                    'solutions': [
                        'Immediate field inspection — identify root cause',
                        'Take soil and leaf samples for lab analysis',
                        'Consider drone survey for full-field assessment',
                        'If disease confirmed, apply appropriate fungicide/bactericide',
                        'Plan salvage harvest if crop is beyond recovery',
                    ],
                    'timing': 'Today'
                })

            stress = crop.get('water_stress_index', 0.3)
            if stress > 0.6:
                advisories.append({
                    'category': 'Water Stress',
                    'severity': 'warning',
                    'icon': '🥀',
                    'title': f'Crop Water Stress Index — {stress}',
                    'problem': 'Plants closing stomata, photosynthesis reduced.',
                    'solutions': [
                        'Supplementary irrigation with drip system',
                        'Apply anti-transpirant spray (e.g., kaolin clay)',
                        'Reduce plant density in next season',
                    ],
                    'timing': 'Within 24 hours'
                })

        # Always provide a general advisory if conditions are good
        if not advisories:
            advisories.append({
                'category': 'All Clear',
                'severity': 'success',
                'icon': '☀️',
                'title': 'Favorable Farming Conditions',
                'problem': 'No immediate risks detected from current environmental conditions.',
                'solutions': [
                    'Continue regular monitoring and maintenance',
                    'Good time for field preparation and planting',
                    'Consider soil testing if not done in last 3 months',
                    'Review and maintain irrigation equipment',
                ],
                'timing': 'Routine schedule'
            })

        return advisories

    @staticmethod
    def get_seasonal_calendar(month=None):
        """Get seasonal farming activities for Indian agriculture."""
        if month is None:
            month = datetime.now().month

        seasons = {
            1: {'season': 'Rabi (Winter)', 'activities': ['Wheat/Mustard irrigation', 'Potato harvesting', 'Apply nitrogen top-dressing to wheat', 'Prepare nursery for spring vegetables']},
            2: {'season': 'Rabi (Winter)', 'activities': ['Wheat flowering stage care', 'Start tomato/brinjal nursery', 'Apply potash to sugarcane', 'Begin harvesting mustard']},
            3: {'season': 'Pre-Summer', 'activities': ['Harvest wheat and gram', 'Prepare fields for summer crops', 'Plant summer vegetables', 'Start watermelon/muskmelon']},
            4: {'season': 'Summer (Zaid)', 'activities': ['Mango flowering management', 'Summer ploughing for weed control', 'Plant okra, cucumber, gourds', 'Irrigate fruit orchards']},
            5: {'season': 'Pre-Kharif', 'activities': ['Prepare fields for monsoon sowing', 'Treat seeds with fungicide', 'Repair bunds and drainage', 'Stock fertilizers and pesticides']},
            6: {'season': 'Kharif (Monsoon)', 'activities': ['Sow rice, maize, soybean, cotton', 'Direct-seeded rice if delayed monsoon', 'Apply basal fertilizer dose', 'Install pheromone traps']},
            7: {'season': 'Kharif (Monsoon)', 'activities': ['Transplant rice seedlings', 'Weed management critical', 'First nitrogen top-dressing', 'Monitor for pest and disease']},
            8: {'season': 'Kharif (Monsoon)', 'activities': ['Second fertilizer application', 'Drain excess water from fields', 'Spray for stem borer in rice', 'Start nursery for rabi crops']},
            9: {'season': 'Late Kharif', 'activities': ['Pre-harvest soybean management', 'Prepare for rabi sowing', 'Rice grain filling stage care', 'Buy seeds for winter crops']},
            10: {'season': 'Rabi Preparation', 'activities': ['Harvest kharif crops (rice, maize)', 'Sow wheat, chickpea, mustard', 'Apply FYM/compost to fields', 'Soil testing before rabi']},
            11: {'season': 'Rabi (Winter)', 'activities': ['First irrigation to wheat', 'Sow late-sown wheat varieties', 'Apply herbicide for weed control', 'Plant potato and onion']},
            12: {'season': 'Rabi (Winter)', 'activities': ['Second irrigation to wheat', 'Harvest early potato varieties', 'Monitor aphids in mustard', 'Plan next year crop rotation']},
        }
        return seasons.get(month, seasons[1])


# Singleton
weather_service = WeatherService()
advisory_engine = FarmerAdvisory()
