document.addEventListener('DOMContentLoaded', () => {
    function setupMonth(button, label, rows) {
        button.type = 'button';
        button.textContent = label;
        button.setAttribute('aria-expanded','true');
        button.onclick = () => {
            const hide = button.getAttribute('aria-expanded') === 'true';
            button.setAttribute('aria-expanded',String(!hide));
            rows.forEach(row => row.hidden = hide);
        };
    }
    function addCalendar(row) {
        const day = row.querySelector('time').dateTime;
        const place = row.querySelector('h3').lastChild.textContent;
        const details = row.querySelector('p').textContent;
        const save = document.createElement('button');
        save.className = 'save-date';
        save.type = 'button';
        save.textContent = '+ Calendario';
        save.setAttribute('aria-label','Guardar la fecha en el calendario · ' + place + ' · ' + day);
        save.onclick = () => {
            const clean = value => value.replace(/[;,\\]/g, c => String.fromCharCode(92) + c).replace(/[\r\n]+/g,' ');
            const stamp = new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
            const event = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Un Besito Mas//Agenda//ES','BEGIN:VEVENT',
                'UID:'+day+'-'+row.dataset.artist+'-'+encodeURIComponent(place)+'@jesseyjoyesp.github.io',
                'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+day.replaceAll('-',''),
                'SUMMARY:'+clean((row.dataset.artist==='joy'?'&Joy':'Jesse and the Supernovas')+' · '+place),
                'LOCATION:'+clean(place),'DESCRIPTION:'+clean(details),'URL:'+row.querySelector('a').href,
                'END:VEVENT','END:VCALENDAR',''];
            // RFC 5545: cada línea física admite como máximo 75 octetos.
            const encoder = new TextEncoder();
            const folded = event.map(line => {
                let out = '', length = 0;
                for (const char of line) {
                    const bytes = encoder.encode(char).length;
                    if (length + bytes > 75) { out += '\r\n '; length = 1; }
                    out += char;
                    length += bytes;
                }
                return out;
            });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(new Blob([folded.join('\r\n')], {type:'text/calendar;charset=utf-8'}));
            link.download = 'concierto-'+day+'.ics';
            link.click();
            setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        };
        row.querySelector('div').append(save);
    }
    const bar = document.querySelector('[data-filters]');
    const form = bar.querySelector('form');
    const country = form.elements.pais;
    const month = form.elements.mes;
    const season = form.elements.temporada;
    const coming = form.querySelector('.coming');
    const search = form.elements.buscar;
    const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const months = new Map();
    const artist = form.elements.artista;
    const summary = bar.querySelector('[data-filter-count]');
    const reset = form.querySelector('button[type="reset"]');
    const years = [...document.querySelectorAll('.concert-calendar .concert-year')].filter(year => !year.hidden);
    const groups = years.map(year => ({
        year,
        concerts: [...year.querySelectorAll('.concert:not([hidden])')].map(row => {
            const content = row.querySelector('div').textContent;
            const location = row.querySelector('h3').textContent;

            const time = row.querySelector('time');
            const key = time.dateTime.slice(0, 7);
            const [day, shortMonth] = time.textContent.split(' ');
            const label = new Date(key + '-01T12:00:00').toLocaleDateString('es-ES', {month:'long', year:'numeric'});
            months.set(key, label[0].toUpperCase() + label.slice(1));
            time.setAttribute('aria-label', day + ' de ' + label);
            time.textContent = shortMonth;
            const number = document.createElement('b');
            number.textContent = day.padStart(2, '0');
            time.prepend(number);
            const countryCode = getCountry(location, row.dataset.timezone);
            const flag = document.createElement('span');
            flag.className = 'country-flag';
            flag.setAttribute('aria-hidden', 'true');
            flag.textContent = ({mx:'🇲🇽',us:'🇺🇸',ca:'🇨🇦',es:'🇪🇸'})[countryCode] || '';
            row.querySelector('h3').prepend(flag);
            const name = row.dataset.artist;
            if (countryCode === 'es') row.classList.add('spain');
            addCalendar(row);
            const sale = row.querySelector('a');
            const saleText = sale.firstChild.textContent.trim();
            sale.dataset.status = row.dataset.status || (/anuncio/i.test(saleText) ? 'anuncio' : 'venta');
            const labels = {agotado:'Agotadas',preventa:'Preventa',pendiente:'Venta por anunciar'};
            if (labels[sale.dataset.status]) sale.firstChild.textContent = labels[sale.dataset.status];
            const details = row.querySelector('p');
            const badge = document.createElement('span');
            badge.className = 'performer ' + name;
            badge.textContent = row.querySelector('strong').textContent;
            details.textContent = details.textContent.trim().split(' · ').filter(item => !['Jesse and the Supernovas','&Joy','Joy Huerta','Jesse & Joy'].includes(item)).join(' · ');
            details.after(badge);
            return {
                month: key,
                text: normalize(content),
                row,
                country: countryCode,
                artist: name
            };
        })
    }));
    function getCountry(content, timezone) {
        if (/Canadá/i.test(content)) return 'ca';
        if (/EE\. UU\.|Estados Unidos/i.test(content)) return 'us';
        if (/España/i.test(content) || /^(Europe\/Madrid|Atlantic\/Canary)$/.test(timezone)) return 'es';
        if (/México/i.test(content) || timezone === 'America/Mexico_City') return 'mx';
        return 'other';
    }
    function filterDates() {
        let total = 0;
        const query = normalize(search.value);
        let first = null;
        for (const opt of month.options) {
            opt.hidden = Boolean(opt.value && season.value && !opt.value.startsWith(season.value));
        }
        if (month.selectedOptions[0]?.hidden) month.value = '';
        for (const { year, concerts } of groups) {
            let matches = 0;
            let previousMonth, batch;
            year.querySelectorAll('.month-heading').forEach(el => el.remove());
            for (const concert of concerts) {
                concert.row.classList.remove("nearest");
                const visible = concert.month.startsWith(season.value) && (!month.value || month.value === concert.month) &&
                    concert.text.includes(query) && (!country.value || concert.country === country.value) &&
                    (!artist.value || concert.artist === artist.value);
                concert.row.hidden = !visible;
                if (visible) {
                    if (previousMonth !== concert.month) {
                        const marker = document.createElement('li');
                        marker.className = 'month-heading';
                        const toggle = document.createElement('button');
                        batch = [];
                        setupMonth(toggle, months.get(concert.month), batch);
                        marker.append(toggle);
                        concert.row.before(marker);
                        previousMonth = concert.month;
                    }
                    batch.push(concert.row);
                    first ||= concert.row;
                    matches++;
                }
            }
            year.hidden = matches === 0;
            total += matches;
        }
        coming.hidden = !first;
        if (first) {
            first.classList.add('nearest');
            const days = Number(first.dataset.days);
            const when = days === 0 ? 'Hoy' : days === 1 ? 'Mañana' : 'En ' + days + ' días';
            coming.textContent = when + ' · ' + first.querySelector('h3').textContent;
        }
        const artistEmpty = artist.value && !groups.some(group => group.concerts.some(c => c.artist === artist.value));
        const empty = artistEmpty ? 'Por ahora no hay próximas fechas de ' + artist.selectedOptions[0].textContent + '. Consulta la agenda completa.' : 'No hay conciertos con estos filtros. Prueba otro mes o ciudad.';
        summary.textContent = total === 0 ? empty :
            total === 1 ? '1 concierto' : total + ' conciertos';
        reset.hidden = !season.value && !country.value && !artist.value && !month.value && !search.value;
    }
    if (!groups.length) return;
    const includedCountries = new Set(groups.flatMap(group => group.concerts.map(concert => concert.country)));
    for (const option of country.options) {
        if (option.value) option.hidden = !includedCountries.has(option.value);
    }
    const initialArtist = new URLSearchParams(location.search).get('artista');
    if ([...artist.options].some(option => option.value === initialArtist)) {
        artist.value = initialArtist;
    }
    const seasons = new Set([...months.keys()].map(key => key.slice(0,4)));
    for (const year of seasons) season.add(new Option(year,year));
    if (seasons.size < 2) season.parentElement.hidden = true;
    months.forEach((label, key) => month.add(new Option(label, key)));
    bar.hidden = false;
    form.addEventListener('submit', event => event.preventDefault());
    search.addEventListener('input', filterDates);
    form.addEventListener('change', filterDates);
    form.addEventListener('reset', () => {
        const url = new URL(location.href);
        if (url.searchParams.has('artista')) {
            url.searchParams.delete('artista');
            history.replaceState(history.state, '', url);
        }
        country.focus();
        requestAnimationFrame(filterDates);
    });
    filterDates();
    if (location.hash === "#fechas") bar.scrollIntoView();
});
