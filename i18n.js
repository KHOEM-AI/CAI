// KHOEM-AI UI language: km (default, original text) / en / zh / fr. Original Khmer stays in the page as fallback.
(() => {
  if (window.__i18n) return;
  const L = ["km", "en", "zh", "fr", "ja", "vi", "th"], NAME = { km: "ខ្មែរ", en: "EN", zh: "中文", fr: "Français", ja: "日本語", vi: "Tiếng Việt", th: "ไทย" };

  // Element-keyed strings (tabs, bottom nav, status line, button titles)
  const D = {
    "tab:cam": { km: "កាមេរ៉ា", en: "Camera", zh: "相机", fr: "Caméra" },
    "tab:r360": { km: "ស្កេន 360°", en: "360° Scan", zh: "360° 扫描", fr: "Scan 360°" },
    "tab:gps": { km: "GPS", en: "GPS", zh: "定位", fr: "GPS" },
    "tab:share": { km: "ចែករំលែក", en: "Share", zh: "共享", fr: "Partager" },
    "nav:cam": { km: "ទំព័រដើម", en: "Home", zh: "主页", fr: "Accueil" },
    "nav:hist": { km: "ប្រវត្តិ", en: "History", zh: "历史", fr: "Historique" },
    "nav:res": { km: "លទ្ធផល", en: "Results", zh: "结果", fr: "Résultats" },
    "nav:set": { km: "ការកំណត់", en: "Settings", zh: "设置", fr: "Paramètres" },
    "st0": { en: "Take or choose a photo to start", zh: "拍照或选择照片开始", fr: "Prenez ou choisissez une photo pour commencer" },
    "title:bset": { km: "ការកំណត់", en: "Settings", zh: "设置", fr: "Paramètres" },
    "title:bmoon": { km: "ពណ៌យប់/ថ្ងៃ", en: "Day / night", zh: "日间/夜间", fr: "Jour / nuit" },
    "title:blang": { km: "ភាសា", en: "Language", zh: "语言", fr: "Langue" }
  };

  // Text dictionary: key = original text as it appears in the page (Khmer or English).
  // Applied to every text node, including dynamically rendered ones.
  const TXT = {
    "% = កម្រិតជឿជាក់របស់ AI មិនមែនភាពត្រឹមត្រូវដែលធានាទេ": { en: "% = AI confidence, not guaranteed accuracy", zh: "% = AI 置信度，不代表绝对准确", fr: "% = confiance de l'IA, pas une précision garantie" },
    "រូបច្រើន៖ វត្ថុដូចគ្នាក្នុងរូបជាន់គ្នាអាចរាប់ស្ទួន (មិនអាចពិនិត្យដោយស្វ័យប្រវត្តិ)": { en: "Multiple photos: the same object in overlapping shots may be counted twice (cannot be checked automatically)", zh: "多张照片：同一物体在重叠照片中可能被重复计数（无法自动核实）", fr: "Plusieurs photos : un même objet sur des prises qui se chevauchent peut être compté deux fois (impossible à vérifier automatiquement)" },
    "KI មិនទាន់មាន /scan": { en: "KI doesn't have /scan yet", zh: "KI 尚无 /scan", fr: "KI n'a pas encore /scan" },
    "Rescan៖ ប្តូរ Confidence ក្នុង Settings រួចស្កេនម្តងទៀត · លទ្ធផលចាស់នៅរក្សា": { en: "Rescan: change Confidence in Settings then scan again · old results are kept", zh: "重新扫描：在设置中更改置信度后再次扫描 · 旧结果会保留", fr: "Rescan : changez la confiance dans les paramètres puis rescannez · les anciens résultats sont conservés" },
    "· កំណត់ថេរ ដូចគ្នាគ្រប់ឧបករណ៍": { en: "· fixed, same on every device", zh: "· 固定值，所有设备相同", fr: "· fixe, identique sur tous les appareils" },
    "គ្មានប្រវត្តិ": { en: "No history", zh: "没有历史记录", fr: "Aucun historique" },
    "គ្មានវត្ថុ": { en: "No objects", zh: "没有物体", fr: "Aucun objet" },
    "ឃើញទីតាំងបានតែពេល app បើកលើឧបករណ៍នោះ ហើយមានអ៊ីនធឺណិត។ ឧបករណ៍ដែលមិនអាចបើក app (កាមេរ៉ា ។ល។) ចុច": { en: "Location is only visible while the app is open on that device and it has internet. For devices that can't open the app (cameras, etc.) tap", zh: "只有该设备打开应用并联网时才能看到位置。无法打开应用的设备（如摄像头等）请点击", fr: "La position n'est visible que lorsque l'appli est ouverte sur cet appareil et qu'il a internet. Pour les appareils qui ne peuvent pas ouvrir l'appli (caméras, etc.) appuyez sur" },
    "ចុះទាប = រកបានច្រើន (អាចលើស) · ឡើងខ្ពស់ = តឹង (អាចខ្វះ)": { en: "Lower = finds more (may over-count) · Higher = stricter (may miss some)", zh: "调低 = 找到更多（可能多计）· 调高 = 更严格（可能漏计）", fr: "Plus bas = trouve plus (peut sur-compter) · Plus haut = plus strict (peut en manquer)" },
    "ឈ្មោះវត្ថុ (ឧ. សរសៃដែក)": { en: "Object name (e.g. rebar)", zh: "物体名称（例如：钢筋）", fr: "Nom de l'objet (ex. fer à béton)" },
    "ដកប្រអប់ដែលប្រហែលស្ទួន (IoU &gt; 0.6)": { en: "Remove likely duplicate boxes (IoU &gt; 0.6)", zh: "去除可能重复的框（IoU &gt; 0.6）", fr: "Retirer les boîtes probablement en double (IoU &gt; 0.6)" },
    "ដើម្បីបាន key សម្រាប់ផ្ញើទីតាំងដោយ HTTP។": { en: "to get a key for sending location via HTTP.", zh: "获取通过 HTTP 发送位置所需的密钥。", fr: "pour obtenir une clé permettant d'envoyer la position par HTTP." },
    "ដែលចង់រាប់ (ឧ. សរសៃដែក ១) → app រកវត្ថុដូចគ្នាទាំងអស់ · ២) ចុចលើវង់ = លុប · ចុចកន្លែងទទេ = បន្ថែម": { en: "you want to count (e.g. 1 rebar) → the app finds all look-alikes · 2) tap a circle = delete · tap empty space = add", zh: "想要计数的物体（例如1根钢筋）→ 应用会找出所有相似物 · 2) 点击圆圈 = 删除 · 点击空白处 = 添加", fr: "à compter (ex. 1 fer à béton) → l'appli trouve tous les objets similaires · 2) touchez un cercle = supprimer · touchez un espace vide = ajouter" },
    "ថតរូប ឬជ្រើសរូបដើម្បីចាប់ផ្តើម": { en: "Take or choose a photo to start", zh: "拍照或选择照片开始", fr: "Prenez ou choisissez une photo pour commencer" },
    "បន្ថែមដោយដៃ (ឧ. ដើមឈើ)": { en: "Add manually (e.g. tree)", zh: "手动添加（例如：树）", fr: "Ajouter manuellement (ex. arbre)" },
    "បន្ថែមទៅលទ្ធផល": { en: "Add to results", zh: "添加到结果", fr: "Ajouter aux résultats" },
    "ពណ៌": { en: "Color", zh: "颜色", fr: "Couleur" },
    "ភាពស្រដៀង": { en: "Similarity", zh: "相似度", fr: "Similarité" },
    "មិនទាន់មានលទ្ធផល": { en: "No results yet", zh: "尚无结果", fr: "Pas encore de résultats" },
    "រាប់វត្ថុអ្វីក៏បាន": { en: "Count any object", zh: "计数任意物体", fr: "Compter n'importe quel objet" },
    "រាប់អ្វីក៏បាន": { en: "Count anything", zh: "计数任何东西", fr: "Tout compter" },
    "រូបរាង": { en: "Shape", zh: "形状", fr: "Forme" },
    "សម្អាត": { en: "Clear", zh: "清除", fr: "Effacer" },
    "ស្វែងរកតាមរូបរាង/ពណ៌ ដូច្នេះដំណើរការលើវត្ថុអ្វីក៏បាន ដោយគ្មានម៉ូដែល · វត្ថុដែលវិលខុសគ្នាខ្លាំង ឬមានស្រមោលខ្លាំង អាចខ្វះ → ចុចបន្ថែមដោយដៃ ។ ត្រូវតែពិនិត្យលទ្ធផលជាមួយភ្នែក ។": { en: "Searches by shape/color so it works on any object with no model · objects rotated very differently or with strong shadows may be missed → tap to add manually. Always check the result with your own eyes.", zh: "按形状/颜色搜索，因此无需模型即可适用于任何物体 · 旋转角度差异很大或阴影很重的物体可能被漏掉 → 点击手动添加。请务必用肉眼核对结果。", fr: "Recherche par forme/couleur, donc fonctionne sur n'importe quel objet sans modèle · les objets très tournés ou à l'ombre marquée peuvent être manqués → touchez pour ajouter manuellement. Vérifiez toujours le résultat à l'œil." },
    "អ្នកទទួលត្រូវចុច \"យល់ព្រម\" ជាមុន ទើបឃើញទីតាំង។ 24/7 បន្តរហូតដល់ចុច \"បិទ\"។ ទីតាំងផ្ញើបានតែពេល app នេះបើក។": { en: "The recipient must tap \"Allow\" first before seeing the location. 24/7 continues until \"Stop\" is tapped. Location is only sent while this app is open.", zh: "接收方必须先点击“同意”才能看到位置。24/7 会持续，直到点击“停止”。只有本应用打开时才会发送位置。", fr: "Le destinataire doit d'abord appuyer sur « Autoriser » pour voir la position. Le mode 24/7 continue jusqu'à ce que vous appuyiez sur « Arrêter ». La position n'est envoyée que lorsque cette appli est ouverte." },
    "១) អូសគូសប្រអប់ជុំវិញវត្ថុ": { en: "1) Draw a box around the object", zh: "1）在物体周围画框", fr: "1) Dessinez un cadre autour de l'objet" },
    // Camera view
    "Count": { km: "រាប់", zh: "计数", fr: "Compter" },
    "Detect Objects": { km: "រកវត្ថុ", zh: "检测物体", fr: "Détecter objets" },
    "GPS Location": { km: "ទីតាំង GPS", zh: "GPS 位置", fr: "Position GPS" },
    "Show on Map": { km: "មើលលើផែនទី", zh: "在地图上显示", fr: "Voir sur la carte" },
    "Photo Info": { km: "ព័ត៌មានរូបភាព", zh: "照片信息", fr: "Infos photo" },
    "Open Camera": { km: "បើកកាមេរ៉ា", zh: "打开相机", fr: "Ouvrir la caméra" },
    "Take a photo & AI scan (360°)": { km: "ថតរូប និងស្កេន AI (360°)", zh: "拍照并 AI 扫描（360°）", fr: "Prendre une photo et scan IA (360°)" },
    "Choose from Gallery": { km: "ជ្រើសរូបពីវិចិត្រសាល", zh: "从相册选择", fr: "Choisir dans la galerie" },
    "Select photo & scan": { km: "ជ្រើសរូប រួចស្កេន", zh: "选择照片并扫描", fr: "Choisir une photo et scanner" },
    "Bulk Scan": { km: "ស្កេនច្រើនរូប", zh: "批量扫描", fr: "Scan groupé" },
    "Multi-Photo (360°)": { km: "ច្រើនរូប (360°)", zh: "多张照片（360°）", fr: "Multi-photos (360°)" },
    "Object Counting": { km: "ការរាប់វត្ថុ", zh: "物体计数", fr: "Comptage d'objets" },
    "Detect and count objects from photo": { km: "រកនិងរាប់វត្ថុពីរូបភាព", zh: "从照片检测并计数物体", fr: "Détecter et compter les objets depuis la photo" },
    "Photo Location": { km: "ទីតាំងរូបភាព", zh: "照片位置", fr: "Position de la photo" },
    "Get GPS location from photo": { km: "យកទីតាំង GPS ពីរូបភាព", zh: "从照片获取 GPS 位置", fr: "Obtenir la position GPS depuis la photo" },
    "360° Scan": { zh: "360° 扫描", fr: "Scan 360°" },
    "Start": { zh: "开始", fr: "Démarrer" },
    "បញ្ចប់": { en: "Finish", zh: "完成", fr: "Terminer" },
    "បង្វិលខ្លួនជុំវិញ ថតរូបម្តងមួយៗ ។ រូបជាន់គ្នាអាចធ្វើឱ្យរាប់ស្ទួន ដូច្នេះកែលេខ +/− ក្រោយ ។": { en: "Turn around and take one photo at a time. Overlapping photos may double-count, so adjust with +/− afterwards.", zh: "原地旋转，逐张拍照。照片重叠可能重复计数，之后请用 +/− 修正。", fr: "Tournez sur vous-même et prenez les photos une par une. Les photos qui se chevauchent peuvent compter en double, ajustez ensuite avec +/−." },
    // GPS view
    "ផ្ញើទីតាំងឧបករណ៍ទៅ KI": { en: "Send device location to KI", zh: "向 KI 发送设备位置", fr: "Envoyer la position de l'appareil à KI" },
    "ប៊ូតុងខាងលើផ្ញើម្តងពេលចុច ។": { en: "The button above sends once per tap.", zh: "上方按钮每次点击发送一次。", fr: "Le bouton ci-dessus envoie une fois par appui." },
    "នាទី": { en: "min", zh: "分钟", fr: "min" },
    "ចាប់ផ្តើមផ្ញើស្វ័យប្រវត្តិ": { en: "Start auto-send", zh: "开始自动发送", fr: "Démarrer l'envoi auto" },
    "ដំណើរការតែពេលទំព័រនេះបើក និងអេក្រង់ភ្លឺ ។ ត្រូវចុចចាប់ផ្តើមដោយខ្លួនឯងរាល់ពេល ។ ឈប់ដោយស្វ័យប្រវត្តិបើបរាជ័យ 3 ដងជាប់គ្នា ។": { en: "Works only while this page is open and the screen is on. Tap start yourself each time. Stops automatically after 3 failures in a row.", zh: "仅在本页面打开且屏幕亮起时工作。每次都需手动点击开始。连续失败 3 次自动停止。", fr: "Fonctionne seulement quand cette page est ouverte et l'écran allumé. Appuyez sur démarrer vous-même à chaque fois. Arrêt automatique après 3 échecs de suite." },
    "ផែនទី": { en: "Map", zh: "地图", fr: "Carte" },
    "ផ្ទាល់": { en: "Live", zh: "实时", fr: "Direct" },
    "ឈ្មោះទីកន្លែង": { en: "Place name", zh: "地点名称", fr: "Nom du lieu" },
    "ទីតាំងឧបករណ៍": { en: "Device location", zh: "设备位置", fr: "Position de l'appareil" },
    "វាយដោយដៃ": { en: "Enter manually", zh: "手动输入", fr: "Saisie manuelle" },
    "GPS ក្នុងរូប = កន្លែងដែលថតរូប មិនមែនទីតាំងពិតរបស់វត្ថុនីមួយៗ ។ Android/Chrome ច្រើនតែលុប GPS ពីរូបដែលជ្រើស ឬថតតាម browser ។ ទីតាំងឧបករណ៍/ដោយដៃមិនមែនជា GPS របស់រូបទេ ។ ផែនទី និងឈ្មោះទីកន្លែងផ្ញើកូអរដោនេទៅ OpenStreetMap តែពេលអ្នកចុច ។": { en: "Photo GPS = where the photo was taken, not the true position of each object. Android/Chrome often strips GPS from chosen or browser-taken photos. Device/manual location is not the photo's GPS. Map and place name send coordinates to OpenStreetMap only when you tap.", zh: "照片 GPS = 拍摄地点，并非每个物体的真实位置。Android/Chrome 常会删除所选或浏览器拍摄照片的 GPS。设备/手动位置不是照片的 GPS。地图和地点名称仅在点击时才向 OpenStreetMap 发送坐标。", fr: "Le GPS de la photo = l'endroit où la photo a été prise, pas la position réelle de chaque objet. Android/Chrome supprime souvent le GPS des photos choisies ou prises via le navigateur. La position appareil/manuelle n'est pas le GPS de la photo. Carte et nom du lieu n'envoient les coordonnées à OpenStreetMap que lorsque vous appuyez." },
    // History / Results / Settings
    "ស្វែងរក (ពេលវេលា / ប្រភេទ)": { en: "Search (time / type)", zh: "搜索（时间 / 类型）", fr: "Rechercher (heure / type)" },
    "Confidence": { zh: "置信度", fr: "Confiance" },
    "កំណត់ថេរ ដូចគ្នាគ្រប់ឧបករណ៍": { en: "Fixed, same on all devices", zh: "固定，所有设备相同", fr: "Fixe, identique sur tous les appareils" },
    "Multi-photo": { zh: "多张照片", fr: "Multi-photos" },
    "បូក (sum)": { en: "Sum", zh: "求和 (sum)", fr: "Somme (sum)" },
    "ធំបំផុតក្នុងរូបមួយ (max)": { en: "Max in one photo", zh: "单张最多 (max)", fr: "Max sur une photo (max)" },
    "360° shots": { zh: "360° 张数", fr: "Vues 360°" },
    "ដកប្រអប់ដែលប្រហែលស្ទួន (IoU > 0.6)": { en: "Remove likely duplicate boxes (IoU > 0.6)", zh: "移除可能重复的框 (IoU > 0.6)", fr: "Supprimer les boîtes probablement dupliquées (IoU > 0,6)" },
    "រក្សា/នាំចេញ GPS (បិទជាលំនាំដើម)": { en: "Keep/export GPS (off by default)", zh: "保留/导出 GPS（默认关闭）", fr: "Conserver/exporter le GPS (désactivé par défaut)" },
    "រូបដើមមិនត្រូវបានកែទេ · វិភាគលើច្បាប់ចម្លងក្នុង Memory ។": { en: "Original photo is not modified · analysis runs on an in-memory copy.", zh: "原始照片不会被修改 · 分析在内存副本上进行。", fr: "La photo originale n'est pas modifiée · l'analyse s'exécute sur une copie en mémoire." },
    "លុបប្រវត្តិ": { en: "Clear history", zh: "清除历史", fr: "Effacer l'historique" },
    "លុបប្រវត្តិទាំងអស់?": { en: "Clear all history?", zh: "清除全部历史？", fr: "Effacer tout l'historique ?" },
    "លុបធាតុនេះ?": { en: "Delete this item?", zh: "删除此项？", fr: "Supprimer cet élément ?" },
    // Share view
    "ចែករំលែកទីតាំង · ឧបករណ៍": { en: "Share location · devices", zh: "共享位置 · 设备", fr: "Partager position · appareils" },
    "កំពុងភ្ជាប់ server…": { en: "Connecting to server…", zh: "正在连接服务器…", fr: "Connexion au serveur…" },
    "ចាកចេញ": { en: "Sign out", zh: "退出", fr: "Déconnexion" },
    "ចែករំលែកទីតាំងខ្ញុំ": { en: "Share my location", zh: "共享我的位置", fr: "Partager ma position" },
    "អ៊ីមែលអ្នកទទួល": { en: "Recipient email", zh: "收件人邮箱", fr: "E-mail du destinataire" },
    "កន្លះម៉ោង": { en: "Half hour", zh: "半小时", fr: "Une demi-heure" },
    "១ ម៉ោង": { en: "1 hour", zh: "1 小时", fr: "1 heure" },
    "ផ្ញើ": { en: "Send", zh: "发送", fr: "Envoyer" },
    "ទៅវិញទៅមក (គេឃើញខ្ញុំ ហើយខ្ញុំឃើញគេ)": { en: "Mutual (they see me and I see them)", zh: "双向（对方看到我，我也看到对方）", fr: "Mutuel (ils me voient et je les vois)" },
    "ទុកអេក្រង់បើកពេលកំពុងចែករំលែក": { en: "Keep screen on while sharing", zh: "共享时保持屏幕常亮", fr: "Garder l'écran allumé pendant le partage" },
    "អ្នកទទួលត្រូវចុច \"យល់ព្រម\" ជាមុន ទើបឃើញទីតាំង។ 24/7 បន្តរហូតដល់ចុច \"បិទ\"។ ទីតាំងផ្ញើបានតែពេល app នេះបើក។": { en: "The recipient must tap \"Accept\" first to see your location. 24/7 continues until they tap \"Stop\". Location is sent only while this app is open.", zh: "接收方必须先点击“同意”才能看到位置。24/7 持续到点击“停止”。仅在本应用打开时发送位置。", fr: "Le destinataire doit d'abord appuyer sur \"Accepter\" pour voir la position. 24/7 continue jusqu'à ce qu'il appuie sur \"Arrêter\". La position n'est envoyée que lorsque cette app est ouverte." },
    "បិទការចែករំលែកទាំងអស់": { en: "Stop all sharing", zh: "停止所有共享", fr: "Arrêter tout le partage" },
    "បិទការចែករំលែកទាំងអស់?": { en: "Stop all sharing?", zh: "停止所有共享？", fr: "Arrêter tout le partage ?" },
    "គេចែករំលែកមកខ្ញុំ": { en: "Shared with me", zh: "与我共享", fr: "Partagé avec moi" },
    "ឧបករណ៍របស់ខ្ញុំ": { en: "My devices", zh: "我的设备", fr: "Mes appareils" },
    "ឈ្មោះឧបករណ៍នេះ": { en: "This device's name", zh: "本设备名称", fr: "Nom de cet appareil" },
    "តាមដានឧបករណ៍នេះ": { en: "Track this device", zh: "跟踪此设备", fr: "Suivre cet appareil" },
    "ឃើញទីតាំងបានតែពេល app បើកលើឧបករណ៍នោះ ហើយមានអ៊ីនធឺណិត។ ឧបករណ៍ដែលមិនអាចបើក app (កាមេរ៉ា ។ល។) ចុច <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> ដើម្បីបាន key សម្រាប់ផ្ញើទីតាំងដោយ HTTP។": { en: "Location is visible only while the app is open on that device and it has internet. Devices that cannot open the app (cameras etc.) tap <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> to get a key for sending location over HTTP.", zh: "仅当应用在该设备上打开且有网络时才能看到位置。无法打开应用的设备（相机等）点击 <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> 获取密钥，通过 HTTP 发送位置。", fr: "La position n'est visible que si l'app est ouverte sur cet appareil avec internet. Les appareils ne pouvant pas ouvrir l'app (caméras etc.) appuient sur <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> pour obtenir une clé et envoyer la position en HTTP." },
    "បានទប់ស្កាត់": { en: "Blocked", zh: "已屏蔽", fr: "Bloqués" },
    // Dynamic strings (rendered by JS)
    "រង់ចាំគេយល់ព្រម": { en: "Waiting for approval", zh: "等待对方同意", fr: "En attente d'accord" },
    "កំពុងចែករំលែក": { en: "Sharing", zh: "共享中", fr: "Partage en cours" },
    "ដល់ ": { en: "until ", zh: "直到 ", fr: "jusqu'à " },
    "ដល់បងបិទ": { en: "until you stop it", zh: "直到您停止", fr: "jusqu'à ce que vous arrêtiez" },
    "បោះបង់": { en: "Cancel", zh: "取消", fr: "Annuler" },
    "បិទ": { en: "Stop", zh: "停止", fr: "Arrêter" },
    "យល់ព្រម": { en: "Accept", zh: "同意", fr: "Accepter" },
    "បដិសេធ": { en: "Decline", zh: "拒绝", fr: "Refuser" },
    "ទប់ស្កាត់": { en: "Block", zh: "屏蔽", fr: "Bloquer" },
    "ដោះចេញ": { en: "Unblock", zh: "取消屏蔽", fr: "Débloquer" },
    "ចែករំលែកត្រឡប់": { en: "Share back", zh: "回共享", fr: "Partager en retour" },
    "ទីតាំង ": { en: "Location ", zh: "位置 ", fr: "Position " },
    "មិនទាន់មានទីតាំង": { en: "No location yet", zh: "暂无位置", fr: "Pas encore de position" },
    "មិនទាន់មាន": { en: "None yet", zh: "暂无", fr: "Aucun" },
    "គ្មានទីតាំង": { en: "No location", zh: "无位置", fr: "Pas de position" },
    "(នេះ)": { en: "(this)", zh: "（本机）", fr: "(celui-ci)" },
    "បើក ": { en: "Open ", zh: "打开 ", fr: "Ouvert " },
    "បិទ ": { en: "Closed ", zh: "关闭 ", fr: "Fermé " },
    "លាក់": { en: "Hidden", zh: "隐藏", fr: "Masqué" },
    "ចាស់ · ទំនងបិទ": { en: "Stale · likely closed", zh: "已过期 · 可能已关闭", fr: "Ancien · probablement fermé" },
    "ឥឡូវ": { en: "now", zh: "刚刚", fr: "à l'instant" },
    " នាទីមុន": { en: " min ago", zh: " 分钟前", fr: " min" },
    " ម៉ោងមុន": { en: " h ago", zh: " 小时前", fr: " h" },
    "កំពុងតាមដាន · ចុចដើម្បីឈប់": { en: "Tracking · tap to stop", zh: "跟踪中 · 点击停止", fr: "Suivi actif · appuyez pour arrêter" },
    "កំពុងទាញម៉ូដែល (ត្រូវអ៊ីនធឺណិតលើកដំបូង)…": { en: "Loading model (internet needed first time)…", zh: "正在下载模型（首次需联网）…", fr: "Chargement du modèle (internet requis la première fois)…" },
    "កំពុងស្កេនឡើងវិញ…": { en: "Rescanning…", zh: "重新扫描中…", fr: "Nouveau scan…" },
    "ស្កេនឡើងវិញរួច · លទ្ធផលចាស់នៅរក្សា": { en: "Rescan done · old results kept", zh: "重新扫描完成 · 保留旧结果", fr: "Scan refait · anciens résultats conservés" },
    "ស្កេនមិនបាន: ": { en: "Scan failed: ", zh: "扫描失败：", fr: "Échec du scan : " },
    "កំពុងវិភាគ ": { en: "Analyzing ", zh: "分析中 ", fr: "Analyse " },
    "វិភាគមិនបាន: ": { en: "Analysis failed: ", zh: "分析失败：", fr: "Échec de l'analyse : " },
    "វិភាគរួច · សូមពិនិត្យលទ្ធផល": { en: "Done · check results", zh: "完成 · 请查看结果", fr: "Terminé · vérifiez les résultats" },
    "ឯកសារមិនត្រឹមត្រូវ (ត្រូវជារូប ≤ 25MB)": { en: "Invalid file (must be an image ≤ 25MB)", zh: "文件无效（必须是图片 ≤ 25MB）", fr: "Fichier invalide (image ≤ 25 Mo requis)" },
    "ថតគ្រប់ ": { en: "All ", zh: "已拍满 ", fr: "Les " },
    " រូប · ចុច \"បញ្ចប់\"": { en: " shots · tap \"Finish\"", zh: " 张 · 点击“完成”", fr: " vues · appuyez sur \"Terminer\"" },
    "គ្រប់ហើយ ចុច \"បញ្ចប់\"": { en: "All taken, tap \"Finish\"", zh: "已拍满，点击“完成”", fr: "Tout est pris, appuyez sur \"Terminer\"" },
    "បញ្ចប់ 360° · កែលេខ +/− ហើយ Save": { en: "360° done · adjust counts and Save", zh: "360° 完成 · 调整数字后保存", fr: "360° terminé · ajustez les chiffres puis Enregistrer" },
    "រូប ": { en: "Photo ", zh: "第 ", fr: "Photo " },
    "កំពុងយកទីតាំង…": { en: "Getting location…", zh: "正在获取位置…", fr: "Obtention de la position…" },
    "យកទីតាំងមិនបាន (បើកការអនុញ្ញាត GPS)": { en: "Couldn't get location (allow GPS permission)", zh: "无法获取位置（请允许 GPS 权限）", fr: "Position indisponible (autorisez le GPS)" },
    "បានទីតាំង": { en: "Location acquired", zh: "已获取位置", fr: "Position obtenue" },
    "ផ្ញើទីតាំងទៅ KI ✔": { en: "Location sent to KI ✔", zh: "位置已发送到 KI ✔", fr: "Position envoyée à KI ✔" },
    "KI មិនឆ្លើយតប": { en: "KI not responding", zh: "KI 无响应", fr: "KI ne répond pas" },
    "រកមិនឃើញឈ្មោះ": { en: "No name found", zh: "未找到名称", fr: "Aucun nom trouvé" },
    "រកមិនបាន (ត្រូវអ៊ីនធឺណិត)": { en: "Not found (internet required)", zh: "未找到（需联网）", fr: "Introuvable (internet requis)" },
    "ថតរូបជាមុន": { en: "Take a photo first", zh: "请先拍照", fr: "Prenez d'abord une photo" },
    "ទម្រង់មិនត្រឹមត្រូវ": { en: "Invalid format", zh: "格式无效", fr: "Format invalide" },
    "អ៊ីមែលមិនត្រូវ": { en: "Invalid email", zh: "邮箱无效", fr: "E-mail invalide" },
    "មិនអាចចែករំលែកទៅខ្លួនឯងបានទេ": { en: "Cannot share with yourself", zh: "不能共享给自己", fr: "Impossible de partager avec soi-même" },
    "មានសំណើនេះរួចហើយ": { en: "Request already exists", zh: "请求已存在", fr: "Demande déjà existante" },
    "ច្រើនពេក សូមបិទខ្លះសិន": { en: "Too many, stop some first", zh: "太多，请先停止一些", fr: "Trop nombreux, arrêtez-en d'abord" },
    "រកមិនឃើញ": { en: "Not found", zh: "未找到", fr: "Introuvable" },
    "ញឹកពេក សូមរង់ចាំបន្តិច": { en: "Too frequent, wait a bit", zh: "过于频繁，请稍候", fr: "Trop fréquent, patientez" },
    "សូមចូលម្តងទៀត": { en: "Please sign in again", zh: "请重新登录", fr: "Veuillez vous reconnecter" },
    "មិនអនុញ្ញាត": { en: "Not allowed", zh: "不允许", fr: "Non autorisé" },
    "ចូលមិនបាន (Google មិនទទួលស្គាល់)": { en: "Sign-in failed (Google rejected it)", zh: "登录失败（Google 不认可）", fr: "Connexion échouée (refusée par Google)" },
    "server មិនទាន់មាន Google Client ID": { en: "Server has no Google Client ID yet", zh: "服务器尚无 Google Client ID", fr: "Le serveur n'a pas encore de Google Client ID" },
    "បានផ្ញើសំណើ · រង់ចាំគេយល់ព្រម": { en: "Request sent · waiting for approval", zh: "请求已发送 · 等待对方同意", fr: "Demande envoyée · en attente d'accord" },
    "បានបិទទាំងអស់": { en: "All stopped", zh: "已全部停止", fr: "Tout est arrêté" },
    "បានផ្ញើសំណើត្រឡប់": { en: "Return request sent", zh: "回共享请求已发送", fr: "Demande réciproque envoyée" },
    "បាន key · ចម្លងទុក": { en: "Key generated · copy it now", zh: "已生成密钥 · 请立即复制", fr: "Clé générée · copiez-la maintenant" },
    "ចែករំលែកមិនបាន": { en: "Share failed", zh: "共享失败", fr: "Échec du partage" },
    "បានចម្លង link ទីតាំង": { en: "Location link copied", zh: "已复制位置链接", fr: "Lien de position copié" },
    "ទីតាំង: ": { en: "Location: ", zh: "位置：", fr: "Position : " },
    "Server URL": { en: "Server URL", zh: "服务器地址", fr: "URL du serveur" },
    "Server URL ត្រូវចាប់ផ្តើមដោយ http:// ឬ https://": { en: "Server URL must start with http:// or https://", zh: "服务器地址必须以 http:// 或 https:// 开头", fr: "L'URL du serveur doit commencer par http:// ou https://" },
    "OK": { en: "OK", zh: "确定", fr: "OK" }
  };

  // aria-label / title translations
  const ATTR = {
    "Back": { en: "Back", zh: "返回", fr: "Retour" },
    "Settings": { en: "Settings", zh: "设置", fr: "Paramètres" },
    "Theme": { en: "Theme", zh: "主题", fr: "Thème" },
    "More": { en: "More", zh: "更多", fr: "Plus" },
    "Share": { en: "Share", zh: "共享", fr: "Partager" },
    "ផែនទី": { en: "Map", zh: "地图", fr: "Carte" },
    "នាំផ្លូវ": { en: "Directions", zh: "导航", fr: "Itinéraire" },
    "ចែករំលែកទីតាំង": { en: "Share location", zh: "共享位置", fr: "Partager la position" },
      "លេខផ្តល់បានតែប្រទេស ហើយមិនប្រាប់ទីតាំងទេ។ ទីតាំងពិតបានតែពេលម្ចាស់ទូរស័ព្ទបើកតំណ ហើយចុចយល់ព្រមដោយខ្លួនឯង។ ម្ចាស់ចុចយល់ព្រមម្ដង ទីតាំងបន្តស្វ័យប្រវត្តិរហូតដល់ផុតកំណត់ ឬបងបញ្ឈប់ (ត្រូវទុកទំព័រនោះបើក)។ តំណបង្ហាញម្ដងតែមួយ។": { en: "The number only gives the country, not the location. The real location is sent only once the owner opens the link and taps Allow themselves. Once they tap Allow, the location keeps updating automatically until it expires or you stop it (the page must stay open). The link is shown only once.", zh: "该号码只能得知国家，不会透露位置。只有在号码所有者自己打开链接并点击同意后，才会发送真实位置。对方点击同意后，位置会自动持续更新，直到过期或您停止（该页面必须保持打开）。链接仅显示一次。", fr: "Le numéro indique seulement le pays, pas la position. La position réelle n'est envoyée que lorsque le propriétaire ouvre lui-même le lien et appuie sur Autoriser. Une fois qu'il a appuyé sur Autoriser, la position continue de se mettre à jour automatiquement jusqu'à expiration ou jusqu'à ce que vous arrêtiez (la page doit rester ouverte). Le lien n'est affiché qu'une seule fois." },
    "⚠ តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel (bash ai.sh tunnel) ហើយដាក់អាសយដ្ឋានខាងលើ។ ផ្ញើតំណទៅម្ចាស់លេខដោយខ្លួនឯង។": { en: "⚠ This link only opens on your own phone. Use a tunnel (bash ai.sh tunnel) and put the address above. Send the link to the number's owner yourself.", zh: "⚠ 此链接只能在您自己的手机上打开。请使用隧道（bash ai.sh tunnel）并将地址填在上方。请自行将链接发送给号码所有者。", fr: "⚠ Ce lien ne s'ouvre que sur votre propre téléphone. Utilisez un tunnel (bash ai.sh tunnel) et indiquez l'adresse ci-dessus. Envoyez vous-même le lien au propriétaire du numéro." },
    "ទូរសព្ទគេបដិសេធ/បិទការអនុញ្ញាតទីតាំងសម្រាប់ browser (iPhone៖ Settings > Privacy > Location Services > Safari Websites)": { en: "Their phone denied/turned off location permission for the browser (iPhone: Settings > Privacy > Location Services > Safari Websites)", zh: "对方手机拒绝/关闭了浏览器的位置权限（iPhone：设置 > 隐私 > 定位服务 > Safari 网站）", fr: "Leur téléphone a refusé/désactivé l'autorisation de localisation pour le navigateur (iPhone : Réglages > Confidentialité > Service de localisation > Safari Sites web)" },
    "ទូរសព្ទរកទីតាំងមិនឃើញ (Location Services បិទ ឬគ្មានសញ្ញា)": { en: "Their phone can't find a location (Location Services off, or no signal)", zh: "对方手机无法获取位置（定位服务已关闭，或无信号）", fr: "Leur téléphone ne trouve pas de position (service de localisation désactivé, ou pas de signal)" },
    "browser គេមិនអាចផ្ញើទីតាំងបាន (ត្រូវបើកក្នុង Safari/Chrome មិនមែន Messenger/WeChat)": { en: "Their browser can't send location (must open in Safari/Chrome, not Messenger/WeChat)", zh: "对方浏览器无法发送位置（必须在 Safari/Chrome 中打开，而非 Messenger/WeChat）", fr: "Leur navigateur ne peut pas envoyer la position (doit être ouvert dans Safari/Chrome, pas Messenger/WeChat)" },
    "GPS យឺតពេក ឬមិនដំណើរការ": { en: "GPS is too slow or not working", zh: "GPS 太慢或无法工作", fr: "Le GPS est trop lent ou ne fonctionne pas" },
    "បានបង្កើត។ ចម្លងហើយផ្ញើទៅម្ចាស់លេខ (បង្ហាញតែលើកនេះ)។": { en: "Created. Copy it and send it to the number's owner (shown only this once).", zh: "已创建。请复制并发送给号码所有者（仅此一次显示）。", fr: "Créé. Copiez-le et envoyez-le au propriétaire du numéro (affiché une seule fois)." },
    "តំណមិនពេញ (ត្រូវមាន /rq/...)។ ចុច បង្កើតតំណសុំទីតាំង ម្តងទៀត។": { en: "Link is incomplete (must contain /rq/...). Tap Create location request link again.", zh: "链接不完整（必须包含 /rq/...）。请再次点击“创建位置请求链接”。", fr: "Le lien est incomplet (doit contenir /rq/...). Appuyez de nouveau sur Créer un lien de demande de position." },
    "តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel ជាមុន ទើបគេបើកបាន។": { en: "This link only opens on your own phone. You must use a tunnel first before others can open it.", zh: "此链接只能在您自己的手机上打开。您必须先使用隧道，别人才能打开它。", fr: "Ce lien ne s'ouvre que sur votre propre téléphone. Vous devez d'abord utiliser un tunnel pour que d'autres puissent l'ouvrir." },
    "📞 តាមដានលេខទូរស័ព្ទ (ដោយការយល់ព្រម)": { en: "📞 Phone number tracking (with consent)", zh: "📞 电话号码追踪（需同意）", fr: "📞 Suivi de numéro de téléphone (avec consentement)" },
    "អាសយដ្ឋានសាធារណៈ (tunnel) សម្រាប់តំណ": { en: "Public address (tunnel) for the link", zh: "用于链接的公共地址（隧道）", fr: "Adresse publique (tunnel) pour le lien" },
    "លេខទូរស័ព្ទ (ឧ. 12345678)": { en: "Phone number (e.g. 12345678)", zh: "电话号码（例如：12345678）", fr: "Numéro de téléphone (ex. 12345678)" },
    "បង្កើតតំណសុំទីតាំង": { en: "Create location request link", zh: "创建位置请求链接", fr: "Créer un lien de demande de position" },
    "24/7 ដល់បងបិទ": { en: "24/7 until you stop it", zh: "24/7，直到您停止", fr: "24h/24 jusqu'à ce que vous arrêtiez" },
    "· ⚠ គេបើកតំណ តែ GPS មិនបានផ្ញើ៖": { en: "· ⚠ They opened the link but GPS wasn't sent:", zh: "· ⚠ 对方已打开链接，但未发送 GPS：", fr: "· ⚠ Ils ont ouvert le lien mais le GPS n'a pas été envoyé :" },
    "· ⚠ ឈប់ទទួលហើយ (ចុងក្រោយ": { en: "· ⚠ Stopped receiving (last", zh: "· ⚠ 已停止接收（最后", fr: "· ⚠ Réception arrêtée (dernière" },
    ") ទូរស័ព្ទអាចបិទទំព័រ/អេក្រង់": { en: ") the phone may have closed the page/screen", zh: "）手机可能已关闭页面/屏幕", fr: ") le téléphone a peut-être fermé la page/l'écran" },
    "· ប្រភព៖ តារាងលេខកូដក្នុងកម្មវិធី (មិនមែនទីតាំង ហើយលេខអាចនៅបរទេសបាន) · ពិនិត្យ": { en: "· Source: in-app country-code table (not a location, the number may be abroad) · Checked", zh: "· 来源：应用内国家代码表（非位置信息，号码可能在国外）· 检查时间", fr: "· Source : table des indicatifs dans l'appli (pas une position, le numéro peut être à l'étranger) · Vérifié" },
    "· ប្រទេសតាមលេខកូដ៖": { en: "· Country by code:", zh: "· 按代码判断的国家：", fr: "· Pays selon l'indicatif :" },
    "ទម្រង់ត្រឹមត្រូវ៖": { en: "Valid format:", zh: "格式正确：", fr: "Format valide :" },
    "ទម្រង់មិនត្រឹមត្រូវសម្រាប់": { en: "Invalid format for", zh: "格式对以下国家无效：", fr: "Format invalide pour" },
    "តំណបាត់ (បង្កើតថ្មី)": { en: "Link missing (create a new one)", zh: "链接丢失（请重新创建）", fr: "Lien manquant (créez-en un nouveau)" },
    "តំណនៅក្នុងប្រអប់ខាងលើ": { en: "The link is in the box above", zh: "链接在上方的框中", fr: "Le lien se trouve dans le champ ci-dessus" },
    "ត្រូវចូល Google ជាមុន": { en: "Must sign in with Google first", zh: "必须先使用 Google 登录", fr: "Vous devez d'abord vous connecter avec Google" },
    "ត្រូវដាក់អាសយដ្ឋាន tunnel ជាមុន": { en: "Must set the tunnel address first", zh: "必须先设置隧道地址", fr: "Vous devez d'abord indiquer l'adresse du tunnel" },
    "បង្កើតតំណជាមុន": { en: "Create a link first", zh: "请先创建链接", fr: "Créez d'abord un lien" },
    "ផ្ញើ SMS ម្តងទៀត": { en: "Resend SMS", zh: "重新发送短信", fr: "Renvoyer le SMS" },
    "ចម្លងតំណ": { en: "Copy link", zh: "复制链接", fr: "Copier le lien" },
    "បានចម្លងតំណ": { en: "Link copied", zh: "链接已复制", fr: "Lien copié" },
    "បានចម្លង": { en: "Copied", zh: "已复制", fr: "Copié" },
    "ចម្លង/ចែក": { en: "Copy/Share", zh: "复制/分享", fr: "Copier/Partager" },
    "ពិនិត្យលេខ": { en: "Check number", zh: "检查号码", fr: "Vérifier le numéro" },
    "វាយលេខជាមុន": { en: "Enter a number first", zh: "请先输入号码", fr: "Saisissez d'abord un numéro" },
    "ខ្ទង់)": { en: "digits)", zh: "位）", fr: "chiffres)" },
    "(ត្រូវ": { en: "(must be", zh: "（需为", fr: "(doit être" },
    "ផុតកំណត់/បញ្ឈប់": { en: "Expired/Stopped", zh: "已过期/已停止", fr: "Expiré/Arrêté" },
    "បានយល់ព្រម": { en: "Approved", zh: "已同意", fr: "Approuvé" },
    "គេបដិសេធ": { en: "Declined", zh: "已拒绝", fr: "Refusé" },
    "ម · ទទួល": { en: "m · received", zh: "米 · 接收时间", fr: "m · reçu" },
    "ម៉ោងមុន": { en: "h ago", zh: "小时前", fr: "h" },
    "នាទីមុន": { en: "min ago", zh: "分钟前", fr: "min" },
    "ទើបតែ": { en: "just now", zh: "刚刚", fr: "à l'instant" },
    "ដល់": { en: "until", zh: "至", fr: "jusqu'à" },
    "កំហុស:": { en: "Error:", zh: "错误：", fr: "Erreur :" },
    "កំហុស": { en: "Error", zh: "错误", fr: "Erreur" },
    "កម្ពុជា": { en: "Cambodia", zh: "柬埔寨", fr: "Cambodge" },
    "ไทย · ថៃ": { en: "Thailand", zh: "泰国", fr: "Thaïlande" },
    "ລາວ · ឡាវ": { en: "Laos", zh: "老挝", fr: "Laos" },
    "中国 · ចិន": { en: "China", zh: "中国", fr: "Chine" },
    "日本 · ជប៉ុន": { en: "Japan", zh: "日本", fr: "Japon" },
    "한국 · កូរ៉េ": { en: "Korea", zh: "韩国", fr: "Corée" },
    "បញ្ឈប់": { en: "Stop", zh: "停止", fr: "Arrêter" },
    "ចាប់ផ្តើម": { en: "Start", zh: "开始", fr: "Commencer" },
    "បន្ទាប់ (": { en: "Next (", zh: "下一张 (", fr: "Suivant (" },
};

  // JA-VI-TH:BEGIN extra languages (日本語 / Tiếng Việt / ไทย), matched by the English text: case, spaces and tags are ignored
  {
    const nm = s => String(s).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
    // [English, 日本語, Tiếng Việt, ไทย]
    const ROWS = [
      ["Camera", "カメラ", "Máy ảnh", "กล้อง"],
      ["360° Scan", "360° スキャン", "Quét 360°", "สแกน 360°"],
      ["GPS", "GPS", "GPS", "GPS"],
      ["Share", "共有", "Chia sẻ", "แชร์"],
      ["Home", "ホーム", "Trang chủ", "หน้าหลัก"],
      ["History", "履歴", "Lịch sử", "ประวัติ"],
      ["Results", "結果", "Kết quả", "ผลลัพธ์"],
      ["Settings", "設定", "Cài đặt", "ตั้งค่า"],
      ["Take or choose a photo to start", "写真を撮るか選んで開始", "Chụp hoặc chọn ảnh để bắt đầu", "ถ่ายหรือเลือกรูปเพื่อเริ่ม"],
      ["Day / night", "昼 / 夜", "Ngày / đêm", "กลางวัน / กลางคืน"],
      ["Language", "言語", "Ngôn ngữ", "ภาษา"],
      ["Back", "戻る", "Quay lại", "กลับ"],
      ["Theme", "テーマ", "Giao diện", "ธีม"],
      ["More", "その他", "Thêm", "เพิ่มเติม"],
      ["Map", "地図", "Bản đồ", "แผนที่"],
      ["Directions", "ルート案内", "Chỉ đường", "นำทาง"],
      ["Share location", "位置を共有", "Chia sẻ vị trí", "แชร์ตำแหน่ง"],
      ["Count", "カウント", "Đếm", "นับ"],
      ["Detect Objects", "物体検出", "Phát hiện vật thể", "ตรวจจับวัตถุ"],
      ["GPS Location", "GPS 位置", "Vị trí GPS", "ตำแหน่ง GPS"],
      ["Show on Map", "地図で表示", "Xem trên bản đồ", "แสดงบนแผนที่"],
      ["Photo Info", "写真情報", "Thông tin ảnh", "ข้อมูลรูป"],
      ["Open Camera", "カメラを開く", "Mở máy ảnh", "เปิดกล้อง"],
      ["Take a photo & AI scan (360°)", "撮影して AI スキャン（360°）", "Chụp ảnh và quét AI (360°)", "ถ่ายรูปและสแกนด้วย AI (360°)"],
      ["Choose from Gallery", "ギャラリーから選択", "Chọn từ thư viện", "เลือกจากแกลเลอรี"],
      ["Select photo & scan", "写真を選んでスキャン", "Chọn ảnh và quét", "เลือกรูปและสแกน"],
      ["Bulk Scan", "一括スキャン", "Quét hàng loạt", "สแกนหลายรูป"],
      ["Multi-Photo (360°)", "複数写真（360°）", "Nhiều ảnh (360°)", "หลายรูป (360°)"],
      ["Object Counting", "物体カウント", "Đếm vật thể", "นับวัตถุ"],
      ["Detect and count objects from photo", "写真から物体を検出してカウント", "Phát hiện và đếm vật thể từ ảnh", "ตรวจจับและนับวัตถุจากรูป"],
      ["Photo Location", "写真の位置", "Vị trí ảnh", "ตำแหน่งรูป"],
      ["Get GPS location from photo", "写真から GPS 位置を取得", "Lấy vị trí GPS từ ảnh", "ดึงตำแหน่ง GPS จากรูป"],
      ["Start", "開始", "Bắt đầu", "เริ่ม"],
      ["Confidence", "信頼度", "Độ tin cậy", "ความมั่นใจ"],
      ["Multi-photo", "複数写真", "Nhiều ảnh", "หลายรูป"],
      ["360° shots", "360° 枚数", "Số ảnh 360°", "จำนวนรูป 360°"],
      ["Server URL", "サーバー URL", "URL máy chủ", "URL เซิร์ฟเวอร์"],
      ["OK", "OK", "OK", "ตกลง"],
      ["Finish", "完了", "Hoàn tất", "เสร็จสิ้น"],
      ["Turn around and take one photo at a time. Overlapping photos may double-count, so adjust with +/− afterwards.", "その場で回りながら、写真を1枚ずつ撮影してください。写真が重なると二重にカウントされることがあるので、後で +/− で調整してください。", "Xoay người tại chỗ và chụp từng ảnh một. Ảnh chồng lấn có thể bị đếm trùng, hãy chỉnh bằng +/− sau đó.", "หมุนตัวรอบและถ่ายทีละรูป รูปที่ซ้อนกันอาจนับซ้ำ ให้ปรับด้วย +/− ภายหลัง"],
      ["Send device location to KI", "デバイスの位置を KI に送信", "Gửi vị trí thiết bị tới KI", "ส่งตำแหน่งอุปกรณ์ไปยัง KI"],
      ["The button above sends once per tap.", "上のボタンはタップごとに1回送信します。", "Nút phía trên gửi một lần mỗi lần nhấn.", "ปุ่มด้านบนส่งหนึ่งครั้งต่อการแตะ"],
      ["min", "分", "phút", "นาที"],
      ["Start auto-send", "自動送信を開始", "Bắt đầu gửi tự động", "เริ่มส่งอัตโนมัติ"],
      ["Works only while this page is open and the screen is on. Tap start yourself each time. Stops automatically after 3 failures in a row.", "このページが開いていて画面が点灯している間のみ動作します。毎回自分で開始をタップしてください。3回連続で失敗すると自動停止します。", "Chỉ hoạt động khi trang này đang mở và màn hình bật. Hãy tự nhấn bắt đầu mỗi lần. Tự động dừng sau 3 lần thất bại liên tiếp.", "ทำงานเฉพาะเมื่อหน้านี้เปิดอยู่และหน้าจอสว่าง ต้องแตะเริ่มด้วยตัวเองทุกครั้ง หยุดอัตโนมัติหลังล้มเหลว 3 ครั้งติด"],
      ["Live", "ライブ", "Trực tiếp", "สด"],
      ["Place name", "地名", "Tên địa điểm", "ชื่อสถานที่"],
      ["Device location", "デバイスの位置", "Vị trí thiết bị", "ตำแหน่งอุปกรณ์"],
      ["Enter manually", "手動入力", "Nhập thủ công", "ป้อนด้วยตนเอง"],
      ["Photo GPS = where the photo was taken, not the true position of each object. Android/Chrome often strips GPS from chosen or browser-taken photos. Device/manual location is not the photo's GPS. Map and place name send coordinates to OpenStreetMap only when you tap.", "写真の GPS = 写真を撮影した場所であり、各物体の実際の位置ではありません。Android/Chrome では、選択した写真やブラウザで撮影した写真から GPS が削除されることがよくあります。デバイス/手動の位置は写真の GPS ではありません。地図と地名は、タップしたときのみ座標を OpenStreetMap に送信します。", "GPS của ảnh = nơi chụp ảnh, không phải vị trí thật của từng vật thể. Android/Chrome thường xóa GPS khỏi ảnh đã chọn hoặc chụp bằng trình duyệt. Vị trí thiết bị/nhập tay không phải GPS của ảnh. Bản đồ và tên địa điểm chỉ gửi tọa độ tới OpenStreetMap khi bạn nhấn.", "GPS ของรูป = สถานที่ที่ถ่ายรูป ไม่ใช่ตำแหน่งจริงของแต่ละวัตถุ Android/Chrome มักลบ GPS ออกจากรูปที่เลือกหรือถ่ายผ่านเบราว์เซอร์ ตำแหน่งอุปกรณ์/ที่ป้อนเองไม่ใช่ GPS ของรูป แผนที่และชื่อสถานที่จะส่งพิกัดไปยัง OpenStreetMap เฉพาะเมื่อคุณแตะ"],
      ["Search (time / type)", "検索（時間 / 種類）", "Tìm kiếm (thời gian / loại)", "ค้นหา (เวลา / ประเภท)"],
      ["Fixed, same on all devices", "固定。全デバイス共通", "Cố định, giống nhau trên mọi thiết bị", "คงที่ เหมือนกันทุกอุปกรณ์"],
      ["Sum", "合計 (sum)", "Tổng (sum)", "รวม (sum)"],
      ["Max in one photo", "1枚での最大 (max)", "Tối đa trong một ảnh (max)", "สูงสุดในหนึ่งรูป (max)"],
      ["Remove likely duplicate boxes (IoU > 0.6)", "重複の可能性が高いボックスを除去 (IoU > 0.6)", "Xóa các khung có thể trùng lặp (IoU > 0.6)", "ลบกรอบที่น่าจะซ้ำ (IoU > 0.6)"],
      ["Keep/export GPS (off by default)", "GPS を保持/エクスポート（デフォルトはオフ）", "Giữ/xuất GPS (mặc định tắt)", "เก็บ/ส่งออก GPS (ปิดไว้เป็นค่าเริ่มต้น)"],
      ["Original photo is not modified · analysis runs on an in-memory copy.", "元の写真は変更されません · 分析はメモリ上のコピーで行われます。", "Ảnh gốc không bị chỉnh sửa · phân tích chạy trên bản sao trong bộ nhớ.", "ไม่แก้ไขรูปต้นฉบับ · วิเคราะห์บนสำเนาในหน่วยความจำ"],
      ["Clear history", "履歴を消去", "Xóa lịch sử", "ล้างประวัติ"],
      ["Clear all history?", "すべての履歴を消去しますか？", "Xóa toàn bộ lịch sử?", "ล้างประวัติทั้งหมดหรือไม่?"],
      ["Delete this item?", "この項目を削除しますか？", "Xóa mục này?", "ลบรายการนี้หรือไม่?"],
      ["Share location · devices", "位置の共有 · デバイス", "Chia sẻ vị trí · thiết bị", "แชร์ตำแหน่ง · อุปกรณ์"],
      ["Connecting to server…", "サーバーに接続中…", "Đang kết nối máy chủ…", "กำลังเชื่อมต่อเซิร์ฟเวอร์…"],
      ["Sign out", "サインアウト", "Đăng xuất", "ออกจากระบบ"],
      ["Share my location", "自分の位置を共有", "Chia sẻ vị trí của tôi", "แชร์ตำแหน่งของฉัน"],
      ["Recipient email", "受信者のメール", "Email người nhận", "อีเมลผู้รับ"],
      ["Half hour", "30分", "Nửa giờ", "ครึ่งชั่วโมง"],
      ["1 hour", "1時間", "1 giờ", "1 ชั่วโมง"],
      ["Send", "送信", "Gửi", "ส่ง"],
      ["Mutual (they see me and I see them)", "相互（相手も自分も見える）", "Hai chiều (họ thấy tôi và tôi thấy họ)", "สองทาง (เขาเห็นฉัน และฉันเห็นเขา)"],
      ["Keep screen on while sharing", "共有中は画面を点灯したままにする", "Giữ màn hình sáng khi đang chia sẻ", "เปิดหน้าจอค้างไว้ขณะแชร์"],
      ["The recipient must tap \"Accept\" first to see your location. 24/7 continues until they tap \"Stop\". Location is sent only while this app is open.", "受信者が先に「同意」をタップすると位置が見えるようになります。24/7 は「停止」をタップするまで続きます。位置はこのアプリが開いている間のみ送信されます。", "Người nhận phải nhấn \"Đồng ý\" trước thì mới thấy vị trí của bạn. 24/7 tiếp tục cho đến khi họ nhấn \"Dừng\". Vị trí chỉ được gửi khi ứng dụng này đang mở.", "ผู้รับต้องแตะ \"ยอมรับ\" ก่อนจึงจะเห็นตำแหน่งของคุณ 24/7 จะดำเนินต่อไปจนกว่าจะแตะ \"หยุด\" ระบบจะส่งตำแหน่งเฉพาะเมื่อแอปนี้เปิดอยู่"],
      ["Stop all sharing", "すべての共有を停止", "Dừng mọi chia sẻ", "หยุดการแชร์ทั้งหมด"],
      ["Stop all sharing?", "すべての共有を停止しますか？", "Dừng mọi chia sẻ?", "หยุดการแชร์ทั้งหมดหรือไม่?"],
      ["Shared with me", "自分に共有されたもの", "Được chia sẻ với tôi", "แชร์ให้ฉัน"],
      ["My devices", "自分のデバイス", "Thiết bị của tôi", "อุปกรณ์ของฉัน"],
      ["This device's name", "このデバイスの名前", "Tên thiết bị này", "ชื่ออุปกรณ์นี้"],
      ["Track this device", "このデバイスを追跡", "Theo dõi thiết bị này", "ติดตามอุปกรณ์นี้"],
      ["Location is visible only while the app is open on that device and it has internet. Devices that cannot open the app (cameras etc.) tap to get a key for sending location over HTTP.", "アプリを開けるデバイスとインターネット接続がある場合にのみ、その位置が表示されます。アプリを開けないデバイス（カメラなど）は <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> をタップしてキーを取得し、HTTP で位置を送信してください。", "Chỉ thấy vị trí khi ứng dụng đang mở trên thiết bị đó và có internet. Thiết bị không thể mở ứng dụng (camera, v.v.) nhấn <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> để lấy khóa gửi vị trí qua HTTP.", "เห็นตำแหน่งได้เฉพาะเมื่อแอปเปิดอยู่บนอุปกรณ์นั้นและมีอินเทอร์เน็ต อุปกรณ์ที่เปิดแอปไม่ได้ (กล้อง ฯลฯ) ให้แตะ <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> เพื่อรับคีย์สำหรับส่งตำแหน่งผ่าน HTTP"],
      ["Blocked", "ブロック済み", "Đã chặn", "ที่ถูกบล็อก"],
      ["Waiting for approval", "承認待ち", "Đang chờ chấp thuận", "รอการอนุมัติ"],
      ["Sharing", "共有中", "Đang chia sẻ", "กำลังแชร์"],
      ["until", "〜", "đến", "จนถึง"],
      ["until you stop it", "停止するまで", "cho đến khi bạn dừng", "จนกว่าคุณจะหยุด"],
      ["Cancel", "キャンセル", "Hủy", "ยกเลิก"],
      ["Stop", "停止", "Dừng", "หยุด"],
      ["Accept", "同意", "Đồng ý", "ยอมรับ"],
      ["Decline", "拒否", "Từ chối", "ปฏิเสธ"],
      ["Block", "ブロック", "Chặn", "บล็อก"],
      ["Unblock", "ブロック解除", "Bỏ chặn", "เลิกบล็อก"],
      ["Share back", "共有し返す", "Chia sẻ lại", "แชร์กลับ"],
      ["Location", "位置", "Vị trí", "ตำแหน่ง"],
      ["No location yet", "まだ位置情報がありません", "Chưa có vị trí", "ยังไม่มีตำแหน่ง"],
      ["None yet", "まだありません", "Chưa có", "ยังไม่มี"],
      ["No location", "位置情報なし", "Không có vị trí", "ไม่มีตำแหน่ง"],
      ["(this)", "（この端末）", "(thiết bị này)", "(เครื่องนี้)"],
      ["Open", "起動", "Mở", "เปิด"],
      ["Closed", "終了", "Đóng", "ปิด"],
      ["Hidden", "非表示", "Ẩn", "ซ่อน"],
      ["Stale · likely closed", "古い · 閉じている可能性", "Cũ · có thể đã đóng", "ข้อมูลเก่า · น่าจะปิดอยู่"],
      ["now", "今", "bây giờ", "ตอนนี้"],
      ["min ago", "分前", "phút trước", "นาทีที่แล้ว"],
      ["h ago", "時間前", "giờ trước", "ชั่วโมงที่แล้ว"],
      ["Tracking · tap to stop", "追跡中 · タップで停止", "Đang theo dõi · nhấn để dừng", "กำลังติดตาม · แตะเพื่อหยุด"],
      ["Loading model (internet needed first time)…", "モデルを読み込み中（初回はネットが必要）…", "Đang tải mô hình (lần đầu cần internet)…", "กำลังโหลดโมเดล (ครั้งแรกต้องใช้อินเทอร์เน็ต)…"],
      ["Rescanning…", "再スキャン中…", "Đang quét lại…", "กำลังสแกนใหม่…"],
      ["Rescan done · old results kept", "再スキャン完了 · 以前の結果は保持", "Quét lại xong · giữ kết quả cũ", "สแกนใหม่เสร็จ · เก็บผลลัพธ์เก่าไว้"],
      ["Scan failed:", "スキャン失敗：", "Quét thất bại:", "สแกนล้มเหลว:"],
      ["Analyzing", "分析中", "Đang phân tích", "กำลังวิเคราะห์"],
      ["Analysis failed:", "分析失敗：", "Phân tích thất bại:", "วิเคราะห์ล้มเหลว:"],
      ["Done · check results", "完了 · 結果を確認してください", "Xong · hãy kiểm tra kết quả", "เสร็จแล้ว · โปรดตรวจสอบผลลัพธ์"],
      ["Invalid file (must be an image ≤ 25MB)", "無効なファイル（25MB 以下の画像が必要）", "Tệp không hợp lệ (phải là ảnh ≤ 25MB)", "ไฟล์ไม่ถูกต้อง (ต้องเป็นรูปภาพ ≤ 25MB)"],
      ["All", "撮影完了", "Đã chụp đủ", "ถ่ายครบ"],
      ["shots · tap \"Finish\"", "枚 · 「完了」をタップ", "ảnh · nhấn \"Hoàn tất\"", "รูป · แตะ \"เสร็จสิ้น\""],
      ["All taken, tap \"Finish\"", "すべて撮影済み。「完了」をタップ", "Đã chụp hết, nhấn \"Hoàn tất\"", "ถ่ายครบแล้ว แตะ \"เสร็จสิ้น\""],
      ["360° done · adjust counts and Save", "360° 完了 · 数を調整して保存", "Xong 360° · chỉnh số lượng rồi Lưu", "360° เสร็จแล้ว · ปรับตัวเลขแล้วบันทึก"],
      ["Photo", "写真", "Ảnh", "รูปที่"],
      ["Getting location…", "位置を取得中…", "Đang lấy vị trí…", "กำลังรับตำแหน่ง…"],
      ["Couldn't get location (allow GPS permission)", "位置を取得できません（GPS の許可を有効にしてください）", "Không lấy được vị trí (hãy cho phép GPS)", "ไม่สามารถรับตำแหน่ง (โปรดอนุญาต GPS)"],
      ["Location acquired", "位置を取得しました", "Đã lấy vị trí", "ได้รับตำแหน่งแล้ว"],
      ["Location sent to KI ✔", "位置を KI に送信しました ✔", "Đã gửi vị trí tới KI ✔", "ส่งตำแหน่งไปยัง KI แล้ว ✔"],
      ["KI not responding", "KI が応答しません", "KI không phản hồi", "KI ไม่ตอบสนอง"],
      ["No name found", "名前が見つかりません", "Không tìm thấy tên", "ไม่พบชื่อ"],
      ["Not found (internet required)", "見つかりません（ネット接続が必要）", "Không tìm thấy (cần internet)", "ไม่พบ (ต้องใช้อินเทอร์เน็ต)"],
      ["Take a photo first", "先に写真を撮ってください", "Hãy chụp ảnh trước", "ถ่ายรูปก่อน"],
      ["Invalid format", "形式が無効です", "Định dạng không hợp lệ", "รูปแบบไม่ถูกต้อง"],
      ["Invalid email", "メールアドレスが無効です", "Email không hợp lệ", "อีเมลไม่ถูกต้อง"],
      ["Cannot share with yourself", "自分自身とは共有できません", "Không thể chia sẻ với chính mình", "ไม่สามารถแชร์กับตัวเองได้"],
      ["Request already exists", "このリクエストは既に存在します", "Yêu cầu này đã tồn tại", "มีคำขอนี้อยู่แล้ว"],
      ["Too many, stop some first", "多すぎます。先にいくつか停止してください", "Quá nhiều, hãy dừng bớt trước", "มากเกินไป โปรดหยุดบางส่วนก่อน"],
      ["Not found", "見つかりません", "Không tìm thấy", "ไม่พบ"],
      ["Too frequent, wait a bit", "頻度が高すぎます。少し待ってください", "Quá thường xuyên, hãy chờ một chút", "บ่อยเกินไป โปรดรอสักครู่"],
      ["Please sign in again", "もう一度サインインしてください", "Vui lòng đăng nhập lại", "โปรดเข้าสู่ระบบอีกครั้ง"],
      ["Not allowed", "許可されていません", "Không được phép", "ไม่อนุญาต"],
      ["Sign-in failed (Google rejected it)", "サインイン失敗（Google に拒否されました）", "Đăng nhập thất bại (Google từ chối)", "เข้าสู่ระบบล้มเหลว (Google ปฏิเสธ)"],
      ["Server has no Google Client ID yet", "サーバーにはまだ Google Client ID がありません", "Máy chủ chưa có Google Client ID", "เซิร์ฟเวอร์ยังไม่มี Google Client ID"],
      ["Request sent · waiting for approval", "リクエスト送信済み · 承認待ち", "Đã gửi yêu cầu · đang chờ chấp thuận", "ส่งคำขอแล้ว · รอการอนุมัติ"],
      ["All stopped", "すべて停止しました", "Đã dừng tất cả", "หยุดทั้งหมดแล้ว"],
      ["Return request sent", "返信リクエストを送信しました", "Đã gửi yêu cầu chia sẻ lại", "ส่งคำขอแชร์กลับแล้ว"],
      ["Key generated · copy it now", "キーを生成しました · 今すぐコピーしてください", "Đã tạo khóa · hãy sao chép ngay", "สร้างคีย์แล้ว · คัดลอกทันที"],
      ["Share failed", "共有に失敗しました", "Chia sẻ thất bại", "แชร์ไม่สำเร็จ"],
      ["Location link copied", "位置リンクをコピーしました", "Đã sao chép liên kết vị trí", "คัดลอกลิงก์ตำแหน่งแล้ว"],
      ["Location:", "位置：", "Vị trí:", "ตำแหน่ง:"],
      ["Server URL must start with http:// or https://", "サーバー URL は http:// または https:// で始まる必要があります", "URL máy chủ phải bắt đầu bằng http:// hoặc https://", "URL เซิร์ฟเวอร์ต้องขึ้นต้นด้วย http:// หรือ https://"]
    ];
    const X = new Map(); ROWS.forEach(r => X.set(nm(r[0]), r));
    const used = new Set(), miss = [];
    const add = tbl => {
      for (const k of Object.keys(tbl)) {
        const en = tbl[k].en || (/[\u1780-\u17FF]/.test(k) ? "" : k), r = en && X.get(nm(en));
        if (!r) { miss.push(k.slice(0, 60)); continue; }
        used.add(nm(en));
        const a = en.match(/^\s*/)[0], b = en.match(/\s*$/)[0];
        ["ja", "vi", "th"].forEach((l, i) => { tbl[k][l] = a + r[i + 1] + b; });
      }
    };
    add(D); add(TXT); add(ATTR);
    window.__i18nStats = { missing: miss, unused: ROWS.filter(r => !used.has(nm(r[0]))).map(r => r[0]) };

    // long-press on the language button: copy the Khmer text that is still untranslated
    const left = () => {
      const out = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        const s = n.nodeValue.trim(), p = n.parentNode;
        if (s && /[\u1780-\u17FF]/.test(s) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) out.add(s);
      }
      return [...out];
    };
    const say = m => { try { if (typeof toast === "function") toast(m); } catch (e) {} };
    const copy = () => {
      const list = left(), text = list.join("\n");
      if (!list.length) return say("✔ 0");
      const done = () => say("✔ " + list.length);
      const fb = () => {
        const t = document.createElement("textarea");
        t.value = text; t.style.cssText = "position:fixed;left:8px;right:8px;top:80px;height:45vh;z-index:99999";
        document.body.appendChild(t); t.focus(); t.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        t.onblur = () => t.remove();
      };
      try { navigator.clipboard.writeText(text).then(done, fb); } catch (e) { fb(); }
    };
    let lp = 0, fired = false, lt = 0;
    const onBtn = e => e.target && e.target.closest && e.target.closest("#blang");
    document.addEventListener("pointerdown", e => { if (onBtn(e)) { fired = false; lp = setTimeout(() => { lp = 0; fired = true; copy(); }, 700); } }, true);
    ["pointerup", "pointercancel"].forEach(ev => document.addEventListener(ev, () => { if (lp) { clearTimeout(lp); lp = 0; } if (fired) { fired = false; lt = Date.now(); } }, true));
    document.addEventListener("click", e => { if (onBtn(e) && lt && Date.now() - lt < 1500) { lt = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  }
  // JA-VI-TH:END

  const orig = new Map(), origA = new Map();
  const KTXT = Object.keys(TXT).sort((a, b) => b.length - a.length); // longest first
  let cur = "km"; try { const v = localStorage.getItem("cai:lang"); if (L.includes(v)) cur = v; } catch (e) {}

  const t = (k, l = cur) => (D[k] && D[k][l]) || (D[k] && D[k].km) || "";
  const trStr = s => {
    if (!s) return s;
    if (cur === "km") { let o = s; for (const k of KTXT) { const v = TXT[k].km; if (v && o.includes(k)) o = o.split(k).join(v); } return o; }
    for (const k of KTXT) { const v = TXT[k][cur]; if (v && s.includes(k)) s = s.split(k).join(v); }
    return s;
  };

  function put(el, k) {
    if (!el) return;
    if (!orig.has(el)) orig.set(el, { t: el.innerHTML });
    const o = orig.get(el), v = t(k);
    if (cur === "km") { const dv = D[k] && D[k].km; el.innerHTML = dv || o.t; } else if (!v) { el.innerHTML = o.t; } else { el.innerHTML = v; }
  }

  function walkText(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) { const p = n.parentNode; return p && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; }
    });
    let n;
    while ((n = w.nextNode())) {
      let r = orig.get(n);
      if (!r) { r = { orig: n.nodeValue, last: n.nodeValue }; orig.set(n, r); }
      else if (n.nodeValue !== r.last) { r.orig = n.nodeValue; } // app changed the text in place
      const out = cur === "km" ? r.orig : trStr(r.orig);
      if (out !== n.nodeValue) { n.nodeValue = out; r.last = out; } else r.last = n.nodeValue;
    }
  }

  function walkAttrs(root) {
    root.querySelectorAll("[aria-label],[title],[placeholder]").forEach(el => {
      if (!origA.has(el)) {
        const o = {};
        ["aria-label", "title", "placeholder"].forEach(a => { o[a] = el.getAttribute(a); });
        origA.set(el, o);
      }
      const o = origA.get(el);
      ["aria-label", "title", "placeholder"].forEach(a => {
        const src = o[a]; if (src == null) return;
        const out = cur === "km" ? src : (ATTR[src] && ATTR[src][cur]) || trStr(src);
        if (out && out !== el.getAttribute(a)) el.setAttribute(a, out);
      });
    });
  }

  function apply() {
    document.querySelectorAll(".tabs [data-v]").forEach(b => {
      const sv = b.querySelector("svg"), ih = sv ? sv.outerHTML + " " : "";
      put(b, "tab:" + b.dataset.v);
      if (cur !== "km" && ih && !b.querySelector(":scope > svg")) b.innerHTML = ih + b.innerHTML;
    });
    document.querySelectorAll(".nav [data-n]").forEach(b => {
      const k = "nav:" + b.dataset.n; if (!D[k]) return;
      if (!orig.has(b)) orig.set(b, { t: b.innerHTML });
      const sp = b.querySelector("span"), ic = sp ? sp.outerHTML : "";
      b.innerHTML = cur === "km" ? orig.get(b).t : ic + t(k);
    });
    [["bset", "title:bset"], ["bmoon", "title:bmoon"], ["blang", "title:blang"]].forEach(([id, k]) => {
      const e = document.getElementById(id); if (e) e.setAttribute("title", t(k));
    });
    const b = document.getElementById("blang");
    if (b) b.innerHTML = "<svg aria-hidden=\"true\" style=\"width:14px;height:14px\"><use href=\"#i-globe\"/></svg> " + NAME[cur];
    walkText(document.body); walkAttrs(document.body);
    document.documentElement.lang = cur;
  }

  function set(l) { if (!L.includes(l)) return; cur = l; try { localStorage.setItem("cai:lang", l); } catch (e) {} apply(); window.dispatchEvent(new Event("cai:lang")); }

  function mount() {
    const m = document.getElementById("bmoon");
    if (m && !document.getElementById("blang")) {
      const b = document.createElement("button");
      b.id = "blang"; b.style.cssText = "width:auto;padding:0 8px;font-size:12px";
      b.onclick = () => set(L[(L.indexOf(cur) + 1) % L.length]);
      m.parentNode.insertBefore(b, m);
    }
    apply();
    let q = 0;
    new MutationObserver(() => { if (q) return; q = 1; setTimeout(() => { q = 0; apply(); }, 60); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.__i18n = { t, tr: trStr, set, get: () => cur, apply };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
