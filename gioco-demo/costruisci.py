# Unisce il modello con le parti del motore dei reel e la logica del gioco -> index.html
import pathlib
q = pathlib.Path(__file__).parent
r = (q / '../instagram/_reel/reel-caldaia.js').read_text().split('\n')
def tra(a, b):
    i = next(n for n, l in enumerate(r) if l.startswith(a)); j = next(n for n, l in enumerate(r) if l.startswith(b))
    return '\n'.join(r[i:j])
s = (q / '_modello.html').read_text()
s = s.replace('/*__UTIL__*/', tra('const C = {', '/* ---------- texture'))
s = s.replace('/*__SCENA__*/', tra('/* ---------- texture', '/* ---------- il personaggio'))
s = s.replace('/*__VM__*/', tra('/* ---------- prima persona', '/* ---------- la storia'))
s = s.replace('/*__GIOCO__*/', '\n'.join((q / f).read_text() for f in ['_audio.js', '_logica.js', '_interfaccia.js']))
(q / 'index.html').write_text(s); print('index.html', len(s))
