(() => {
    const top = document.querySelector('.to-top');
    const join = document.querySelector("#unete");
    const sections = [...document.querySelectorAll('#contenido > section[id], #nosotros, .participa > section[id]')];
    const links = [...document.querySelectorAll('#site-navigation a[href^="#"]')];
    const header=document.querySelector('.header');
    const localNav=[...document.querySelectorAll('.music-nav a[href^="#"],.memoir nav a')];
    let active;
    function update() {
        top.hidden = window.scrollY < window.innerHeight * .8 || (join && join.getBoundingClientRect().top < innerHeight && join.getBoundingClientRect().bottom > 0);
        if(scrollY>100)header.classList.add('compact');
        else if(scrollY<30)header.classList.remove('compact');
        if(localNav.length){
            const current=localNav.filter(a=>document.querySelector(a.hash)?.getBoundingClientRect().top<innerHeight*.4).pop();
            localNav.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
        }
        if (!links.length) return;
        const current = sections.filter(section => !section.hidden && section.getBoundingClientRect().top <= innerHeight * .35).pop();
        const id = current?.id || 'inicio';
        if (id === active) return;
        active = id;
        for (const link of document.querySelectorAll('#site-navigation a')) {
            if ((id === 'discografia' && link.pathname.endsWith('/jesse-y-joy.html')) || (id === 'novedades' && link.pathname.endsWith('/novedades.html')) || (id==='unete' && link.hash==='#solicitud') || link.hash === '#' + id || (id === 'conciertos' && link.pathname.endsWith('/conciertos.html'))) {
                link.setAttribute('aria-current','location');
            } else link.removeAttribute('aria-current');
        }
    }
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) if (entry.isIntersecting) {
                entry.target.classList.add('arrived');
                observer.unobserve(entry.target);
            }
        });
        document.querySelectorAll('.section > h2,.project-section h2,.community-intro,.news-briefs,.artist-card,.join-contact').forEach(el => observer.observe(el));
    }
})();

function setupWeeklyPlayer() {
    const play = document.querySelector('[data-week-play]');
    if (!play) return;
    const player = document.getElementById('week-audio');
    const url = document.querySelector('[data-week-link]').href;
    const title = document.querySelector('[data-week-song]').textContent + ' · Jesse & Joy';
    play.addEventListener('click', () => {
        const open = player.hidden;
        if (open) {
            const frame = document.createElement('iframe');
            frame.title = title;
            frame.src = url.replace('/track/', '/embed/track/');
            frame.allow = 'encrypted-media; fullscreen; picture-in-picture';
            player.append(frame);
        } else player.replaceChildren();
        player.hidden = !open;
        play.setAttribute('aria-expanded', String(open));
        play.textContent = open ? 'Cerrar reproductor' : 'Escuchar';
    });
    document.querySelector('[data-week-share]').addEventListener('click', async () => {
        const status = document.querySelector('[data-week-status]');
        try {
            if (navigator.share) await navigator.share({title, text:title, url});
            else {
                await navigator.clipboard.writeText(url);
                status.textContent = 'Enlace copiado.';
            }
        } catch (error) {
            if (error.name !== 'AbortError') status.textContent = 'Copia este enlace para compartir la canción: ' + url;
        }
    });
}
setupWeeklyPlayer();

// Submenús nativos, también disponibles sin JavaScript.
(() => {
    const menu = document.getElementById('site-navigation');
    if (!menu) return;
    const groups = menu.querySelectorAll('details');
    function closeExcept(target) {
        for (const group of groups) if (!group.contains(target)) group.open = false;
    }
    document.addEventListener('click', event => closeExcept(event.target.closest('a') ? null : event.target));
    document.addEventListener('focusin',event => closeExcept(event.target));
    menu.addEventListener('keydown',event => {
        if (event.key !== 'Escape') return;
        const open = menu.querySelector('details[open]');
        if (!open) return;
        event.stopPropagation();
        open.open = false;
        open.querySelector('summary').focus();
    });
})();

