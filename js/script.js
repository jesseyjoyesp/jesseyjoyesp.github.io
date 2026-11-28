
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
