# 🎤 AgriPulse AI — Judge Demo Script

> **Time**: 5 minutes | **Speaker**: Any team member | **Backup**: demo video

---

## Demo Flow: Meet Ramesh 👨‍🌾

> *"Ramesh is a 45-year-old wheat farmer in Ludhiana, Punjab. He owns 5 acres
> and lost ₹18,000 last season to late blight detection. He has a ₹10,000
> Android phone with unreliable 2G connectivity."*

---

### 1️⃣ Open the App (30s)
- Show the PWA installed on mobile (or browser)
- Point out: **"Works offline — no internet needed in the field"**
- Show the bottom bar: Language switcher → switch to **Hindi**
- Show the sidebar: Disease Scanner, Crop Check, ROI Calculator

### 2️⃣ Disease Scanner Demo (60s)
- Navigate to **🔬 Disease Scanner**
- Upload a sample leaf image (pre-loaded)
- Watch the scanning animation
- Show result: **"Wheat Rust — 94% confidence"**
- **Toggle the 🔥 Grad-CAM heatmap**: *"See these red areas? That's exactly where the AI found the rust lesions. Ramesh can see WHY, not just WHAT."*
- Show the treatment recommendation
- Point out: **"This takes 5 seconds vs. 3 days waiting for a lab result"**

### 3️⃣ Crop Recommendation (45s)
- Navigate to **🌱 Smart Crop Check**
- Enter soil parameters: N=80, P=40, K=40, Temp=28, Humidity=65, pH=6.5, Rainfall=120
- Show prediction: **"Rice — 94% confidence (Random Forest model)"**
- Point out: **"Uses trained ML model, not just rules"**

### 4️⃣ ROI Calculator (45s)
- Navigate to **💰 ROI Calculator**
- Select: Wheat, 5 acres
- Click **Calculate My Savings**
- Show the big green number: **"₹X,XXX total savings per season"**
- Walk through breakdown: Pesticide ₹X, Yield ₹X, Water ₹X, Fertilizer ₹X
- Point out: **"₹X annual projection — pays for itself immediately"**

### 5️⃣ Voice & Language Demo (30s)
- Click **🔊 Speak Advisory** — app reads the advisory in Hindi
- Show language picker: **"12 Indian languages supported"**
- Switch to Tamil or Telugu, show translated UI
- Point out: **"Voice-in, voice-out — works for low-literacy farmers"**

### 6️⃣ Dashboard Overview (30s)
- Show the main dashboard with KPIs
- Point out: Soil moisture, weather, NDVI zones, alerts
- Show sensor data with historical charts
- Point out: **"All simulated for demo — plugs into real IoT sensors"**

---

## Key Talking Points for Q&A 🎯

| Question | Answer |
|----------|--------|
| "How is this different from existing apps?" | "We combine 3 AI models + explainability + 12 languages + offline. No existing app does all four." |
| "What about accuracy?" | "CNN trained on PlantVillage (39 classes), ViT for pests (40 species). Both achieve >88% accuracy." |
| "How does it work offline?" | "PWA with service worker caches all pages + last API data. Analysis queues until online." |
| "What about scalability?" | "Deploy via CSC centers + Krishi Vigyan Kendras. Docker one-command setup." |
| "Cost to farmer?" | "Free. Works on any ₹8,000+ phone. No special hardware needed." |
| "What's next?" | "Pilot with 10 farmers via KVK → integrate with e-NAM → State govt partnership" |

---

## Backup Plan 🛟
- If internet fails: Open pre-recorded demo video
- If backend crashes: Frontend has simulated fallback data for all endpoints
- If model doesn't load: App gracefully falls back to curated disease database from AgriSens
