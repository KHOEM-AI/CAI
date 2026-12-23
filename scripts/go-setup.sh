#!/usr/bin/env bash
OWNER=$(git -C ~/CAI remote get-url origin | sed -E 's#.*github.com[:/]([^/]+)/.*#\1#'); LOW=$(printf '%s' "$OWNER" | tr 'A-Z' 'a-z')
if ! GIT_TERMINAL_PROMPT=0 git ls-remote "https://github.com/$OWNER/go.git" >/dev/null 2>&1; then
  gh repo create "$OWNER/go" --public --add-readme -d "stable link redirector" || { echo "✘ បង្កើត repo មិនបាន · រត់ gh auth login ជាមុន"; exit 1; }
fi
[ -d ~/CAI-go/.git ] || git clone -q "https://github.com/$OWNER/go.git" ~/CAI-go || { echo "✘ clone មិនបាន"; exit 1; }
cat > ~/CAI-go/r.html <<'EOH'
<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>KHOEM-AI</title></head>
<body style="font:16px/1.5 system-ui,'Noto Sans Khmer','Noto Sans SC',sans-serif;max-width:480px;margin:auto;padding:28px;text-align:center"><p id="m">KHOEM-AI …</p>
<script>
(function(){
var m=document.getElementById("m"),t=(location.hash||"").slice(1);
function say(x){m.textContent=x}
if(!/^[\w-]{32}$/.test(t)){say("Invalid link · តំណមិនត្រឹមត្រូវ · 链接无效");return}
function go(u){location.replace(u+"/rq/"+t)}
fetch("current.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){
  var u=String(j.url||"");
  if(!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(u)){say("Server is offline · server មិនទាន់ដំណើរការ · 服务器未运行");return}
  var w=60000-(Date.now()-(+j.t||0));
  if(w>0&&w<=60000){say("Connecting… · កំពុងភ្ជាប់… · 正在连接…");setTimeout(function(){go(u)},w)}else go(u);
}).catch(function(){say("Could not connect, please reload · មិនអាចភ្ជាប់ សូម reload · 无法连接，请刷新")});
})();
</script></body></html>
EOH
[ -f ~/CAI-go/current.json ] || printf '{"url":"","t":0}\n' > ~/CAI-go/current.json
cd ~/CAI-go && git add r.html current.json && { git commit -qm "redirector" || true; } && git push -q origin main && echo "✔ push ទៅ $OWNER/go រួច"
gh api -X POST "repos/$OWNER/go/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 && echo "✔ បើក Pages" || echo "(Pages ប្រហែលបានបើករួចហើយ)"
pkill -f go-sync.sh 2>/dev/null; nohup bash ~/CAI/scripts/go-sync.sh > ~/go-sync.log 2>&1 &
sleep 8
echo "tunnel file: $(cat ~/.cai-tunnel-url 2>/dev/null || echo គ្មាន)"
echo "sync log: $(cat ~/go-sync.log)"
echo "អាសយដ្ឋានថេរ: https://$LOW.github.io/go/r.html"
