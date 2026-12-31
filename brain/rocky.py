"""Rocky's brain. Serves his room to your phone and passes chat to an AI on this computer.

Works with Ollama or LM Studio. Needs only Python 3.8+, nothing to install.
Options:  python brain/rocky.py --model gemma3:4b --port 8787
"""
import argparse, json, re, socket, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OLLAMA, LMSTUDIO = "http://127.0.0.1:11434", "http://127.0.0.1:1234"
FILES = {"index.html": "text/html", "style.css": "text/css", "rock.js": "text/javascript", "sound.js": "text/javascript",
         "room.js": "text/javascript", "app.js": "text/javascript", "manifest.webmanifest": "application/manifest+json",
         "icon-180.png": "image/png", "icon-512.png": "image/png"}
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
            quick = [n for n in names if models[n][1] <= 9]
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


def ask(app, model, messages, think):
    room = 3000 if think else 350
    if app == "ollama":
        body = {"model": model, "messages": messages, "stream": False, "think": think, "keep_alive": "30m",
                "options": {"num_predict": room, "temperature": 0.8}}
        try:
            return call(OLLAMA + "/api/chat", body, 190)["message"]["content"]
        except urllib.error.HTTPError as e:
            if e.code != 400:
                raise
            body.pop("think")  # this model has no thinking switch
            return call(OLLAMA + "/api/chat", body, 190)["message"]["content"]
    body = {"model": model, "messages": messages, "max_tokens": 3000, "temperature": 0.8}
    return call(LMSTUDIO + "/v1/chat/completions", body, 190)["choices"][0]["message"]["content"] or ""


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, body, kind="application/json"):
        body = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", kind + ("" if kind.startswith("image") else "; charset=utf-8"))
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        name = self.path.split("?")[0].strip("/") or "index.html"
        if name == "api/status":
            models = find_models()
            return self.reply(200, {"models": sorted(models), "model": choose(models, args.model)})
        if name in FILES:
            return self.reply(200, (ROOT / name).read_bytes(), FILES[name])
        self.reply(404, {"error": "not found"})

    def do_POST(self):
        size = int(self.headers.get("Content-Length") or 0)
        # JSON only: this stops other websites from quietly using your AI
        if self.path != "/api/chat" or size > 60000 or "application/json" not in self.headers.get("Content-Type", ""):
            return self.reply(400, {"error": "bad request"})
        try:
            q = json.loads(self.rfile.read(size))
            msgs = [{"role": m["role"], "content": str(m["content"])[:4000]} for m in q["messages"][-17:]
                    if m["role"] in ("user", "assistant")]
            models = find_models()
            model = choose(models, q.get("model") or args.model)
            if not model:
                return self.reply(503, {"error": "no model"})
            now = "\n\nRight now: it is %s, and you are %s." % (str(q.get("time", ""))[:60], {
                "study": "studying together", "sleep": "in bed"}.get(q.get("doing"), "hanging out"))
            system = (ROOT / "brain" / "personality.txt").read_text("utf-8") + now
            mood, text = tidy(ask(models[model][0], model, [{"role": "system", "content": system}] + msgs, bool(q.get("think"))))
            self.reply(200, {"mood": mood if text else "confused", "text": text or "I think so hard, I forget the answer. Ask again?"})
        except (OSError, ValueError, KeyError, TypeError) as e:
            print("  Brain problem:", e)
            self.reply(502, {"error": "brain problem"})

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
    args = p.parse_args()
    models = find_models()
    print("\n  Rocky is awake!\n")
    if models:
        print("  Brain:   ", choose(models, args.model))
    else:
        print("  No AI model found yet. Open Ollama or LM Studio (in LM Studio, start the local server).")
    print("  On your phone, in Safari, open:   http://%s:%d" % (address(), args.port))
    print("\n  Phone and computer must be on the same Wi-Fi. Keep this window open. Ctrl+C stops him.\n", flush=True)
    try:
        ThreadingHTTPServer(("0.0.0.0", args.port), Handler).serve_forever()
    except KeyboardInterrupt:
        print("  Goodnight.")
