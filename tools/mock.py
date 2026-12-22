# Minimal stand-in for the Supabase endpoints the app uses (auth OTP, members, four tables, storage). Test only.
import json, sys, base64, time, re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
H = "11111111-1111-1111-1111-111111111111"
T = {"favs": {"dal-tadka": {"at": 1}}, "plan": {"mon": {"ids": ["dal-tadka"]}}, "shop": {}, "notes": {}}
LOG = []
def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).rstrip(b"=").decode()
class M(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def cors(self):
        self.send_header("Access-Control-Allow-Origin", "*"); self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,PUT,OPTIONS"); self.send_header("Access-Control-Expose-Headers", "*")
    def reply(self, code, obj=None, ctype="application/json", raw=None):
        body = raw if raw is not None else (b"" if obj is None else json.dumps(obj).encode())
        self.send_response(code); self.cors(); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_OPTIONS(self): self.reply(204)
    def body(self):
        n = int(self.headers.get("Content-Length") or 0); return self.rfile.read(n) if n else b""
    def handle_any(self, method):
        u = urlparse(self.path); q = parse_qs(u.query); p = u.path; data = self.body()
        LOG.append(f"{method} {p}?{u.query}")
        if p == "/__state": return self.reply(200, {"tables": T, "log": LOG})
        if p == "/auth/v1/otp": return self.reply(200, {})
        if p == "/auth/v1/verify":
            now = int(time.time()); claims = {"sub": "u1", "email": json.loads(data).get("email"), "role": "authenticated", "aud": "authenticated", "exp": now + 3600, "iat": now}
            tok = b64({"alg": "HS256", "typ": "JWT"}) + "." + b64(claims) + ".sig"
            return self.reply(200, {"access_token": tok, "token_type": "bearer", "expires_in": 3600, "expires_at": now + 3600, "refresh_token": "r1",
                                    "user": {"id": "u1", "aud": "authenticated", "role": "authenticated", "email": claims["email"], "app_metadata": {}, "user_metadata": {}, "created_at": "2026-01-01T00:00:00Z"}})
        if p.startswith("/auth/v1/logout"): return self.reply(204)
        m = re.match(r"/rest/v1/(\w+)$", p)
        if m:
            t = m.group(1)
            if t == "members": return self.reply(200, [{"household_id": H}])
            if method == "GET": return self.reply(200, [{"id": k, "data": v} for k, v in T[t].items()])
            if method == "POST":
                row = json.loads(data); rows = row if isinstance(row, list) else [row]
                for r in rows: T[t][r["id"]] = r["data"]
                return self.reply(201)
            if method == "DELETE":
                T[t].pop(q["id"][0].removeprefix("eq."), None); return self.reply(204)
        if p.startswith("/storage/v1/object/"):
            if method == "POST": return self.reply(200, {"Key": p, "Id": "x"})
            return self.reply(200, raw=b"\xff\xd8\xff\xd9", ctype="image/jpeg")
        self.reply(404, {"message": "not found"})
    def do_GET(self): self.handle_any("GET")
    def do_POST(self): self.handle_any("POST")
    def do_DELETE(self): self.handle_any("DELETE")
    def do_PATCH(self): self.handle_any("PATCH")
ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), M).serve_forever()
