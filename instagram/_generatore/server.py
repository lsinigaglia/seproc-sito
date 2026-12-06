# Piccolo server locale: serve il generatore e salva le card PNG che la pagina invia.
import base64, http.server, json, os, re, sys

QUI = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.abspath(os.path.join(QUI, '..'))


class Gestore(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=QUI, **k)

    def do_POST(self):
        dati = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        nome = re.sub(r'[^a-z0-9_-]', '', dati['nome'])
        png = base64.b64decode(dati['png'].split(',', 1)[1])
        with open(os.path.join(USCITA, nome + '.png'), 'wb') as f:
            f.write(png)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'ok')


http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 4330), Gestore).serve_forever()
