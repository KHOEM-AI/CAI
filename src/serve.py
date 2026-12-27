import base64
import hmac
import os
import subprocess
import json
import re
import time
import urllib.parse
import sys
import urllib.error
import urllib.request
import http.server as h

KI = "http://127.0.0.1:5001"
ALLOWED = {("GET", "/api/healthz"), ("GET", "/api/scans"), ("POST", "/api/scans"), ("POST", "/api/scan"), ("POST", "/v1/location"), ("GET", "/api/geocode"), ("GET", "/api/resolve")}
MAX_BODY = 8 * 1024 * 1024
GEO = "http://127.0.0.1:5182"
DICT = "http://127.0.0.1:8790/api/dictionary"
GEO_PATHS = {"/geocode", "/resolve", "/photo-latest"}
PHOTOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "photos.json")
PHOTO_PATHS = {"/photo", "/photo/add"}
TESS = {"tesseract.min.js", "worker.min.js", "tesseract-core.wasm.js", "tesseract-core-simd.wasm.js", "tesseract-core-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js", "khm.traineddata.gz", "eng.traineddata.gz", "chi_sim.traineddata.gz", "chi_tra.traineddata.gz"}
PUBLIC = {"/", "/index.html", "/cai-scan.html", "/photo-locate.js", "/photo-latest.js", "/photo-origin.js", "/photo-ocr.js", "/photo-dock.js", "/phone-track.js", "/i18n.js", "/ki-location.js", "/cai-find.js", "/cai-ip.js", "/cai-ip.js", "/coord-link.js", "/manifest.webmanifest", "/sw.js", "/pwa.js", "/icon-192.png", "/icon-512.png"}  # only the app page is served, never source files


def ki_token():
    try:
        with open(os.path.expanduser("~/KI/.env"), encoding="utf8") as f:
            for line in f:
                if line.startswith("KI_API_TOKEN="):
                    return line.split("=", 1)[1].strip()
    except OSError:
        pass
    return ""


