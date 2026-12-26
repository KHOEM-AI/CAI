# ផ្ទាំងផ្កាយរណប (Satellite view)

ក្នុងផ្ទាំង GPS ចុច **🛰 ផ្កាយរណប** ដើម្បីមើលរូបថតពីលើ ហើយចុច **🗺 ផែនទី** ដើម្បីត្រឡប់វិញ។
ត្រូវមានទីតាំងជាមុន។ រូបមិនមែនជារូបផ្ទាល់ទេ ហើយត្រូវការអ៊ីនធឺណិត។

## អ្វីដែលឃើញ
- ចំណុចខៀវបង្ហាញទីតាំង។ ផែនទីរំកិលតាម ពេលទីតាំងប្ដូរលើស ៣០ ម៉ែត្រ។
- ឈ្មោះផ្លូវ (ខ្មែរ បើមាន) បង្ហាញពេល zoom ចាប់ពី ១៦ ឡើង យ៉ាងច្រើន ២៥ ឈ្មោះ។ យកពីទិន្នន័យក្នុង `roads/` ដូច្នេះកន្លែងគ្មានទិន្នន័យ គ្មានឈ្មោះ។
- ប៊ូតុងទំហំផែនទីប្ដូរទំហំ រួមទាំងពាក់កណ្ដាលអេក្រង់ និងពេញអេក្រង់។

## API key
1. ចុះឈ្មោះនៅ https://location.arcgis.com/sign-up/
2. បង្កើត API key ដែលមានសិទ្ធិ Basemaps (រួមទាំង static basemap tiles)
3. ដាក់ព្រំ referrer ទៅដែនរបស់គេហទំព័រ និងកំណត់ថ្ងៃផុតកំណត់
4. ចុច **🛰 ផ្កាយរណប** ហើយបិទភ្ជាប់ key

ចុច **ប្ដូរ API key** (បង្ហាញតែពេលបើកផ្កាយរណប) ដើម្បីដាក់ key ថ្មី។

Key រក្សាទុកក្នុង browser នៃឧបករណ៍នោះប៉ុណ្ណោះ។ កុំដាក់ key ក្នុងកូដ ឬ Git។
អ្នកប្រើម្នាក់ៗត្រូវបញ្ចូល key ដោយខ្លួនឯង។ មុនបើកជាសាធារណៈ ត្រូវសម្រេចថាប្រើ key របស់អ្នកណា។
ពិនិត្យលក្ខខណ្ឌ និងកម្រិតប្រើប្រាស់របស់ Esri ជាពិសេសបើប្រើរកប្រាក់។

## បើរូបមិនចេញ
ប៊ូតុងនឹងសរសេរថា «រូបមិនចេញ»។ ពិនិត្យអ៊ីនធឺណិត ថា key នៅមានសុពលភាព និង referrer ត្រូវនឹងអាសយដ្ឋានដែលកំពុងប្រើ (ឧ. localhost, GitHub Pages ឬ tunnel)។

## English
Satellite view in the GPS tab (Esri World Imagery). Needs a location first, internet, and an
ArcGIS Location Platform API key, entered in the app and kept in that browser's localStorage.
Never commit it. A blue dot follows the location (recentres after moves over 30 m). Road names
come from local data in `roads/` (not from Esri), Khmer names preferred, shown from zoom 16,
up to 25 at a time. If no imagery appears, check the connection, the key and its referrer limits.
