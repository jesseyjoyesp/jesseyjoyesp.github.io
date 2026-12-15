"""Publica fichas independientes y un índice sin reproductores."""
import re
from html import escape, unescape
from pathlib import Path

def plain(value):
    return ' '.join(unescape(re.sub('<.*?>',' ',value)).split())

# La portada solo puede proceder de la propia ficha.
covers={
    '2017-09-08':(0,'Publicada por Joy Huerta · Facebook'),
    '2026-11-12':(0,'Sonia Ochoa · PhotoShows'),
    '2017-09-10':(4,'WowssipWorld'),
    '2017-09-09':(0,'MyiPop'),
    '2017-01-15':(4,'@irealvarezfoto · WowssipWorld'),
    '2017-01-12':(0,'Ruth Morales · WowssipWorld'),
    '2016-10-22':(1,'Roberto Fierro'),
    '2013-05-15':(0,'Ayuntamiento de Valladolid'),
    '2026-11-13':(0,'Juan Flores · ABC')
}

def card_cover(d,article,city,date):
    ticket=f'<span class="event-ticket" aria-hidden="true">{city}<em>{plain(date)}</em></span>'
    if d in covers:
        n,credit=covers[d]
        src=re.findall('<img [^>]*src="([^"]+)',article)[n]
        return f'<span class="event-photo">{ticket}<img loading="lazy" decoding="async" src="{src}" alt=""><small>{credit}</small></span>'
    embed=re.search('<figure>(<div class="getty embed image".*?</div></div>)<figcaption>(.*?)</figcaption>',article,re.S)
    if d == '2017-06-24':
        portraits=re.findall(r'<figure>(<div class="getty embed image".*?</div></div>)<figcaption>',article,re.S)
        if len(portraits)==2:
            return f'<div class="agency-cover paired-portraits">{"".join(portraits)}<small>Europa Press y Fotonoticias · Getty Images</small></div>'
    if embed:
        return f'<div class="agency-cover">{embed[1]}<small>{embed[2]}</small></div>'
    return ticket

def build(pages, root):
    template=Path('tools/directos.html').read_text()
    head,rest=template.split('<div class="cronicas">')
    cards=[]
    articles=re.findall(r'<article class="recap".*?</article>',rest,re.S)
    assert articles, 'El archivo no contiene fichas'
    dialog=rest.split('</main>',1)[1]
    head=head.replace(' hidden><p>Explora','><p>Explora')
    prefix,filters=head.split('<div id="agenda-duo"',1)
    slides=[]
    for a in articles:
        d=re.search('datetime="([^"]+)',a)[1]
        title,place=re.search('<h2>(.*?)</h2><strong>(.*?)</strong>',a).groups()
        city=place.split(' · ')[0] if ' · ' in place and not place.startswith(('Paraninfo','Polideportivo')) else title
        if city=='BARTS':city=title
        date=re.search('<time .*?</time>',a)[0]
        photos=a.count('<figure>')+len(re.findall('<a [^>]+><img ',a))
        posts=a.count('data-player=')
        tags=[]
        if photos:tags.append('gallery')
        if posts:tags.append('media')
        if re.search('· (Oficial|Televisión|Promotora|Gala de La 1)',a):tags.append('official')
        if re.search('· (Fans|Club|Fotos de asistentes)',a):tags.append('fans')
        status=re.search('<p class="kind">(.*?)</p>',a)
        label=status[1] if status else 'En directo'
        image=re.search('<img [^>]*src="([^"]+)',a)
        cover=card_cover(d,a,city,date)
        counts=' '.join(f'<span>{v}</span>' for v in [f'{photos} foto'+('s' if photos>1 else '') if photos else '',f'{posts} '+('publicaciones' if posts>1 else 'publicación') if posts else ''] if v)
        cards.append(f'''<div id="fecha-{d}" class="event-card" data-year="{d[:4]}" data-city="{city}" data-format="{' '.join(tags)}">{cover}
        <a class="open-event" href="directo-{d}.html">{date}<b>{title}</b>{place}<small>{label}</small><small>{counts}</small></a></div>''')
        slides.append((d,title,place,city,date,a,photos,posts,image))
    for i,(d,title,place,city,date,a,photos,posts,image) in enumerate(slides):
        slug='directo-'+d
        full=title+' · '+place.split(' · «')[0]+' | '+plain(date)
        desc=escape(plain(re.search('<p>(.*?)</p>',a,re.S)[1])[:185])
        start=re.sub('<title>.*?</title>',lambda m:'<title>'+full+' | Un Besito Más España</title>',prefix)
        start=re.sub('<meta name="description".*?>',lambda m:f'<meta name="description" content="{desc}">',start)
        start=start.replace(root+'directos-espana.html',root+slug+'.html')
        start=start.replace(root+'compartir-club.jpg',(image[1] if image[1].startswith("http") else root+image[1]) if image else root+'compartir-agenda.jpg')
        start=start[:start.index('<a href="jesse-y-joy.html#conciertos-espana">')]
        start+='<a href="directos-espana.html" data-return>← Archivo de España</a>'
        a=a.replace('<h2>','<h1>').replace('</h2>','</h1>')
        a=re.sub('href="#fecha-([0-9-]+)"',r'href="directo-\1.html"',a)
        a=a.split('<a class="todas"')[0]
        a+='<div class="event-actions"><button type="button" class="share-date">Compartir esta ficha</button><a data-return href="directos-espana.html">Volver al listado</a></div>'
        a+='<nav class="adjacent" aria-label="Otras fechas">'
        for idx,text in ((i-1,'← Anterior'),(i+1,'Siguiente →')):
            if 0<=idx<len(slides):
                other=slides[idx]
                a+=f'<a href="directo-{other[0]}.html">{text} · {other[3]} · {plain(other[4])}</a>'
        pages[slug]=start+a+'</nav></article></main>'+dialog
    filters=filters.split('<div class="shows">')[0]
    intro,fields=filters.split('<div class="filters">')
    fields,status=fields.split('<p role="status">')
    filters=intro+'''<div class="archive-tools"><label>Buscar en España<input type="search" placeholder="Ciudad, recinto o festival" id="venue"></label>
    <details><summary>Filtrar por año, ciudad o contenido</summary><div class="filters">'''+fields+'''</details></div>
    <details id="places"><summary>Mapa de actuaciones</summary><div class="spain-map"></div></details><p role="status"></p>'''
    pages['directos-espana']=prefix+'<div id="agenda-duo"'+filters+'<div class="shows">'+'\n'.join(reversed(cards))+'</div><button hidden id="load-dates">Ver más fechas</button></div></main>'+dialog.split('</dialog>')[1]
    stats=f'{len(slides)} fichas · {sum(x[6] for x in slides)} fotografías · {sum(x[7] for x in slides)} publicaciones'
    pages['jesse-y-joy']=re.sub('(?:<p class="archive-stats">.*?</p>)?<a class="archive-button"',f'<p class="archive-stats">{stats}</p><a class="archive-button"',pages['jesse-y-joy'])
    pages['jesse-y-joy']=re.sub('directos-espana.html#fecha-([0-9-]+)',r'directo-\1.html',pages['jesse-y-joy'])
