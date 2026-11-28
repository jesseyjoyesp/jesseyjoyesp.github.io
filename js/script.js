function setupJoinForm() {
    const form = document.getElementById('join-form');
    const result = document.querySelector('.join-message');
    const message = document.getElementById('fan-message');
    const status = document.querySelector('.join-status');
    form.querySelector('button[type=submit]').disabled = false;

    form.addEventListener('submit', event => {
        event.preventDefault();
        const name = form.elements.nickname.value.trim();
        const country = form.elements.country.value.trim();
        if (!name) {
            status.textContent = 'Escribe tu nombre o apodo.';
            form.elements.nickname.focus();
            return;
        }
        message.value = '¡Hola! Soy ' + name + (country ? ' y os sigo desde ' + country : '') +
            '. Me gustaría unirme a Un Besito Más España. ¿Podéis indicarme cómo? ¡Gracias!';
        result.hidden = false;
        status.textContent = 'Copia el mensaje y envíalo por Instagram.';
    });

    form.addEventListener('input', () => {
        result.hidden = true;
        status.textContent = '';
    });

    document.querySelector('[data-copy-join]').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(message.value);
            status.textContent = 'Mensaje copiado. Ya puedes pegarlo en el chat de Instagram.';
        } catch {
            message.focus();
            message.select();
            status.textContent = 'El mensaje está seleccionado. Cópialo y pégalo en Instagram.';
        }
    });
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

    const updateToggle = () => {
        toggle.textContent = paused ? 'Reanudar' : 'Pausar';
        toggle.setAttribute('aria-label', paused ? 'Reanudar avance automático' : 'Pausar avance automático');
    };

    function move(direction) {
        const max = viewport.scrollWidth - viewport.clientWidth;
        if (max < 2) return;
        const left = viewport.scrollLeft;
        const starts = cards.map(card => card.offsetLeft - cards[0].offsetLeft);
        const target = direction > 0
            ? (left >= max - 3 ? 0 : Math.min(max, starts.find(start => start > left + 3) ?? max))
            : (left <= 3 ? max : starts.findLast(start => start < left - 3) ?? 0);
        viewport.scrollTo({ left: target, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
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
