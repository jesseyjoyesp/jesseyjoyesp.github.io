function setupMobileMenu() {
    const button = document.querySelector('.menu-toggle');
    const navigation = document.getElementById('site-navigation');
    if (!button || !navigation) return;
    const close = () => button.setAttribute('aria-expanded', 'false');
    button.hidden = false;
    button.addEventListener('click', () => {
        button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
    });
    navigation.addEventListener('click', event => {
        if (event.target.closest('a')) close();
    });
    navigation.parentElement.addEventListener('keydown', event => {
        if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
            close();
            button.focus();
        }
    });
}

function setupJoinForm() {
    const form = document.querySelector('#join-form');
    if (!form) return;
    const action = form.dataset.formspree;
    if (!action?.startsWith('https://formspree.io/f/') || !/^[a-z0-9]+$/i.test(action.slice('https://formspree.io/f/'.length))) return;
    const fields = form.querySelector('fieldset');
    const submit = form.querySelector('button[type=submit]');
    const status = document.querySelector('.join-status');
    form.action = action;
    fields.disabled = false;
    status.textContent = '';
    document.querySelector('[data-join-fallback]').hidden = true;
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;
        const values = new FormData(form);
        for (const [key, value] of values) {
            if (!value.trim()) {
                status.textContent = 'Completa todos los campos.';
                return;
            }
            values.set(key, value.trim());
        }
        submit.disabled = true;
        status.textContent = 'Enviando solicitud…';
        try {
            const response = await fetch(action, { method: 'POST', headers: { Accept: 'application/json' }, body: values });
            if (!response.ok) throw Error('submission failed');
            form.reset();
            status.textContent = 'Solicitud enviada al equipo del club.';
        } catch {
            status.textContent = 'No se pudo enviar la solicitud. Inténtalo de nuevo en unos minutos.';
            document.querySelector('[data-join-fallback]').hidden = false;
        } finally {
            submit.disabled = false;
        }
    });
}

function setupTimeline() {
    const viewport = document.getElementById('release-timeline');
    if (!viewport) return;
    const controls = document.querySelector('.timeline-controls');
    const cards = [...viewport.querySelectorAll('li')];
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const hoverDevice = matchMedia('(hover: hover)');
    let paused = reducedMotion.matches;
    let visible = false;
    controls.hidden = false;
    const year = document.getElementById('timeline-year');
    const behavior = () => reducedMotion.matches ? 'auto' : 'smooth';
    const starts = () => cards.map(card => card.offsetLeft - cards[0].offsetLeft);
    const updateYear = () => {
        const positions = starts();
        const active = positions.reduce((nearest, position, index) =>
            Math.abs(position - viewport.scrollLeft) < Math.abs(positions[nearest] - viewport.scrollLeft) ? index : nearest, 0);
        year.value = cards[active].dataset.albumYear;
        document.getElementById('album-position').textContent = (active + 1) + ' de ' + cards.length;
    };
    year.addEventListener('change', () => {
        paused = true;
        viewport.scrollTo({ left: starts()[year.selectedIndex], behavior: behavior() });
    });
    viewport.addEventListener('scroll', updateYear, { passive: true });
    updateYear();

    function move(direction) {
        const max = viewport.scrollWidth - viewport.clientWidth;
        if (max < 2) return;
        const left = viewport.scrollLeft;
        const positions = starts();
        const target = direction > 0
            ? (left >= max - 3 ? 0 : Math.min(max, positions.find(start => start > left + 3) ?? max))
            : (left <= 3 ? max : positions.findLast(start => start < left - 3) ?? 0);
        viewport.scrollTo({ left: target, behavior: behavior() });
    }

    controls.addEventListener('click', event => {
        const action = event.target.closest('button')?.dataset.timeline;
        if (!action) return;
        paused = true;
        move(action === 'next' ? 1 : -1);
    });
    for (const event of ['pointerdown', 'wheel', 'keydown']) {
        viewport.addEventListener(event, () => { paused = true; }, { passive: true });
    }
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) paused = true;
    });
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .25 });
    observer.observe(viewport);
    setInterval(() => {
        if (!paused && visible && !document.hidden && !viewport.matches(':focus-within') &&
            !(hoverDevice.matches && viewport.querySelector('a:hover')) && !year.matches(':focus')) move(1);
    }, 4200);
}


