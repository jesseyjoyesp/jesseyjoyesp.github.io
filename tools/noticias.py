"""Añade la noticia a noticias.json y ejecuta python3 tools/noticias.py antes de publicar."""
from pathlib import Path
from datetime import date
from html import escape
import json
import re

root = Path(__file__).resolve().parents[1]
items = json.loads((root/'tools/noticias.json').read_text())
items.sort(key=lambda i: i['fecha'], reverse=True)
assert len({i['slug'] for i in items}) == len(items)
base = 'https://jesseyjoyesp.github.io/'
template = (root/'joy.html').read_text()
header = template[template.index('<link rel="icon"'):template.index('    <main')].replace(' aria-current="location"', '')
footer = template[template.index('    <a class="to-top"'):]
months = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()

def stamp(iso):
    d = date.fromisoformat(iso)
    return f'<time datetime="{d}">{d.day} de {months[d.month-1]} de {d.year}</time>'

cards = []
for item in items:
    assert re.fullmatch('[a-z0-9-]+',item['slug'])
    filename = item['slug']+'.html'
    n = {k:escape(v) for k,v in item.items() if isinstance(v,str)}
    title = n['titulo']
    thumb = f' data-thumbnail="{n["miniatura"]}"' if 'miniatura' in n else ''
    cards.append(f"""                <a href="{filename}"><img src="{n['foto']}"{thumb} width="480" height="270" alt=""><small>{n['seccion']}</small><span>{n.get('tarjeta',title)}</span></a>""")
    paragraphs = '\n            '.join('<p>'+escape(t)+'</p>' for t in item['texto'])
    page = f"""<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{title} | Un Besito Más España</title>
    <meta name="description" content="{n['entrada']}">
    <link rel="canonical" href="{base}{filename}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="{title}">
    <meta property="og:description" content="{n['entrada']}">
    <meta property="og:url" content="{base}{filename}">
    <meta property="og:image" content="{base}{n['foto']}">
    <meta property="og:image:alt" content="{n['alt']}">
    <link rel="stylesheet" href="css/noticias.css">
    {header}    <main id="contenido" tabindex="-1">
        <article class="story">
            <a class="back-news" href="index.html#novedades">← Últimas novedades</a>
            <header>
                <p class="eyebrow">{n['seccion']}</p>
                <h1>{title}</h1>
                <p class="byline">Un Besito Más España · {stamp(n['fecha'])}</p>
            </header>
            <img src="{n['foto']}" width="960" height="540" alt="{n['alt']}" fetchpriority="high">
            <p class="lead">{n['entrada']}</p>
            {paragraphs}
            <div class="story-links">
                <a class="primary-button" href="{n['destino']}">{n['boton']}</a>
                <a href="{n['mas']}">{n['enlace']}</a>
            </div>
        </article>
    </main>
{footer}"""
    (root/filename).write_text(page)

index = root/'index.html'
s = index.read_text()
a = s.index('            <p class="news-date">')
b = s.index('            </div>',a)
index.write_text(s[:a] + '            <p class="news-date">Actualizado el '+stamp(items[0]['fecha'])+'</p>\n            <div class="updates-list">\n'+'\n'.join(cards[:3])+'\n'+s[b:])
sitemap = root/'sitemap.xml'
xml = sitemap.read_text()
for i in items:
    url = base+i['slug']+'.html'
    if url not in xml:
        xml = xml.replace('</urlset>',f'  <url><loc>{url}</loc></url>\n</urlset>')
sitemap.write_text(xml)
