document.addEventListener('DOMContentLoaded', () => {
    let saved=new Set();
    try {saved=new Set(JSON.parse(localStorage.getItem('ubm-dates')))} catch {}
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
        const performer = row.querySelector('strong').textContent;
        const url = new URL(location.pathname, location.origin);
        url.hash = row.id;
        const share = document.createElement('button');
        share.type = 'button';
        share.className = 'save-date';
        share.textContent = 'Compartir';
        share.setAttribute('aria-label', 'Compartir ' + place + ' · ' + day);
        share.onclick = () => shareLink(url.href, performer + ' · ' + place + ' · ' + day, share);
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
                'SUMMARY:'+clean(performer+' · '+place),
                'LOCATION:'+clean([row.dataset.venue,place].filter(Boolean).join(', ')),'DESCRIPTION:'+clean(details),'URL:'+row.querySelector(':scope > a').href,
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
        const actions = document.createElement('div');
        actions.className = 'date-actions';
        const star=document.createElement('button');
        star.type='button';
        star.setAttribute('aria-label','Favorito · '+place+' · '+day);
        function mark(){
            star.textContent=saved.has(row.id)?'★ Guardado':'☆ Guardar';
            star.setAttribute('aria-pressed',String(saved.has(row.id)));
        }
        mark();
        star.onclick=()=>{
            saved.has(row.id)?saved.delete(row.id):saved.add(row.id);
            try{localStorage.setItem('ubm-dates',JSON.stringify([...saved]))}catch{}
            mark();if(only.checked) filterDates();
        };
        const map=document.createElement('a');
        map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([row.dataset.venue,place].filter(Boolean).join(', '));
        map.textContent=row.dataset.venue?'Ver recinto':'Ver ciudad';
        actions.append(save,share,star,map);
        if(navigator.share) {
            const copy=share.cloneNode();
            copy.textContent='Copiar';
            copy.classList.add('copy-only');
            copy.setAttribute('aria-label','Copiar enlace de '+place+' · '+day);
            copy.onclick=()=>shareLink(url.href,performer,copy);
            actions.append(copy);
        }
        const extra=document.createElement('details');
        extra.className='date-extra';
        const label=document.createElement('summary');
        label.textContent='•••';label.title='Más opciones';
        label.setAttribute('aria-label','Más opciones · '+place+' · '+day);
        extra.append(label,actions);
        row.querySelector('div').append(extra);
    }
    const bar = document.querySelector('[data-filters]');
    const form = bar.querySelector('form');
    const country = form.elements.pais;
    const month = form.elements.mes;
    const season = form.elements.temporada;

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
            const sale = row.querySelector(':scope > a');
            const saleText = sale.firstChild.textContent.trim();
            sale.dataset.status = row.dataset.status || (/anuncio/i.test(saleText) ? 'anuncio' : 'venta');
            const labels = {agotado:'Agotadas',preventa:'Preventa',pendiente:'Venta por anunciar'};
            if(saleText==="Información de entradas") sale.dataset.status="info";
            if(sale.dataset.status==="venta" && saleText==="Ver entradas"){
                sale.title=saleText;
                sale.firstChild.textContent='Entradas';
            }
            if (labels[sale.dataset.status]) sale.firstChild.textContent = labels[sale.dataset.status];
            const details = row.querySelector('p');
            const badge = document.createElement('span');
            badge.className = 'performer ' + name;
            badge.textContent = row.querySelector('strong').textContent;
            details.textContent = details.textContent.trim().split(' · ').filter(item => !['Jesse and the Supernovas','&Joy','Joy Huerta','Jesse & Joy'].includes(item)).join(' · ');
            details.after(badge);
            const tour=details.textContent.split(' · ').find(part=>['El amor de México','The Christmas Edition'].includes(part));
            if(tour){
                row.dataset.tour=tour;
                row.dataset.program=badge.textContent+' · '+tour;
                row.dataset.details=details.textContent;
            }
            return {
                month: key,
                text: normalize(content + ' ' + row.dataset.alias),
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
    const all = groups.flatMap(group => group.concerts);
    document.querySelector('.agenda-tools').hidden = false;
    document.querySelector('#spain-status').textContent = all.some(c=>c.country==='es')
        ? 'Hay fechas en España. Selecciona España en el filtro de país.' : 'Sin próximas fechas anunciadas en España.';
    const favorites=document.createElement('label');
    favorites.className='favorite-filter';
    favorites.innerHTML='<input type="checkbox"> Solo mis favoritos';
    form.querySelector('.more-filters').append(favorites);
    const only=favorites.firstChild;
    const fields = [country,artist,season,month,search];
    const expanded = new Map();
    const views=document.querySelector('.views');
    const planner=document.querySelector('#planner');
    const calendar=document.querySelector('.concert-calendar');
    let calendarView=false;
    let currentEvents=[];
    function setView(grid){
        calendarView=grid;
        calendar.classList.toggle('grid-view',grid);
        planner.hidden=!grid;
        [...views.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===Number(grid))));
        if(grid)renderPlanner(currentEvents,focusDate,months);
    }
    views.children[0].onclick=()=>setView(false);
    views.children[1].onclick=()=>setView(true);
    function focusDate(row) {
        setView(false);
        const panel = row.closest('ol');
        let marker = row.previousElementSibling;
        while (marker && !marker.matches('.month-heading')) marker = marker.previousElementSibling;
        if (!panel || !marker) return;
        const button = marker.querySelector('button');
        if (button.getAttribute('aria-expanded') === 'false') button.click();
        row.tabIndex = -1;
        row.focus({preventScroll:true});
        row.scrollIntoView({block:'center'});
    }
    function filterDates() {
        const url = new URL(location.href);
        for (const field of fields) {
            if (field.value) url.searchParams.set(field.name, field.value);
            else url.searchParams.delete(field.name);
        }
        if (url.hash.startsWith('#c-') && fields.some(f=>f.value)) url.hash = '#fechas';
        if (url.href !== location.href) history.replaceState(history.state,'',url);
        const batches = new Map();
        const matchesList = [];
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
                const visible = (!only.checked||saved.has(concert.row.id)) && concert.month.startsWith(season.value) && (!month.value || month.value === concert.month) &&
                    concert.text.includes(query) && (!country.value || concert.country === country.value) &&
                    (!artist.value || concert.artist === artist.value);
                concert.row.hidden = !visible;
                if (visible) {
                    if (previousMonth !== concert.month) {
                        const marker = document.createElement('li');
                        marker.className = 'month-heading';
                        const toggle = document.createElement('button');
                        batch = [];
                        batches.set(concert.month,{toggle,batch});
                        marker.append(toggle);
                        concert.row.before(marker);
                        previousMonth = concert.month;
                    }
                    batch.push(concert.row);
                    matchesList.push(concert);
                    first ||= concert.row;
                    matches++;
                }
            }
            year.hidden = matches === 0;
            total += matches;
        }
        let index = 0;
        for (const [key,{toggle,batch}] of batches) {
            setupMonth(toggle, months.get(key) + ' · ' + batch.length, batch);
            const program=batch[0].dataset.program;
            const shared=program && batch.every(row=>row.dataset.program===program);
            if(shared){
                const heading=document.createElement('span');
                const subtitle=document.createElement('small');
                subtitle.textContent=program;
                heading.append(toggle.textContent,subtitle);
                toggle.replaceChildren(heading);
            }
            for(const row of batch){
                if(!row.dataset.program)continue;
                const text=row.querySelector('p');
                text.textContent=shared?row.dataset.details.split(' · ').filter(part=>part!==row.dataset.tour).join(' · '):row.dataset.details;
                text.hidden=!text.textContent;
                row.querySelector('.performer').hidden=!!shared;
            }
            const open = !!query || only.checked || !!month.value || (expanded.get(key) ?? index < 1);
            if (!open) toggle.click();
            toggle.addEventListener('click',()=>expanded.set(key,toggle.getAttribute('aria-expanded')==='true'));
            index++;
        }
        currentEvents=matchesList;
        views.hidden=!total;
        setView(calendarView && total>0);
        first?.classList.add('nearest');
        const artistEmpty = artist.value && !groups.some(group => group.concerts.some(c => c.artist === artist.value));
        const empty = artistEmpty ? 'Por ahora no hay próximas fechas de ' + artist.selectedOptions[0].textContent + '. Consulta la agenda completa.' : 'No hay conciertos con estos filtros. Prueba otro mes o ciudad.';
        summary.textContent = total === 0 ? empty :
            total === 1 ? '1 concierto' : total + ' conciertos';
        const tour=matchesList.filter(c=>c.row.dataset.tour==='El amor de México').length;
        if(tour && total===tour+1 && matchesList.some(c=>c.row.dataset.tour==='The Christmas Edition'))
            summary.textContent=total+' citas · '+tour+' de El amor de México y una actuación navideña';
        reset.hidden = !season.value && !country.value && !artist.value && !month.value && !search.value && !only.checked;
    }

    const includedCountries = new Set(groups.flatMap(group => group.concerts.map(concert => concert.country)));
    for (const option of country.options) {
        if (option.value) option.hidden = !includedCountries.has(option.value);
    }
    const seasons = new Set([...months.keys()].map(key => key.slice(0,4)));
    for (const year of seasons) season.add(new Option(year,year));
    if (seasons.size < 2) season.parentElement.hidden = true;
    months.forEach((label, key) => month.add(new Option(label, key)));
    const params = new URLSearchParams(location.search);
    for (const field of fields) {
        const value = params.get(field.name);
        if (value && (field===search || [...field.options].some(o=>o.value===value))) field.value = value;
    }
    const more = form.querySelector('.more-filters');
    more.open=fields.some(f=>f!==search && f.value);
    bar.hidden = !groups.length;
    form.addEventListener('submit', event => event.preventDefault());
    search.addEventListener('input', filterDates);
    form.addEventListener('change', event => { if(event.target!==search) filterDates(); });
    form.addEventListener('reset', () => {
        expanded.clear();
        const url = new URL(location.href);
        if (url.searchParams.has('artista')) {
            url.searchParams.delete('artista');
            history.replaceState(history.state, '', url);
        }
        search.focus();
        requestAnimationFrame(filterDates);
    });
    filterDates();
    calendar.classList.add('ready');
    function visitDate() {
        if (!location.hash.startsWith('#c-')) return;
        const target = document.getElementById(location.hash.slice(1));
        if (all.some(c=>c.row===target)) focusDate(target);
        else document.querySelector('#agenda-notice').textContent = 'Esta fecha ya no está disponible. Consulta las próximas citas.';
    }
    window.addEventListener('hashchange', visitDate);
    visitDate();
    if (location.hash === "#fechas") bar.scrollIntoView();
});

