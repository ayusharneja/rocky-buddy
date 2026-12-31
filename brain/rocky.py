"""Rocky's brain. Serves his room to your phone and passes chat to an AI on this computer.

Works with Ollama or LM Studio. Needs Python 3.9+. The first run also sets up his ears (see ears.py).
Options:  python brain/rocky.py --model gemma3:4b --port 8787
"""
import argparse, json, re, socket, ssl, subprocess, sys, threading, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import ears

ROOT = Path(__file__).resolve().parent.parent
OLLAMA, LMSTUDIO = "http://127.0.0.1:11434", "http://127.0.0.1:1234"
FILES = {"index.html": "text/html", "style.css": "text/css", "rock.js": "text/javascript", "sound.js": "text/javascript",
         "room.js": "text/javascript", "play.js": "text/javascript", "chess.js": "text/javascript", "duel.js": "text/javascript", "app.js": "text/javascript", "manifest.webmanifest": "application/manifest+json",
         "icon-180.png": "image/png", "icon-512.png": "image/png", "setup.html": "text/html"}
MOODS = "calm happy laugh love think idea confused shock angry sad proud".split()
local = urllib.request.build_opener(urllib.request.ProxyHandler({}))  # never send chat through a proxy


def call(url, body=None, timeout=4):
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(url, data, {"Content-Type": "application/json"})
    with local.open(req, timeout=timeout) as r:
        return json.load(r)


def find_models():
    """Return {model name: (app, size in GB)} for models stored on this computer."""
    found = {}
    try:
        for m in call(OLLAMA + "/api/tags").get("models", []):
            if m.get("remote_host") or m["name"].endswith("cloud"):
                continue  # these run on somebody else's computer
            found[m["name"]] = ("ollama", m.get("size", 0) / 1e9)
    except (OSError, ValueError):
        pass
    try:
        for m in call(LMSTUDIO + "/v1/models").get("data", []):
            found.setdefault(m["id"], ("lmstudio", 0))
    except (OSError, ValueError):
        pass
    return {n: v for n, v in found.items() if not re.search(r"embed|bge-|minilm|rerank", n, re.I)}


def choose(models, wanted=None):
    """Gemma first, then Qwen, then anything. Prefer the biggest one that should still answer quickly."""
    if wanted in models:
        return wanted
    for family in ("gemma", "qwen", ""):
        names = [n for n in models if family in n.lower()]
        if names:
            quick = [n for n in names if models[n][1] <= 6]
            return max(quick, key=lambda n: models[n][1]) if quick else min(names, key=lambda n: models[n][1])
    return None


def tidy(text):
    """Split '[happy] Hello' into a mood and clean text."""
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.S)
    text = text.split("</think>")[-1]
    m = re.search(r"\[\s*(%s)\s*\]" % "|".join(MOODS), text, re.I)
    mood = m.group(1).lower() if m else "calm"
    text = re.sub(r"\[\s*(%s)\s*\]" % "|".join(MOODS), "", text, flags=re.I)
    text = re.sub(r"\*\*|__|`|^#+\s*|^\s*[-*]\s+", "", text, flags=re.M)
    text = re.sub(r"(?<!\w)\*([^*\n]+)\*(?!\w)", r"\1", text)
    return mood, re.sub(r"\s+", " ", text).strip()


def post(url, body):
    req = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json"})
    return local.open(req, timeout=190)


def ask(app, model, messages, think):
    """Yield the answer piece by piece, as the model writes it."""
    if app == "ollama":
        body = {"model": model, "messages": messages, "stream": True, "think": think, "keep_alive": "30m",
                "options": {"num_predict": 3000 if think else 300, "temperature": 0.8}}
        try:
            r = post(OLLAMA + "/api/chat", body)
        except urllib.error.HTTPError as e:
            if e.code != 400:
                raise
            body.pop("think")  # this model has no thinking switch
            r = post(OLLAMA + "/api/chat", body)
        with r:
            for line in r:
                yield json.loads(line).get("message", {}).get("content", "")
        return
    if not think and "qwen" in model.lower():  # Qwen 3's own switch for answering right away
        messages = messages[:-1] + [{**messages[-1], "content": messages[-1]["content"] + " /no_think"}]
    with post(LMSTUDIO + "/v1/chat/completions", {"model": model, "messages": messages, "max_tokens": 3000,
                                                  "temperature": 0.8, "stream": True}) as r:
        for line in r:
            line = line.decode("utf-8").strip()
            if line.startswith("data:") and "[DONE]" not in line:
                for c in json.loads(line[5:]).get("choices", [])[:1]:
                    yield c.get("delta", {}).get("content") or ""


def ready(raw):
    """The part of an unfinished answer that is safe to show: no hidden thinking, no half words."""
    if "<think>" in raw and "</think>" not in raw:
        return ""
    text = raw.split("</think>")[-1].lstrip()
    if text[:1] in ("", "<") or (text[0] == "[" and "]" not in text):
        return ""
    return text[:max(text.rfind(" "), text.rfind("\n")) + 1]


