(() => {
  const host = document.getElementById("v-cam"); if (!host) return;
  const d = document.createElement("div"); d.className = "card";
  d.innerHTML = '<h3>រកវត្ថុស្វ័យប្រវត្តិ · Auto find · 自动识别 · ค้นหาอัตโนมัติ · Tìm tự động · ຄົ້ນຫາອັດຕະໂນມັດ · 自動検出 · 자동 찾기 · Recherche auto (សាកល្បង)</h3><div class="mu">ថត ឬជ្រើសរូប AI នឹងរកដោយស្វ័យប្រវត្តិ។ លើកដំបូងទាញម៉ូដែលធំ សូមប្រើ Wi-Fi។ លទ្ធផលអាចខុស។<br>Take or pick a photo. The first use downloads a large model; use Wi-Fi. Results can be wrong.<br>拍照或选择照片。首次使用需下载大型模型，请用 Wi-Fi。结果可能有误。<br>ถ่ายหรือเลือกรูป การใช้ครั้งแรกต้องดาวน์โหลดโมเดลขนาดใหญ่ กรุณาใช้ Wi-Fi ผลลัพธ์อาจผิดพลาด<br>Chụp hoặc chọn ảnh. Lần đầu sẽ tải mô hình lớn, hãy dùng Wi-Fi. Kết quả có thể sai.<br>ຖ່າຍ ຫຼື ເລືອກຮູບ. ການນຳໃຊ້ຄັ້ງທຳອິດຕ້ອງດາວໂຫຼດໂມເດວໃຫຍ່ ກະລຸນາໃຊ້ Wi-Fi. ຜົນລັບອາດຜິດພາດ.<br>写真を撮るか選んでください。初回は大きなモデルをダウンロードします。Wi-Fiをご利用ください。結果は誤っている場合があります。<br>사진을 찍거나 선택하세요. 처음 사용 시 큰 모델을 다운로드하므로 Wi-Fi를 사용하세요. 결과가 틀릴 수 있습니다.<br>Prenez ou choisissez une photo. Le premier usage télécharge un grand modèle, utilisez le Wi-Fi. Les résultats peuvent être faux.</div><input type="file" accept="image/*" style="margin-top:8px"><input type="text" placeholder="cup, chair, brick" style="width:100%;margin-top:8px"><div class="row" style="margin-top:8px"><button>រក និងរាប់</button><span class="mu"></span></div><canvas style="width:100%;margin-top:8px"></canvas>';
  host.append(d);
  const [f, q] = d.querySelectorAll("input"), b = d.querySelector("button"), s = d.querySelector("span"), c = d.querySelector("canvas");
  c.height = 0;
  const keepBtn = document.createElement("button"); keepBtn.textContent = "រក្សាក្នុងប្រវត្តិ"; keepBtn.hidden = true; d.append(keepBtn);
  let last = null;
  keepBtn.onclick = () => { hist.push(Object.assign({ id: "s" + Date.now(), time: new Date().toISOString(), mode: "find", n: 1, hasGps: false, gps: null }, last)); hist = hist.slice(-30); ls.set("cai:hist", hist); keepBtn.hidden = true; toast("រក្សាទុកហើយ"); };
  let det;
  const KH = {"cup":"ពែង","bottle":"ដប","plate":"ចាន","bowl":"ចានគោម","spoon":"ស្លាបព្រា","fork":"សម","knife":"កាំបិត","pot":"ឆ្នាំង","pan":"ខ្ទះ","chair":"កៅអី","table":"តុ","bed":"គ្រែ","fan":"កង្ហារ","lamp":"ចង្កៀង","phone":"ទូរស័ព្ទ","laptop":"កុំព្យូទ័រ","television":"ទូរទស្សន៍","book":"សៀវភៅ","pen":"ប៊ិច","bag":"កាបូប","shoe":"ស្បែកជើង","hat":"មួក","key":"សោ","watch":"នាឡិកា","glasses":"វ៉ែនតា","umbrella":"ឆ័ត្រ","bucket":"ធុង","broom":"អំបោស","hammer":"ញញួរ","screwdriver":"ទួណឺវីស","brick":"ឥដ្ឋ","pipe":"ទុយោ","wooden plank":"ក្តារ","mango":"ស្វាយ","banana":"ចេក","coconut":"ដូង","egg":"ស៊ុត","person":"មនុស្ស","motorcycle":"ម៉ូតូ","car":"ឡាន","glass":"កែវ","can":"កំប៉ុង","jar":"ក្រឡ","kettle":"កំសៀវ","tray":"ថាស","chopsticks":"ចង្កឹះ","refrigerator":"ទូទឹកកក","stove":"ចង្ក្រាន","rice cooker":"ឆ្នាំងបាយអគ្គិសនី","blender":"ម៉ាស៊ីនក្រឡុក","sink":"ឡាបូ","faucet":"ក្បាលម៉ាស៊ីនទឹក","basket":"កន្ត្រក","box":"ប្រអប់","plastic bag":"ថង់ប្លាស្ទិក","bench":"ជើងម៉ា","sofa":"សាឡុង","cabinet":"ទូ","shelf":"ធ្នើ","door":"ទ្វារ","window":"បង្អួច","curtain":"វាំងនន","mirror":"កញ្ចក់","clock":"នាឡិកាជញ្ជាំង","picture frame":"ស៊ុមរូប","pillow":"ខ្នើយ","blanket":"ភួយ","mosquito net":"មុង","mat":"កន្ទេល","light bulb":"អំពូលភ្លើង","air conditioner":"ម៉ាស៊ីនត្រជាក់","washing machine":"ម៉ាស៊ីនបោកខោអាវ","iron":"ឆ្នាំងអ៊ុត","trash can":"ធុងសំរាម","toothbrush":"ច្រាសដុសធ្មេញ","soap":"សាប៊ូ","towel":"កន្សែង","comb":"ក្រាស់","toilet":"បង្គន់","keyboard":"ក្ដារចុច","computer mouse":"កណ្ដុរកុំព្យូទ័រ","monitor":"អេក្រង់","printer":"ម៉ាស៊ីនបោះពុម្ព","camera":"កាមេរ៉ា","headphones":"កាស","speaker":"ឧបាល័រ","remote control":"តេឡេបញ្ជា","charger":"ឆ្នាំងសាក","cable":"ខ្សែ","battery":"ថ្ម","calculator":"ម៉ាស៊ីនគិតលេខ","pencil":"ខ្មៅដៃ","ruler":"បន្ទាត់","eraser":"ជ័រលុប","scissors":"កន្ត្រៃ","notebook":"សៀវភៅសរសេរ","paper":"ក្រដាស","envelope":"ស្រោមសំបុត្រ","shirt":"អាវ","trousers":"ខោ","skirt":"សំពត់","dress":"រ៉ូប","sock":"ស្រោមជើង","sandal":"ស្បែកជើងផ្ទាត់","belt":"ខ្សែក្រវាត់","glove":"ស្រោមដៃ","helmet":"មួកសុវត្ថិភាព","mask":"ម៉ាស់","ring":"ចិញ្ចៀន","necklace":"ខ្សែក","wallet":"កាបូបលុយ","suitcase":"វ៉ាលី","saw":"រណារ","pliers":"ដង្កាប់","wrench":"ម៉ាឡេត","nail":"ដែកគោល","shovel":"ប៉ែល","hoe":"ចបកាប់","axe":"ពូថៅ","rope":"ខ្សែពួរ","ladder":"ជណ្ដើរ","wheelbarrow":"រទេះរុញ","bamboo":"ឫស្សី","rock":"ដុំថ្ម","sand":"ខ្សាច់","cement bag":"បាវស៊ីម៉ងត៍","sack":"បាវ","barrel":"ធុងធំ","jerrycan":"កាន","bicycle":"កង់","car wheel":"កង់ឡាន","truck":"ឡានដឹកទំនិញ","bus":"ឡានក្រុង","tractor":"ត្រាក់ទ័រ","boat":"ទូក","airplane":"យន្តហោះ","traffic light":"ភ្លើងចរាចរ","dog":"ឆ្កែ","cat":"ឆ្មា","chicken":"មាន់","duck":"ទា","pig":"ជ្រូក","cow":"គោ","buffalo":"ក្របី","goat":"ពពែ","horse":"សេះ","fish":"ត្រី","bird":"បក្សី","frog":"កង្កែប","snake":"ពស់","butterfly":"មេអំបៅ","apple":"ផ្លែប៉ោម","orange":"ក្រូច","watermelon":"ឪឡឹក","pineapple":"ម្នាស់","papaya":"ល្ហុង","durian":"ធុរេន","grapes":"ទំពាំងបាយជូរ","lemon":"ក្រូចឆ្មា","tomato":"ប៉េងប៉ោះ","potato":"ដំឡូងបារាំង","onion":"ខ្ទឹមបារាំង","garlic":"ខ្ទឹមស","chili":"ម្ទេស","cucumber":"ត្រសក់","carrot":"ការ៉ុត","cabbage":"ស្ពៃក្ដោប","pumpkin":"ល្ពៅ","corn":"ពោត","mushroom":"ផ្សិត","bread":"នំប៉័ង","cake":"នំខេក","meat":"សាច់","flower":"ផ្កា","tree":"ដើមឈើ","leaf":"ស្លឹកឈើ","ball":"បាល់","doll":"តុក្កតា","guitar":"ហ្គីតា","drum":"ស្គរ","flag":"ទង់"};
  q.style.display = "none"; f.onchange = () => { if (!b.disabled) b.onclick(); };
  const iou = (a, z) => { const w = Math.max(0, Math.min(a.xmax, z.xmax) - Math.max(a.xmin, z.xmin)), h = Math.max(0, Math.min(a.ymax, z.ymax) - Math.max(a.ymin, z.ymin)), i = w * h, ar = r => (r.xmax - r.xmin) * (r.ymax - r.ymin); return i / (ar(a) + ar(z) - i || 1); };
  b.onclick = async () => {
    const file = f.files[0], names = Object.keys(KH);
    if (!file) return void (s.textContent = "ជ្រើសរូបជាមុន");
    b.disabled = true; keepBtn.hidden = true;
    try {
      const im = await createImageBitmap(file), k = Math.min(1, 960 / Math.max(im.width, im.height)), x = c.getContext("2d");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); x.drawImage(im, 0, 0, c.width, c.height);
      s.textContent = "កំពុងផ្ទុកម៉ូដែល…";
      if (!det) {
        const { pipeline } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2");
        det = await pipeline("zero-shot-object-detection", "Xenova/owlvit-base-patch32", { dtype: "q8", progress_callback: p => { if (p.status === "progress") s.textContent = "ទាញម៉ូដែល " + Math.round(p.progress) + "%"; } });
      }
      s.textContent = "កំពុងរក…";
      const t = Date.now(), out = await det(c.toDataURL("image/jpeg", 0.9), names, { threshold: 0.1 }), keep = [];
      out.sort((a, z) => z.score - a.score).forEach(o => { if (!keep.some(p => iou(p.box, o.box) > 0.5)) keep.push(o); });
      x.lineWidth = 3; x.strokeStyle = x.fillStyle = "#00e676"; x.font = "16px sans-serif";
      keep.forEach((o, i) => { const r = o.box; x.strokeRect(r.xmin, r.ymin, r.xmax - r.xmin, r.ymax - r.ymin); x.fillText((i + 1) + " " + o.label + " " + Math.round(o.score * 100) + "%", r.xmin + 3, r.ymin + 16); });
      if (keep.length) {
        const th = document.createElement("canvas"); th.width = 110; th.height = Math.round(110 * c.height / c.width); th.getContext("2d").drawImage(c, 0, 0, th.width, th.height);
        last = { counts: keep.reduce((m, o) => { const key = KH[o.label] || o.label; m[key] = (m[key] || 0) + 1; return m; }, {}), th: th.toDataURL("image/jpeg", 0.6) };
        keepBtn.hidden = false;
      }
      s.textContent = Object.entries(keep.reduce((m, o) => (m[o.label] = (m[o.label] || 0) + 1, m), {})).map(([n, v]) => (KH[n] || n) + " " + v).join(", ") + " · រកឃើញ " + keep.length + " · " + Math.round((Date.now() - t) / 1000) + " វិនាទី";
    } catch (e) { s.textContent = "កំហុស៖ " + e.message; }
    b.disabled = false;
  };
})();