// El mapa usa coordenadas de ciudad, nunca posiciones personales.
function renderPlanner(events, focusDate, months) {
    const picker = document.querySelector('#grid-month');
    const days = document.querySelector('.days');
    const map = document.querySelector('#tour-map');
    const caption = document.querySelector('#map-caption');
    const previous = picker.value;
    const keys = [...new Set(events.map(c=>c.month))];
    document.querySelector('#planner').hidden = !keys.length;
    picker.replaceChildren(...keys.map(k=>new Option(months.get(k),k)));
    if (keys.includes(previous)) picker.value = previous;
    function draw() {
        days.replaceChildren();
        map.replaceChildren();
        caption.replaceChildren();
        if (!picker.value) return;
        const [year, month] = picker.value.split('-').map(Number);
        const first = (new Date(year,month-1,1).getDay()+6)%7;
        for (const label of ['L','M','X','J','V','S','D']) {
            const cell=document.createElement('b');
            cell.textContent=label;
            days.append(cell);
        }
        const entries = events.filter(c=>c.month===picker.value);
        function select(list) {
            caption.replaceChildren();
            for (const {row} of list) {
                const link = document.createElement('button');
                link.type='button';
                link.textContent=row.querySelector('time').getAttribute('aria-label')+' · '+row.querySelector('h3').textContent+' →';
                link.onclick=()=>focusDate(row);
                caption.append(link);
            }
        }
        for (let d=1;d<=new Date(year,month,0).getDate();d++) {
            const list=entries.filter(c=>Number(c.row.querySelector('time').dateTime.slice(-2))===d);
            const cell=document.createElement(list.length?'button':'span');
            cell.textContent=d;
            if(d===1) cell.style.gridColumnStart=first+1;
            if(list.length) {
                cell.setAttribute('aria-label', d+' · '+list.map(c=>c.row.querySelector('h3').textContent).join(', '));
                cell.onclick=()=>{select(list);if(list.length===1) focusDate(list[0].row);};
            }
            days.append(cell);
        }
        // Mantener los objetivos táctiles separados incluso con el mapa cerrado.
        const pins=[];
        for (const item of entries) {
            const {row}=item;
            if (!row.dataset.coords) continue;
            const [lat,lon]=row.dataset.coords.split(' ').map(Number);
            if (lon < -131 || lon > -67 || lat<12 || lat>52) continue;
            const x=(lon+131)/64;
            const y=(52-lat)/40;
            const nearby=pins.find(p=>Math.hypot(p.x-x,.75*(p.y-y)) < .145);
            if(nearby) nearby.list.push(item);
            else pins.push({x,y,list:[item]});
        }
        for(const {x,y,list} of pins) {
            const pin=document.createElement('button');
            pin.type='button';
            pin.textContent=list.length===1 ? Number(list[0].row.querySelector('time').dateTime.slice(-2)) : '+'+list.length;
            pin.style.left=x*100+'%';
            pin.style.top=y*100+'%';
            pin.title=list.map(c=>c.row.querySelector('h3').textContent).join(' · ');
            pin.setAttribute('aria-label','Ver fechas de '+pin.title);
            pin.onclick=()=>{select(list);caption.querySelector('button').focus();};
            map.append(pin);
        }
        map.hidden=!map.childElementCount;
        select(entries.slice(0,1));
    }
    picker.onchange=draw;
    draw();
}
