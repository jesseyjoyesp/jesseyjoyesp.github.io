"""Genera las páginas públicas del club a partir del contenido aprobado."""
from pathlib import Path
from html import escape as e, unescape
from urllib.parse import quote, urljoin
from datetime import date, datetime
from zoneinfo import ZoneInfo
from itertools import groupby
import json,re,os,unicodedata

os.chdir(Path(__file__).resolve().parents[1])
root='https://jesseyjoyesp.github.io/'
club='Un Besito Más España'
news=sorted(json.loads(Path('tools/noticias.json').read_text()),key=lambda n:n['fecha'],reverse=True)
shows=sorted(json.loads(Path('tools/agenda.json').read_text()),key=lambda n:n['fecha'])
months='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
pages={name:Path(name+'.html').read_text() for name in ['index','conciertos','joy','jesse','novedades','jesse-y-joy','directos-espana','memorias']}
assert len({n['slug'] for n in news})==len(news) and not set(pages).intersection(n['slug'] for n in news)

def stamp(iso,long=False):
    d=date.fromisoformat(iso)
    month=months[d.month-1]
    label=f'{d.day} de {month} de {d.year}' if long else f'{d.day} {month[:3]} {d.year}'
    return f'<time datetime="{iso}">{label}</time>'

def replace(s,pattern,value):
    updated,count=re.subn(pattern,lambda m:value,s,count=1,flags=re.S)
    if not count: raise ValueError(pattern)
    return updated

def link(n):
    assert re.fullmatch('[a-z0-9-]+',n['slug'])
    return n['slug']+'.html'

def reading(n):
    words=len(re.sub('<[^>]+>', ' ', n['contenido']).split())
    return f'{max(1,(words+199)//200)} min de lectura'

def act(n):
    return '&amp;Joy' if n['artista']=='joy' else 'Jesse and the Supernovas'

def pic(n,lead=False):
    src=e(n['imagen'])
    extra=''
    if src.endswith('960.webp'):
        extra=' srcset="'+', '.join(src.replace('960',str(w))+' '+str(w)+'w' for w in [480,960,1440])+'" sizes="(max-width:700px) 100vw, 55vw"'
    alt=e(n['alt']) if lead else ''
    load='fetchpriority="high"' if lead else 'loading="lazy"'
    return f'<img src="{src}"{extra} width="960" height="540" alt="{alt}" {load}>'

def today(c):
    return datetime.now(ZoneInfo(c['zona'])).date()

def concert(c):
    city=e(c['ciudad'])
    info=e(c['detalle'])
    key=c['fecha']+'-'+c['artista']+'-'+re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFKD',c['ciudad']).encode('ascii','ignore').decode().lower()).strip('-')
    if c.get('slug'):
        key=c['fecha']+'-'+c['artista']+'-'+c['slug']
    return f"""<li class="concert" id="c-{key}" data-alias="{e(c.get('alias',''))}" data-coords="{e(c.get('coordenadas',''))}" data-venue="{e(c.get('recinto',''))}" data-timezone="{e(c['zona'])}" data-artist="{e(c['artista'])}" data-status="{e(c['estado'])}">
        {stamp(c['fecha'])}
        <div><h3>{city}</h3><p>{info} · <strong>{e(c['nombre'])}</strong></p></div>
        <a href="{e(c['url'])}">{e(c['boton'])}<span class="visually-hidden"> · {city}, {c['fecha']}</span></a>
    </li>"""

shows=[c for c in shows if date.fromisoformat(c['fecha'])>=today(c)]
years=[]
for year,events in groupby(shows,lambda c:c['fecha'][:4]):
    rows='\n'.join(map(concert,events))
    years.append(f'<section class="concert-year" aria-labelledby="concert-year-{year}"><h2 id="concert-year-{year}">{year}</h2><ol class="concert-list">{rows}</ol></section>')
pages['conciertos']=replace(pages['conciertos'],'(?:<section class="concert-year"|<!-- sin fechas -->).*?(?=<div class="archive-note")','\n'.join(years or ['<!-- sin fechas -->'])+'\n')
for page,artist in [('index',''),('joy','joy'),('jesse','supernovas')]:
    events=[c for c in shows if (not artist or c['artista']==artist) and (page!='joy' or 'El amor de México' in c['detalle']) and date.fromisoformat(c['fecha'])>=today(c)]
    active=[concert(c) for c in events[:3]]
    pages[page]=re.sub(r'(<ol [^>]*data-next-concerts[^>]*>).*?</ol>(?:<template>.*?</template>)?',lambda m:m[1]+''.join(active)+'</ol>',pages[page],count=1,flags=re.S)
