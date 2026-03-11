import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { translate } from '@vitalets/google-translate-api';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const translationsPath = path.join(__dirname, 'src', 'services', 'translations.js');

const vitals = [
    'Low Soil Moisture Alert',
    'High Temperature Warning',
    'Low Nitrogen Levels',
    'Vegetation Stress Detected',
    'High Wind Advisory',
    'Crop Water Stress',
    'Drone Survey Complete',
    'Irrigation Cycle Complete',
    'Immediate irrigation recommended for Zone A.',
    'Heat stress risk for crops.',
    'Soil nitrogen at',
    'mg/kg. Fertilization needed.',
    'Possible disease or water stress.',
    'Wind speed at',
    'km/h. Spray application not recommended.',
    'Water stress index at',
    'Crops are under water deficit.',
    'Multispectral imaging of Field B completed. New NDVI map available.',
    'Zone C irrigation completed. 450L water used, 30% below allocation.',
    'Activate drip irrigation system',
    'Increase irrigation frequency, apply mulch',
    'Apply nitrogen-rich fertilizer to affected zones',
    'Inspect field manually, consider drone survey',
    'Postpone spraying operations',
    'Schedule supplementary irrigation',
    'Review field analysis dashboard',
    'No action needed',
    'Zone A - Rice Paddy',
    'Zone B - Wheat Field',
    'Zone C - Vegetable Garden',
    'Zone D - Fruit Orchard',
    'Zone E - Sugarcane',
    'Zone F - Cotton Field',
    'Excellent',
    'Good',
    'Fair',
    'Critical',
    'Needs Attention',
    'Irrigate in 6 hours',
    'Apply fertilizer tomorrow',
    'Spray pesticide - low priority',
    'Schedule soil test',
    'Apple Scab',
    'Apple Cedar Rust',
    'Corn Gray Leaf Spot',
    'Potato Early Blight',
    'Tomato Late Blight',
    'Healthy Plant',
    'Aphids',
    'Whitefly',
    'Armyworm',
    'Stem Borer',
    'Leaf Miner',
    'Thrips'
];

async function run() {
    let content = fs.readFileSync(translationsPath, 'utf8');
    const startIdx = content.indexOf('const translations = {');
    const endIdx = content.indexOf('}\n\n/**', startIdx);
    const matchStr = content.substring(startIdx + 21, endIdx + 1);
    
    let obj;
    eval('obj = ' + matchStr);

    const languages = ['ta', 'hi', 'te', 'kn', 'bn', 'ml', 'gu', 'mr', 'pa'];

    for (const lang of languages) {
        if (!obj[lang]) obj[lang] = {};
        console.log(`Processing ${lang}...`);
        
        const missing = vitals.filter(v => !obj[lang][v]);
        if (missing.length === 0) continue;

        // Batch size of 10
        for (let i = 0; i < missing.length; i += 10) {
            const batch = missing.slice(i, i + 10);
            const textToTranslate = batch.join(' | ');
            
            try {
                const res = await translate(textToTranslate, { to: lang });
                const translated = res.text.split(' | ');
                
                batch.forEach((key, idx) => {
                    if (translated[idx]) {
                        obj[lang][key] = translated[idx].trim();
                    }
                });
                
                process.stdout.write('.');
                await new Promise(r => setTimeout(r, 3000)); // Longer delay for batch
            } catch (e) {
                console.log(`\nError in ${lang} batch: ${e.message}`);
                if (e.message.includes('Too Many Requests')) {
                    await new Promise(r => setTimeout(r, 10000));
                }
            }
        }
        
        console.log(`\nSaved ${lang}`);
        const newTransStr = JSON.stringify(obj, null, 2);
        const updatedContent = content.substring(0, startIdx + 21) + newTransStr + content.substring(endIdx + 1);
        fs.writeFileSync(translationsPath, updatedContent, 'utf8');
        content = updatedContent; // Update for next lang
    }
}

run();
