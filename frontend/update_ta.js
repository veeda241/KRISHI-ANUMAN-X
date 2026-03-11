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

const tamilUpdates = {
    'Low Soil Moisture Alert': 'குறைந்த மண் ஈரப்பதம் எச்சரிக்கை',
    'High Temperature Warning': 'அதிக வெப்பநிலை எச்சரிக்கை',
    'Low Nitrogen Levels': 'குறைந்த நைட்ரஜன் அளவு',
    'Vegetation Stress Detected': 'தாவர அழுத்தம் கண்டறியப்பட்டது',
    'High Wind Advisory': 'அதிவேக காற்று ஆலோசனை',
    'Crop Water Stress': 'பயிர் நீர் அழுத்தம்',
    'Drone Survey Complete': 'ட்ரோன் சர்வே முடிந்தது',
    'Irrigation Cycle Complete': 'பாசன சுழற்சி முடிந்தது',
    'Immediate irrigation recommended for Zone A.': 'மண்டலம் A-க்கு உடனடி பாசனம் பரிந்துரைக்கப்படுகிறது.',
    'Heat stress risk for crops.': 'பயிர்களுக்கு வெப்ப அழுத்த அபாயம்.',
    'Soil nitrogen at': 'மண் நைட்ரஜன் அளவு',
    'mg/kg. Fertilization needed.': 'mg/kg. உரம் தேவை.',
    'Possible disease or water stress.': 'சாத்தியமான நோய் அல்லது நீர் அழுத்தம்.',
    'Wind speed at': 'காற்றின் வேகம்',
    'km/h. Spray application not recommended.': 'km/h. தெளிப்பு பரிந்துரைக்கப்படவில்லை.',
    'Water stress index at': 'நீர் அழுத்த குறியீடு',
    'Crops are under water deficit.': 'பயிர்கள் நீர் பற்றாக்குறையில் உள்ளன.',
    'Multispectral imaging of Field B completed. New NDVI map available.': 'Field B-ன் மல்டிஸ்பெக்ட்ரல் மேப்பிங் முடிந்தது. புதிய NDVI மேப் கிடைக்கிறது.',
    'Zone C irrigation completed. 450L water used, 30% below allocation.': 'மண்டலம் C பாசனம் முடிந்தது. 450L நீர் பயன்படுத்தப்பட்டது.',
    'Activate drip irrigation system': 'சொட்டு நீர் பாசனத்தை செயல்படுத்தவும்',
    'Increase irrigation frequency, apply mulch': 'பாசன முறையை அதிகரிக்கவும், மூடாக்கு பயன்படுத்தவும்',
    'Apply nitrogen-rich fertilizer to affected zones': 'பாதிக்கப்பட்ட மண்டலங்களுக்கு நைட்ரஜன் உரம் இடவும்',
    'Inspect field manually, consider drone survey': 'வயலை நேரில் ஆய்வு செய்யவும், ட்ரோன் சர்வே செய்யவும்',
    'Postpone spraying operations': 'தெளிப்பு பணிகளை ஒத்திவைக்கவும்',
    'Schedule supplementary irrigation': 'கூடுதல் பாசனத்தை திட்டமிடுங்கள்',
    'Review field analysis dashboard': 'வயல் பகுப்பாய்வு டாஷ்போர்டை சரிபார்க்கவும்',
    'No action needed': 'நடவடிக்கை தேவையில்லை',
    'Zone A - Rice Paddy': 'மண்டலம் A - நெல் வயல்',
    'Zone B - Wheat Field': 'மண்டலம் B - கோதுமை வயல்',
    'Zone C - Vegetable Garden': 'மண்டலம் C - காய்கறி தோட்டம்',
    'Zone D - Fruit Orchard': 'மண்டலம் D - பழத்தோட்டம்',
    'Zone E - Sugarcane': 'மண்டலம் E - கரும்பு',
    'Zone F - Cotton Field': 'மண்டலம் F - பருத்தி வயல்',
    'Excellent': 'மிகச் சிறப்பு',
    'Good': 'நல்லது',
    'Fair': 'சுமார்',
    'Critical': 'மிக மோசம்',
    'Needs Attention': 'கவனம் தேவை',
    'Irrigate in 6 hours': '6 மணி நேரத்தில் பாசனம் செய்யவும்',
    'Apply fertilizer tomorrow': 'நாளை உரம் இடவும்',
    'Spray pesticide - low priority': 'பூச்சிக்கொல்லி தெளிக்கவும் - குறைந்த முன்னுரிமை',
    'Schedule soil test': 'மண் பரிசோதனை திட்டமிடுங்கள்',
    'Apple Scab': 'ஆப்பிள் ஸ்கேப்',
    'Apple Cedar Rust': 'ஆப்பிள் சிடார் துரு',
    'Corn Gray Leaf Spot': 'சோள இலை புள்ளி',
    'Potato Early Blight': 'உருளைக்கிழங்கு கருகல்',
    'Tomato Late Blight': 'தக்காளி கருகல்',
    'Healthy Plant': 'ஆரோக்கியமான தாவரம்',
    'Aphids': 'அசுவினி',
    'Whitefly': 'வெள்ளை ஈ',
    'Armyworm': 'இராணுவப் புழு',
    'Stem Borer': 'தண்டு துளைப்பான்',
    'Leaf Miner': 'இலை சுரங்கப்பாதை புழு',
    'Thrips': 'இலை பேன்'
};

if (!obj.ta) obj.ta = {};
for (const [k, v] of Object.entries(tamilUpdates)) {
    obj.ta[k] = v;
}

const newTransStr = JSON.stringify(obj, null, 2);
content = content.substring(0, startIdx + 21) + newTransStr + content.substring(endIdx + 1);
fs.writeFileSync(translationsPath, content, 'utf8');
console.log("Updated ta translations with simulation strings.");
