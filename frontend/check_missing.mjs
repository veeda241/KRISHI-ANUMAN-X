import translations from './src/services/translations.js';
const base = Object.keys(translations.en);
const langs = ['ta', 'hi', 'kn', 'te', 'bn', 'ml', 'mr', 'pa'];
langs.forEach(l => {
    if (!translations[l]) {
        console.log(`${l}: Language block missing`);
        return;
    }
    const missing = base.filter(k => !translations[l][k]);
    console.log(`${l}: ${missing.length} missing`);
    if (missing.length > 0 && missing.length <= 50) {
        console.log(missing);
    } else if (missing.length > 50) {
        console.log('Too many to list');
    }
});
