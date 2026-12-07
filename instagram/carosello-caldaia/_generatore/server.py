# Server locale del generatore delle carosello caldaia: serve la pagina e salva i PNG nella cartella superiore.
import base64, http.server, json, os, re, sys
QUI = os.path.dirname(os.path.abspath(__file__)); USCITA = os.path.abspath(os.path.join(QUI, '..'))
class G(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=QUI, **k)
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        nome = re.sub(r'[^a-z0-9_-]', '', d['nome'])
        dove = USCITA
        if nome.startswith('fb-'): dove, nome = os.path.join(USCITA, 'facebook-4x5'), nome[3:]  # versione Facebook 4:5
        os.makedirs(dove, exist_ok=True)
        open(os.path.join(dove, nome + '.png'), 'wb').write(base64.b64decode(d['png'].split(',', 1)[1]))
        self.send_response(200); self.end_headers(); self.wfile.write(b'ok')
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 4381), G).serve_forever()
