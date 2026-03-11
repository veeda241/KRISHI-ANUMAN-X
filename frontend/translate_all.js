import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { translate } from '@vitalets/google-translate-api';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const translationsPath = path.join(__dirname, 'src', 'services', 'translations.js');
console.log('Reading:', translationsPath);

let content = fs.readFileSync(translationsPath, 'utf8');

const parseTranslations = () => {
  const startIdx = content.indexOf('const translations = {');
  const endIdx = content.indexOf('}\n\n/**', startIdx);
  if (startIdx === -1 || endIdx === -1) {
    console.error("Could not find start or end index");
    return null;
  }
  const matchStr = content.substring(startIdx + 21, endIdx + 1);
  let obj;
  try {
    eval('obj = ' + matchStr);
  } catch(e) {
    console.error("Eval failed", e);
    return null;
  }
  return { obj, matchStr, startIdx: startIdx + 21, endIdx: endIdx + 1 };
};

const save = (transObj, startIdx, endIdx) => {
    const newTransStr = JSON.stringify(transObj, null, 2);
    const updatedContent = content.substring(0, startIdx) + newTransStr + content.substring(endIdx);
    fs.writeFileSync(translationsPath, updatedContent, 'utf8');
};

const run = async () => {
    let parsed = parseTranslations();
    if (!parsed) return;
    const { obj: transObj, matchStr, startIdx, endIdx } = parsed;

    const baseLang = 'en';
    const baseKeys = Object.keys(transObj[baseLang]);
    // MANUALLY PUT 'ta' FIRST or ONLY TA
    const targetLangs = ['ta', 'hi', 'te', 'mr', 'bn', 'gu', 'kn', 'ml', 'pa', 'or', 'as'];

    console.log(`Found ${baseKeys.length} keys to process`);

    for (const lang of targetLangs) {
        if (!transObj[lang]) transObj[lang] = {};
        const missingKeys = baseKeys.filter(k => !transObj[lang][k]);
        if (missingKeys.length === 0) continue;

        console.log(`Processing ${lang}... (${missingKeys.length} left)`);

        for (let i = 0; i < missingKeys.length; i++) {
            const key = missingKeys[i];
            const textToTranslate = transObj[baseLang][key];

            try {
                const res = await translate(textToTranslate, { to: lang });
                transObj[lang][key] = res.text;
                process.stdout.write('.');
                await new Promise(r => setTimeout(r, 2000)); // Even longer delay
            } catch (err) {
                if (err.message.includes('Too Many Requests')) {
                    console.log(`\n! Rate limit for ${lang}. Saving.`);
                    save(transObj, startIdx, endIdx);
                    return;
                }
                console.error(`\nError ${key} -> ${lang}:`, err.message);
            }
        }
        console.log(`\n✓ ${lang} done.`);
        save(transObj, startIdx, endIdx);
    }
    console.log('All done.');
};

run().catch(console.error);
