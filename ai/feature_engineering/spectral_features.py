"""
AgroVision AI - Vegetation Index Calculator
Simplified vegetation index calculations for web-based analysis.
"""
import numpy as np
import math


class VegetationAnalyzer:
    """Calculate vegetation indices from multispectral band data."""
    
    EPSILON = 0.00001
    
    # NDVI health classifications
    NDVI_CLASSES = [
        (-1.0, 0.0, 'Water / Bare Soil', '#1a237e', 'Non-vegetated area'),
        (0.0, 0.15, 'Sparse Vegetation', '#f44336', 'Crops in initial stage or poor vigor'),
        (0.15, 0.30, 'Moderate Stress', '#ff9800', 'Intermediate development with some stress'), 
        (0.30, 0.45, 'Moderate Health', '#ffeb3b', 'Active growth, may need attention'),
        (0.45, 0.60, 'Good Health', '#8bc34a', 'Healthy adult plants'),
        (0.60, 0.80, 'Excellent Health', '#4caf50', 'Peak health and productivity'),
        (0.80, 1.0, 'Very Dense Vegetation', '#1b5e20', 'Extremely dense canopy')
    ]
    
    @staticmethod
    def ndvi(nir, red):
        """Normalized Difference Vegetation Index."""
        return (nir - red) / (nir + red + VegetationAnalyzer.EPSILON)
    
    @staticmethod
    def gndvi(nir, green):
        """Green Normalized Difference Vegetation Index."""
        return (nir - green) / (nir + green + VegetationAnalyzer.EPSILON)
    
    @staticmethod
    def ndre(nir, rededge):
        """Normalized Difference Red Edge."""
        return (nir - rededge) / (rededge + nir + VegetationAnalyzer.EPSILON)
    
    @staticmethod
    def lci(nir, rededge, red):
        """Leaf Chlorophyll Index."""
        return (nir - rededge) / (nir + red + VegetationAnalyzer.EPSILON)
    
    @staticmethod
    def osavi(nir, red):
        """Optimized Soil Adjusted Vegetation Index."""
        return (nir - red) / (nir + red + 0.16 + VegetationAnalyzer.EPSILON)
    
    @staticmethod
    def evi(nir, red, blue):
        """Enhanced Vegetation Index."""
        return 2.5 * (nir - red) / (nir + 6 * red - 7.5 * blue + 1 + VegetationAnalyzer.EPSILON)
    
    @staticmethod
    def lai(evi_value):
        """Leaf Area Index from EVI."""
        result = 3.618 * evi_value - 0.118
        return max(0, result)
    
    @staticmethod
    def classify_ndvi(ndvi_value):
        """Classify NDVI value into health category."""
        for low, high, label, color, desc in VegetationAnalyzer.NDVI_CLASSES:
            if low <= ndvi_value < high:
                return {
                    'value': round(ndvi_value, 3),
                    'label': label,
                    'color': color,
                    'description': desc,
                    'range': f'{low} to {high}'
                }
        return {
            'value': round(ndvi_value, 3),
            'label': 'Unknown',
            'color': '#9e9e9e',
            'description': 'Value out of expected range',
            'range': 'N/A'
        }
    
    @staticmethod
    def generate_field_analysis():
        """Generate a simulated field analysis with vegetation indices."""
        import random
        
        zones = []
        zone_labels = ['North Field', 'South Field', 'East Field', 'West Field', 'Central Field']
        
        for zone in zone_labels:
            # Simulate spectral band values
            nir = random.uniform(0.3, 0.9)
            red = random.uniform(0.05, 0.3)
            green = random.uniform(0.08, 0.25)
            blue = random.uniform(0.03, 0.15)
            rededge = random.uniform(0.1, 0.4)
            
            ndvi_val = VegetationAnalyzer.ndvi(nir, red)
            gndvi_val = VegetationAnalyzer.gndvi(nir, green)
            ndre_val = VegetationAnalyzer.ndre(nir, rededge)
            lci_val = VegetationAnalyzer.lci(nir, rededge, red)
            osavi_val = VegetationAnalyzer.osavi(nir, red)
            evi_val = VegetationAnalyzer.evi(nir, red, blue)
            lai_val = VegetationAnalyzer.lai(evi_val)
            
            classification = VegetationAnalyzer.classify_ndvi(ndvi_val)
            
            zones.append({
                'zone': zone,
                'indices': {
                    'NDVI': round(ndvi_val, 3),
                    'GNDVI': round(gndvi_val, 3),
                    'NDRE': round(ndre_val, 3),
                    'LCI': round(lci_val, 3),
                    'OSAVI': round(osavi_val, 3),
                    'EVI': round(evi_val, 3),
                    'LAI': round(lai_val, 2)
                },
                'classification': classification,
                'recommendations': VegetationAnalyzer._get_recommendations(ndvi_val, classification['label'])
            })
        
        return zones
    
    @staticmethod
    def _get_recommendations(ndvi, label):
        """Generate recommendations based on vegetation health."""
        if ndvi < 0.15:
            return [
                'Urgent: Check for water logging or bare patches',
                'Consider replanting if crop failure confirmed',
                'Perform soil test to check pH and nutrients'
            ]
        elif ndvi < 0.30:
            return [
                'Increase irrigation frequency immediately',
                'Apply foliar spray for quick nutrient boost',
                'Check for pest or disease damage'
            ]
        elif ndvi < 0.45:
            return [
                'Monitor closely over next 48 hours',
                'Consider supplementary fertilization',
                'Ensure adequate drainage'
            ]
        elif ndvi < 0.60:
            return [
                'Maintain current irrigation schedule',
                'Continue regular pest monitoring',
                'Plan for next fertilizer application'
            ]
        else:
            return [
                'Crops in excellent condition',
                'Maintain current management practices',
                'Consider harvest timing optimization'
            ]


# Singleton
analyzer = VegetationAnalyzer()
