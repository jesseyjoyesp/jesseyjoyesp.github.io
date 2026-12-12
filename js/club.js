(() => {
    const top = document.querySelector('.to-top');
    const sections = [...document.querySelectorAll('#contenido > section[id]')];
    const links = [...document.querySelectorAll('#site-navigation a[href^="#"]')];
    const targets = { novedades:'inicio', 'cancion-semanal':'tu-cancion' };
    let active;
    function update() {
        top.hidden = window.scrollY < window.innerHeight * .8;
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
