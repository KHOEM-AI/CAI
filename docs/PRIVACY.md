# CAI · គោលការណ៍ឯកជនភាព (Privacy Policy)

> ⚠️ ពាក្យគំរូដែលសរសេរតាមអ្វីដែលកូដធ្វើពិតប្រាកដ · មិនមែនជាដំបូន្មានផ្លូវច្បាប់ទេ។
> មុនបើកសាធារណៈ សូមបំពេញ `[...]` ហើយឱ្យអ្នកច្បាប់ពិនិត្យ។ ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ៖ 2026-12-18

**អ្នកដំណើរការ (Operator)**៖ [ឈ្មោះ] · **ទំនាក់ទំនង**៖ [អ៊ីមែល]

## 1. អ្វីដែលដំណើរការលើឧបករណ៍អ្នកតែប៉ុណ្ណោះ
- **រូបថត** មិនត្រូវបានផ្ញើទៅ server ទេ។ ការរាប់វត្ថុ និងការអាន GPS ពីរូប (EXIF) ធ្វើក្នុង browser របស់អ្នក។
- ប្រវត្តិស្កេនក្នុងទូរស័ព្ទ (រក្សា 30 ធាតុ) ហើយ **GPS ក្នុងប្រវត្តិ/Export បិទជាលំនាំដើម**។
- ទីតាំងរបស់អ្នកមើលតំណចែករំលែក (Share Link) នៅលើឧបករណ៍គេតែប៉ុណ្ណោះ មិនផ្ញើទៅនរណាទេ។

## 2. អ្វីដែល server (`share-server.mjs`) រក្សា (តែពេលអ្នកប្រើផ្ទាំង 👥 Share)
| ទិន្នន័យ | រយៈពេលរក្សា |
|---|---|
| អ៊ីមែល និងឈ្មោះពី Google (សម្រាប់ចូល) · session (រក្សាតែ hash) | 30 ថ្ងៃ · ≤ 10 session ក្នុងមួយគណនី |
| ការចែករំលែក (អ៊ីមែល ២, រយៈពេល, ស្ថានភាព) | សំណើរង់ចាំ 24 ម៉ោង · ចប់ហើយលុប 7 ថ្ងៃក្រោយ |
| ទីតាំងចុងក្រោយ **១ ចំណុច** | លុបពេលបិទ ឬផុតម៉ោង |
| តំណចែករំលែក (រក្សាតែ hash នៃ token, ស្លាក, ម៉ោងផុត) | ផុតហើយលុប 7 ថ្ងៃក្រោយ |
| ប្រវត្តិទីតាំង (**បើកដោយអ្នកប្រើខ្លួនឯងតែប៉ុណ្ណោះ**) | 1–90 ថ្ងៃតាមជម្រើស · ≤ 2000 ចំណុច |
| កំណត់ត្រាស្កេន (ពេលវេលា, ចំនួនវត្ថុ, GPS បើមាន, ប្រទេស, ទីក្រុង, ប្រភព) | រហូតដល់អ្នកលុប |
| ឧបករណ៍ដែលតាមដាន (ឈ្មោះ, ប្រភេទ, ទីតាំងចុងក្រោយ) · key (hash) · បញ្ជីទប់ស្កាត់ | រហូតដល់អ្នកលុប |

**មិនរក្សា**៖ password (មិនមាន) · Google token (ផ្ទៀងផ្ទាត់ហើយបោះចោល) · រូបថត។
ទិន្នន័យទាំងអស់នៅក្នុងឯកសារមួយ `~/.cai-share.json` (សិទ្ធិ 600) លើម៉ាស៊ីនរបស់អ្នកដំណើរការ។
មិនលក់ មិនចែកទិន្នន័យទៅអ្នកផ្សព្វផ្សាយ។