function setupConcertCalendar() {
    const preview = document.querySelector('[data-next-concerts]');
    const calendar = document.querySelector('.concert-calendar');
    if (!preview && !calendar) return;

    const datesByZone = new Map();
    function daysUntil(row) {
        const zone = row.dataset.timezone;
        if (!datesByZone.has(zone)) {
            const parts = new Intl.DateTimeFormat('en-CA', {
                timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit'
            }).formatToParts(new Date());
            const date = Object.fromEntries(parts.map(({type, value}) => [type, value]));
            datesByZone.set(zone, Date.UTC(date.year, date.month - 1, date.day));
        }
        return (Date.parse(row.querySelector('time').dateTime) - datesByZone.get(zone)) / 86400000;
    }
    const isUpcoming = row => daysUntil(row) >= 0;

    if (calendar) {
        for (const year of calendar.querySelectorAll('.concert-year')) {
            const rows = [...year.querySelectorAll('.concert')];
            for (const row of rows) { row.hidden = !isUpcoming(row); row.dataset.days = daysUntil(row); }
            year.hidden = rows.every(row => row.hidden);
        }
        calendar.querySelector('[data-no-concerts]').hidden = Boolean(calendar.querySelector('.concert:not([hidden])'));
    }

    if (preview) {
        const artist = preview.dataset.nextConcerts;
        const countdown = preview.parentElement.querySelector('.next-date');
        let rows = [...preview.querySelectorAll('.concert')];
        let loaded = false;
        function refresh() {
            datesByZone.clear();
            const upcoming = rows.filter(isUpcoming).slice(0,3);
            if (preview.dataset.tour) {
                for (const row of upcoming) {
                    const details = row.querySelector('p');
                    const label = details.textContent.split(' · ')[0];
                    details.hidden = label === preview.dataset.tour;
                    if (!details.hidden) details.textContent = details.textContent.split(' · '+preview.dataset.tour)[0];
                    const sale = row.querySelector('a');
                    sale.firstChild.textContent = row.dataset.status === 'anuncio' ? 'Ver anuncio' : sale.firstChild.textContent;
                }
            }
            // Solo consultar toda la agenda si ha caducado la vista previa.
            if (!loaded && upcoming.length < rows.length) {
                loaded = true;
                fetch('conciertos.html').then(response => {
                    if (!response.ok) throw Error('Agenda no disponible');
                    return response.text();
                }).then(html => {
                    const page = new DOMParser().parseFromString(html, 'text/html');
                    rows = [...page.querySelectorAll('.concert-calendar .concert')]
                        .filter(row => !artist || row.dataset.artist === artist)
                        .filter(row => !preview.dataset.tour || row.querySelector('p').textContent.includes(preview.dataset.tour));
                    refresh();
                }).catch(() => { loaded = false; });
            }
            if (preview.firstElementChild !== upcoming[0] || preview.childElementCount !== upcoming.length) {
                preview.replaceChildren(...upcoming);
                for (const row of upcoming) row.hidden = false;
            }
            const first = upcoming[0];
            countdown.hidden = Boolean(artist && first);
            if (!first) {
                countdown.textContent = 'Por ahora no hay próximas fechas anunciadas.';
            } else if (!artist) {
                const days = daysUntil(first);
                const when = days === 0 ? 'Hoy' : days === 1 ? 'Mañana' : 'Faltan ' + days + ' días';
                countdown.textContent = when + ' · ' + first.querySelector('h3').textContent;
            }
        }
        refresh();
        setInterval(refresh,60000);
        window.addEventListener('pageshow',refresh);
    }
}

setupConcertCalendar();
setupMobileMenu();
setupJoinForm();
setupTimeline();