class H(h.SimpleHTTPRequestHandler):
    def origin(self):
        hd = getattr(self, "headers", None)
        return hd.get("Origin") if hd else None

    def origin_ok(self):
        o = self.origin()
        if not o:
            return True
        return o in ("http://localhost:5180", "http://127.0.0.1:5180", "https://khoem-ai.github.io") or urllib.parse.urlparse(o).netloc == self.headers.get("Host")

    def password_ok(self):
        try:
            with open(os.environ.get("CAI_PASS_FILE") or os.path.expanduser("~/.cai-tunnel-pass"), encoding="utf-8") as f:
                pw = f.read().strip()
        except OSError:
            return False
        want = "Basic " + base64.b64encode(("cai:" + pw).encode()).decode()
        return bool(pw) and hmac.compare_digest((self.headers.get("Authorization") or "").encode(), want.encode())

    def parse_request(self):
        if not super().parse_request():
            return False
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0].lower()
        if host in ("localhost", "127.0.0.1") or host.endswith(".trycloudflare.com"):
            remote = self.headers.get("Cf-Connecting-Ip") or host.endswith(".trycloudflare.com")
            if not remote or self.command == "OPTIONS" or self.path.split("?")[0] == "/photo-gps" or self.password_ok():
                return True
            self.send_response(401)
            self.send_header("WWW-Authenticate", 'Basic realm="CAI"')
            self.send_header("Content-Length", "0")
            self.end_headers()
            return False
        self.reply(403, b'{"error":"host not allowed"}')
        return False

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        if self.path.startswith("/ki/"):
            o = self.origin()
            if o and self.origin_ok():
                self.send_header("Access-Control-Allow-Origin", o)
                self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        super().end_headers()

    def do_OPTIONS(self):
        if self.path.startswith("/ki/"):
            self.send_response(204)
            self.end_headers()
        else:
            self.send_response(404)
            self.end_headers()

    def reply(self, code, data):
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def ki_proxy(self):
        if not self.origin_ok():
            return self.reply(403, b'{"error":"origin not allowed"}')
        sub = self.path.split("?")[0][3:].rstrip("/")
        if (self.command, sub) not in ALLOWED:
            return self.reply(403, b'{"error":"KI route not allowed"}')
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            n = 0
        if n > MAX_BODY:
            return self.reply(413, b'{"error":"too large"}')
        body = self.rfile.read(n) if n else None
        query = "?" + self.path.split("?", 1)[1] if "?" in self.path else ""
        req = urllib.request.Request(KI + sub + query, data=body, method=self.command)
        if body is not None:
            req.add_header("Content-Type", "application/json")
        t = ki_token()
        if t:
            req.add_header("x-ki-token", t)
        try:
            with urllib.request.urlopen(req, timeout=70 if sub == "/api/scan" else 10) as r:
                code, data = r.status, r.read()
        except urllib.error.HTTPError as e:
            code, data = e.code, e.read()
        except Exception:
            code, data = 502, b'{"error":"KI unreachable"}'
        self.reply(code, data)

    def geo_proxy(self):
        try:
            with urllib.request.urlopen(GEO + self.path, timeout=15) as r:
                code, data = r.status, r.read()
        except urllib.error.HTTPError as e:
            code, data = e.code, e.read()
        except Exception:
            code, data = 502, b'{"error":"geo unreachable"}'
        self.reply(code, data)

    def photo(self):
        u = urllib.parse.urlparse(self.path)
        q = urllib.parse.parse_qs(u.query)
        g = lambda k: (q.get(k) or [""])[0].strip()
        pid = g("id")
        if not re.fullmatch(r"[A-Za-z0-9_-]{1,40}", pid):
            return self.reply(400, b'{"error":"bad id"}')
        try:
            with open(PHOTOS, encoding="utf-8") as f:
                db = json.load(f)
        except Exception:
            db = {}
        if u.path == "/photo/add":
            try:
                lat, lon = float(g("lat")), float(g("lon"))
            except ValueError:
                return self.reply(400, b'{"error":"bad input"}')
            if not (abs(lat) <= 90 and abs(lon) <= 180):
                return self.reply(400, b'{"error":"bad input"}')
            db[pid] = {"lat": lat, "lon": lon, "name": g("name")[:100], "t": int(time.time() * 1000)}
            with open(PHOTOS, "w", encoding="utf-8") as f:
                json.dump(db, f)
            return self.reply(200, json.dumps({"ok": True, "id": pid}).encode())
        p = db.get(pid)
        return self.reply(200 if p else 404, json.dumps(p or {"error": "not found"}).encode())

    def photo_gps(self):
        # the browser gets a copy without GPS, so read it from the original in DCIM (this phone only)
        host = (self.headers.get("Host") or "").split(":")[0]
        if self.headers.get("Cf-Connecting-Ip") or host not in ("localhost", "127.0.0.1"):
            return self.reply(403, b'{"error":"local only"}')
        d = (urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get("date") or [""])[0]
        if not re.fullmatch(r"\d{4}:\d\d:\d\d \d\d:\d\d:\d\d", d):
            return self.reply(400, b'{"error":"bad date"}')
        folder = os.environ.get("CAI_DCIM", "/sdcard/DCIM/Camera")
        try:
            t = time.mktime(time.strptime(d, "%Y:%m:%d %H:%M:%S"))
            files = [(e.stat().st_mtime, e.path) for e in os.scandir(folder) if e.name.lower().endswith((".jpg", ".jpeg"))]
            files = sorted((f for f in files if f[0] >= t - 86400), key=lambda f: abs(f[0] - t))[:200]
            if files:
                out = subprocess.run(["exiftool", "-j", "-n", "-fast", "-DateTimeOriginal", "-GPSLatitude", "-GPSLongitude", "-GPSTimeStamp", "-GPSDateStamp"] + [f[1] for f in files], capture_output=True, text=True, timeout=30).stdout
                for x in json.loads(out or "[]"):
                    lat, lon = x.get("GPSLatitude"), x.get("GPSLongitude")
                    if x.get("DateTimeOriginal") == d and lat and lon:
                        gt = None
                        if x.get("GPSDateStamp") and x.get("GPSTimeStamp"):
                            _dt = datetime.strptime(str(x["GPSDateStamp"]) + " " + str(x["GPSTimeStamp"])[:8], "%Y:%m:%d %H:%M:%S") + timedelta(hours=round(lon / 15))
                            gt = _dt.strftime("%Y-%m-%d %H:%M:%S") + " (UTC%+d)" % round(lon / 15)
                        return self.reply(200, json.dumps({"lat": round(lat, 6), "lon": round(lon, 6), "t": gt}).encode())
        except Exception as e:
            print("photo-gps:", e)
        return self.reply(404, b'{"error":"not found"}')

    def do_GET(self):
        if self.path.split("?")[0] == "/photo-gps":
            return self.photo_gps()
        # requests through a Cloudflare tunnel must not read this phone's photo locations or stored scans
        path = self.path.split("?")[0].rstrip("/")
        if self.headers.get("Cf-Connecting-Ip") and path in PHOTO_PATHS | {"/photo-latest", "/ki/api/scans"}:
            return self.reply(403, b'{"error":"local only"}')
        if self.path.split("?")[0] == "/dict":
            try:
                with urllib.request.urlopen(DICT + "?" + urllib.parse.urlparse(self.path).query, timeout=8) as r:
                    code, data = r.status, r.read()
            except urllib.error.HTTPError as e:
                code, data = e.code, e.read()
            except Exception:
                code, data = 502, b'{"error":"dictionary service (8790) not running"}'
            return self.reply(code, data)
        if self.path.split("?")[0] in PHOTO_PATHS:
            return self.photo()
        if self.path.split("?")[0] in GEO_PATHS:
            return self.geo_proxy()
        if self.path.startswith("/ki/"):
            return self.ki_proxy()
        if self.path.startswith("/vendor/"):
            rel = urllib.parse.unquote(self.path.split("?")[0].split("#")[0]).lstrip("/")
            base = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "vendor"))
            real = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), rel))
            if real.startswith(base + os.sep) and os.path.isfile(real):
                return super().do_GET()
            return self.reply(404, b'{"error":"not found"}')
        if self.path.startswith("/tess/") and self.path.split("?")[0][6:] in TESS:
            return super().do_GET()
        p = self.path.split("?")[0]
        if p in ("/geo-lookup.js", "/geo-roads.js", "/geo-sat.js") or re.fullmatch(r"/roads/[0-9]+_[0-9]+\.json\.gz", p) or re.fullmatch(r"/geo/(index|names-km|KH[0-9]{2})\.json", p):
            return super().do_GET()
        if self.path.split("?")[0].split("#")[0] not in PUBLIC:
            return self.reply(404, b'{"error":"not found"}')
        super().do_GET()

    def do_POST(self):
        if self.path.startswith("/ki/"):
            return self.ki_proxy()
        self.reply(405, b'{"error":"method not allowed"}')


h.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