briefs=[]
reports=[]
for n in news:
    category=e(n['categoria'])
    title=e(n['titulo'])
    url=link(n)
    briefs.append(f"""<li data-act="{n['artista']}"><a href="{url}">
        <small><b>{category}</b> · {stamp(n['fecha'])}</small><span>{e(n.get('corto',n['titulo']))}</span>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11"/></svg>
    </a></li>""")
    reports.append(f"""<a class="report" data-category="{category}" data-act="{n['artista']}" href="{url}">
        {pic(n)}
        <div><small>{act(n)} · {category} · {stamp(n['fecha'])}</small><h2>{title}</h2>
        <p>{e(n['breve'])}</p><strong>Leer artículo →</strong></div></a>""")
pages['index']=replace(pages['index'],'<ul class="news-briefs">.*?</ul>','<ul class="news-briefs">\n'+'\n'.join(briefs[:3])+'</ul>')
filters=''.join(f'<button type="button" aria-pressed="{str(i==0).lower()}">{e(cat)}</button>' for i,cat in enumerate(['Todas',*dict.fromkeys(n['categoria'] for n in news)]))
pages['novedades']=replace(pages['novedades'],'<div class="filters".*?(?=        <script>)','<div class="filters" role="group" aria-label="Filtrar por categoría" hidden>'+filters+'</div></details><p id="news-count" role="status"></p>\n'+'\n'.join(reports)+'\n        </div>\n')
for artist in ['joy','jesse']:
    n=next(n for n in news if n['artista']==artist)
    pages[artist]=replace(pages[artist],'<a class="latest-story".*?</a>',f"""<a class="latest-story" href="{link(n)}"><span><small>Última novedad · {stamp(n['fecha'])}</small><strong>{e(n.get('corto',n['titulo']))}</strong></span><b aria-hidden="true">→</b></a>""")

def article_body(n):
    body=n['contenido']
    lead=pic(n,True)
    if n['slug']=='supernovas-en-directo':
        lead=re.search('<h2 id="fotos">.*?</script>',body,re.S)[0]
        body=body.replace(lead,'')
    elif n['slug']=='spiritus-videoclip':
        lead='<button class="play-film film-cover" data-video="JYuR_rUD21g" aria-label="Reproducir SPÍRITUS">'+lead+'</button>'
    elif n['artista']=='joy' and 'Ver fechas y entradas</a>' in body:
        action=re.search('<a class="primary-button" [^>]+>Ver fechas y entradas</a>',body)[0]
        body=body.replace(action,'').replace('</p>','</p>'+action,1)
    return lead+body

def nav(name):
    home='' if name=='index' else 'index.html'
    links=[('Inicio',home+'#inicio'),('Novedades','novedades.html'),('Jesse & Joy','jesse-y-joy.html'),('Nuevos caminos',[
        ('Ambos proyectos',home+'#proyectos'),('&Joy','joy.html'),('Jesse and the Supernovas','jesse.html')]),
        ('Conciertos','conciertos.html'),('El club',[
        ('Nosotros',home+'#nosotros'),('Tu canción',home+'#tu-cancion'),('Canción de la semana',home+'#cancion-semanal')]),('Únete al club',home+'#solicitud')]
    def anchor(title,url):
        attr=' class="nav-button"' if title=='Únete al club' else ''
        if url==name+'.html' or (name=='directos-espana' and title=='Jesse & Joy') or (name not in ('directos-espana','jesse-y-joy','index','joy','jesse','conciertos') and title=='Novedades'):
            attr+=' aria-current="page"' if url==name+'.html' else ' aria-current="location"'
        return f'<a href="{url}"{attr}>{e(title)}</a>'
    items=[]
    for title,target in links:
        if isinstance(target,list):
            items.append('<details><summary>'+title+'</summary><div>'+''.join(anchor(*pair) for pair in target)+'</div></details>')
        else: items.append(anchor(title,target))
    return '<nav id="site-navigation" class="navigation" aria-label="Navegación principal">\n'+'\n'.join(items)+'</nav>'

header=re.search('<header class="header">.*?</header>',pages['index'],re.S)[0]
footer=re.search('<footer class="footer">.*?</footer>',pages['joy'],re.S)[0]
if 'href="novedades.html"' not in footer:
    footer=footer.replace('aria-label="Enlaces del club">','aria-label="Enlaces del club">\n            <a href="novedades.html">Novedades</a>')
