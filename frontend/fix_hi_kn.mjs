import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const translationsPath = path.join(__dirname, 'src', 'services', 'translations.js');

const hindi_additions = {
    "advisory_title": "किसान सलाह",
    "start_irrigation": "अभी सिंचाई शुरू करें?",
    "apply_fertilizer": "उर्वरक डालें?",
    "spray_pesticide": "कीटनाशक छिड़कें?",
    "yes_do_it": "हाँ, करो",
    "remind_later": "बाद में याद दिलाना",
    "ignore": "नजरअंदाज करें",
    "field_dry": "नमी की कमी",
    "field_wet": "अधिक पानी",
    "needs_nitrogen": "नाइट्रोजन की आवश्यकता",
    "pest_risk": "कीट का खतरा",
    "frost_tonight": "आज रात पाला — फसल ढंकें!",
    "heat_alert": "गर्मी की चेतावनी — अभी सिंचाई करें!",
    "spray_window": "छिड़काव का सही समय — अभी छिड़कें",
    "all_clear": "सब ठीक है — कोई कार्रवाई आवश्यक नहीं",
    "voice": "आवाज सहायक",
    "offline_mode": "ऑफ़लाइन मोड",
    "last_synced": "पिछला समन्वयन",
    "seasonal": "मौसमी मार्गदर्शिका",
    "my_fields": "मेरे खेत"
};

const kannada_additions = {
    "advisory_title": "ರೈತ ಸಲಹೆ",
    "start_irrigation": "ಈಗ ನೀರಾವರಿ ಪ್ರಾರಂಭಿಸಲಿ?",
    "apply_fertilizer": "ಗೊಬ್ಬರ ಹಾಕಬೇಕೆ?",
    "spray_pesticide": "ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಬೇಕೆ?",
    "yes_do_it": "ಹೌದು, ಮಾಡು",
    "remind_later": "ನಂತರ ನೆನಪಿಸು",
    "ignore": "ನಿರ್ಲಕ್ಷಿಸಿ",
    "field_dry": "ತೇವಾಂಶ ಕಡಿಮೆ",
    "field_wet": "ಹೆಚ್ಚು ನೀರು",
    "needs_nitrogen": "ಸಾರಜನಕದ ಅಗತ್ಯವಿದೆ",
    "pest_risk": "ಕೀಟಗಳ ಬಾಧೆಯ ಅಪಾಯ",
    "frost_tonight": "ಇಂದು ರಾತ್ರಿ ಹಿಮ — ಬೆಳೆಗಳನ್ನು ಮುಚ್ಚಿ!",
    "heat_alert": "ಶಾಖದ ಎಚ್ಚರಿಕೆ — ಈಗಲೇ ನೀರಾವರಿ ಮಾಡಿ!",
    "spray_window": "ಸಿಂಪಡಿಸಲು ಉತ್ತಮ ಸಮಯ — ಈಗ ಸಿಂಪಡಿಸಿ",
    "all_clear": "ಎಲ್ಲವೂ ಸರಿಯಾಗಿದೆ — ಯಾವುದೇ ಕ್ರಮದ ಅಗತ್ಯವಿಲ್ಲ",
    "voice": "ಧ್ವನಿ ಸಹಾಯಕ",
    "offline_mode": "ಆಫ್‌ಲೈನ್ ಮೋಡ್",
    "last_synced": "ಕೊನೆಯದಾಗಿ ಸಿಂಕ್ ಮಾಡಲಾಗಿದೆ",
    "seasonal": "ಬೆಳೆ ಮಾರ್ಗದರ್ಶಿ",
    "my_fields": "ನನ್ನ ಹೊಲಗಳು"
};

async function run() {
    let content = fs.readFileSync(translationsPath, 'utf8');
    const startIdx = content.indexOf('const translations = {');
    const endIdx = content.indexOf('}\n\n/**', startIdx);
    const matchStr = content.substring(startIdx + 21, endIdx + 1);
    
    let obj;
    eval('obj = ' + matchStr);

    if (!obj.hi) obj.hi = {};
    if (!obj.kn) obj.kn = {};

    Object.assign(obj.hi, hindi_additions);
    Object.assign(obj.kn, kannada_additions);

    const newTransStr = JSON.stringify(obj, null, 2);
    const updatedContent = content.substring(0, startIdx + 21) + newTransStr + content.substring(endIdx + 1);
    fs.writeFileSync(translationsPath, updatedContent, 'utf8');
}

run();
