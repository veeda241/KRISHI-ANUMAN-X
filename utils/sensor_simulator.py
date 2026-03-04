"""
AgroVision AI - IoT Sensor Data Simulator
Generates realistic agricultural sensor data for demonstration.
"""
import random
import math
import time
from datetime import datetime, timedelta

class SensorSimulator:
    """Simulates IoT sensor data for smart agriculture."""
    
    def __init__(self):
        self.base_time = datetime.now()
        self._soil_moisture_base = 45.0
        self._temperature_base = 28.0
        self._humidity_base = 65.0
        self._ph_base = 6.5
        self._nitrogen_base = 40.0
        self._phosphorus_base = 25.0
        self._potassium_base = 35.0
        self._light_base = 650.0
        self._wind_speed_base = 12.0
        self._rainfall_base = 0.0

    def _add_noise(self, base, amplitude=2.0, time_factor=None):
        """Add realistic noise with time-based variation."""
        if time_factor is None:
            time_factor = time.time()
        noise = random.gauss(0, amplitude * 0.3)
        sinusoidal = amplitude * math.sin(time_factor * 0.001)
        return round(base + noise + sinusoidal, 2)

    def get_soil_data(self):
        """Get current soil sensor readings."""
        hour = datetime.now().hour
        # Soil moisture drops during hot hours
        moisture_mod = -5 if 11 <= hour <= 15 else 3
        return {
            'moisture': max(10, min(95, self._add_noise(self._soil_moisture_base + moisture_mod, 5))),
            'temperature': self._add_noise(self._temperature_base - 2, 1.5),
            'ph': max(4.0, min(9.0, self._add_noise(self._ph_base, 0.3))),
            'nitrogen': max(0, self._add_noise(self._nitrogen_base, 3)),
            'phosphorus': max(0, self._add_noise(self._phosphorus_base, 2)),
            'potassium': max(0, self._add_noise(self._potassium_base, 2.5)),
            'organic_carbon': round(random.uniform(1.2, 3.8), 2),
            'ec': round(random.uniform(0.2, 1.5), 2)  # Electrical Conductivity
        }

    def get_weather_data(self):
        """Get current weather sensor readings."""
        hour = datetime.now().hour
        # Temperature peaks at 2 PM
        temp_mod = 5 * math.sin((hour - 6) * math.pi / 12) if 6 <= hour <= 18 else -3
        # Light intensity follows sun position
        if 6 <= hour <= 18:
            light_mod = 400 * math.sin((hour - 6) * math.pi / 12)
        else:
            light_mod = -self._light_base + 10
        
        return {
            'temperature': self._add_noise(self._temperature_base + temp_mod, 2),
            'humidity': max(20, min(98, self._add_noise(self._humidity_base - temp_mod, 5))),
            'wind_speed': max(0, self._add_noise(self._wind_speed_base, 3)),
            'wind_direction': random.choice(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']),
            'light_intensity': max(0, self._add_noise(self._light_base + light_mod, 50)),
            'uv_index': max(0, round(random.uniform(0, 11) if 6 <= hour <= 18 else 0, 1)),
            'rainfall': max(0, round(random.uniform(0, 2) if random.random() > 0.7 else 0, 2)),
            'pressure': self._add_noise(1013.25, 5),
            'dew_point': self._add_noise(18, 2)
        }

    def get_crop_health(self):
        """Get simulated crop health indicators."""
        return {
            'ndvi': round(random.uniform(0.35, 0.85), 3),
            'gndvi': round(random.uniform(0.30, 0.75), 3),
            'ndre': round(random.uniform(0.20, 0.65), 3),
            'lai': round(random.uniform(1.5, 6.0), 2),
            'chlorophyll_content': round(random.uniform(25, 55), 1),
            'water_stress_index': round(random.uniform(0.1, 0.8), 2),
            'canopy_temperature': self._add_noise(self._temperature_base + 2, 1),
            'overall_health': random.choice(['Excellent', 'Good', 'Fair', 'Needs Attention', 'Critical'])
        }

    def get_historical_data(self, hours=24, interval_minutes=30):
        """Generate historical sensor data for charts."""
        data = []
        now = datetime.now()
        points = int(hours * 60 / interval_minutes)
        
        for i in range(points):
            t = now - timedelta(minutes=i * interval_minutes)
            hour = t.hour
            temp_mod = 5 * math.sin((hour - 6) * math.pi / 12) if 6 <= hour <= 18 else -3
            
            data.append({
                'timestamp': t.strftime('%H:%M'),
                'temperature': round(self._temperature_base + temp_mod + random.gauss(0, 1), 1),
                'humidity': round(max(20, min(98, self._humidity_base - temp_mod + random.gauss(0, 3))), 1),
                'soil_moisture': round(max(10, min(95, self._soil_moisture_base + random.gauss(0, 3))), 1),
                'light': round(max(0, self._light_base + (400 * math.sin((hour - 6) * math.pi / 12) if 6 <= hour <= 18 else -600) + random.gauss(0, 30)), 0),
                'ndvi': round(max(0, min(1, 0.6 + random.gauss(0, 0.05))), 3)
            })
        
        data.reverse()
        return data

    def get_alerts(self):
        """Generate smart alerts based on sensor thresholds."""
        alerts = []
        soil = self.get_soil_data()
        weather = self.get_weather_data()
        crop = self.get_crop_health()
        
        if soil['moisture'] < 25:
            alerts.append({
                'type': 'critical',
                'icon': '💧',
                'title': 'Low Soil Moisture Alert',
                'message': f'Soil moisture at {soil["moisture"]}%. Immediate irrigation recommended for Zone A.',
                'action': 'Activate drip irrigation system',
                'time': datetime.now().strftime('%H:%M')
            })
        
        if weather['temperature'] > 35:
            alerts.append({
                'type': 'warning',
                'icon': '🌡️',
                'title': 'High Temperature Warning',
                'message': f'Temperature at {weather["temperature"]}°C. Heat stress risk for crops.',
                'action': 'Increase irrigation frequency, apply mulch',
                'time': datetime.now().strftime('%H:%M')
            })
        
        if soil['nitrogen'] < 30:
            alerts.append({
                'type': 'warning',
                'icon': '🧪',
                'title': 'Low Nitrogen Levels',
                'message': f'Soil nitrogen at {soil["nitrogen"]} mg/kg. Fertilization needed.',
                'action': 'Apply nitrogen-rich fertilizer to affected zones',
                'time': datetime.now().strftime('%H:%M')
            })
        
        if crop['ndvi'] < 0.4:
            alerts.append({
                'type': 'critical',
                'icon': '🌿',
                'title': 'Vegetation Stress Detected',
                'message': f'NDVI at {crop["ndvi"]}. Possible disease or water stress.',
                'action': 'Inspect field manually, consider drone survey',
                'time': datetime.now().strftime('%H:%M')
            })
        
        if weather['wind_speed'] > 20:
            alerts.append({
                'type': 'info',
                'icon': '💨',
                'title': 'High Wind Advisory',
                'message': f'Wind speed at {weather["wind_speed"]} km/h. Spray application not recommended.',
                'action': 'Postpone spraying operations',
                'time': datetime.now().strftime('%H:%M')
            })
        
        if crop['water_stress_index'] > 0.6:
            alerts.append({
                'type': 'warning',
                'icon': '🏜️',
                'title': 'Crop Water Stress',
                'message': f'Water stress index at {crop["water_stress_index"]}. Crops are under water deficit.',
                'action': 'Schedule supplementary irrigation',
                'time': datetime.now().strftime('%H:%M')
            })

        # Always have at least some alerts for demo
        if len(alerts) < 2:
            alerts.extend([
                {
                    'type': 'info',
                    'icon': '📡',
                    'title': 'Drone Survey Complete',
                    'message': 'Multispectral imaging of Field B completed. New NDVI map available.',
                    'action': 'Review field analysis dashboard',
                    'time': (datetime.now() - timedelta(minutes=30)).strftime('%H:%M')
                },
                {
                    'type': 'success',
                    'icon': '✅',
                    'title': 'Irrigation Cycle Complete',
                    'message': 'Zone C irrigation completed. 450L water used, 30% below allocation.',
                    'action': 'No action needed',
                    'time': (datetime.now() - timedelta(hours=1)).strftime('%H:%M')
                }
            ])
        
        return alerts

    def get_field_zones(self):
        """Generate field zone data for the map visualization."""
        zones = []
        zone_names = ['Zone A - Rice Paddy', 'Zone B - Wheat Field', 'Zone C - Vegetable Garden', 
                       'Zone D - Fruit Orchard', 'Zone E - Sugarcane', 'Zone F - Cotton Field']
        
        for i, name in enumerate(zone_names):
            ndvi = round(random.uniform(0.3, 0.9), 2)
            if ndvi > 0.7:
                health = 'Excellent'
                color = '#00e676'
            elif ndvi > 0.5:
                health = 'Good'
                color = '#76ff03'
            elif ndvi > 0.35:
                health = 'Fair'
                color = '#ffea00'
            else:
                health = 'Critical'
                color = '#ff1744'
            
            zones.append({
                'id': f'zone_{chr(65 + i)}',
                'name': name,
                'ndvi': ndvi,
                'health': health,
                'color': color,
                'area_hectares': round(random.uniform(2, 15), 1),
                'moisture': round(random.uniform(20, 80), 1),
                'last_irrigated': f'{random.randint(1, 72)} hours ago',
                'next_action': random.choice([
                    'Irrigate in 6 hours',
                    'Apply fertilizer tomorrow',
                    'Spray pesticide - low priority',
                    'No action needed',
                    'Schedule soil test'
                ])
            })
        
        return zones


# Singleton instance
simulator = SensorSimulator()