share_icons=dict(re.findall(r'aria-label="([^"]+)">(<svg.*?</svg>)',footer))
share_icons['X']=share_icons['X (Twitter)']
share_icons['WhatsApp']="""<svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path fill-rule="evenodd" d="M12 1a11 11 0 0 0-9.57 16.42L1 23.2l5.94-1.54A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.77 16.63l-3.45.9.9-3.36A9 9 0 0 1 12 3Z"/>
    <path d="M8.2 6.7h.72c.27 0 .45.12.58.44l1.02 2.45c.09.25.05.47-.1.68l-.86 1.05c-.14.15-.16.31-.04.52a8.37 8.37 0 0 0 3.86 3.36c.27.11.43.08.59-.12l1.17-1.43c.15-.19.36-.23.61-.12l2.4 1.15c.23.12.32.24.29.55-.13 1.72-1.43 2.7-3.09 2.7-2.85 0-6.12-2.54-7.9-5.06-1.39-1.96-1.94-4.09-.24-5.8.28-.28.6-.37.99-.37Z"/>
</svg>"""
def share_buttons(url):
    services=[('WhatsApp','https://wa.me/?text='),('Facebook','https://www.facebook.com/sharer/sharer.php?u='),('X','https://twitter.com/intent/tweet?url=')]
    return '\n'.join(f'<a href="{endpoint}{url}" target="_blank" rel="noopener noreferrer" aria-label="Compartir en {brand}" title="Compartir en {brand}">{share_icons[brand]}</a>' for brand,endpoint in services)

def suggestion(item):
    return f"""<a class="report" href="{link(item)}">
        {pic(item)}
        <div><small>{act(item)} · {e(item['categoria'])} · {stamp(item['fecha'])}</small>
        <strong>{e(item.get('corto',item['titulo']))}</strong></div>
    </a>"""

for n in news:
    url=root+link(n)
    title=e(n['titulo'])
    shared=quote(url,safe='')
    cover=e(urljoin(root,n['imagen']))
    image_meta=''
    if n.get('dimensiones'):
        width,height=n['dimensiones']
        image_meta=f'<meta property="og:image:width" content="{width}">\n    <meta property="og:image:height" content="{height}">'
    if n['imagen'].lower().endswith(('.jpg','.jpeg')):
        image_meta+='\n    <meta property="og:image:type" content="image/jpeg">'
    more=sorted([x for x in news if x!=n],key=lambda x:x['artista']!=n['artista'])[:2]
    related='\n'.join(map(suggestion,more))

    pages[n['slug']]=f"""<!doctype html>
<html lang="es"><head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{title} | {club}</title>
    <meta name="description" content="{e(n['descripcion'])}">
    <link rel="canonical" href="{url}">
    <link rel="icon" href="images/icono-club.svg" type="image/svg+xml">
    <meta property="og:type" content="article">
    <meta property="og:title" content="{title}">
    <meta property="og:description" content="{e(n['descripcion'])}">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{cover}">
    <meta property="og:image:secure_url" content="{cover}">
    {image_meta}
    <meta name="twitter:title" content="{title}">
    <meta name="twitter:description" content="{e(n['descripcion'])}">
    <meta name="twitter:image" content="{cover}">
    <meta name="twitter:image:alt" content="{e(n['alt'])}">
    <meta property="og:image:alt" content="{e(n['alt'])}">
    <meta property="article:published_time" content="{n['fecha']}">
    <script defer src="js/script.js"></script>
    <script defer src="js/club.js"></script>
</head>
<body id="arriba">
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    {header}
    <main id="contenido" tabindex="-1">
        <article class="story">
            <a class="back-news" href="novedades.html">← Últimas novedades</a>
            <header><p class="eyebrow">{e(n['categoria'])} · {'&amp;Joy' if n['artista']=='joy' else 'Jesse and the Supernovas'}</p>
                <h1>{title}</h1>
                <p class="byline">{club} · {stamp(n['fecha'],True)} · {reading(n)}</p>
            </header>
            {article_body(n)}
            <div class="story-share" role="group" aria-label="Compartir artículo">
                <strong>Compartir</strong>
                {share_buttons(shared)}
                <button class="share-article" type="button" aria-label="Copiar enlace" title="Copiar enlace" hidden><svg width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V3H5Q3 3 3 5V15H5"/></svg></button>
            </div>
            <nav class="related" aria-labelledby="related-title">
                <h2 id="related-title">Sigue leyendo</h2>
                <div class="related-grid">{related}</div>
                <a class="all-news" href="novedades.html">Ver todas las novedades <span aria-hidden="true">→</span></a>
            </nav>
        </article>
    </main>
    <a class="to-top" href="#arriba" aria-label="Volver arriba" hidden>↑</a>
    {footer}
</body></html>
"""

