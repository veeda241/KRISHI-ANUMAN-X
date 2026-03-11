import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { translate } from '@vitalets/google-translate-api';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const translationsPath = path.join(__dirname, 'src', 'services', 'translations.js');

const crops = [
    "Rice", "Maize", "Chickpea", "Kidneybeans", "Pigeonpeas", "Mothbeans", 
    "Mungbean", "Blackgram", "Lentil", "Pomegranate", "Banana", "Mango", 
    "Grapes", "Watermelon", "Muskmelon", "Apple", "Orange", "Papaya", 
    "Coconut", "Cotton", "Jute", "Coffee", "Wheat", "Sugarcane"
];

async function run() {
    let content = fs.readFileSync(translationsPath, 'utf8');
    const startIdx = content.indexOf('const translations = {');
    const endIdx = content.indexOf('}\n\n/**', startIdx);
    const matchStr = content.substring(startIdx + 21, endIdx + 1);
    
    let obj;
    eval('obj = ' + matchStr);

    // Ensure English has them
    crops.forEach(c => {
        if (!obj.en[c]) {
            obj.en[c] = c;
        }
    });

    const languages = ['ta', 'hi', 'kn', 'te', 'bn', 'ml', 'mr'];

    for (const lang of languages) {
        if (!obj[lang]) obj[lang] = {};
        console.log(`Processing ${lang} crops...`);
        for (const crop of crops) {
            if (!obj[lang][crop]) {
                try {
                    const res = await translate(crop, { to: lang });
                    obj[lang][crop] = res.text;
                    process.stdout.write('.');
                    await new Promise(r => setTimeout(r, 1000));
                } catch (e) {
                    console.log(`Error: ${e.message}`);
                    await new Promise(r => setTimeout(r, 5000));
                }
            }
        }
        console.log(`\nDone ${lang}`);
        
        const newTransStr = JSON.stringify(obj, null, 2);
        const updatedContent = content.substring(0, startIdx + 21) + newTransStr + content.substring(endIdx + 1);
        fs.writeFileSync(translationsPath, updatedContent, 'utf8');
        content = updatedContent;
    }
}

run();
