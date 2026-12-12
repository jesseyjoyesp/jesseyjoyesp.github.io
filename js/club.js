(() => {
    const top = document.querySelector('.to-top');
    const join = document.querySelector("#unete");
    const sections = [...document.querySelectorAll('#contenido > section[id]')];
    const links = [...document.querySelectorAll('#site-navigation a[href^="#"]')];
    const targets = { novedades:'inicio', 'cancion-semanal':'tu-cancion' };
    let active;
    function update() {
        top.hidden = window.scrollY < window.innerHeight * .8 || (join && join.getBoundingClientRect().top < innerHeight && join.getBoundingClientRect().bottom > 0);
        if (!links.length) return;
        const current = sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .35).pop();
        const id = targets[current?.id] || current?.id || 'inicio';
        if (id === active) return;
        active = id;
        for (const link of document.querySelectorAll('#site-navigation a')) {
            if (link.hash === '#' + id || (id === 'conciertos' && link.pathname.endsWith('/conciertos.html'))) {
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
        document.querySelectorAll('.section > h2,.project-section h2,.community-intro,.updates-list,.artist-card,.join-contact').forEach(el => observer.observe(el));
    }
})();

for (const cover of document.querySelectorAll('[data-thumbnail]')) {
    const preview = new Image();
    preview.onload = () => {
        if (preview.naturalWidth >= 320) cover.src = preview.src;
    };
    preview.src = 'https://i.ytimg.com/vi/' + cover.dataset.thumbnail + '/mqdefault.jpg';
}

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
