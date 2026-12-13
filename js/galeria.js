(() => {
    const viewer = document.querySelector('.visor');
    if (!viewer?.showModal) return;
    const image = viewer.querySelector('img');
    const source = viewer.querySelector('a');
    const [close, previous, next] = viewer.querySelectorAll('button');
    let photos, index;

    function display(step) {
        index = (index + step + photos.length) % photos.length;
        const link = photos[index];
        const thumb = link.querySelector('img');
        image.src = thumb.src;
        image.alt = thumb.alt;
        source.href = link.href;
        source.textContent = link.parentElement.nextElementSibling.textContent.split(' · Pulsa')[0] + (link.hostname.endsWith('flickr.com') ? ' · Flickr ↗' : ' ↗');
        viewer.querySelector('span').textContent = (index + 1) + ' de ' + photos.length;
    }

    document.querySelectorAll('.fotos a').forEach(link => {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            photos = [...link.closest('article').querySelectorAll('.fotos a')];
            index = photos.indexOf(link);
            display(0);
            viewer.showModal();
        });
    });
    close.onclick = () => viewer.close();
    previous.onclick = () => display(-1);
    next.onclick = () => display(1);
    viewer.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') display(-1);
        if (event.key === 'ArrowRight') display(1);
    });
    let start;
    image.addEventListener('touchstart', event => { start = event.touches[0].clientX; });
    image.addEventListener('touchend', event => {
        const delta = event.changedTouches[0].clientX - start;
        if (Math.abs(delta) > 50 && !event.touches.length) display(delta < 0 ? 1 : -1);
    });
})();

(() => {
    const index = document.querySelector('#agenda-duo');
    const [year, city, format] = index.querySelectorAll('select');
    const shows = index.querySelector('.shows');
    const items = [...document.querySelectorAll('.recap')].reverse().map(article=>{
        const date=article.querySelector('time');
        const name=article.querySelector('h2').textContent;
        const place=article.querySelector('strong').textContent;
        const town=place.startsWith('Paraninfo') || place.startsWith('Polideportivo') ? name : place.split(' · ').length>1 ? place.split(' · ')[0] : name;
        const card=document.createElement('div');
        const image=article.querySelector('.fotos img');
        const embedded=article.querySelector('.reportaje figure');
        const count=article.querySelectorAll('.fotos img,.reportaje figure').length;
        const entries=article.querySelectorAll('[data-player]').length;
        const summary=[count ? count+(count===1?' foto':' fotos') : '',entries ? entries+(entries===1?' publicación':' publicaciones') : ''].filter(Boolean).join(' · ');
        const kind=article.querySelector('.kind')?.textContent;
        if(image) {
            const credit=document.createElement("a");credit.href="#"+article.id;credit.append(image.cloneNode(true));
            credit.className='cover-photo';
            card.append(credit);
        } else if(embedded) card.append(embedded.cloneNode(true));
        const link=document.createElement('a');
        link.className='show-name';
        link.href='#'+article.id;
        link.innerHTML='<small>'+date.textContent+'</small><b>'+name+' →</b>'+place+'<small>'+(kind?kind+'<br>':'')+(summary||'Crónica')+'</small>';
        card.append(link);
        shows.append(card);
        const formats = new Set();
        if(count) formats.add('gallery');
        if(entries) formats.add('media');
        for (const info of article.querySelectorAll('.media-list small')) {
            if (/· (Oficial|Televisión|Promotora|Gala de La 1)/.test(info.textContent)) formats.add('official');
            if (/· (Fans|Club|Fotos de asistentes)/.test(info.textContent)) formats.add('fans');
        }
        return {article,card,town,formats,year:date.dateTime.slice(0,4)};
    });
    for(const value of new Set(items.map(item=>item.year))) year.add(new Option(value,value));
    for(const value of new Set(items.map(item=>item.town).sort())) city.add(new Option(value,value));
    function render(){
        const params=new URLSearchParams(location.search);
        year.value=params.get('year')||'';
        city.value=params.get('city')||'';
        format.value=params.get('format')||'';
        const selected=items.find(item=>'#'+item.article.id===location.hash);
        index.hidden=!!selected;
        const visible=items.filter(item=>{
            item.article.hidden=item!==selected;
            item.card.hidden=!!((city.value && city.value!==item.town)||(year.value && year.value!==item.year)||(format.value && !item.formats.has(format.value)));
            return !item.card.hidden;
        });
        index.querySelector('[role=status]').textContent=visible.length ? visible.length+(visible.length===1?' fecha':' fechas') : 'No hay fechas para esta combinación. Prueba a cambiar los filtros.';
        if(!selected)return;
        const list=visible.includes(selected)?visible:items;
        const pos=list.indexOf(selected);
        selected.article.querySelector('.adjacent')?.remove();
        const controls=document.createElement('div');
        controls.className='adjacent';
        for(const [item,label] of [[list[pos+1],'← Anterior'],[list[pos-1],'Siguiente →']]){
            if(!item)continue;
            const a=document.createElement('a');
            a.href='#'+item.article.id;
            a.textContent=label;
            controls.append(a);
        }
        selected.article.append(controls);
        selected.article.focus({preventScroll:true});
        selected.article.scrollIntoView({behavior:'instant'});
    }
    function filter(){
        const url=new URL(location.href);
        for(const el of [year,city,format]) el.value?url.searchParams.set(el.id,el.value):url.searchParams.delete(el.id);
        history.replaceState(null,'',url);
        render();
    }
    index.addEventListener('change',filter);
    index.querySelector('button').onclick=()=>{year.value=city.value=format.value='';filter()};
    window.addEventListener('hashchange',render);
    render();
})();

