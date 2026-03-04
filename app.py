"""
AgroVision AI — Smart Agriculture Platform
Main Flask Application
"""
import os
import json
from datetime import datetime
from flask import Flask, render_template, request, jsonify, redirect, url_for
from utils.sensor_simulator import simulator
from utils.vegetation_index import analyzer

app = Flask(__name__)
app.config['SECRET_KEY'] = 'agrovision-ai-2026'
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(__file__), 'static', 'uploads')

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(os.path.join(os.path.dirname(__file__), 'data'), exist_ok=True)


# ──────────────────────── ROUTES ────────────────────────

@app.route('/')
def dashboard():
    """Main dashboard view."""
    soil = simulator.get_soil_data()
    weather = simulator.get_weather_data()
    crop = simulator.get_crop_health()
    alerts = simulator.get_alerts()
    zones = simulator.get_field_zones()
    
    # Summary KPIs
    kpis = {
        'total_area': sum(z['area_hectares'] for z in zones),
        'avg_ndvi': round(sum(z['ndvi'] for z in zones) / len(zones), 2),
        'active_alerts': len([a for a in alerts if a['type'] in ['critical', 'warning']]),
        'zones_monitored': len(zones),
        'water_saved': f"{round(sum(z['moisture'] for z in zones) / len(zones) * 0.3, 1)}%",
        'crop_health_score': round(sum(z['ndvi'] for z in zones) / len(zones) * 100, 0)
    }
    
    return render_template('dashboard.html',
                         soil=soil, weather=weather, crop=crop,
                         alerts=alerts, zones=zones, kpis=kpis,
                         page='dashboard')


@app.route('/disease-detection')
def disease_detection():
    """Plant disease detection page."""
    return render_template('disease_detection.html', page='disease')


@app.route('/pest-detection')
def pest_detection():
    """Pest classification page."""
    return render_template('pest_detection.html', page='pest')


@app.route('/field-analysis')
def field_analysis():
    """Field vegetation analysis page."""
    field_data = analyzer.generate_field_analysis()
    return render_template('field_analysis.html', 
                         field_data=field_data, page='field')


@app.route('/sensors')
def sensors():
    """IoT sensor monitoring page."""
    soil = simulator.get_soil_data()
    weather = simulator.get_weather_data()
    return render_template('sensors.html', 
                         soil=soil, weather=weather, page='sensors')


@app.route('/alerts')
def alerts_page():
    """Alert management page."""
    alerts = simulator.get_alerts()
    return render_template('alerts.html', alerts=alerts, page='alerts')


# ──────────────────────── API ENDPOINTS ────────────────────────

@app.route('/api/sensor-data')
def api_sensor_data():
    """Real-time sensor data API."""
    return jsonify({
        'soil': simulator.get_soil_data(),
        'weather': simulator.get_weather_data(),
        'crop': simulator.get_crop_health(),
        'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    })


@app.route('/api/historical-data')
def api_historical_data():
    """Historical sensor data for charts."""
    hours = request.args.get('hours', 24, type=int)
    return jsonify(simulator.get_historical_data(hours=hours))


@app.route('/api/alerts')
def api_alerts():
    """Current alerts API."""
    return jsonify(simulator.get_alerts())


@app.route('/api/field-zones')
def api_field_zones():
    """Field zone data API."""
    return jsonify(simulator.get_field_zones())


@app.route('/api/field-analysis')
def api_field_analysis():
    """Vegetation index analysis API."""
    return jsonify(analyzer.generate_field_analysis())


@app.route('/api/upload-image', methods=['POST'])
def upload_image():
    """Handle image upload for AI analysis."""
    if 'image' not in request.files:
        return jsonify({'error': 'No image uploaded'}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    # Save file
    filename = f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{file.filename}"
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)
    
    # Simulated AI analysis result (since models may not be downloaded)
    import random
    diseases = [
        ('Tomato Late Blight', 'Apply copper-based fungicide. Remove infected leaves. Ensure good air circulation.', 0.92),
        ('Healthy Plant', 'No disease detected. Continue regular maintenance.', 0.97),
        ('Corn Common Rust', 'Apply triazole fungicide. Monitor nearby plants for spread.', 0.88),
        ('Potato Early Blight', 'Apply chlorothalonil. Practice crop rotation. Remove plant debris.', 0.85),
        ('Apple Cedar Rust', 'Apply myclobutanil spray. Remove galls from nearby cedar trees.', 0.90),
        ('Grape Black Rot', 'Apply mancozeb fungicide. Prune and destroy infected parts.', 0.87),
        ('Rice Brown Spot', 'Apply propiconazole. Improve drainage. Use balanced fertilization.', 0.91),
        ('Wheat Stripe Rust', 'Apply tebuconazole. Use resistant varieties for next season.', 0.89),
    ]
    
    result = random.choice(diseases)
    
    return jsonify({
        'success': True,
        'image_url': f'/static/uploads/{filename}',
        'prediction': result[0],
        'recommendation': result[1],
        'confidence': result[2],
        'severity': random.choice(['Low', 'Medium', 'High']),
        'affected_area': f'{random.randint(5, 40)}%'
    })


@app.route('/api/pest-analyze', methods=['POST'])
def pest_analyze():
    """Handle pest image analysis."""
    if 'image' not in request.files:
        return jsonify({'error': 'No image uploaded'}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    filename = f"pest_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{file.filename}"
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)
    
    import random
    pests = [
        ('Aphids', 'Small sap-sucking insects', 'Apply neem oil or insecticidal soap. Introduce ladybugs as natural predators.', 'Medium'),
        ('Whitefly', 'Tiny white-winged insects', 'Use yellow sticky traps. Apply pyrethrin spray. Encourage parasitic wasps.', 'High'),
        ('Armyworm', 'Larvae that feed on crops', 'Apply Bt (Bacillus thuringiensis). Handpick if infestation is small. Use pheromone traps.', 'High'),
        ('Stem Borer', 'Larvae boring into stems', 'Remove and destroy infested stems. Apply carbofuran granules. Practice field sanitation.', 'Critical'),
        ('Leaf Miner', 'Larvae mining leaf tissue', 'Remove affected leaves. Apply spinosad. Use reflective mulch.', 'Low'),
        ('Thrips', 'Tiny slender insects', 'Apply imidacloprid. Use blue sticky traps. Maintain field hygiene.', 'Medium'),
    ]
    
    result = random.choice(pests)
    
    return jsonify({
        'success': True,
        'image_url': f'/static/uploads/{filename}',
        'pest_name': result[0],
        'description': result[1],
        'treatment': result[2],
        'severity': result[3],
        'confidence': round(random.uniform(0.82, 0.97), 2),
        'lifecycle_stage': random.choice(['Egg', 'Larva', 'Pupa', 'Adult']),
        'spread_risk': random.choice(['Low', 'Medium', 'High'])
    })


# ──────────────────────── TEMPLATE FILTERS ────────────────────────

@app.template_filter('datetime_now')
def datetime_now_filter(format_str='%Y-%m-%d %H:%M'):
    return datetime.now().strftime(format_str)


# ──────────────────────── MAIN ────────────────────────

if __name__ == '__main__':
    print("\n" + "="*60)
    print("  AgroVision AI - Smart Agriculture Platform")
    print("  Running at http://localhost:5000")
    print("="*60 + "\n")
    app.run(host='0.0.0.0', port=5000, debug=True)
