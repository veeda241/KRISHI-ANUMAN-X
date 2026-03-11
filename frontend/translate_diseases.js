import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { translate } from '@vitalets/google-translate-api';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const translationsPath = path.join(__dirname, 'src', 'services', 'translations.js');

const disease_classes = [
    'Apple — Apple scab', 'Apple — Black rot', 'Apple — Cedar apple rust', 'Apple — healthy',
    'Background without leaves', 'Blueberry — healthy', 'Cherry — Powdery mildew', 'Cherry — healthy',
    'Corn — Cercospora leaf spot Gray leaf spot', 'Corn — Common rust', 'Corn — Northern Leaf Blight', 'Corn — healthy',
    'Grape — Black rot', 'Grape — Esca (Black Measles)', 'Grape — Leaf blight (Isariopsis Leaf Spot)', 'Grape — healthy',
    'Orange — Haunglongbing (Citrus greening)', 'Peach — Bacterial spot', 'Peach — healthy',
    'Pepper, bell — Bacterial spot', 'Pepper, bell — healthy', 'Potato — Early blight', 'Potato — Late blight',
    'Potato — healthy', 'Raspberry — healthy', 'Soybean — healthy', 'Squash — Powdery mildew',
    'Strawberry — Leaf scorch', 'Strawberry — healthy', 'Tomato — Bacterial spot', 'Tomato — Early blight',
    'Tomato — Late blight', 'Tomato — Leaf Mold', 'Tomato — Septoria leaf spot', 
    'Tomato — Spider mites Two-spotted spider mite', 'Tomato — Target Spot', 
    'Tomato — Tomato Yellow Leaf Curl Virus', 'Tomato — Tomato mosaic virus', 'Tomato — healthy'
];

async function run() {
    let content = fs.readFileSync(translationsPath, 'utf8');
    const startIdx = content.indexOf('const translations = {');
    const endIdx = content.indexOf('}\n\n/**', startIdx);
    const matchStr = content.substring(startIdx + 21, endIdx + 1);
    
    let obj;
    eval('obj = ' + matchStr);

    // Ensure English has them
    disease_classes.forEach(c => {
        if (!obj.en[c]) {
            obj.en[c] = c;
        }
    });

    const languages = ['ta', 'hi', 'kn'];

    for (const lang of languages) {
        if (!obj[lang]) obj[lang] = {};
        console.log(`Processing ${lang} disease classes...`);
        for (const d of disease_classes) {
            if (!obj[lang][d]) {
                try {
                    const res = await translate(d, { to: lang });
                    obj[lang][d] = res.text;
                    process.stdout.write('.');
                    await new Promise(r => setTimeout(r, 1000));
                } catch (e) {
                    process.stdout.write('x');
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