for (const button of document.querySelectorAll('.play-film')) {
    const image = button.querySelector('img');
    function fallback() {
        image.hidden = true;
        if(button.matches('.film-cover')||button.closest('.project-page--supernovas')){
            const art=button.dataset.video==='qks43VFuzvA'?'radio1':'jesse960';
            button.style.background='linear-gradient(#14202266,#142022cc),url(images/opt/'+art+'.webp) center 30%/cover';
        }
        button.dataset.caption = button.getAttribute('aria-label');
    }
    image.addEventListener('error',fallback);
    if (image.complete && !image.naturalWidth) fallback();
    button.onclick = () => {
        const video = document.createElement('iframe');
        video.title = button.getAttribute('aria-label');
        video.src = 'https://www.youtube-nocookie.com/embed/'+button.dataset.video+'?autoplay=1';
        video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        video.referrerPolicy = 'strict-origin-when-cross-origin';
        video.allowFullscreen = true;
        button.replaceWith(video);
        video.focus();
    };
}
for (const img of document.querySelectorAll('.story > img, .report img')) {
    if (!img.src.includes('ytimg.com')) continue;
    const backup = img.src.includes('qks43VFuzvA') ? 'images/opt/radio1.webp' : 'images/opt/jesse960.webp';
    const fallback = () => { img.src = backup; };
    if (img.complete && !img.naturalWidth) fallback();
    else img.addEventListener('error',fallback,{once:true});
}

async function shareLink(url,title,button) {
    try {
        if (!button.matches('.share-article,.copy-only') && navigator.share) {
            await navigator.share({title,url});
            return;
        }
        await navigator.clipboard.writeText(url);
        const status=document.createElement('span');
        status.setAttribute('role','status');
        (button.closest('.story-share') || button).after(status);
        status.textContent='Enlace copiado';
        setTimeout(()=>status.remove(),2600);
    } catch (error) {
        if (error.name!=='AbortError') window.prompt('Copia este enlace',url);
    }
}
const shareArticle=document.querySelector('.share-article');
if(shareArticle) shareArticle.hidden=false;
if(shareArticle) shareArticle.onclick=()=>shareLink(document.querySelector('link[rel=canonical]').href,document.title,shareArticle);

const announcement = document.querySelector('.instagram-media');
if (announcement) {
    const loadPost=()=>{
        const script=document.createElement('script');
        script.async=true;
        script.src='https://www.instagram.com/embed.js';
        document.head.append(script);
    };
    if ('IntersectionObserver' in window) {
        const observer=new IntersectionObserver(entries=>{
            if(entries.some(entry=>entry.isIntersecting)) {
                observer.disconnect();
                loadPost();
            }
        },{rootMargin:'220px'});
        observer.observe(announcement);
    } else loadPost();
}

(() => {
    const nav=document.querySelector('#site-navigation');
    const trigger=document.createElement('button');
    trigger.className='open-search';
    trigger.textContent='Buscar';
    const modal=document.createElement('dialog');
    modal.className='finder';
    modal.setAttribute('aria-label','Buscar en el club');
    modal.innerHTML='<form method="dialog"><button>Cerrar</button><label>Buscar en el club<input autofocus type="search" placeholder="Canción, ciudad, artista…" /></label></form><p role="status"></p><div></div>';
    document.body.append(modal);
    nav.lastElementChild.before(trigger);
    const input=modal.querySelector('input'),status=modal.querySelector('p'),results=modal.lastElementChild;
    const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    let entries;
    function find(){
        if(!entries)return;
        const words=clean(input.value.trim()).split(/\s+/);
        results.replaceChildren();
        const matches=entries.filter(([label])=>words.every(w=>clean(label).includes(w)));
        status.textContent=matches.length?matches.length+' resultados':'Sin resultados. Prueba otro término.';
        for(const [label,url] of matches){
            const a=document.createElement('a');
            a.textContent=label;a.href=url;
            a.onclick=()=>modal.close();
            results.append(a);
        }
    }
    input.oninput=find;
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();results.firstChild?.click()}};
    trigger.onclick=async()=>{
        modal.showModal();
        status.textContent='Buscando…';
        try{
            entries??=await (await fetch('busqueda.json')).json();
            find();
        }catch{status.textContent='No hay conexión con el buscador. Vuelve a intentarlo.'}
    };
})();
