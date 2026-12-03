"""Genera index.html (EN) y es/index.html (ES) desde pagina.html. Uso: python3 plantilla/construir.py
Cada texto va como [[español||english]]."""
import re, pathlib
aqui = pathlib.Path(__file__).parent
t = (aqui / 'pagina.html').read_text()
for i, salida in enumerate(['es/index.html', 'index.html']):
    h = re.sub(r'\[\[(.*?)\|\|(.*?)\]\]', lambda m: m.group(i + 1), t, flags=re.S)
    assert '[[' not in h and ']]' not in h
    (aqui.parent / salida).write_text(h)
