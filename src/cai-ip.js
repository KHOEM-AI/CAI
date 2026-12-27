(() => {
  const at = document.getElementById("gmap"); if (!at || document.getElementById("gip")) return;
  const T = {
    km: { iptitle: "ទីតាំង IP (ប្រហែល)", legend: "ផែនទី៖ Pin ខៀវ = IP · ចំណុចបៃតង = GPS", gtitle: "GPS ទូរស័ព្ទ", gnote: "អានតែពេលចុចប៊ូតុង មិនផ្ញើទៅ ipwho.is ហើយមិនរក្សាទុក។ ផែនទីទាញពី OpenStreetMap តាមតំបន់ដែលបង្ហាញ។", greset: "ត្រឡប់ទៅ GPS", gget: "📍 រក GPS", gupd: "🔄 Update GPS", gwait: "កំពុងរក GPS…", gacc: "ភាពសុក្រិត (ឧបករណ៍ប៉ាន់ស្មាន មិនធានា)៖ ", gdiff: "GPS និង IP ឃ្លាតគ្នាប្រហែល ", gdeny: "អ្នកមិនបានអនុញ្ញាតទីតាំង", gunav: "មិនមានទិន្នន័យ GPS", gslow: "GPS ប្រើពេលយូរពេក សូមសាកម្តងទៀត", gnone: "ប្រើ GPS មិនបាន ត្រូវបើកតាម HTTPS ឬ localhost", nomap: "គ្មានកូអរដោនេពី IP ដូច្នេះមិនដាក់ Pin IP", approx: "Pin ជាទីតាំងប្រហែលតាម IP មិនមែន GPS ពិតទេ។ ផែនទីទាញពី OpenStreetMap។", reset: "ត្រឡប់ទៅ Pin", mapfail: "បើកផែនទីមិនបាន", ip: "IP", ask: "ដើម្បីរក IP កម្មវិធីត្រូវផ្ញើ Public IP របស់អ្នក (និង IP ដែលអ្នកស្វែងរក) ទៅ ipwho.is។ អ្នកយល់ព្រមទេ?", agree: "យល់ព្រម ហើយរក", revoke: "ដកការយល់ព្រម", ph: "IP (ឧ. 8.8.8.8)", nocopy: "ចម្លងស្វ័យប្រវត្តិមិនបាន សូមចុចឱ្យជាប់លើ IP ខាងក្រោម ហើយចម្លង", nosave: "រក្សាទុកមិនបាន browser អាចបិទការរក្សាទុក ឬអស់ទំហំ", manual: "នេះជា IP ដែលស្វែងរកដោយដៃ មិនរក្សាក្នុងប្រវត្តិទេ។ ចង់ឃើញប្រវត្តិ សូមទុកប្រអប់ទទេ ហើយចុច 🔍", bad: "IP មិនត្រឹមត្រូវ", on: "browser ថាបានភ្ជាប់", off: "browser ថាផ្ដាច់", local: "ប្រវត្តិទុកតែក្នុងឧបករណ៍នេះ មិនផ្ញើទៅណាទេ។", org: "អង្គភាព", net: "បណ្ដាញ", keep: "ចាំប្រវត្តិ IP ខ្ញុំ ក្នុងឧបករណ៍នេះ", changed: "IP បានប្ដូរ ពីមុន៖ ", type: "ប្រភេទ", area: "តំបន់", tz: "ម៉ោងតំបន់", cc: "ប្រទេស", city: "ទីក្រុង (ប្រហែល)", isp: "ក្រុមហ៊ុនអ៊ីនធឺណិត", copy: "ចម្លង IP", done: "បានចម្លង", wait: "កំពុងរក…", fail: "រក IP មិនបាន សូមពិនិត្យអ៊ីនធឺណិត", note: "ទីក្រុងតាម IP អាចខុស មិនមែនទីតាំងពិតទេ។ ពេលចុច IP របស់អ្នកត្រូវបានផ្ញើទៅ ipwho.is។" },
    en: { iptitle: "IP location (approx.)", legend: "Map: blue pin = IP · green dot = GPS", gtitle: "Phone GPS", gnote: "Read only when you tap. Not sent to ipwho.is and not saved. Map tiles for the shown area come from OpenStreetMap.", greset: "Back to GPS", gget: "📍 Get GPS", gupd: "🔄 Update GPS", gwait: "Finding GPS…", gacc: "Accuracy (device estimate, not guaranteed): ", gdiff: "GPS and IP are about this far apart: ", gdeny: "Location permission was denied", gunav: "No GPS position available", gslow: "GPS timed out, try again", gnone: "GPS needs HTTPS or localhost", nomap: "The IP has no coordinates, so there is no IP pin", approx: "The pin is an approximate IP position, not real GPS. Map tiles come from OpenStreetMap.", reset: "Reset view", mapfail: "Could not open the map", ip: "IP", ask: "To look up an IP, your public IP (and any IP you search) is sent to ipwho.is. Do you agree?", agree: "Agree and look up", revoke: "Withdraw consent", ph: "IP (e.g. 8.8.8.8)", nocopy: "Could not copy. Long-press the IP below and copy it.", nosave: "Could not save. The browser may block storage or be full.", manual: "This is an address you searched; it is not saved. Leave the box empty and tap 🔍 to see your history.", bad: "Not a valid IP address", on: "browser says connected", off: "browser says offline", local: "History stays on this device and is not sent anywhere.", org: "Organization", net: "Network", keep: "Keep my IP history on this device", changed: "Your IP changed, before: ", type: "Type", area: "Region", tz: "Time zone", cc: "Country", city: "City (approx.)", isp: "Internet provider", copy: "Copy IP", done: "Copied", wait: "Looking up…", fail: "Lookup failed, check your internet", note: "The city from an IP can be wrong; it is not your real position. Tapping sends your IP to ipwho.is." },
    zh: { iptitle: "IP 位置（大约）", legend: "地图：蓝色图钉 = IP · 绿色圆点 = GPS", gtitle: "手机 GPS", gnote: "仅在点击时读取，不会发送给 ipwho.is，也不保存。所显示区域的地图来自 OpenStreetMap。", greset: "回到 GPS", gget: "📍 获取 GPS", gupd: "🔄 更新 GPS", gwait: "正在定位…", gacc: "精度（设备估计，不作保证）：", gdiff: "GPS 与 IP 位置大约相距 ", gdeny: "定位权限被拒绝", gunav: "没有 GPS 数据", gslow: "GPS 超时，请重试", gnone: "GPS 需要 HTTPS 或 localhost", nomap: "IP 没有坐标，因此不显示 IP 图钉", approx: "图钉只是根据 IP 估计的位置，并非真实 GPS。地图来自 OpenStreetMap。", reset: "重置视图", mapfail: "无法打开地图", ip: "IP", ask: "查询 IP 需要把你的公网 IP（以及你搜索的 IP）发送给 ipwho.is。你同意吗？", agree: "同意并查询", revoke: "撤回同意", ph: "IP（例如 8.8.8.8）", nocopy: "无法自动复制，请长按下面的 IP 手动复制。", nosave: "保存失败，浏览器可能禁止存储或空间已满。", manual: "这是手动查询的地址，不会保存。清空输入框并点击 🔍 查看历史。", bad: "IP 地址无效", on: "浏览器显示已连接", off: "浏览器显示离线", local: "历史记录仅保存在本机，不会发送到任何地方。", org: "组织", net: "网络", keep: "在本机保存我的 IP 历史", changed: "IP 已变化，之前：", type: "类型", area: "地区", tz: "时区", cc: "国家", city: "城市（大约）", isp: "网络运营商", copy: "复制 IP", done: "已复制", wait: "查询中…", fail: "查询失败，请检查网络", note: "根据 IP 判断的城市可能有误，并非真实位置。点击后你的 IP 会发送给 ipwho.is。" },
    fr: {"iptitle": "Position IP (approx.)", "legend": "Carte : épingle bleue = IP · point vert = GPS", "gtitle": "GPS du téléphone", "gnote": "Lu seulement quand vous touchez. Non envoyé à ipwho.is et non enregistré. La carte de la zone affichée vient d'OpenStreetMap.", "greset": "Retour au GPS", "gget": "📍 Obtenir le GPS", "gupd": "🔄 Actualiser le GPS", "gwait": "Recherche du GPS…", "gacc": "Précision (estimation de l'appareil, non garantie) : ", "gdiff": "Distance entre GPS et IP, environ : ", "gdeny": "Autorisation de position refusée", "gunav": "Aucune position GPS disponible", "gslow": "Le GPS a expiré, réessayez", "gnone": "Le GPS exige HTTPS ou localhost", "nomap": "L'IP n'a pas de coordonnées : pas d'épingle IP", "approx": "L'épingle est une position IP approximative, pas un vrai GPS. La carte vient d'OpenStreetMap.", "reset": "Revenir à l'épingle", "mapfail": "Impossible d'ouvrir la carte", "ip": "IP", "ask": "Pour chercher une IP, votre IP publique (et toute IP recherchée) est envoyée à ipwho.is. Acceptez-vous ?", "agree": "Accepter et chercher", "revoke": "Retirer le consentement", "ph": "IP (ex. 8.8.8.8)", "nocopy": "Copie impossible. Appuyez longuement sur l'IP ci-dessous pour la copier.", "nosave": "Enregistrement impossible : le navigateur bloque le stockage ou il est plein.", "manual": "Adresse recherchée à la main, non enregistrée. Videz le champ et touchez 🔍 pour voir l'historique.", "bad": "Adresse IP non valide", "on": "le navigateur se dit connecté", "off": "le navigateur se dit hors ligne", "local": "L'historique reste sur cet appareil et n'est envoyé nulle part.", "org": "Organisation", "net": "Réseau", "keep": "Garder mon historique IP sur cet appareil", "changed": "Votre IP a changé, avant : ", "type": "Type", "area": "Région", "tz": "Fuseau horaire", "cc": "Pays", "city": "Ville (approx.)", "isp": "Fournisseur d'accès", "copy": "Copier l'IP", "done": "Copié", "wait": "Recherche…", "fail": "Échec de la recherche, vérifiez la connexion", "note": "La ville déduite de l'IP peut être fausse ; ce n'est pas votre vraie position. Toucher envoie votre IP à ipwho.is."},
    ja: {"iptitle": "IPの位置（おおよそ）", "legend": "地図：青いピン = IP · 緑の点 = GPS", "gtitle": "携帯のGPS", "gnote": "タップ時のみ読み取ります。ipwho.isには送信せず、保存もしません。表示範囲の地図はOpenStreetMapから取得します。", "greset": "GPSに戻る", "gget": "📍 GPSを取得", "gupd": "🔄 GPSを更新", "gwait": "GPSを検索中…", "gacc": "精度（端末の推定、保証なし）：", "gdiff": "GPSとIPの距離（約）：", "gdeny": "位置情報の許可が拒否されました", "gunav": "GPSの位置情報がありません", "gslow": "GPSがタイムアウトしました。再試行してください", "gnone": "GPSにはHTTPSまたはlocalhostが必要です", "nomap": "IPに座標がないため、IPのピンはありません", "approx": "ピンはIPによるおおよその位置で、実際のGPSではありません。地図はOpenStreetMapから取得します。", "reset": "表示を戻す", "mapfail": "地図を開けません", "ip": "IP", "ask": "IPを調べるには、あなたのグローバルIP（と検索するIP）がipwho.isに送信されます。同意しますか？", "agree": "同意して調べる", "revoke": "同意を取り消す", "ph": "IP（例：8.8.8.8）", "nocopy": "自動コピーできません。下のIPを長押ししてコピーしてください。", "nosave": "保存できません。ブラウザが保存を禁止しているか、容量がいっぱいです。", "manual": "これは手動で検索したアドレスで、保存されません。入力欄を空にして🔍を押すと履歴が見られます。", "bad": "無効なIPアドレスです", "on": "ブラウザ上は接続中", "off": "ブラウザ上はオフライン", "local": "履歴はこの端末にのみ保存され、どこにも送信されません。", "org": "組織", "net": "ネットワーク", "keep": "IP履歴をこの端末に保存する", "changed": "IPが変わりました。以前：", "type": "種類", "area": "地域", "tz": "タイムゾーン", "cc": "国", "city": "都市（おおよそ）", "isp": "プロバイダー", "copy": "IPをコピー", "done": "コピーしました", "wait": "検索中…", "fail": "検索に失敗しました。接続を確認してください", "note": "IPから推定した都市は誤ることがあり、実際の位置ではありません。タップするとIPがipwho.isに送信されます。"},
    vi: {"iptitle": "Vị trí IP (ước tính)", "legend": "Bản đồ: ghim xanh dương = IP · chấm xanh lá = GPS", "gtitle": "GPS điện thoại", "gnote": "Chỉ đọc khi bạn chạm. Không gửi đến ipwho.is và không lưu. Bản đồ khu vực hiển thị lấy từ OpenStreetMap.", "greset": "Về vị trí GPS", "gget": "📍 Lấy GPS", "gupd": "🔄 Cập nhật GPS", "gwait": "Đang tìm GPS…", "gacc": "Độ chính xác (thiết bị ước tính, không bảo đảm): ", "gdiff": "GPS và IP cách nhau khoảng: ", "gdeny": "Quyền vị trí bị từ chối", "gunav": "Không có vị trí GPS", "gslow": "GPS quá thời gian, hãy thử lại", "gnone": "GPS cần HTTPS hoặc localhost", "nomap": "IP không có tọa độ nên không có ghim IP", "approx": "Ghim là vị trí ước tính theo IP, không phải GPS thật. Bản đồ từ OpenStreetMap.", "reset": "Về lại ghim", "mapfail": "Không mở được bản đồ", "ip": "IP", "ask": "Để tra IP, IP công khai của bạn (và IP bạn tìm) được gửi đến ipwho.is. Bạn đồng ý không?", "agree": "Đồng ý và tra cứu", "revoke": "Rút lại đồng ý", "ph": "IP (vd. 8.8.8.8)", "nocopy": "Không sao chép được. Nhấn giữ IP bên dưới để sao chép.", "nosave": "Không lưu được: trình duyệt chặn lưu trữ hoặc đã đầy.", "manual": "Đây là IP bạn tìm thủ công, không được lưu. Để trống ô và chạm 🔍 để xem lịch sử.", "bad": "Địa chỉ IP không hợp lệ", "on": "trình duyệt báo đang kết nối", "off": "trình duyệt báo ngoại tuyến", "local": "Lịch sử chỉ lưu trên máy này, không gửi đi đâu.", "org": "Tổ chức", "net": "Mạng", "keep": "Lưu lịch sử IP của tôi trên máy này", "changed": "IP đã đổi, trước đó: ", "type": "Loại", "area": "Khu vực", "tz": "Múi giờ", "cc": "Quốc gia", "city": "Thành phố (ước tính)", "isp": "Nhà mạng", "copy": "Sao chép IP", "done": "Đã sao chép", "wait": "Đang tra cứu…", "fail": "Tra cứu thất bại, kiểm tra mạng", "note": "Thành phố theo IP có thể sai, không phải vị trí thật. Khi chạm, IP của bạn được gửi đến ipwho.is."},
    th: {"iptitle": "ตำแหน่ง IP (โดยประมาณ)", "legend": "แผนที่: หมุดสีน้ำเงิน = IP · จุดสีเขียว = GPS", "gtitle": "GPS โทรศัพท์", "gnote": "อ่านเฉพาะเมื่อคุณแตะ ไม่ส่งไป ipwho.is และไม่บันทึก แผนที่บริเวณที่แสดงมาจาก OpenStreetMap", "greset": "กลับไปที่ GPS", "gget": "📍 หา GPS", "gupd": "🔄 อัปเดต GPS", "gwait": "กำลังหา GPS…", "gacc": "ความแม่นยำ (อุปกรณ์ประมาณ ไม่รับประกัน): ", "gdiff": "GPS และ IP ห่างกันประมาณ: ", "gdeny": "ไม่ได้รับอนุญาตตำแหน่ง", "gunav": "ไม่มีข้อมูล GPS", "gslow": "GPS ใช้เวลานานเกินไป ลองใหม่", "gnone": "GPS ต้องใช้ HTTPS หรือ localhost", "nomap": "IP ไม่มีพิกัด จึงไม่มีหมุด IP", "approx": "หมุดเป็นตำแหน่งโดยประมาณจาก IP ไม่ใช่ GPS จริง แผนที่จาก OpenStreetMap", "reset": "กลับไปที่หมุด", "mapfail": "เปิดแผนที่ไม่ได้", "ip": "IP", "ask": "การค้นหา IP จะส่ง IP สาธารณะของคุณ (และ IP ที่คุณค้นหา) ไป ipwho.is คุณยินยอมหรือไม่", "agree": "ยินยอมและค้นหา", "revoke": "ถอนความยินยอม", "ph": "IP (เช่น 8.8.8.8)", "nocopy": "คัดลอกอัตโนมัติไม่ได้ กดค้างที่ IP ด้านล่างแล้วคัดลอก", "nosave": "บันทึกไม่ได้ เบราว์เซอร์อาจบล็อกหรือพื้นที่เต็ม", "manual": "นี่คือ IP ที่ค้นหาเอง ไม่ถูกบันทึก เว้นช่องว่างแล้วแตะ 🔍 เพื่อดูประวัติ", "bad": "IP ไม่ถูกต้อง", "on": "เบราว์เซอร์แจ้งว่าเชื่อมต่อ", "off": "เบราว์เซอร์แจ้งว่าออฟไลน์", "local": "ประวัติเก็บในอุปกรณ์นี้เท่านั้น ไม่ส่งไปที่ใด", "org": "องค์กร", "net": "เครือข่าย", "keep": "จำประวัติ IP ของฉันในอุปกรณ์นี้", "changed": "IP เปลี่ยนแล้ว ก่อนหน้า: ", "type": "ประเภท", "area": "ภูมิภาค", "tz": "เขตเวลา", "cc": "ประเทศ", "city": "เมือง (โดยประมาณ)", "isp": "ผู้ให้บริการอินเทอร์เน็ต", "copy": "คัดลอก IP", "done": "คัดลอกแล้ว", "wait": "กำลังค้นหา…", "fail": "ค้นหา IP ไม่ได้ ตรวจสอบอินเทอร์เน็ต", "note": "เมืองที่ได้จาก IP อาจผิด ไม่ใช่ตำแหน่งจริง เมื่อแตะ IP ของคุณจะถูกส่งไป ipwho.is"},
    lo: {"iptitle": "ຕຳແໜ່ງ IP (ປະມານ)", "legend": "ແຜນທີ່: ໝຸດສີຟ້າ = IP · ຈຸດສີຂຽວ = GPS", "gtitle": "GPS ໂທລະສັບ", "gnote": "ອ່ານສະເພາະເມື່ອທ່ານກົດ ບໍ່ສົ່ງໄປ ipwho.is ແລະບໍ່ບັນທຶກ ແຜນທີ່ມາຈາກ OpenStreetMap", "greset": "ກັບໄປ GPS", "gget": "📍 ຊອກ GPS", "gupd": "🔄 ອັບເດດ GPS", "gwait": "ກຳລັງຊອກ GPS…", "gacc": "ຄວາມແມ່ນຍຳ (ອຸປະກອນປະມານ ບໍ່ຮັບປະກັນ): ", "gdiff": "GPS ແລະ IP ຫ່າງກັນປະມານ: ", "gdeny": "ບໍ່ໄດ້ຮັບອະນຸຍາດຕຳແໜ່ງ", "gunav": "ບໍ່ມີຂໍ້ມູນ GPS", "gslow": "GPS ໃຊ້ເວລາດົນເກີນໄປ ລອງໃໝ່", "gnone": "GPS ຕ້ອງໃຊ້ HTTPS ຫຼື localhost", "nomap": "IP ບໍ່ມີພິກັດ ຈຶ່ງບໍ່ມີໝຸດ IP", "approx": "ໝຸດເປັນຕຳແໜ່ງປະມານຈາກ IP ບໍ່ແມ່ນ GPS ຈິງ ແຜນທີ່ຈາກ OpenStreetMap", "reset": "ກັບໄປໝຸດ", "mapfail": "ເປີດແຜນທີ່ບໍ່ໄດ້", "ip": "IP", "ask": "ການຊອກ IP ຈະສົ່ງ IP ສາທາລະນະຂອງທ່ານ (ແລະ IP ທີ່ທ່ານຊອກ) ໄປ ipwho.is ທ່ານຍິນຍອມບໍ?", "agree": "ຍິນຍອມ ແລະ ຊອກ", "revoke": "ຖອນການຍິນຍອມ", "ph": "IP (ເຊັ່ນ 8.8.8.8)", "nocopy": "ສຳເນົາອັດຕະໂນມັດບໍ່ໄດ້ ກົດຄ້າງທີ່ IP ຂ້າງລຸ່ມ", "nosave": "ບັນທຶກບໍ່ໄດ້ browser ອາດປິດກັ້ນ ຫຼືພື້ນທີ່ເຕັມ", "manual": "ນີ້ແມ່ນ IP ທີ່ຊອກເອງ ບໍ່ຖືກບັນທຶກ ປະຊ່ອງວ່າງແລ້ວກົດ 🔍 ເພື່ອເບິ່ງປະຫວັດ", "bad": "IP ບໍ່ຖືກຕ້ອງ", "on": "browser ແຈ້ງວ່າເຊື່ອມຕໍ່", "off": "browser ແຈ້ງວ່າອອບລາຍ", "local": "ປະຫວັດເກັບໃນອຸປະກອນນີ້ເທົ່ານັ້ນ ບໍ່ສົ່ງໄປໃສ", "org": "ອົງກອນ", "net": "ເຄືອຂ່າຍ", "keep": "ຈື່ປະຫວັດ IP ຂອງຂ້ອຍໃນອຸປະກອນນີ້", "changed": "IP ປ່ຽນແລ້ວ ກ່ອນໜ້າ: ", "type": "ປະເພດ", "area": "ພາກພື້ນ", "tz": "ເຂດເວລາ", "cc": "ປະເທດ", "city": "ເມືອງ (ປະມານ)", "isp": "ຜູ້ໃຫ້ບໍລິການອິນເຕີເນັດ", "copy": "ສຳເນົາ IP", "done": "ສຳເນົາແລ້ວ", "wait": "ກຳລັງຊອກ…", "fail": "ຊອກ IP ບໍ່ໄດ້ ກວດອິນເຕີເນັດ", "note": "ເມືອງຈາກ IP ອາດຜິດ ບໍ່ແມ່ນຕຳແໜ່ງຈິງ ເມື່ອກົດ IP ຂອງທ່ານຈະຖືກສົ່ງໄປ ipwho.is"},
    my: {"iptitle": "IP တည်နေရာ (ခန့်မှန်း)", "legend": "မြေပုံ: အပြာရောင် pin = IP · အစိမ်းစက် = GPS", "gtitle": "ဖုန်း GPS", "gnote": "နှိပ်မှသာ ဖတ်သည်။ ipwho.is သို့ မပို့ပါ၊ မသိမ်းပါ။ မြေပုံကို OpenStreetMap မှ ရယူသည်။", "greset": "GPS သို့ပြန်", "gget": "📍 GPS ရှာရန်", "gupd": "🔄 GPS အသစ်ယူ", "gwait": "GPS ရှာနေသည်…", "gacc": "တိကျမှု (စက်၏ခန့်မှန်းချက်၊ အာမမခံ) - ", "gdiff": "GPS နှင့် IP အကွာအဝေး ခန့်မှန်း - ", "gdeny": "တည်နေရာခွင့်ပြုချက် ငြင်းပယ်ခံရသည်", "gunav": "GPS ဒေတာ မရှိပါ", "gslow": "GPS ကြာလွန်းသည်၊ ထပ်ကြိုးစားပါ", "gnone": "GPS အတွက် HTTPS သို့မဟုတ် localhost လိုသည်", "nomap": "IP တွင် ကိုဩဒိနိတ်မရှိ၍ pin မထားပါ", "approx": "pin သည် IP အရ ခန့်မှန်းတည်နေရာဖြစ်ပြီး GPS အစစ်မဟုတ်ပါ။ မြေပုံ OpenStreetMap မှ။", "reset": "pin သို့ပြန်", "mapfail": "မြေပုံ ဖွင့်မရပါ", "ip": "IP", "ask": "IP ရှာရန် သင့် public IP (နှင့် သင်ရှာသော IP) ကို ipwho.is သို့ ပို့ပါမည်။ သဘောတူပါသလား။", "agree": "သဘောတူပြီး ရှာမည်", "revoke": "သဘောတူညီချက် ရုပ်သိမ်း", "ph": "IP (ဥပမာ 8.8.8.8)", "nocopy": "အလိုအလျောက် ကူးမရပါ။ အောက်ရှိ IP ကို ဖိထားပြီး ကူးပါ။", "nosave": "မသိမ်းနိုင်ပါ။ browser က ပိတ်ထားခြင်း သို့မဟုတ် နေရာပြည့်ခြင်း ဖြစ်နိုင်သည်။", "manual": "ဤသည် ကိုယ်တိုင်ရှာသော IP ဖြစ်၍ မသိမ်းပါ။ မှတ်တမ်းကြည့်ရန် အကွက်ကိုလွတ်ထားပြီး 🔍 ကို နှိပ်ပါ။", "bad": "IP မမှန်ပါ", "on": "browser အရ ချိတ်ဆက်ထားသည်", "off": "browser အရ အော့ဖ်လိုင်း", "local": "မှတ်တမ်းကို ဤစက်တွင်သာ သိမ်းပြီး မည်သည့်နေရာသို့မျှ မပို့ပါ။", "org": "အဖွဲ့အစည်း", "net": "ကွန်ရက်", "keep": "ကျွန်ုပ်၏ IP မှတ်တမ်းကို ဤစက်တွင် သိမ်းမည်", "changed": "IP ပြောင်းသွားသည်၊ ယခင် - ", "type": "အမျိုးအစား", "area": "ဒေသ", "tz": "အချိန်ဇုန်", "cc": "နိုင်ငံ", "city": "မြို့ (ခန့်မှန်း)", "isp": "အင်တာနက်ကုမ္ပဏီ", "copy": "IP ကူးရန်", "done": "ကူးပြီး", "wait": "ရှာနေသည်…", "fail": "IP ရှာမရပါ၊ အင်တာနက် စစ်ပါ", "note": "IP အရ မြို့သည် မှားနိုင်ပြီး တည်နေရာအစစ် မဟုတ်ပါ။ နှိပ်လျှင် သင့် IP ကို ipwho.is သို့ ပို့သည်။"},
    ko: {"iptitle": "IP 위치 (대략)", "legend": "지도: 파란 핀 = IP · 초록 점 = GPS", "gtitle": "휴대폰 GPS", "gnote": "누를 때만 읽습니다. ipwho.is로 보내거나 저장하지 않습니다. 표시 영역의 지도는 OpenStreetMap에서 가져옵니다.", "greset": "GPS로 돌아가기", "gget": "📍 GPS 가져오기", "gupd": "🔄 GPS 업데이트", "gwait": "GPS 찾는 중…", "gacc": "정확도 (기기 추정, 보장 안 됨): ", "gdiff": "GPS와 IP의 거리 약: ", "gdeny": "위치 권한이 거부되었습니다", "gunav": "GPS 위치를 사용할 수 없습니다", "gslow": "GPS 시간 초과, 다시 시도하세요", "gnone": "GPS는 HTTPS 또는 localhost가 필요합니다", "nomap": "IP에 좌표가 없어 IP 핀이 없습니다", "approx": "핀은 IP 기반의 대략적인 위치이며 실제 GPS가 아닙니다. 지도는 OpenStreetMap에서 가져옵니다.", "reset": "핀으로 돌아가기", "mapfail": "지도를 열 수 없습니다", "ip": "IP", "ask": "IP를 조회하려면 공인 IP(및 검색하는 IP)가 ipwho.is로 전송됩니다. 동의하십니까?", "agree": "동의하고 조회", "revoke": "동의 철회", "ph": "IP (예: 8.8.8.8)", "nocopy": "복사할 수 없습니다. 아래 IP를 길게 눌러 복사하세요.", "nosave": "저장할 수 없습니다. 브라우저가 저장을 차단했거나 공간이 가득 찼습니다.", "manual": "직접 검색한 주소는 저장되지 않습니다. 입력란을 비우고 🔍를 누르면 기록이 보입니다.", "bad": "올바른 IP 주소가 아닙니다", "on": "브라우저: 연결됨", "off": "브라우저: 오프라인", "local": "기록은 이 기기에만 저장되며 어디에도 전송되지 않습니다.", "org": "조직", "net": "네트워크", "keep": "이 기기에 내 IP 기록 저장", "changed": "IP가 변경됨, 이전: ", "type": "유형", "area": "지역", "tz": "시간대", "cc": "국가", "city": "도시 (대략)", "isp": "인터넷 제공업체", "copy": "IP 복사", "done": "복사됨", "wait": "조회 중…", "fail": "조회 실패, 인터넷을 확인하세요", "note": "IP로 추정한 도시는 틀릴 수 있으며 실제 위치가 아닙니다. 누르면 IP가 ipwho.is로 전송됩니다."}
  };
  const t = () => { let l = "km"; try { l = localStorage.getItem("cai:lang") || "km"; } catch (e) {} return T[l] || T.en; };
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const b = el("button"); b.id = "gip";
  b.innerHTML = '<svg aria-hidden="true"><use href="#i-globe"/></svg> IP';
  at.parentNode.append(b);
  const box = el("div", "", "card"); box.hidden = true; at.parentNode.after(box);
  let data = null, mine = false, unsaved = false, state = "", prev = "", agreed = false, pending = "";
  const inp = el("input"); inp.type = "text"; inp.placeholder = t().ph; inp.style.cssText = "flex:1;min-width:140px";
  const go = el("button", "🔍"); const form = el("div", "", "row"); form.style.marginTop = "8px"; const msg = el("div", "", "warn"); form.append(inp, go, msg);
  const valid = q => /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/.test(q) || (q.includes(":") && /^[0-9a-fA-F:.]{2,45}$/.test(q) && (() => { try { new URL("http://[" + q + "]/"); return true; } catch (e) { return false; } })());
  const HK = "cai:iphist";
  const readH = () => { try { const v = JSON.parse(localStorage.getItem(HK)); return Array.isArray(v) ? v.filter(x => x && typeof x.ip === "string" && valid(x.ip) && typeof x.t === "number" && x.t > 0 && x.t <= 8.64e15) : null; } catch (e) { return null; } };
  const writeH = v => { try { if (v) localStorage.setItem(HK, JSON.stringify(v)); else localStorage.removeItem(HK); return true; } catch (e) { return false; } };
  const history = L => {
    let h = readH();
    if (h && mine && (!h.length || h[h.length - 1].ip !== data.ip)) {
      if (h.length) prev = h[h.length - 1].ip;
      const next = h.concat({ ip: data.ip, t: Date.now() }).slice(-20); if (writeH(next)) h = next; else unsaved = true;
    }
    if (prev) box.append(el("div", L.changed + prev, "warn"));
    const lab = el("label"), ck = el("input"); ck.type = "checkbox"; ck.checked = !!h; lab.append(ck, el("span", L.keep));
    ck.onchange = () => { unsaved = !writeH(ck.checked ? (mine ? [{ ip: data.ip, t: Date.now() }] : []) : null); draw(); };
    box.append(lab, el("div", L.local, "mu"));
    if (unsaved) box.append(el("div", L.nosave, "warn")); unsaved = false;
    (h || []).slice(-5).reverse().forEach(x => box.append(el("div", new Date(x.t).toLocaleString() + " · " + x.ip, "mu")));
  };
  let map = null, drawn = 0;
  const drop = () => { drawn++; making = false; marks = []; if (map) { map.remove(); map = null; } };
  const coord = (v, max) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= max;
  let lib = null;
  const leaflet = () => window.L ? Promise.resolve(window.L) : lib || (lib = new Promise((ok, no) => {
    const c = document.createElement("link"); c.rel = "stylesheet"; c.href = "vendor/jsdelivr/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(c);
    const j = document.createElement("script"); j.src = "vendor/jsdelivr/leaflet@1.9.4/dist/leaflet.js"; j.onload = () => ok(window.L); j.onerror = e => { lib = null; c.remove(); j.remove(); no(e); }; document.head.appendChild(j);
  }));
  let gps = null, gerr = "", busy = false, turn = 0, gsec = null, gview = null, greset = null, making = false, marks = [];
  const forget = () => { turn++; gps = null; gerr = ""; busy = false; };
  const km = (a, b) => { const r = Math.PI / 180, h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); };
  const ipAt = () => data && coord(data.latitude, 90) && coord(data.longitude, 180) ? [data.latitude, data.longitude] : null;
  const zoom = () => gps.acc > 2000 ? 11 : gps.acc > 200 ? 14 : 16;
  const home = () => {
    if (!map) return;
    const ip = ipAt(), me = gps && [gps.lat, gps.lon];
    if (ip && me) map.fitBounds([ip, me], { padding: [30, 30], maxZoom: 15 }); else if (ip) map.setView(ip, 10); else if (me) map.setView(me, zoom());
  };
  const gpsMap = () => {
    if (making || !gview) return;
    const n = drawn, view = gview; making = true; view.hidden = false; view.textContent = "";
    leaflet().then(M => {
      if (n !== drawn) return;
      making = false; if (!gps) return;
      try {
        map = M.map(view).setView([gps.lat, gps.lon], zoom());
        M.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
      } catch (e) { if (map) { map.remove(); map = null; } throw e; }
      greset.hidden = false; mark();
    }).catch(() => { if (n !== drawn) return; making = false; view.textContent = t().mapfail; });
  };
  const gpsSection = () => {
    gsec = el("div"); gsec.style.marginTop = "12px";
    gview = el("div", "", "rqmap"); gview.hidden = true; gview.style.cssText = "height:260px;border-radius:12px;margin-top:8px";
    greset = el("button", t().greset); greset.hidden = true; greset.onclick = home;
    box.append(gsec, gview, greset); paintGps();
  };
  const mark = () => {
    marks.forEach(m => m.remove()); marks = [];
    if (!gps) return;
    if (!map) { if (!ipAt()) gpsMap(); return; }
    const me = [gps.lat, gps.lon];
    try {
      if (gps.acc !== null) marks.push(window.L.circle(me, { radius: gps.acc, color: "#16a34a", weight: 1 }).addTo(map));
      marks.push(window.L.circleMarker(me, { radius: 8, color: "#16a34a", fillOpacity: 0.9 }).addTo(map));
      home();
    } catch (e) {}
  };
  const paintGps = () => {
    const L = t(), y = el("button", gps ? L.gupd : L.gget);
    gsec.textContent = ""; y.disabled = busy; y.onclick = locate;
    gsec.append(el("b", L.gtitle), el("div", L.gnote, "mu"), y);
    if (busy) gsec.append(el("div", L.gwait, "mu"));
    if (gerr) gsec.append(el("div", L[gerr], "warn"));
    if (gps) {
      gsec.append(el("div", "Latitude " + gps.lat.toFixed(5) + " · Longitude " + gps.lon.toFixed(5), "mu"), el("div", L.gacc + (gps.acc === null ? "—" : "±" + Math.round(gps.acc) + " m") + " · " + new Date(gps.t).toLocaleTimeString(), "mu"));
      const ip = ipAt(); if (ip) { const d = km(ip, [gps.lat, gps.lon]); gsec.append(el("div", L.gdiff + (d < 1 ? Math.round(d * 1000) + " m" : d.toFixed(1) + " km"), "warn"), el("div", L.legend, "mu")); }
    }
    mark();
  };
  const locate = () => {
    if (busy) return;
    if (!navigator.geolocation || window.isSecureContext === false) { gerr = "gnone"; return paintGps(); }
    const own = ++turn;
    const end = err => { if (own !== turn) return; busy = false; gerr = err; paintGps(); };
    busy = true; gerr = ""; paintGps();
    navigator.geolocation.getCurrentPosition(p => {
      if (own !== turn) return;
      const c = p && p.coords;
      if (!c || !coord(c.latitude, 90) || !coord(c.longitude, 180)) return end("gunav");
      gps = { lat: c.latitude, lon: c.longitude, acc: Number.isFinite(c.accuracy) && c.accuracy >= 0 ? c.accuracy : null, t: Date.now() };
      end("");
    }, e => end(e && e.code === 1 ? "gdeny" : e && e.code === 3 ? "gslow" : "gunav"), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };
  const showMap = L => {
    const mine_ = drawn, lat = data.latitude, lon = data.longitude;
    if (!coord(lat, 90) || !coord(lon, 180)) return box.append(el("div", L.nomap, "mu"));
    const at = [lat, lon], view = el("div", "", "rqmap"), reset = el("button", L.reset);
    view.style.cssText = "height:260px;border-radius:12px;margin-top:8px";
    box.append(el("div", "Latitude " + lat.toFixed(4) + " · Longitude " + lon.toFixed(4), "mu"), el("div", L.approx, "warn"), view, reset);
    leaflet().then(M => {
      if (mine_ !== drawn) return;
      try {
      map = M.map(view).setView(at, 10);
      M.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
      M.marker(at).addTo(map);
      reset.onclick = home;
      } catch (e) { if (map) { map.remove(); map = null; } throw e; }
      mark();
    }).catch(() => { view.textContent = L.mapfail; });
  };
  const draw = () => {
    if (!data) return;
    const L = t(); drop(); box.textContent = "";
    [[L.ip, data.ip], [L.type, data.type], [L.cc, data.country], [L.area, data.region], [L.tz, data.timezone && data.timezone.id], [L.city, data.city], [L.isp, data.connection && data.connection.isp], ["ASN", data.connection && data.connection.asn], [L.org, data.connection && data.connection.org], [L.net, (navigator.onLine ? L.on : L.off) + (navigator.connection && navigator.connection.effectiveType ? " · " + navigator.connection.effectiveType : "")]].forEach(([k, v]) => { const r = el("div", "", "r"); r.append(el("span", k), el("b", (typeof v === "string" && v) || typeof v === "number" ? String(v) : "—")); box.append(r); });
    box.append(el("b", L.iptitle)); showMap(L);
    gpsSection();
    const c = el("button", L.copy);
    const alt = el("div");
    c.onclick = async () => {
      alt.textContent = "";
      try { await navigator.clipboard.writeText(data.ip); c.textContent = L.done; }
      catch (e) {
        const f = el("input"); f.type = "text"; f.readOnly = true; f.value = data.ip; f.style.cssText = "width:100%";
        alt.append(el("div", L.nocopy, "warn"), f);
        try { f.focus(); f.select(); } catch (x) {}
      }
    };
    box.append(c, alt); if (mine) history(L); else box.append(el("div", L.manual, "warn")); const no = el("button", L.revoke);
    no.onclick = () => { agreed = false; try { localStorage.removeItem(OK); } catch (e) {} data = null; forget(); ask(""); };
    box.append(el("div", L.note, "mu"), form, no);
  };
  let ctl = null;
  const failed = () => { drop(); box.textContent = t().fail; box.append(form); gpsSection(); };
  const OK = "cai:ipok";
  const consented = () => { if (agreed) return true; try { return localStorage.getItem(OK) === "1"; } catch (e) { return false; } };
  const ask = q => {
    drop(); state = "ask"; pending = q; box.textContent = ""; go.disabled = false;
    const L = t(), y = el("button", L.agree);
    y.onclick = () => { agreed = true; try { localStorage.setItem(OK, "1"); } catch (e) {} look(pending); };
    box.append(el("div", L.ask, "warn"), y); gpsSection();
  };
  const look = async q => {
    if (!consented()) return ask(q);
    const own = ctl = typeof AbortController === "function" ? new AbortController() : { abort() {} };
    let timer;
    const late = new Promise((_, no) => { timer = setTimeout(() => { own.abort(); no(new Error("timeout")); }, 10000); });
    drop(); forget(); state = "wait"; prev = ""; msg.textContent = ""; box.textContent = t().wait; go.disabled = true;
    try {
      const [r, j] = await Promise.race([fetch("https://ipwho.is/" + encodeURIComponent(q), { signal: own.signal }).then(async r => [r, await r.json()]), late]);
      if (ctl !== own) return;
      if (!r.ok || !j.success || typeof j.ip !== "string" || !valid(j.ip)) throw new Error("lookup");
      data = j; mine = !q; state = "ok"; draw();
    } catch (e) { if (ctl !== own) return; data = null; state = "fail"; failed(); }
    finally { clearTimeout(timer); }
    go.disabled = false;
  };
  b.onclick = () => {
    box.hidden = !box.hidden;
    if (box.hidden) { drop(); forget(); if (ctl) ctl.abort(); ctl = null; go.disabled = false; } else { inp.value = ""; look(""); }
  };
  go.onclick = () => { const q = inp.value.trim(); if (!q || valid(q)) look(q); else msg.textContent = t().bad; };
  addEventListener("cai:lang", () => {
    inp.placeholder = t().ph;
    if (msg.textContent) msg.textContent = t().bad;
    if (state === "wait") box.textContent = t().wait;
    else if (state === "fail") failed();
    else if (state === "ask") ask(pending);
    else draw();
  });
})();
