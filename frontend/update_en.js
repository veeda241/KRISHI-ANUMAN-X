import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const translationsPath = path.join(__dirname, 'src', 'services', 'translations.js');

let content = fs.readFileSync(translationsPath, 'utf8');

const startIdx = content.indexOf('const translations = {');
const endIdx = content.indexOf('}\n\n/**', startIdx);
const matchStr = content.substring(startIdx + 21, endIdx + 1);
let obj;
eval('obj = ' + matchStr);

const newEnglishKeys = {
    // Simulation / Alert Strings
    'Low Soil Moisture Alert': 'Low Soil Moisture Alert',
    'High Temperature Warning': 'High Temperature Warning',
    'Low Nitrogen Levels': 'Low Nitrogen Levels',
    'Vegetation Stress Detected': 'Vegetation Stress Detected',
    'High Wind Advisory': 'High Wind Advisory',
    'Crop Water Stress': 'Crop Water Stress',
    'Drone Survey Complete': 'Drone Survey Complete',
    'Irrigation Cycle Complete': 'Irrigation Cycle Complete',
    
    // Alert Messages
    'Immediate irrigation recommended for Zone A.': 'Immediate irrigation recommended for Zone A.',
    'Heat stress risk for crops.': 'Heat stress risk for crops.',
    'Soil nitrogen at': 'Soil nitrogen at',
    'mg/kg. Fertilization needed.': 'mg/kg. Fertilization needed.',
    'Possible disease or water stress.': 'Possible disease or water stress.',
    'Wind speed at': 'Wind speed at',
    'km/h. Spray application not recommended.': 'km/h. Spray application not recommended.',
    'Water stress index at': 'Water stress index at',
    'Crops are under water deficit.': 'Crops are under water deficit.',
    'Multispectral imaging of Field B completed. New NDVI map available.': 'Multispectral imaging of Field B completed. New NDVI map available.',
    'Zone C irrigation completed. 450L water used, 30% below allocation.': 'Zone C irrigation completed. 450L water used, 30% below allocation.',
    
    // Actions
    'Activate drip irrigation system': 'Activate drip irrigation system',
    'Increase irrigation frequency, apply mulch': 'Increase irrigation frequency, apply mulch',
    'Apply nitrogen-rich fertilizer to affected zones': 'Apply nitrogen-rich fertilizer to affected zones',
    'Inspect field manually, consider drone survey': 'Inspect field manually, consider drone survey',
    'Postpone spraying operations': 'Postpone spraying operations',
    'Schedule supplementary irrigation': 'Schedule supplementary irrigation',
    'Review field analysis dashboard': 'Review field analysis dashboard',
    'No action needed': 'No action needed',
    
    // Field Map / Zones
    'Zone A - Rice Paddy': 'Zone A - Rice Paddy',
    'Zone B - Wheat Field': 'Zone B - Wheat Field',
    'Zone C - Vegetable Garden': 'Zone C - Vegetable Garden',
    'Zone D - Fruit Orchard': 'Zone D - Fruit Orchard',
    'Zone E - Sugarcane': 'Zone E - Sugarcane',
    'Zone F - Cotton Field': 'Zone F - Cotton Field',
    'Excellent': 'Excellent',
    'Good': 'Good',
    'Fair': 'Fair',
    'Critical': 'Critical',
    'Needs Attention': 'Needs Attention',
    
    // Next Actions
    'Irrigate in 6 hours': 'Irrigate in 6 hours',
    'Apply fertilizer tomorrow': 'Apply fertilizer tomorrow',
    'Spray pesticide - low priority': 'Spray pesticide - low priority',
    'Schedule soil test': 'Schedule soil test',
    
    // Disease Names (Fallback)
    'Apple Scab': 'Apple Scab',
    'Apple Cedar Rust': 'Apple Cedar Rust',
    'Corn Gray Leaf Spot': 'Corn Gray Leaf Spot',
    'Potato Early Blight': 'Potato Early Blight',
    'Tomato Late Blight': 'Tomato Late Blight',
    'Healthy Plant': 'Healthy Plant',
    
    // Pest Names (Fallback)
    'Aphids': 'Aphids',
    'Whitefly': 'Whitefly',
    'Armyworm': 'Armyworm',
    'Stem Borer': 'Stem Borer',
    'Leaf Miner': 'Leaf Miner',
    'Thrips': 'Thrips',
    
    // Crop Health Widget text
    'advisory_title': 'Farmer Advisory',
    'start_irrigation': 'Start Irrigation Now?',
    'apply_fertilizer': 'Apply Fertilizer?',
    'spray_pesticide': 'Spray Pesticide?',
    'yes_do_it': 'Yes, Do It',
    'remind_later': 'Remind Later',
    'ignore': 'Ignore',
    'field_dry': 'is dry',
    'field_wet': 'is waterlogged',
    'needs_nitrogen': 'needs nitrogen',
    'pest_risk': 'has pest risk',
    'frost_tonight': 'Frost tonight — cover your crops!',
    'heat_alert': 'Extreme heat — irrigate now!',
    'spray_window': 'Good spray window — apply now',
    'all_clear': 'All clear — no action needed',
    'settings': 'Settings',
    'language': 'Language',
    'voice': 'Voice Assistant',
    'offline_mode': 'Offline Mode',
    'last_synced': 'Last Synced',
    'seasonal': 'Seasonal Guide',
    'my_fields': 'My Fields',
    
    // Sidebar
    'dashboard': 'Dashboard',
    'disease_scanner': '🔬 Disease Scanner',
    'smart_crop_check': '🌱 Smart Crop Check',
    'crop_health': 'Crop Health',
    'pest_control': 'Pest Control',
    'sensors': 'Sensors',
    'yield_profit': 'Yield & Profit',
    'roi_calculator': '💰 ROI Calculator',
    'search_placeholder': 'Search fields, alerts, or data...',
    'farmer': 'Farmer',
    'premium_plan': 'Premium Plan',
    'add_new_field': 'Add New Field'
};

let modified = false;
for (const [k, v] of Object.entries(newEnglishKeys)) {
    if (!obj.en[k]) {
        obj.en[k] = v;
        modified = true;
    }
}

if (modified) {
    const newTransStr = JSON.stringify(obj, null, 2);
    content = content.substring(0, startIdx + 21) + newTransStr + content.substring(endIdx + 1);
    fs.writeFileSync(translationsPath, content, 'utf8');
    console.log("Updated en translations with simulation strings.");
} else {
    console.log("No new en translations to add.");
}
