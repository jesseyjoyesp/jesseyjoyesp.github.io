
async function setupJoinForm() {
    const form = document.getElementById('join-form');
    const submit = form.querySelector('button[type=submit]');
    const status = document.querySelector('.join-status');
    const endpoint = form.getAttribute('action');
    if (!/^https?:$/.test(location.protocol)) {
        status.textContent = 'Abre la vista web para enviar una solicitud.';
        return;
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;
        const fields = new FormData(form);
        const payload = {
            firstName: fields.get('firstName').trim(),
            lastName: fields.get('lastName').trim(),
            email: fields.get('email').trim(),
            country: fields.get('country').trim(),
            newsletter: fields.has('newsletter')
        };
        if (!payload.firstName || !payload.lastName || !payload.country) {
            status.textContent = 'Completa tu nombre, apellidos y país.';
            return;
        }
        submit.disabled = true;
        status.textContent = 'Enviando solicitud…';
        try {
            const response = await fetch(endpoint, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
            });
            if (!response.ok) {
                status.textContent = response.status === 429 ? 'Espera un poco antes de volver a intentarlo.'
                    : 'No se pudo enviar la solicitud. Inténtalo más tarde.';
                return;
            }
            form.reset();
            status.textContent = 'Solicitud recibida. Revisa tu bandeja de entrada y confirma la suscripción para recibir la bienvenida.';
        } catch {
            status.textContent = 'No se pudo conectar con el club. Inténtalo más tarde.';
        } finally {
            submit.disabled = false;
        }
    });

    try {
        const response = await fetch(endpoint, { cache: 'no-store' });
        const enabled = response.ok && (await response.json()).enabled === true;
        submit.disabled = !enabled;
        if (!enabled) status.textContent = 'El envío de solicitudes aún no está habilitado.';
    } catch {
        status.textContent = 'El envío de solicitudes aún no está habilitado.';
    }
}

function setupTimeline() {
    const viewport = document.getElementById('release-timeline');
    const controls = document.querySelector('.timeline-controls');
    const toggle = controls.querySelector('[data-timeline="toggle"]');
    const cards = [...viewport.querySelectorAll('li')];
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const hoverDevice = matchMedia('(hover: hover)');
    let paused = reducedMotion.matches;
    let visible = false;
    let lastInteraction = 0;
    controls.hidden = false;
    const years = document.querySelector('.timeline-years');
    const yearButtons = [...years.querySelectorAll('[data-year]')];
    years.hidden = false;
    const behavior = () => reducedMotion.matches ? 'auto' : 'smooth';
    const starts = () => cards.map(card => card.offsetLeft - cards[0].offsetLeft);
    const updateYear = () => {
        const positions = starts();
        const active = positions.reduce((nearest, position, index) => Math.abs(position - viewport.scrollLeft) < Math.abs(positions[nearest] - viewport.scrollLeft) ? index : nearest, 0);
        yearButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === active)));
    };
    years.addEventListener('click', event => {
        const index = yearButtons.indexOf(event.target.closest('button'));
        if (index < 0) return;
        lastInteraction = Date.now();
        viewport.scrollTo({ left: starts()[index], behavior: behavior() });
    });
    viewport.addEventListener('scroll', updateYear, { passive: true });
    updateYear();

    const updateToggle = () => {
        toggle.textContent = paused ? 'Reanudar' : 'Pausar';
        toggle.setAttribute('aria-label', paused ? 'Reanudar avance automático' : 'Pausar avance automático');
    };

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
        lastInteraction = Date.now();
        if (action === 'toggle') {
            paused = !paused;
            updateToggle();
        } else {
            move(action === 'next' ? 1 : -1);
        }
    });
    for (const event of ['pointerdown', 'wheel', 'keydown']) {
        viewport.addEventListener(event, () => { lastInteraction = Date.now(); }, { passive: true });
    }
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) paused = true;
        updateToggle();
    });
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .25 });
    observer.observe(viewport);
    setInterval(() => {
        if (!paused && visible && !document.hidden && !viewport.matches(':focus-within') &&
            !(hoverDevice.matches && viewport.matches(':hover')) && Date.now() - lastInteraction > 5000) move(1);
    }, 4200);
    updateToggle();
}

setupJoinForm();
setupTimeline();
