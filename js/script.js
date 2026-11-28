
function setupCountdown() {
    const time = document.querySelector('[data-countdown]');
    const clock = document.querySelector('.clock');
    const units = [...clock.querySelectorAll('[data-unit]')];
    const title = document.querySelector('[data-countdown-title]');
    const status = document.querySelector('[data-countdown-status]');
    const events = [...document.querySelectorAll('[data-event]')];
    const update = () => {
        const now = Date.now();
        events.forEach(event => { event.hidden = Date.parse(event.dataset.event) <= now; });
        const next = events.find(event => !event.hidden);
        if (next && time.dateTime !== next.dataset.event) {
            time.dateTime = next.dataset.event;
            time.textContent = next.dataset.eventLabel;
            title.textContent = next.dataset.eventTitle;
        }
        if (!next) {
            title.textContent = 'A la espera de nuevas fechas';
            time.parentElement.hidden = true;
        }
        const seconds = next ? Math.ceil((Date.parse(next.dataset.event) - now) / 1000) : 0;
        [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
            .forEach((value, index) => { units[index].textContent = String(value).padStart(2, '0'); });
        clock.hidden = seconds === 0;
        status.hidden = seconds > 0;
        return seconds > 0;
    };
    if (update()) {
        const interval = setInterval(() => { if (!update()) clearInterval(interval); }, 1000);
    }
}

function setupDialogs() {
    const webPreview = /^https?:$/.test(location.protocol);
    document.querySelectorAll('[data-dialog]').forEach(trigger => {
        const dialog = document.getElementById(trigger.dataset.dialog);
        const player = dialog.querySelector('[data-player]');
        trigger.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
            event.preventDefault();
            if (player && webPreview) {
                const iframe = document.createElement('iframe');
                iframe.src = 'https://www.youtube-nocookie.com/embed/' + player.dataset.video;
                iframe.title = 'Tráiler de Lo que nunca dijimos';
                iframe.referrerPolicy = 'strict-origin-when-cross-origin';
                iframe.allow = 'encrypted-media; picture-in-picture; fullscreen';
                iframe.allowFullscreen = true;
                player.replaceChildren(iframe);
            }
            dialog.showModal();
        });
        if (player) dialog.addEventListener('close', () => player.replaceChildren());
    });
    document.querySelectorAll('dialog').forEach(dialog => {
        dialog.querySelectorAll('[data-close]').forEach(control => {
            control.addEventListener('click', () => dialog.close());
        });
    });
}

function setupNews() {
    const filters = [...document.querySelectorAll('[data-filter]')];
    const cards = [...document.querySelectorAll('[data-category]')];
    filters.forEach(button => button.addEventListener('click', () => {
        filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
        cards.forEach(card => {
            card.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== card.dataset.category;
        });
        const count = cards.filter(card => !card.hidden).length;
        document.querySelector('#news-status').textContent = count === 1 ? '1 noticia visible' : count + ' noticias visibles';
    }));
}

function setupTimeline() {
    const links = [...document.querySelectorAll('[data-era]')];
    const select = active => {
        links.forEach(link => {
            const current = link === active;
            document.getElementById(link.dataset.era).hidden = !current;
            if (current) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    };
    const sync = () => select(links.find(link => link.hash === location.hash) || links[0]);
    const scrollToEra = () => {
        if (links.some(link => link.hash === location.hash)) {
            sync();
            document.getElementById(location.hash.slice(1)).scrollIntoView();
        }
    };
    links.forEach(link => link.addEventListener('click', () => select(link)));
    window.addEventListener('hashchange', scrollToEra);
    sync();
}

function setupForms() {
    const fan = document.querySelector('#fan-form');
    fan.addEventListener('submit', event => {
        event.preventDefault();
        const name = fan.elements.name.value.trim();
        const dialog = fan.closest('dialog');
        const card = dialog.querySelector('.fan-card');
        const status = dialog.querySelector('.form-status');
        if (!name) {
            card.hidden = true;
            status.textContent = 'Escribe un nombre o apodo para crear tu carnet.';
            return;
        }
        card.querySelector('[data-fan-name]').textContent = name;
        card.hidden = false;
        status.textContent = 'Tu carnet digital está listo.';
    });
    const newsletter = document.querySelector('#newsletter');
    newsletter.querySelector('button').disabled = false;
    newsletter.addEventListener('submit', event => {
        event.preventDefault();
        const email = newsletter.elements.email.value.trim().toLowerCase();
        const status = newsletter.querySelector('.form-status');
        try {
            localStorage.setItem('un-besito-mas-newsletter-preview', email);
            status.textContent = 'Correo guardado en este navegador. La suscripción es de prueba.';
            newsletter.reset();
        } catch {
            status.textContent = 'El navegador no ha permitido guardar el correo.';
        }
    });
}

setupCountdown();
setupDialogs();
setupNews();
setupTimeline();
setupForms();
