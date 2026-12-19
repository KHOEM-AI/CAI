// KHOEM-LANG: language button (km / zh / en) for cai-scan.html
(function () {
  var CODES = ['km', 'zh', 'en'];
  var NAMES = { km: 'ខ្មែរ', zh: '中文', en: 'English' };
  var D = [
    ['កាមេរ៉ា', '相机', 'Camera'],
    ['ស្កេន 360°', '360° 扫描', '360° Scan'],
    ['ចែករំលែក', '分享', 'Share'],
    ['រាប់', '计数', 'Count'],
    ['ស្វែងរកវត្ថុ', '检测物体', 'Detect Objects'],
    ['ទីតាំង GPS', 'GPS 定位', 'GPS Location'],
    ['បង្ហាញលើផែនទី', '在地图上显示', 'Show on Map'],
    ['ព័ត៌មានរូបថត', '照片信息', 'Photo Info'],
    ['បើកកាមេរ៉ា', '打开相机', 'Open Camera'],
    ['ថតរូប និងស្កេនដោយ AI (360°)', '拍照并进行 AI 扫描 (360°)', 'Take a photo & AI scan (360°)'],
    ['ជ្រើសពីវិចិត្រសាល', '从相册选择', 'Choose from Gallery'],
    ['ជ្រើសរូប ហើយស្កេន', '选择照片并扫描', 'Select photo & scan'],
    ['ស្កេនច្រើនសន្លឹក', '批量扫描', 'Bulk Scan'],
    ['រូបច្រើន (360°)', '多张照片 (360°)', 'Multi-Photo (360°)'],
    ['រាប់វត្ថុ', '物体计数', 'Object Counting'],
    ['ស្វែងរក និងរាប់វត្ថុពីរូបថត', '从照片中检测并统计物体', 'Detect and count objects from photo'],
    ['ទីតាំងរូបថត', '照片位置', 'Photo Location'],
    ['យកទីតាំង GPS ពីរូបថត', '从照片获取 GPS 位置', 'Get GPS location from photo'],
    ['ថតរូប ឬជ្រើសរូបដើម្បីចាប់ផ្តើម', '拍照或选择照片开始', 'Take or choose a photo to start']
  ];
  var IDX = {};
  D.forEach(function (e) { e.forEach(function (t) { IDX[t] = e; }); });
  var cur = null;
  try { cur = localStorage.getItem('khoem_lang'); } catch (e) {}
  if (CODES.indexOf(cur) < 0) cur = null;
  function tr(node) {
    if (!cur) return;
    var v = node.nodeValue;
    if (!v || !v.trim()) return;
    var m = v.match(/^([^\p{L}\p{N}]*)([\s\S]*?)(\s*)$/u);
    if (!m) return;
    var e = IDX[m[2].trim()];
    if (!e) return;
    var out = e[CODES.indexOf(cur)];
    if (m[2].trim() !== out) node.nodeValue = m[1] + out + m[3];
  }
  function walk(root) {
    if (!cur || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        var t = p.nodeName;
        if (t === 'SCRIPT' || t === 'STYLE' || t === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('#khoem-lang-menu,#khoem-lang-btn')) return NodeFilter.FILTER_REJECT;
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
  function setLang(l) {
    cur = l;
    try { localStorage.setItem('khoem_lang', l); } catch (e) {}
    document.documentElement.lang = l;
    walk(document.body);
    closeMenu();
  }
  function closeMenu() {
    var m = document.getElementById('khoem-lang-menu');
    if (m) m.remove();
  }
  function openMenu(btn) {
    if (document.getElementById('khoem-lang-menu')) { closeMenu(); return; }
    var r = btn.getBoundingClientRect();
    var m = document.createElement('div');
    m.id = 'khoem-lang-menu';
    m.style.cssText = 'position:fixed;z-index:2147483647;background:#fff;color:#0b2a4a;' +
      'border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.3);padding:6px;min-width:130px;' +
      'top:' + (r.bottom + 6) + 'px;left:' + Math.max(8, Math.min(r.left, window.innerWidth - 150)) + 'px';
    CODES.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = (cur === c ? '✓ ' : '') + NAMES[c];
      b.style.cssText = 'display:block;width:100%;text-align:left;padding:10px 12px;border:0;' +
        'background:transparent;color:inherit;font-size:16px;border-radius:10px';
      b.onclick = function () { setLang(c); };
      m.appendChild(b);
    });
    document.body.appendChild(m);
  }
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
    b.textContent = '🌐';
    if (ref) {
      b.className = ref.className;
      b.setAttribute('style', ref.getAttribute('style') || '');
      b.style.fontSize = '18px';
      ref.parentNode.insertBefore(b, ref);
    } else {
      b.style.cssText = 'position:fixed;top:14px;right:150px;z-index:2147483646;width:40px;height:40px;' +
        'border-radius:12px;border:0;background:#fff;font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,.25)';
      document.body.appendChild(b);
    }
    b.onclick = function (ev) { ev.stopPropagation(); openMenu(b); };
    return true;
  }
  function init() {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (mount(tries > 10) || tries > 12) clearInterval(iv);
    }, 400);
    mount(false);
    walk(document.body);
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener('click', function (e) {
      var m = document.getElementById('khoem-lang-menu');
      if (m && !m.contains(e.target) && e.target.id !== 'khoem-lang-btn') closeMenu();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
