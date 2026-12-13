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
    const storageKey='ubm-archivo';
    if (!index) {
        const share=document.querySelector('.share-date');
        share.onclick=()=>shareLink(location.origin+location.pathname,document.title,share);
        if(document.referrer.startsWith(location.origin+'/directo')){
            try {
                const state=JSON.parse(sessionStorage.getItem(storageKey));
                if(state && state.query.startsWith('?'))document.querySelectorAll('[data-return]').forEach(a=>a.href='directos-espana.html'+state.query);
            } catch {}
        }
        return;
    }
    const cards=[...index.querySelectorAll('.event-card')];
    for(const card of cards){
        const img=card.querySelector('img');
        if(!img)continue;
        function fallback(){
            const poster=document.createElement('span');
            poster.className='poster';
            poster.textContent=card.dataset.city;
            const year=document.createElement('em');
            year.textContent=card.dataset.year;
            poster.append(year);img.replaceWith(poster);
        }
        if(img.complete&&!img.naturalWidth)fallback();
        else img.addEventListener('error',fallback,{once:true});
    }
    function legacy(){
        const card=cards.find(a=>location.hash==='#'+a.id);
        if(card)location.replace(card.href);
    }
    window.addEventListener('hashchange',legacy);
    legacy();
    const [year,city,format]=index.querySelectorAll('select');
    const search=index.querySelector('#venue'), more=index.querySelector('#load-dates');
    const fields=[year,city,format,search];
    const params=new URLSearchParams(location.search);
    const cities=[...new Set(cards.map(c=>c.dataset.city))].sort();
    for(const v of new Set(cards.map(c=>c.dataset.year)))year.add(new Option(v,v));
    for(const v of cities)city.add(new Option(v,v));
    for(const el of fields)el.value=params.get(el.id)||'';
    const details=index.querySelector('.archive-tools details');
    details.open=[year,city,format].some(el=>el.value);
    let limit=Math.max(8,Number(params.get('limit'))||8);
    const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    function render(){
        const url=new URL(location.href);
        for(const el of fields)el.value?url.searchParams.set(el.id,el.value):url.searchParams.delete(el.id);
        if(limit>8)url.searchParams.set('limit',limit);else url.searchParams.delete('limit');
        history.replaceState(null,'',url);
        let count=0;
        for(const a of cards){
            const matches=(!year.value||year.value===a.dataset.year)&&(!city.value||city.value===a.dataset.city)&&
                (!format.value||a.dataset.format.split(' ').includes(format.value))&&clean(a.innerText||a.textContent).includes(clean(search.value.trim()));
            a.hidden=!matches||++count>limit;
        }
        more.hidden=count<=limit;
        more.textContent='Ver '+Math.min(8,count-limit)+' más';
        index.querySelector('[role=status]').textContent=count?Math.min(limit,count)+' de '+count+' fichas':'Sin coincidencias. Prueba otra ciudad o cambia los filtros.';
    }
    const update=()=>{limit=8;render()};
    fields.forEach(el=>el.addEventListener('input',update));
    index.querySelector('.filters button').onclick=()=>{fields.forEach(el=>el.value='');update()};
    more.onclick=()=>{
        const next=cards.filter(a=>!a.hidden).length;
        limit+=8;render();cards.filter(a=>!a.hidden)[next]?.focus();
    };
    for(const a of cards)a.addEventListener('click',()=>{
        try{sessionStorage.setItem(storageKey,JSON.stringify({query:location.search||'?limit=8',id:a.id}))}catch{}
    });
    render();
    try{
        const saved=JSON.parse(sessionStorage.getItem(storageKey));
        if(saved && location.search===saved.query && document.referrer.startsWith(location.origin+'/directo-')){
            document.getElementById(saved.id)?.focus();
        }
    }catch{}
    const positions={'Madrid':[48,42],'Valladolid':[38,24],'Barcelona':[87,28],'Valencia':[72,55],'Alcalá de Guadaíra':[37,77],'Sevilla':[26,71],'Breña Alta':[8,91],'La Laguna':[20,91],'Santa Cruz de Tenerife':[32,91]};
    const map=index.querySelector('.spain-map');
    const pins=document.createElement('div');
    pins.className='pins';
    pins.innerHTML='<svg viewBox="0 0 400 320" aria-hidden="true"><path fill="#ebd5c6" d="M25 29L70 8 175 18 215 24 263 45 301 50 342 62 385 56 370 95 324 113 294 153 312 170 269 216 238 255 157 265 117 281 90 255 71 249 83 200 71 183 97 117 116 101 109 69 57 59 55 83 23 72Z"/><path stroke="#b48b78" stroke-dasharray="4 4" fill="none" d="M0 268H146V320"/></svg>';
    map.append(pins);
    cities.forEach((name,i)=>{
        const choose=()=>{
            fields.forEach(el=>el.value='');city.value=name;details.open=true;update();
            index.querySelector('[role=status]').scrollIntoView({block:'center'});
        };
        const key=document.createElement('button');
        key.textContent=(i+1)+' · '+name;key.onclick=choose;map.append(key);
        if(!positions[name])return;
        const pin=document.createElement('button');
        const [x,y]=positions[name];
        pin.style.left=x+'%';pin.style.top=y+'%';pin.textContent=i+1;
        pin.setAttribute('aria-label',name);pin.title=name;pin.onclick=choose;pins.append(pin);
    });
    map.insertAdjacentHTML('beforeend','<small>Mapa orientativo · Canarias en el recuadro inferior. Elige una ciudad para ver sus fichas.</small>');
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
        if(options.length>4){
            const field=document.createElement('input');
            field.type='search';
            field.placeholder='Canción, autor o plataforma';
            field.setAttribute('aria-label','Filtrar publicaciones');
            list.before(field);
            field.oninput=()=>{
                stop();
                const clean=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
                for(const a of options)a.hidden=!clean(a.textContent).includes(clean(field.value.trim()));
                section.querySelector('h3').textContent='Vídeos y publicaciones · '+options.filter(a=>!a.hidden).length;
            };
        }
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
