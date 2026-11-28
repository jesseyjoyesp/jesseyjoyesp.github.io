
// =====================================
// JESSE & JOY ESPAÑA
// Funcionalidades de la página web
// =====================================

// Confirmar que JavaScript está conectado
console.log("Jesse & Joy España: web iniciada ❤️");

// FORMULARIO DE INSCRIPCIÓN

const joinForm = document.getElementById("join-form");

if (joinForm) {
    joinForm.addEventListener("submit", function(event) {
        event.preventDefault();

        if (!joinForm.checkValidity()) {
            joinForm.reportValidity();
            return;
        }

        alert(
            "¡Gracias por querer formar parte de Jesse & Joy España! ❤️\n\n" +
            "El formulario todavía está en fase de configuración. " +
            "Pronto habilitaremos el envío de solicitudes."
        );
    });
}

const videoDialog = document.querySelector('#video-dialog');
const player = videoDialog.querySelector('[data-player]');
videoDialog.addEventListener('close', () => player.replaceChildren());

document.querySelectorAll('[data-open]').forEach(trigger => {
    trigger.addEventListener('click', event => {
        const dialog = document.getElementById(trigger.dataset.open);
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
        event.preventDefault();
        if (dialog === videoDialog) {
            dialog.querySelector('h2').textContent = trigger.dataset.title;
            dialog.querySelector('[data-youtube]').href = trigger.href;
            if (/^https?:$/.test(location.protocol)) {
                const iframe = document.createElement('iframe');
                iframe.src = 'https://www.youtube-nocookie.com/embed/' + trigger.dataset.video;
                iframe.title = trigger.dataset.title;
                iframe.referrerPolicy = 'strict-origin-when-cross-origin';
                iframe.allow = 'encrypted-media; picture-in-picture; fullscreen';
                iframe.allowFullscreen = true;
                player.replaceChildren(iframe);
            }
        }
        dialog.showModal();
    });
});

document.querySelectorAll('[data-close]').forEach(control => {
    control.addEventListener('click', () => control.closest('dialog').close());
});

const fanForm = document.querySelector('#fan-card-form');
fanForm.addEventListener('submit', event => {
    event.preventDefault();
    const name = fanForm.elements.nickname.value.trim();
    const dialog = fanForm.closest('dialog');
    const card = dialog.querySelector('.fan-card');
    card.hidden = !name;
    card.querySelector('[data-fan-name]').textContent = name;
    dialog.querySelector('.fan-status').textContent = name ? 'Tu carnet digital está listo.' : 'Escribe tu nombre o apodo.';
});
