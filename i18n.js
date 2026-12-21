// KHOEM-AI UI language: km (default, original text) / en / zh / fr. Original Khmer stays in the page as fallback.
(() => {
  if (window.__i18n) return;
  const L = ["km", "en", "zh", "fr"], NAME = { km: "ខ្មែរ", en: "EN", zh: "中文", fr: "Français" };

  // Element-keyed strings (tabs, bottom nav, status line, button titles)
  const D = {
    "tab:cam": { en: "Camera", zh: "相机", fr: "Caméra" },
    "tab:r360": { en: "360° Scan", zh: "360° 扫描", fr: "Scan 360°" },
    "tab:gps": { en: "GPS", zh: "定位", fr: "GPS" },
    "tab:share": { en: "Share", zh: "共享", fr: "Partager" },
    "nav:cam": { en: "Home", zh: "主页", fr: "Accueil" },
    "nav:hist": { en: "History", zh: "历史", fr: "Historique" },
    "nav:res": { en: "Results", zh: "结果", fr: "Résultats" },
    "nav:set": { en: "Settings", zh: "设置", fr: "Paramètres" },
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
    "Count": { zh: "计数", fr: "Compter" },
    "Detect Objects": { zh: "检测物体", fr: "Détecter objets" },
    "GPS Location": { zh: "GPS 位置", fr: "Position GPS" },
    "Show on Map": { zh: "在地图上显示", fr: "Voir sur la carte" },
    "Photo Info": { zh: "照片信息", fr: "Infos photo" },
    "Open Camera": { zh: "打开相机", fr: "Ouvrir la caméra" },
    "Take a photo & AI scan (360°)": { zh: "拍照并 AI 扫描（360°）", fr: "Prendre une photo et scan IA (360°)" },
    "Choose from Gallery": { zh: "从相册选择", fr: "Choisir dans la galerie" },
    "Select photo & scan": { zh: "选择照片并扫描", fr: "Choisir une photo et scanner" },
    "Bulk Scan": { zh: "批量扫描", fr: "Scan groupé" },
    "Multi-Photo (360°)": { zh: "多张照片（360°）", fr: "Multi-photos (360°)" },
    "Object Counting": { zh: "物体计数", fr: "Comptage d'objets" },
    "Detect and count objects from photo": { zh: "从照片检测并计数物体", fr: "Détecter et compter les objets depuis la photo" },
    "Photo Location": { zh: "照片位置", fr: "Position de la photo" },
    "Get GPS location from photo": { zh: "从照片获取 GPS 位置", fr: "Obtenir la position GPS depuis la photo" },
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
    "ចែករំលែកទីតាំង": { en: "Share location", zh: "共享位置", fr: "Partager la position" }
  };

  const orig = new Map(), origA = new Map();
  const KTXT = Object.keys(TXT).sort((a, b) => b.length - a.length); // longest first
  let cur = "km"; try { const v = localStorage.getItem("cai:lang"); if (L.includes(v)) cur = v; } catch (e) {}

  const t = (k, l = cur) => (D[k] && D[k][l]) || (D[k] && D[k].km) || "";
  const trStr = s => {
    if (cur === "km" || !s) return s;
    for (const k of KTXT) { const v = TXT[k][cur]; if (v && s.includes(k)) s = s.split(k).join(v); }
    return s;
  };

  function put(el, k) {
    if (!el) return;
    if (!orig.has(el)) orig.set(el, { t: el.innerHTML });
    const o = orig.get(el), v = t(k);
    if (cur === "km" || !v) el.innerHTML = o.t; else el.innerHTML = v;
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
