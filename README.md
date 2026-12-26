# CAI · KHOEM-AI · Vision · Count · Locate

ស្កេនរូបថត រាប់វត្ថុ និងកត់ទីតាំង GPS (Camera, Gallery, Bulk, 360°)។ ការរាប់ដំណើរការក្នុង browser។ រូបថតមិនចាកចេញពីទូរស័ព្ទទេ លុះត្រាតែអ្នកយល់ព្រមផ្ញើទៅ AI ខាងក្រៅ។

**បើកប្រើ៖** https://khoem-ai.github.io/CAI/cai-scan.html

## ដំឡើងលើទូរស័ព្ទ

បើកលីងក្នុង Chrome → ⋮ → **Add to Home screen** ឬ **Install app**។
មុខងារចែករំលែកទីតាំង ត្រូវការ server កំពុងរត់ (ដាក់ Server URL ក្នុង app)។

## ភាសា (ប៊ូតុង 🌐)

ខ្មែរ · English · 中文 · Français · 日本語 · Tiếng Việt · ไทย · ລາວ · မြန်မာ · 한국어
អត្ថបទខ្លះអាចមិនទាន់បកប្រែ។ ឈ្មោះផ្លូវលើផែនទីរក្សាដូចដើម។

## ចាប់ផ្តើម (Termux)

```bash
./ai.sh run          # ដំណើរការឯករាជ្យ → http://127.0.0.1:5180/
./ai.sh restart      # បើក server ឡើងវិញ
./ai.sh sync         # ចម្លង cai-scan.html ទៅ AI/public/cai/ (ប្រើក្នុង AI UI)
./ai.sh tunnel       # ទូរស័ព្ទពីរគ្រឿង (pkg install cloudflared)
./ai.sh tunnel-ki    # tunnel សម្រាប់ KI server
npm test             # test ទាំងអស់ · npm run check = ពិនិត្យ syntax
```

លីង `trycloudflare.com` ប្ដូររាល់ពេលបើក tunnel ថ្មី។ អាសយដ្ឋានអចិន្ត្រៃយ៍ត្រូវការ domain ផ្ទាល់ខ្លួន។

## រាប់វត្ថុ ៣ របៀប

| របៀប | សមស្រប | របៀបប្រើ |
|---|---|---|
| AI ស្វ័យប្រវត្តិ (COCO-SSD) | មនុស្ស រថយន្ត សត្វ ឧបករណ៍ទូទៅ ~80 ប្រភេទ | ស្កេនធម្មតា |
| 🎯 ▢ រូបរាង | វត្ថុដូចគ្នា៖ សរសៃដែក បំពង់ ប្រអប់ ឥដ្ឋ | ក្រោយស្កេន → "🎯 រាប់អ្វីក៏បាន" → គូសប្រអប់តឹងលើវត្ថុ ១ |
| 🎯 🎨 ពណ៌ | ថ្ម គ្រួស ផ្លែ ផ្កា ស្លឹក (រាងមិនដូចគ្នា ពណ៌ដូចគ្នា ជាប់គ្នាបាន) | ដូចខាងលើ ហើយជ្រើស "🎨 ពណ៌" |

ក្នុង 🎯 ចុចលើវង់ = លុប · ចុចកន្លែងទទេ = បន្ថែម · រំកិលរបារដើម្បីកែ · "បន្ថែមទៅលទ្ធផល" ដាក់ចូល Result/CSV/JSON។
ដែនកំណត់៖ ខ្សាច់/គ្រាប់ល្អិតរាប់មិនបាន · វត្ថុវិលខ្លាំងអាចខ្វះ · ត្រូវពិនិត្យលទ្ធផលដោយភ្នែកជានិច្ច (docs/CHECKLIST.md)។

## ចែករំលែកទីតាំង / តាមដានឧបករណ៍

`share-server.mjs` (:5181) · ដាក់ Google Client ID ក្នុង `~/.cai-google-client-id` ហើយ `./ai.sh restart`។ ព័ត៌មានលម្អិត៖ docs/SHARING.md។
ទីតាំងអ្នកដទៃបង្ហាញបានតែពេលគេយល់ព្រម។

## ឯកសារក្នុង repo

កូដ app ទាំងអស់ស្ថិតក្នុង `src/`។

| ឯកសារ | តួនាទី |
|---|---|
| `cai-scan.html` | កម្មវិធីចម្បង (មិនត្រូវ build) · `index.html` គ្រាន់តែបញ្ជូនបន្ត |
| `i18n.js` | ការបកប្រែ ១០ ភាសា |
| `manifest.webmanifest`, `sw.js`, `pwa.js` | ដំឡើងជា app លើទូរស័ព្ទ |
| `share-server.mjs`, `serve.py`, `ai.sh` | server ចែករំលែក · server ឯករាជ្យ · ពាក្យបញ្ជា |
| `CAIHome.tsx`, `cai_registry.mjs` | ទំព័រ Home សម្រាប់ AI UI · តំណភ្ជាប់ `#cam #r360 #gps #share #hist #res #set` |
| `extras/cai_core.cpp` | NMS + Haversine (សាកល្បងលើ C++) |
| `test/` | test ទាំងអស់ |
| `docs/` | SHARING · CHECKLIST · PRIVACY · TERMS · LINK-PROTECTION · LINK-SAFETY (ព្រាង ត្រូវបំពេញ `[...]` មុនបើកសាធារណៈ) |

## Android (APK)

ដោនឡូតពី [Releases](https://github.com/KHOEM-AI/CAI/releases)។ សង់ដោយ `.github/workflows/apk.yml` ពីថត `android/`។

## ថត និង file ផ្សេងទៀត

| ឈ្មោះ | តួនាទី |
|---|---|
| `.github/workflows/pages.yml` | ផ្សាយ app ទៅ GitHub Pages |
| `geo/`, `geo-lookup.js`, `geo-sat.js`, `geo-server.mjs`, `geo.mjs` | ឈ្មោះទីកន្លែង និងទីតាំង |
| `roads/`, `geo-roads.js` | ទិន្នន័យ និងបញ្ជីផ្លូវជិតខាង |
| `photo-*.js`, `tess/` | ទីតាំងពីរូបថត និងអានអក្សរក្នុងរូប |
| `phone-track.js`, `ki-location.js`, `monitor.html` | តាមដានដោយការយល់ព្រម · ផ្ញើទីតាំងទៅ KI · កំណត់ត្រាសកម្មភាព |
| `cai-find.js`, `coord-link.js` | ស្វែងរក · ចុចកូអរដោនេបើកផែនទី |
| `vendor/` | library ដែលរក្សាក្នុង repo |
| `scripts/`, `tools/`, `cai-backup.sh` | script ជំនួយ និងបម្រុងទុក |