def metadata(name,s):
    url=root+('' if name=='index' else name+'.html')
    title=unescape(re.search('<title>(.*?)</title>',s)[1].split(' | ')[0])
    graph=[]
    def add(kind,**props): graph.append({'@type':kind,**props})
    article=next((x for x in news if x['slug']==name),None)
    if name!='index':
        crumbs=[('Inicio',root)]
        if name.startswith("directo-"): crumbs.append(("Archivo de España",root+"directos-espana.html"))
        if article: crumbs.append(('Novedades',root+'novedades.html'))
        crumbs.append((title,url))
        add('BreadcrumbList',itemListElement=[{'@type':'ListItem','position':i,'name':k,'item':v} for i,(k,v) in enumerate(crumbs,1)])
    if article:
        add('NewsArticle',headline=article['titulo'],description=article['descripcion'],mainEntityOfPage=url,datePublished=article['fecha'],image=urljoin(root,article['imagen']),author={'@type':'Organization','name':club,'url':root})
    if name in ('jesse','joy'):
        artist='Jesse and the Supernovas' if name=='jesse' else '&Joy'
        add('Person',name='Jesse Huerta' if name=='jesse' else 'Joy Huerta',url=url,alternateName=artist if name=='joy' else 'Jesse')
        if name=='jesse':
            add('MusicGroup',name=artist,member={'@type':'Person','name':'Jesse Huerta'},url=url)
    if name in ('jesse','spiritus-videoclip'):
        add('VideoObject',name='Jesse and the Supernovas – SPÍRITUS',description='Videoclip oficial de SPÍRITUS, animado cuadro a cuadro.',uploadDate='2026-12-09',thumbnailUrl='https://i.ytimg.com/vi/JYuR_rUD21g/hqdefault.jpg',embedUrl='https://www.youtube-nocookie.com/embed/JYuR_rUD21g')
    if name=='jesse-y-joy':
        add('MusicGroup',name='Jesse & Joy',url=url,foundingDate='2005')
        for year,album in re.findall('<li data-album-year="(.*?)">.*?<h3>(.*?)</h3>',s,re.S):
            add('MusicAlbum',name=unescape(album),datePublished=year,byArtist={'@type':'MusicGroup','name':'Jesse & Joy'},image=root+'images/opt/album-'+year+'.webp')
    if name=='conciertos':
        for c in shows:
            if date.fromisoformat(c['fecha'])<today(c):continue
            add('MusicEvent',name=c['nombre']+' · '+c['detalle'],startDate=c['fecha'],url=c['url'],location={'@type':'Place',**({'name':c['recinto']} if c.get('recinto') else {}),'address':{'@type':'PostalAddress','addressLocality':c['ciudad'].split(',')[0],'addressCountry':{'México':'MX','EE. UU.':'US','Canadá':'CA','España':'ES'}.get(c['ciudad'].split(', ')[-1],c['ciudad'].split(', ')[-1])}},performer={'@type':'MusicGroup' if c['artista']=='supernovas' else 'Person','name':c['nombre']})
    if name=='novedades':
        add('ItemList',itemListElement=[{'@type':'ListItem','position':i,'url':root+link(n)} for i,n in enumerate(news,1)])
    tags={'og:title':title,'og:url':url,'og:type':'website','og:site_name':club,'og:locale':'es_ES','og:description':unescape(re.search('<meta name="description" content="([^"]+)',s)[1])}
    meta=''.join(f'    <meta property="{k}" content="{e(v)}">\n' for k,v in tags.items() if f'property="{k}"' not in s)
    if 'name="twitter:card"' not in s:meta+='    <meta name="twitter:card" content="summary_large_image">\n'
    return meta+'    <script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+'</script>'

from hashlib import sha256
def version(path):
    return path+'?v='+sha256(Path(path).read_bytes()).hexdigest()[:9]