## 3. សេវាភាគីទីបី
| សេវា | ពេលណា | អ្វីត្រូវបានផ្ញើ |
|---|---|---|
| Google Sign-In | ចូលផ្ទាំង Share | ការចូលគណនីរបស់អ្នកតាម Google |
| cdn.jsdelivr.net | ស្កេនរូបលើកដំបូង | ការទាញ TensorFlow.js / coco-ssd (IP របស់អ្នកអាចត្រូវបានឃើញ) |
| OpenStreetMap | បើកផែនទី | កូអរដោនេដែលបង្ហាញ |
| Esri (ArcGIS) | **តែពេលអ្នកបើកផ្ទាំងផ្កាយរណប** | តំបន់ផែនទីដែលបង្ហាញ, API key, IP |
| Nominatim (OSM) | **តែពេលអ្នកចុចប៊ូតុង** រកឈ្មោះទីកន្លែង | កូអរដោនេ |
| Cloudflare Tunnel | តែបើអ្នកដំណើរការប្រើ `ai.sh tunnel` | ចរាចរណ៍ទៅ server |

## 4. សិទ្ធិរបស់អ្នក
ក្នុង app អ្នកអាច៖ បញ្ឈប់ការចែករំលែក · លុបតំណ · លុបប្រវត្តិទីតាំង · លុបកំណត់ត្រាស្កេន · លុបឧបករណ៍ · ទប់ស្កាត់អ្នកដទៃ។
សម្រាប់ការលុប ឬចម្លងទិន្នន័យទាំងគណនី សូមទាក់ទង៖ [អ៊ីមែល]។

## 5. ដែនកំណត់ត្រង់ៗ
- ទំព័រ web ផ្ញើទីតាំងបានតែពេល app បើក (គ្មានការតាមដានក្នុងផ្ទៃខាងក្រោយ)។
- ទិន្នន័យមិនត្រូវបានអ៊ីនគ្រីបក្នុងឯកសារ · អ្នកដែលចូលដល់ម៉ាស៊ីន server អាចអានបាន។
- សេវានេះមិនសម្រាប់កុមារ និងមិនសម្រាប់ស្ថានភាពសង្គ្រោះបន្ទាន់។

---

# CAI · Privacy Policy (English)

> ⚠️ A draft that describes what the code actually does. Not legal advice. Fill in `[...]` and have a lawyer review it before public launch. Last updated: 2026-12-18

**Operator:** [name] · **Contact:** [email]

**On your device only.** Photos are never sent to the server. Object counting and EXIF GPS reading run in your browser. Local scan history keeps 30 items; saving/exporting GPS is off by default. A share-link viewer's own location stays on their device.

**Stored by the server (only if you use the Share tab):** Google email and name, sessions (hashed, 30 days, max 10 per account), shares (pending 24 h; ended ones deleted after 7 days), **one** last location (deleted when sharing stops or expires), share links (hashed token; deleted 7 days after expiry), location history (**opt-in only**, 1–90 days, max 2000 points), scan records (time, count, GPS if any, country, city, source; kept until you delete them), tracked devices, hashed device keys and block list (kept until you delete them). **Not stored:** passwords, Google tokens, photos. Everything lives in one file, `~/.cai-share.json` (mode 600), on the operator's machine. Data is not sold or shared with advertisers.

**Third parties:** Google Sign-In (Share tab), cdn.jsdelivr.net (model download on first scan), OpenStreetMap (maps), Nominatim (place name, **only when you press the button**; sends coordinates), Cloudflare Tunnel (only if the operator uses `ai.sh tunnel`).

**Your controls:** stop sharing, delete links, clear history, clear scans, remove devices, block users. For whole-account export or deletion contact [email].

**Limits:** no background tracking (the page must be open); the data file is not encrypted at rest; not for children; not for emergencies.


## Device location sent to KI (optional)
The GPS view has a button "Send device location to KI". Only when you press it, the app reads your device location (lat, lng, accuracy, time) and sends it to your own KI server (POST /v1/location) under a random device id stored in this browser. Nothing is sent automatically. Delete with DELETE /v1/location/<deviceId>.


### Optional repeat (every 1/5/10/15 min)
If you press "Start automatic sending", the page sends your device location to your KI server on that interval, only while this page stays open and the screen is on (the screen is kept awake). You must press Start every time; it never starts by itself and stops after 3 failures in a row or when you press Stop.
