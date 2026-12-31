"""Rocky's ears: speech recognition and the private certificate that lets an iPhone share its microphone.

The first run makes a folder called .venv for two add-ons and downloads a speech model (about 220 MB).
Everything runs on this computer. Your voice is turned into text in memory and never saved.
"""
import datetime, ipaddress, os, subprocess, sys, tarfile, threading, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VENV, KEYS, EARS = ROOT / ".venv", ROOT / ".private", ROOT / ".ears"
PY = VENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
NAME = "sherpa-onnx-moonshine-base-en-int8"
URL = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/%s.tar.bz2" % NAME
PARTS = ["preprocess.onnx", "encode.int8.onnx", "uncached_decode.int8.onnx", "cached_decode.int8.onnx", "tokens.txt"]
_listener, _lock = None, threading.Lock()


def prepare():
    """Install what is missing. Returns the Python that has the add-ons, or None if setup did not work."""
    try:
        done = VENV / "rocky-ready"
        if not done.exists():
            print("\n  First time only: giving Rocky ears. This can take a few minutes.\n  1/2 Installing add-ons...", flush=True)
            subprocess.run([sys.executable, "-m", "venv", str(VENV)], check=True)
            subprocess.run([str(PY), "-m", "pip", "install", "-q", "--disable-pip-version-check", "--only-binary=:all:",
                            "sherpa-onnx>=1.12,<3", "numpy", "cryptography"], check=True)
            done.write_text("ok")
        folder = EARS / NAME
        if not all((folder / p).exists() for p in PARTS):
            EARS.mkdir(exist_ok=True)
            pack = EARS / "download.part"
            with urllib.request.urlopen(URL, timeout=60) as r, open(pack, "wb") as f:
                total, got = int(r.headers.get("Content-Length") or 0), 0
                while True:
                    chunk = r.read(1 << 20)
                    if not chunk:
                        break
                    f.write(chunk)
                    got += len(chunk)
                    print("\r  2/2 Downloading ears... %d%%" % (got * 100 // total if total else 0), end="", flush=True)
            print("\n      Unpacking...", flush=True)
            with tarfile.open(pack, "r:bz2") as t:
                for m in t:
                    name = m.name.lstrip("./")
                    if m.isfile() and name in ["%s/%s" % (NAME, p) for p in PARTS + ["LICENSE"]]:
                        folder.mkdir(exist_ok=True)
                        half = folder / (name.split("/")[1] + ".part")
                        with t.extractfile(m) as src, open(half, "wb") as out:
                            while True:
                                b = src.read(1 << 20)
                                if not b:
                                    break
                                out.write(b)
                        half.replace(folder / name.split("/")[1])
            pack.unlink()
        return PY
    except (OSError, subprocess.CalledProcessError, tarfile.TarError) as e:
        print("\n  Rocky's ears did not install:", e, "\n  He still works, but he cannot hear you. Start him again to retry.", flush=True)
        return None


def hear(pcm):
    """16 kHz, 16-bit mono sound in, text out."""
    global _listener
    import numpy as np
    with _lock:
        if _listener is None:
            import sherpa_onnx
            p = [str(EARS / NAME / x) for x in PARTS]
            _listener = sherpa_onnx.OfflineRecognizer.from_moonshine(
                preprocessor=p[0], encoder=p[1], uncached_decoder=p[2], cached_decoder=p[3], tokens=p[4],
                num_threads=min(4, os.cpu_count() or 2))
        if len(pcm) < 3200:
            return ""
        sound = np.frombuffer(pcm[:len(pcm) // 2 * 2], np.int16).astype(np.float32) / 32768
        top = float(np.abs(sound).max())
        if top > 0.001:
            sound = sound * min(8.0, 0.7 / top)  # make quiet voices louder
        s = _listener.create_stream()
        s.accept_waveform(16000, sound)
        _listener.decode_stream(s)
        return s.result.text.strip()


def certificate(ip):
    """Make (once) a certificate for this computer's home address. Returns (file for the server, bytes for the phone)."""
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.x509.oid import ExtendedKeyUsageOID, NameOID
    KEYS.mkdir(exist_ok=True)
    now, day = datetime.datetime.now(datetime.timezone.utc), datetime.timedelta(days=1)
    pem, none = serialization.Encoding.PEM, serialization.NoEncryption()
    private = lambda k: k.private_bytes(pem, serialization.PrivateFormat.PKCS8, none)
    title = lambda t: x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, t)])
    use = lambda **k: x509.KeyUsage(**{**dict.fromkeys(["digital_signature", "content_commitment", "key_encipherment",
        "data_encipherment", "key_agreement", "key_cert_sign", "crl_sign", "encipher_only", "decipher_only"], False), **k})
    ca_file, leaf_file = KEYS / "rocky-ca.pem", KEYS / "server.pem"
    if not ca_file.exists():
        key = ec.generate_private_key(ec.SECP256R1())
        home = [x509.IPAddress(ipaddress.ip_network(n)) for n in ("192.168.0.0/16", "10.0.0.0/8", "172.16.0.0/12")]
        ca = (x509.CertificateBuilder().subject_name(title("Rocky at home")).issuer_name(title("Rocky at home"))
              .public_key(key.public_key()).serial_number(x509.random_serial_number())
              .not_valid_before(now - day).not_valid_after(now + 3650 * day)
              .add_extension(x509.BasicConstraints(True, 0), True).add_extension(use(key_cert_sign=True, crl_sign=True), True)
              .add_extension(x509.SubjectKeyIdentifier.from_public_key(key.public_key()), False)
              # only good for home network addresses, so it can never stand in for a real website
              .add_extension(x509.NameConstraints(home + [x509.DNSName("rocky.invalid")], None), True)
              .sign(key, hashes.SHA256()))
        ca_file.write_bytes(private(key) + ca.public_bytes(pem))
        leaf_file.unlink(missing_ok=True)
    raw = ca_file.read_bytes()
    key, ca = serialization.load_pem_private_key(raw, None), x509.load_pem_x509_certificate(raw[raw.index(b"-----BEGIN CERT"):])
    want, fresh = ipaddress.ip_address(ip), False
    if leaf_file.exists():
        raw = leaf_file.read_bytes()
        old = x509.load_pem_x509_certificate(raw[raw.index(b"-----BEGIN CERT"):])
        names = old.extensions.get_extension_for_class(x509.SubjectAlternativeName).value.get_values_for_type(x509.IPAddress)
        fresh = want in names and old.not_valid_after_utc > now + 14 * day
    if not fresh:
        k = ec.generate_private_key(ec.SECP256R1())
        leaf = (x509.CertificateBuilder().subject_name(title("Rocky")).issuer_name(ca.subject).public_key(k.public_key())
                .serial_number(x509.random_serial_number()).not_valid_before(now - day).not_valid_after(now + 380 * day)
                .add_extension(x509.BasicConstraints(False, None), True).add_extension(use(digital_signature=True), True)
                .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), False)
                .add_extension(x509.SubjectAlternativeName([x509.IPAddress(want)]), False)
                .add_extension(x509.SubjectKeyIdentifier.from_public_key(k.public_key()), False)
                .add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key(key.public_key()), False)
                .sign(key, hashes.SHA256()))
        leaf_file.write_bytes(private(k) + leaf.public_bytes(pem))
    return leaf_file, ca.public_bytes(serialization.Encoding.DER)
