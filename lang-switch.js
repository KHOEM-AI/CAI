// KHOEM-LANG v2: tap = ខ្មែរ → 中文 → English ; long-press = copy untranslated text
(function () {
  var C = ['km', 'zh', 'en', 'fr'];
  var SHORT = { km: 'ខ្ម', zh: '中', en: 'EN', fr: 'FR' };
  var NAME = { km: 'ភាសាខ្មែរ', zh: '中文', en: 'English', fr: 'Français' };
  var D = [
    ['កាមេរ៉ា', '相机', 'Camera', 'Caméra'],
    ['ស្កេន 360°', '360° 扫描', '360° Scan', 'Scan 360°'],
    ['ចែករំលែក', '分享', 'Share', 'Partager'],
    ['រាប់', '计数', 'Count', 'Compter'],
    ['ស្វែងរកវត្ថុ', '检测物体', 'Detect Objects', 'Détecter les objets'],
    ['ទីតាំង GPS', 'GPS 定位', 'GPS Location', 'Position GPS'],
    ['បង្ហាញលើផែនទី', '在地图上显示', 'Show on Map', 'Afficher sur la carte'],
    ['ព័ត៌មានរូបថត', '照片信息', 'Photo Info', 'Infos photo'],
    ['បើកកាមេរ៉ា', '打开相机', 'Open Camera', 'Ouvrir la caméra'],
    ['ថតរូប និងស្កេនដោយ AI (360°)', '拍照并进行 AI 扫描 (360°)', 'Take a photo & AI scan (360°)', 'Prendre une photo et scan IA (360°)'],
    ['ជ្រើសពីវិចិត្រសាល', '从相册选择', 'Choose from Gallery', 'Choisir dans la galerie'],
    ['ជ្រើសរូប ហើយស្កេន', '选择照片并扫描', 'Select photo & scan', 'Choisir une photo et scanner'],
    ['ស្កេនច្រើនសន្លឹក', '批量扫描', 'Bulk Scan', 'Scan par lots'],
    ['រូបច្រើន (360°)', '多张照片 (360°)', 'Multi-Photo (360°)', 'Multi-photos (360°)'],
    ['រាប់វត្ថុ', '物体计数', 'Object Counting', 'Comptage d\'objets'],
    ['ស្វែងរក និងរាប់វត្ថុពីរូបថត', '从照片中检测并统计物体', 'Detect and count objects from photo', 'Détecter et compter des objets depuis une photo'],
    ['ទីតាំងរូបថត', '照片位置', 'Photo Location', 'Position de la photo'],
    ['យកទីតាំង GPS ពីរូបថត', '从照片获取 GPS 位置', 'Get GPS location from photo', 'Obtenir la position GPS depuis la photo'],
    ['ថតរូប ឬជ្រើសរូបដើម្បីចាប់ផ្តើម', '拍照或选择照片开始', 'Take or choose a photo to start', 'Prenez ou choisissez une photo pour commencer'],
    ['ការមើល · រាប់ · ទីតាំង', '视觉 · 计数 · 定位', 'Vision · Count · Locate', 'Vision · Comptage · Position'],
    ['មិនទាន់មានរូប', '还没有照片', 'No photo yet', 'Pas encore de photo'],
    ['មិនទាន់មានលទ្ធផល', '还没有结果', 'No results yet', 'Pas encore de résultats'],
    ['លទ្ធផល', '结果', 'Results', 'Résultats'],
    ['ការកំណត់', '设置', 'Settings', 'Paramètres'],
    ['ភាពជឿជាក់', '置信度', 'Confidence', 'Confiance'],
    ['រូបច្រើន', '多张照片', 'Multi-photo', 'Multi-photos'],
    ['ចំនួនរូប 360°', '360° 拍摄数', '360° shots', 'Prises 360°'],
    ['ចាប់ផ្តើម', '开始', 'Start', 'Démarrer'],
    ['បញ្ឈប់', '停止', 'Stop', 'Arrêter'],
    ['បញ្ចប់', '停止', 'Stop', 'Terminer'],
    ['ផ្ញើទីតាំងឧបករណ៍ទៅ KI', '发送设备位置到 KI', 'Send device location to KI', 'Envoyer la position à KI'],
    ['ចាប់ផ្តើមធ្វើស្វ័យប្រវត្តិ', '开始自动运行', 'Start automatically', 'Démarrage automatique'],
    ['ចែករំលែកទីតាំង · ឧបករណ៍', '分享位置 · 设备', 'Share location · devices', 'Partager la position · appareils'],
    ['ចូលដោយប្រើ Google', '使用 Google 登录', 'Sign in with Google', 'Se connecter avec Google'],
    ['ចូលដោយគណនី Google របស់បង · app មិនទទួល password ទេ',
     '使用你的 Google 账号登录 · 应用不会接收密码',
     'Sign in with your Google account · the app never receives your password',
     'Connectez-vous avec votre compte Google · l\'application ne reçoit jamais votre mot de passe']
  ]
  function norm(s) {
    return s.replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\s+/g, ' ')
      .replace(/[\u17D4\u17D5\u17D7]/g, '').replace(/\u17D2\u178A/g, '\u17D2\u178F')
      .trim().toLowerCase();
  }
  var IDX = {};
  D.forEach(function (e) { e.forEach(function (t) { IDX[norm(t)] = e; }); });
  var SKIP = { 'gps': 1, 'ok': 1, 'ki': 1, 'google': 1, 'khoem-ai': 1 };
  var MISS = {};
  var cur = null;
  try { cur = localStorage.getItem('khoem_lang'); } catch (e) {}
  if (C.indexOf(cur) < 0) cur = null;
  function tr(node) {
    if (!cur) return;
    var v = node.nodeValue;
    if (!v || !v.trim()) return;
    var m = v.match(/^([^\p{L}\p{N}]*)([\s\S]*?)(\s*)$/u);
    if (!m) return;
    var core = m[2].trim(), k = norm(core), e = IDX[k];
    if (!e) {
      if (/[A-Za-z\u1780-\u17FF]{2}/.test(core) && !SKIP[k] && !/^https?:/.test(core) && core.length < 300) MISS[core] = 1;
      return;
    }
    var out = e[C.indexOf(cur)];
    if (core !== out) node.nodeValue = m[1] + out + m[3];
  }
  function walk(root) {
    if (!cur || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        var t = p.nodeName;
        if (t === 'SCRIPT' || t === 'STYLE' || t === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('#khoem-lang-btn,#khoem-lang-toast')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(tr);
  }
  var timer = null;
  function later() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; walk(document.body); }, 150);
  }
  function toast(msg) {
    var t = document.getElementById('khoem-lang-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'khoem-lang-toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:2147483647;' +
        'background:#0b2a4a;color:#fff;padding:10px 16px;border-radius:14px;font-size:16px;' +
        'box-shadow:0 6px 18px rgba(0,0,0,.35);max-width:88vw;text-align:center';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.style.display = 'none'; }, 2200);
  }
  function label() {
    var b = document.getElementById('khoem-lang-btn');
    if (!b) return;
    b.textContent = cur ? SHORT[cur] : '🌐';
    b.style.fontSize = cur ? '14px' : '18px';
    b.style.fontWeight = '700';
  }
  function setLang(l) {
    cur = l;
    try { localStorage.setItem('khoem_lang', l); } catch (e) {}
    document.documentElement.lang = l;
    walk(document.body);
    label();
    toast('🌐 ' + NAME[l]);
  }
  function cycle() { setLang(C[(C.indexOf(cur) + 1) % 3]); }
  function copyMissing() {
    var list = Object.keys(MISS), text = list.join('\n');
    if (!list.length) { toast(cur ? 'គ្មានពាក្យខ្វះទេ ✔' : 'ជ្រើសភាសាមុន'); return; }
    function done() { toast('ចម្លងរួច ' + list.length + ' ឃ្លា → យកទៅ paste'); }
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text;
      t.style.cssText = 'position:fixed;left:8px;right:8px;top:80px;height:50vh;z-index:2147483647;font-size:14px';
      document.body.appendChild(t);
      t.focus(); t.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      t.onblur = function () { t.remove(); };
    }
    try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
  }
  window.khoemLangMissing = function () { return Object.keys(MISS); };
  function findRef() {
    var c = Array.prototype.slice.call(document.querySelectorAll('button,[role=button]')).filter(function (b) {
      if (b.id === 'khoem-lang-btn') return false;
      var r = b.getBoundingClientRect();
      return r.width > 20 && r.width < 70 && r.height > 20 && r.height < 70 && r.top < 75 && r.bottom > 0;
    });
    c.sort(function (a, b) { return a.getBoundingClientRect().left - b.getBoundingClientRect().left; });
    return c.length >= 3 ? c[c.length - 3] : null;
  }
  function mount(force) {
    if (document.getElementById('khoem-lang-btn')) return true;
    var ref = findRef();
    if (!ref && !force) return false;
    var b = document.createElement('button');
    b.id = 'khoem-lang-btn';
    b.type = 'button';
    b.setAttribute('aria-label', 'Language');
    if (ref) {
      b.className = ref.className;
      b.setAttribute('style', ref.getAttribute('style') || '');
      ref.parentNode.insertBefore(b, ref);
    } else {
      b.style.cssText = 'position:fixed;top:14px;right:150px;z-index:2147483646;width:40px;height:40px;' +
        'border-radius:12px;border:0;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25)';
      document.body.appendChild(b);
    }
    label();
    return true;
  }
  var press = null, long = false, sx = 0, sy = 0, moved = false, lastTs = 0;
  function inBtn(e) { return e.target && e.target.closest && e.target.closest('#khoem-lang-btn'); }
  document.addEventListener('pointerdown', function (e) {
    if (!inBtn(e)) return;
    long = false; moved = false; sx = e.clientX; sy = e.clientY;
    press = setTimeout(function () { long = true; copyMissing(); }, 700);
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (press && (Math.abs(e.clientX - sx) > 12 || Math.abs(e.clientY - sy) > 12)) { moved = true; clearTimeout(press); press = null; }
  }, true);
  document.addEventListener('pointerup', function (e) {
    if (!press && !long) return;
    clearTimeout(press); press = null;
    if (!inBtn(e) || long || moved) return;
    lastTs = Date.now();
    e.stopPropagation();
    cycle();
  }, true);
  document.addEventListener('click', function (e) {
    if (!inBtn(e)) return;
    e.stopPropagation(); e.preventDefault();
    if (Date.now() - lastTs < 600 || long) { long = false; return; }
    cycle();
  }, true);
  function init() {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (mount(tries > 10) || tries > 12) clearInterval(iv);
    }, 400);
    mount(false);
    walk(document.body);
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