def render(name,s):
    head=replace(header,'<nav .*?</nav>',nav('directos-espana' if name.startswith('directo-') or name=='memorias' else name))
    if name!='index': head=head.replace('href="#inicio"','href="index.html#inicio"')
    s=replace(s,'<header class="header">.*?</header>',head)
    foot=footer.replace('class="footer"','class="footer supernovas-footer"') if name=='jesse' else footer
    s=replace(s,'<footer class="footer[^"]*">.*?</footer>',foot)
    s=re.sub(r' *<!-- club:start -->.*?<!-- club:end -->\n?', '',s,flags=re.S)
    s=re.sub(r' *<link rel="stylesheet"[^>]+>\n?', '',s)
    s=re.sub(r'src="(js/[\w-]+.js)(?:\?[^"]*)?"',lambda m:'src="'+version(m[1])+'"',s)
    if name=='index': extra=['css/inicio.css']
    elif name in ('jesse-y-joy','memorias'): extra=[]
    elif name=='directos-espana' or name.startswith('directo-'): extra=['css/directos.css']
    elif name=='conciertos': extra=['css/agenda.css']
    elif name in ['jesse','joy']: extra=['artistas.css','css/musica.css']
    elif name=='novedades': extra=['css/archivo.css']
    else: extra=['css/noticias.css']
    styles=['css/base.css',*extra,'css/shared.css']
    if name in ('jesse-y-joy','memorias'): styles.append('css/duo.css')
    if name in ('joy','jesse'): styles.append('css/perfiles.css')
    if name=='joy': styles.append('css/joy-escena.css')
    if name in ('jesse-y-joy','memorias','joy','jesse'):
        styles.append('css/comun.css')
    else:
        styles[-1]='css/edicion.css'
    if name=='novedades':
        s=s.replace('alt="" loading="lazy"', 'alt="" fetchpriority="high"',1)
    if name in ('joy','jesse','jesse-y-joy','conciertos'):
        hero=re.search('<main .*?<img ([^>]+)>',s,re.S)
        if hero and 'fetchpriority="high"' in hero[1]:
            attrs=' '.join(k.replace('srcset=', 'imagesrcset=').replace('sizes=', 'imagesizes=').replace('src=', 'href=') for k in re.findall(r'(?:srcset|src|sizes)="[^"]+"',hero[1]))
            s=s.replace('</head>',f'<!-- club:start --><link rel="preload" as="image" {attrs} fetchpriority="high"><!-- club:end -->\n</head>')
    block='    <!-- club:start -->\n'+''.join(f'    <link rel="stylesheet" href="{version(file)}">\n' for file in styles)+metadata(name,s)+'\n    <!-- club:end -->\n'
    return re.sub(r'[ \t]+$', '',s.replace('</head>',block+'</head>'),flags=re.M)

# Un solo recurso compartido para navegación y estilos del club.
def bundle(target,files):
    css='\n'.join(Path(file).read_text() for file in files)
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
    Path('css/'+target+'.css').write_text('\n'.join(line.strip() for line in css.splitlines() if line.strip())+'\n')
bundle('base',['css/styles.css','navegacion.css'])
shared=['css/club.css','css/interfaz.css']
bundle('shared',shared)
bundle('edicion',shared+['css/comun.css'])
from archivo import build
build(pages,root)
output={name:render(name,s) for name,s in pages.items()}
from archivo import plain
entries=[[plain(re.search('<title>(.*?)</title>',s)[1]).split('|')[0],name+'.html'] for name,s in output.items()]
for c in shows:
    entries.append([c['fecha']+' · '+c['ciudad']+' · '+c['detalle'],'conciertos.html#'+re.search('id="([^"]+)',concert(c))[1]])
for year,album in re.findall('<li data-album-year="(.*?)">(.*?)</li>',pages['jesse-y-joy'],re.S):
    entries.append([plain(re.search('<h3>(.*?)</h3>',album)[1])+' · '+year,'jesse-y-joy.html?disco='+year+'#discografia'])
for name in ['jesse-y-joy','joy','jesse']:
    for video,song in re.findall('data-video="([^"]+)" aria-label="Reproducir ([^"]+)',pages[name]):
        entries.append([plain(song)+' · Vídeo','https://youtu.be/'+video])
Path('busqueda.json').write_text(json.dumps(entries,ensure_ascii=False,indent=1)+'\n')
for name,s in output.items():Path(name+'.html').write_text(s)
urls=[root+('' if k=='index' else k+'.html') for k in pages]
Path('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{url}</loc></url>\n' for url in urls)+'</urlset>\n')

if __name__=='__main__':
    from comprobar import check
    check()