class Server(ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, request, client_address):
        pass  # a phone that hangs up early is not a problem


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, body, kind="application/json"):
        body = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", kind + ("" if kind.startswith("image") or "x509" in kind else "; charset=utf-8"))
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        name = self.path.split("?")[0].strip("/") or "index.html"
        if name == "api/status":
            models = find_models()
            return self.reply(200, {"models": sorted(models), "model": choose(models, args.model),
                                    "ears": bool(house_key), "secure": args.port + 1})
        if name == "rocky.crt" and house_key:
            return self.reply(200, house_key, "application/x-x509-ca-cert")
        if name in FILES:
            return self.reply(200, (ROOT / name).read_bytes(), FILES[name])
        self.reply(404, {"error": "not found"})

    def do_POST(self):
        size, started = int(self.headers.get("Content-Length") or 0), False
        # a special sound type and JSON only: this stops other websites from quietly using your AI
        if self.path == "/api/hear" and house_key and size <= 1200000 and self.headers.get("Content-Type") == "audio/x-rocky":
            try:
                return self.reply(200, {"text": ears.hear(self.rfile.read(size))})
            except Exception as e:  # whatever goes wrong in the speech add-on, keep Rocky running
                print("  Ear problem:", e, flush=True)
                return self.reply(502, {"error": "ear problem"})
        if self.path not in ("/api/chat", "/api/warm") or size > 60000 or "application/json" not in self.headers.get("Content-Type", ""):
            return self.reply(400, {"error": "bad request"})
        try:
            q = json.loads(self.rfile.read(size))
            if self.path == "/api/warm":  # load the model early, so the first answer comes sooner
                models = find_models()
                model = choose(models, q.get("model") or args.model)
                if house_key:
                    threading.Thread(target=ears.hear, args=(b"",), daemon=True).start()
                if model and models[model][0] == "ollama":
                    call(OLLAMA + "/api/generate", {"model": model, "keep_alive": "30m"}, 190)
                return self.reply(200, {})
            msgs = [{"role": m["role"], "content": str(m["content"])[:4000]} for m in q["messages"][-17:]
                    if m["role"] in ("user", "assistant")]
            models = find_models()
            model = choose(models, q.get("model") or args.model)
            if not model:
                return self.reply(503, {"error": "no model"})
            now = "\n\nRight now: it is %s, and you are %s." % (str(q.get("time", ""))[:60], {
                "study": "studying together", "sleep": "in bed", "hoops": "playing basketball alone in your room",
                "chess": "playing chess against yourself", "box": "training with your punching bag", "book": "reading a book", "dance": "dancing to the radio"}.get(q.get("doing"), "hanging out"))
            system = (ROOT / "brain" / "personality.txt").read_text("utf-8") + now
            pieces = ask(models[model][0], model, [{"role": "system", "content": system}] + msgs, bool(q.get("think")))
            raw, shown = next(pieces, ""), ""  # wait for the model before promising the phone an answer
            self.send_response(200)
            self.send_header("Content-Type", "application/x-ndjson; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            started = True
            for piece in pieces:
                raw += piece
                mood, text = tidy(ready(raw))
                if text != shown:
                    shown = text
                    self.line({"mood": mood, "text": text})
            mood, text = tidy(raw)
            self.line({"mood": mood if text else "confused", "done": True,
                       "text": text or "I think so hard, I forget the answer. Ask again?"})
        except (OSError, ValueError, KeyError, TypeError) as e:
            print("  Brain problem:", e, flush=True)
            if not started:
                self.reply(502, {"error": "brain problem"})

    def line(self, obj):
        self.wfile.write(json.dumps(obj).encode() + b"\n")
        self.wfile.flush()

    def log_message(self, *a):
        pass


def address():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("192.0.2.1", 9))  # sends nothing, only asks which network card would be used
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="Rocky's brain")
    p.add_argument("--model")
    p.add_argument("--port", type=int, default=8787)
    p.add_argument("--no-ears", action="store_true", help="skip speech recognition")
    args = p.parse_args()
    house_key = None
    if not args.no_ears and Path(sys.prefix).resolve() != ears.VENV.resolve():
        python = ears.prepare()
        if python:  # carry on with the Python that has his ears
            try:
                sys.exit(subprocess.call([str(python), str(Path(__file__).resolve())] + sys.argv[1:]))
            except KeyboardInterrupt:
                sys.exit()
    elif not args.no_ears:
        try:
            server_file, house_key = ears.certificate(address())
            tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            tls.load_cert_chain(server_file)
            safe = Server(("0.0.0.0", args.port + 1), Handler)
            safe.socket = tls.wrap_socket(safe.socket, server_side=True, do_handshake_on_connect=False)
            threading.Thread(target=safe.serve_forever, daemon=True).start()
        except Exception as e:
            house_key = None
            print("  Rocky's ears are not working:", e)
    models = find_models()
    print("\n  Rocky is awake!\n")
    if models:
        print("  Brain:   ", choose(models, args.model))
    else:
        print("  No AI model found yet. Open Ollama or LM Studio (in LM Studio, start the local server).")
    if house_key:
        print("  Ears:     ready")
        print("\n  First time on this phone, in Safari, open:   http://%s:%d/setup.html" % (address(), args.port))
        print("  After that, Rocky lives at:                  https://%s:%d" % (address(), args.port + 1))
    else:
        print("  On your phone, in Safari, open:   http://%s:%d" % (address(), args.port))
    print("\n  Phone and computer must be on the same Wi-Fi. Keep this window open. Ctrl+C stops him.\n", flush=True)
    try:
        Server(("0.0.0.0", args.port), Handler).serve_forever()
    except KeyboardInterrupt:
        print("  Goodnight.")
