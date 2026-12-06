# Server locale del generatore del reel: serve la pagina e salva PNG di controllo e l'MP4 finale.
import base64, http.server, json, os, re, sys
from urllib.parse import urlparse, parse_qs

QUI = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.abspath(os.path.join(QUI, '..', 'reel'))
os.makedirs(USCITA, exist_ok=True)


class Gestore(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=QUI, **k)

    def do_POST(self):
        q = parse_qs(urlparse(self.path).query)
        nome = re.sub(r'[^a-z0-9_.-]', '', q.get('nome', ['file'])[0])
        corpo = self.rfile.read(int(self.headers['Content-Length']))
        if nome.endswith('.png'):
            corpo = base64.b64decode(json.loads(corpo)['png'].split(',', 1)[1])
        with open(os.path.join(USCITA, nome), 'wb') as f:
            f.write(corpo)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'ok')


http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 4340), Gestore).serve_forever()
