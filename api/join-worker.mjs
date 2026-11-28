
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const apiBase = 'https://api.brevo.com/v3';

function validConfig(env) {
    return env.JOIN_ENABLED === 'true' && Boolean(env.BREVO_API_KEY && env.SITE_ORIGIN && env.JOIN_LIMIT) &&
        emailPattern.test(env.CLUB_INBOX || '') && emailPattern.test(env.SENDER_EMAIL || '') &&
        [env.BREVO_LIST_ID, env.BREVO_DOI_TEMPLATE_ID].every(id => /^[1-9]\d*$/.test(id || ''));
}

function validate(input) {
    if (!input || input.newsletter !== true) return null;
    const limits = { firstName: 60, lastName: 90, email: 254, country: 60 };
    const values = {};
    for (const [field, limit] of Object.entries(limits)) {
        const value = typeof input[field] === 'string' ? input[field].trim() : '';
        if (!value || value.length > limit || /[\u0000-\u001f\u007f]/.test(value)) return null;
        values[field] = value;
    }
    values.email = values.email.toLowerCase();
    return emailPattern.test(values.email) ? values : null;
}

function brevo(env, path, payload) {
    return fetch(apiBase + path, {
        method: 'POST',
        headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000)
    });
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const origin = request.headers.get('Origin');
        const headers = new Headers({
            'Cache-Control': 'no-store',
            'Content-Type': 'application/json; charset=utf-8',
            Vary: 'Origin'
        });
        if (origin === env.SITE_ORIGIN) headers.set('Access-Control-Allow-Origin', origin);
        const reply = (status, body) => new Response(JSON.stringify(body), { status, headers });
        if (url.pathname !== '/api/join') return reply(404, { error: 'not_found' });
        if (origin && origin !== env.SITE_ORIGIN) return reply(403, { error: 'origin' });
        if (request.method === 'OPTIONS') {
            headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
            headers.set('Access-Control-Allow-Headers', 'Content-Type');
            return new Response(null, { status: 204, headers });
        }
        if (request.method === 'GET') return reply(200, { enabled: validConfig(env) });
        if (request.method !== 'POST') return reply(405, { error: 'method' });
        if (!validConfig(env)) return reply(503, { error: 'unavailable' });
        if (origin !== env.SITE_ORIGIN) return reply(403, { error: 'origin' });
        if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply(415, { error: 'content_type' });
        if (Number(request.headers.get('Content-Length')) > 4096) return reply(413, { error: 'size' });

        const client = request.headers.get('CF-Connecting-IP') || 'unknown';
        try {
            const ip = await env.JOIN_LIMIT.limit({ key: 'ip:' + client });
            if (!ip.success) return reply(429, { error: 'rate_limit' });
            const text = await request.text();
            if (text.length > 4096) return reply(413, { error: 'size' });
            let input;
            try { input = validate(JSON.parse(text)); } catch { return reply(400, { error: 'fields' }); }
            if (!input) return reply(400, { error: 'fields' });
            const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input.email));
            const emailKey = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
            const recipient = await env.JOIN_LIMIT.limit({ key: 'email:' + emailKey });
            if (!recipient.success) return reply(429, { error: 'rate_limit' });

            const confirmed = await brevo(env, '/contacts/doubleOptinConfirmation', {
                email: input.email,
                includeListIds: [Number(env.BREVO_LIST_ID)],
                templateId: Number(env.BREVO_DOI_TEMPLATE_ID),
                redirectionUrl: env.CONFIRM_REDIRECT_URL || env.SITE_ORIGIN,
                attributes: { FIRSTNAME: input.firstName, LASTNAME: input.lastName, COUNTRY: input.country }
            });
            if (!confirmed.ok) {
                console.error('Brevo confirmation failed', confirmed.status);
                return reply(502, { error: 'provider' });
            }

            try {
                const notice = await brevo(env, '/smtp/email', {
                    sender: { email: env.SENDER_EMAIL, name: 'Un Besito Más España' },
                    to: [{ email: env.CLUB_INBOX }],
                    subject: 'Nueva solicitud para unirse al club',
                    textContent: [
                        'Alguien quiere unirse a Un Besito Más España.',
                        'Nombre: ' + input.firstName + ' ' + input.lastName,
                        'Correo: ' + input.email,
                        'País: ' + input.country,
                        'La suscripción se activará cuando confirme su correo.'
                    ].join('\n')
                });
                if (!notice.ok) console.error('Club notification failed', notice.status);
            } catch {
                console.error('Club notification request failed');
            }
            return reply(202, { accepted: true });
        } catch {
            console.error('Join request failed');
            return reply(502, { error: 'provider' });
        }
    }
};