// El enlace original funciona también sin JavaScript. Solo se carga un visor a la vez.
(() => {
    const panel = document.createElement('div');
    panel.className = 'player-panel';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Cerrar ×';
    const source = document.createElement('a');
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    const heading = document.createElement('h4');
    const status = document.createElement('small');
    let active;
    function stop(restoreFocus = false) {
        if (!active) return;
        panel.replaceChildren();
        panel.remove();
        active.removeAttribute('aria-current');
        if (restoreFocus) active.focus();
        active = null;
    }
    close.onclick = () => stop(true);
    window.addEventListener('hashchange', () => stop());
    for (const section of document.querySelectorAll('.recordings')) {
        const list = section.querySelector('.media-list');
        const options = [...list.children];
        section.querySelector('h3').textContent = 'Vídeos y publicaciones · ' + options.length;
        options.forEach((link, index) => {
            link.addEventListener('click', event => {
                if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
                event.preventDefault();
                stop();
                active = link;
                link.setAttribute('aria-current','true');
                const {site,player} = link.dataset;
                heading.textContent = link.querySelector('b').textContent;
                const native = site === 'Metatube';
                const frame = document.createElement(native ? 'video' : 'iframe');
                frame.title = heading.textContent + ' · ' + site;
                if(native) {
                    frame.controls = true;
                    frame.playsInline = true;
                    frame.preload = 'metadata';
                } else {
                    frame.allow = 'encrypted-media; fullscreen; picture-in-picture';
                    frame.allowFullscreen = true;
                    frame.referrerPolicy = 'strict-origin-when-cross-origin';
                }
                frame.src = player;
                panel.dataset.site = site;
                source.href = link.href;
                source.textContent = 'Abrir en ' + site + ' ↗';
                status.textContent = 'Si el contenido no se muestra, consulta la publicación original.';
                panel.append(close,heading,frame,status,source);
                if (options.length>1) {
                    const controls = document.createElement('div');
                    controls.className='adjacent';
                    for (const [step,label] of [[-1,'← Anterior'],[1,'Siguiente →']]) {
                        const button = document.createElement('button');
                        button.type='button';
                        button.textContent=label;
                        button.onclick=()=>options[(index+step+options.length)%options.length].click();
                        controls.append(button);
                    }
                    frame.before(controls);
                }
                list.before(panel);
                close.focus({preventScroll:true});
                panel.scrollIntoView({block:'start',behavior:'instant'});
                list.scrollTop = link.offsetTop - list.clientHeight/3;
            });
        });
    }
})();
