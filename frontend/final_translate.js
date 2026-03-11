import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { translate } from '@vitalets/google-translate-api';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const translationsPath = path.join(__dirname, 'src', 'services', 'translations.js');

async function run() {
    console.log('Starting final translation pass...');
    let content = fs.readFileSync(translationsPath, 'utf8');
    const startIdx = content.indexOf('const translations = {');
    const endIdx = content.indexOf('}\n\n/**', startIdx);
    const matchStr = content.substring(startIdx + 21, endIdx + 1);
    
    let obj;
    eval('obj = ' + matchStr);

    const baseLang = 'en';
    const baseKeys = Object.keys(obj[baseLang]);
    const targetLangs = ['ta', 'hi', 'kn', 'te', 'bn', 'ml', 'mr', 'gu', 'pa'];

    for (const lang of targetLangs) {
        if (!obj[lang]) obj[lang] = {};
        const missingKeys = baseKeys.filter(k => !obj[lang][k]);
        
        if (missingKeys.length === 0) {
            console.log(`${lang} is already complete.`);
            continue;
        }

        console.log(`Translating ${missingKeys.length} keys to ${lang}...`);
        
        // Batching 10 keys at a time
        for (let i = 0; i < missingKeys.length; i += 10) {
            const batch = missingKeys.slice(i, i + 10);
            const sourceTexts = batch.map(k => obj[baseLang][k]);
            const combinedText = sourceTexts.join(' [SEP] ');

            try {
                const res = await translate(combinedText, { to: lang });
                const translatedTexts = res.text.split(/ \[SEP\] | \[sep\] |\[SEP\]/i);
                
                batch.forEach((key, index) => {
                    if (translatedTexts[index]) {
                        obj[lang][key] = translatedTexts[index].trim();
                    }
                });
                
                process.stdout.write('.');
                await new Promise(r => setTimeout(r, 4000)); // Be gentle
            } catch (err) {
                console.error(`\nError in batch for ${lang}:`, err.message);
                if (err.message.includes('Too Many Requests')) {
                    console.log('Rate limit hit. Saving and waiting 30s...');
                    save(obj);
                    await new Promise(r => setTimeout(r, 30000));
                }
            }
        }
        console.log(`\n${lang} updated.`);
        save(obj);
    }
    console.log('Final translation pass complete.');

    function save(o) {
        const newTransStr = JSON.stringify(o, null, 2);
        const updatedContent = content.substring(0, startIdx + 21) + newTransStr + content.substring(endIdx + 1);
        fs.writeFileSync(translationsPath, updatedContent, 'utf8');
        content = updatedContent; // Update local content ref
    }
}

run().catch(console.error);
