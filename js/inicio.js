
(() => {
    const frame = document.querySelector('#conciertos');
    const template = frame.querySelector('.concert-background template');
    const photo = template.content.querySelector('img');
    function mountPhoto(){
        if(template.isConnected)template.replaceWith(photo);
    }
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let scheduled = false;
    let nearViewport = !('IntersectionObserver' in window);

    function updatePhoto() {
        scheduled = false;
        const bounds = frame.getBoundingClientRect();
        const viewport = window.innerHeight;
        const progress = (viewport - bounds.top) / (viewport + bounds.height);
        const position = Math.min(1, Math.max(0, progress));
        const reveal = 0.8 + 0.2 * Math.min(1, position * 5, (1 - position) * 5);
        photo.style.setProperty('--concert-photo-offset', ((position - 0.5) * 7) + '%');
        photo.style.setProperty('--concert-photo-visibility', reveal);
    }

    function schedulePhoto() {
        if (!motion.matches || !nearViewport || scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(updatePhoto);
    }

    window.addEventListener('scroll', schedulePhoto, { passive: true });
    window.addEventListener('resize', schedulePhoto);
    motion.addEventListener('change', schedulePhoto);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            nearViewport = entry.isIntersecting;
            if(nearViewport)mountPhoto();
            schedulePhoto();
        }, { rootMargin: '500px 0px' }).observe(frame);
    } else mountPhoto();
    schedulePhoto();
})();


(() => {
    const section = document.querySelector('#tu-cancion');
    const songs = {
        adventure: {
            title: 'Espacio sideral',
            detail: 'Hoy te pide el cuerpo salir de la rutina y dejar que la imaginación vaya un poco más lejos.',
            art: 'images/opt/album-2006.webp',
            track: '3OIoy3TNU7CL5PTaHOGmbR',
            lyricsVideo: 'sEnMJAGgYz8'
        },
        comfort: {
            title: 'Chocolate',
            detail: 'Hoy te sientan bien las cosas sencillas: una sobremesa larga, una risa y alguien con quien compartirlas.',
            art: 'images/opt/album-2009.webp',
            track: '6jFGOd8AWCpvJD4bv4AONY',
            lyricsVideo: 'XtL3ZCaVpQs'
        },
        change: {
            title: '¡Corre!',
            detail: 'Hoy necesitas hacerte sitio, cerrar una puerta y dar el siguiente paso a tu ritmo.',
            art: 'images/opt/album-2011.webp',
            track: '5kIcrM3QVD4BQPFMszQnU1',
            lyricsVideo: '7m2zyp0vFQc'
        },
        reflection: {
            title: 'Ecos de amor',
            detail: 'Hoy te acompaña la nostalgia. Hay recuerdos a los que apetece volver, aunque solo sea durante una canción.',
            art: 'images/opt/album-2015.webp',
            track: '324Z1eQ3zkNGFsbECd0nT3',
            lyricsVideo: 'qCZNxmo6pxs'
        }
    };

    // Catálogo de estudio con enlaces de Spotify. Se conservan las claves de los resultados compartidos.
    const albums = [
        ["Esta es mi vida", "images/opt/album-2006.webp", [
            ["167779504","c","Dulce melodía","2nmvBzhUfABIZz4mfCVhAV"],
            ["167779541","a","Nadie podrá","1jIoR15ymSOEz0vCCRZJho"],
            ["167779543","a","Espacio sideral","3OIoy3TNU7CL5PTaHOGmbR","adventure"],
            ["167779548","c","Llegaste tú","77jdTLPg3EXHJ8cbU7SBni"],
            ["167779619","a","Cielo azul","0FaVyxRPJ79U41fAhc2Y8j"],
            ["167779673","p","Ya no quiero","5BIBe8evPOgK05V47lELXS"],
            ["167779685","c","Mi sol","3KnE5rmZU64g7WRWveWpa9"],
            ["167779687","c","Quiero conocerte","20agBM2P6ecnLHTs36yNuj"],
            ["167779692","r","Volveré","6w60hSNk5yhs9UcWGR9sGn"],
            ["167779703","a","Esta es mi vida","4hykG9eNxzMn5JSGb4uPu1"],
            ["167779716","r","Somos lo que fue","67VCwDaAzwcqCL31H72xwS"],
            ["167779762","r","Ser o estar (Si tú no estás)","0mi8uUrXPrIyQEMlHbdDmr"]
        ]],
        ["Electricidad", "images/opt/album-2009.webp", [
            ["330402288","a","Electricidad","4qkWP3RlW7n64uwbqGziew"],
            ["330402320","p","Adiós","1K9kurErEhKCF1YIWLmKJj"],
            ["330402424","c","Chocolate","32yMMKHYAHurmRasdJPfTb","comfort"],
            ["330402460","p","Si te vas","40zhi28VAPcFVNA8NnVxoB"],
            ["330402569","a","Nuevo día","7iY8ssYukdF9vNWzrvb4yz"],
            ["330402589","c","Nada es mejor","2d0bEaCmTaRJjACrm9arti"],
            ["330402662","r","Una y otra vez","339o1tN0OufsetoUghZV78"],
            ["330402751","r","Invisible","44pmZZyRMQeG9b49NT00O5"],
            ["330402795","c","Es amor","4lbfpYqD3ELATBySRi35X6"],
            ["330403005","c","Por siempremente","5tL0Zo0pymCYhHKTrPKMj5"],
            ["330403105","r","Quédate","6xTD325F4Ii6emOiVYtSWU"],
            ["330403155","r","10 mil vidas","0iGSif19zYh5U42AMZyST3"],
            ["330403205","a","Sublime",null]
        ]],
        ["¿Con quién se queda el perro?", "images/opt/album-2011.webp", [
            ["483049565","a","Aquí voy","1pf3OloodWt6qjJ2DJsQKj"],
            ["483049566","p","¿Con quién se queda el perro?","5jbD7DFB8dae6sCqdGPR6r"],
            ["483049567","c","Cómo no","2QUcmmQFg7gZu4X3B5xwlx"],
            ["483049568","p","¡Corre!","6rBLrjNZAnY962AuoC4YdX","change"],
            ["483049770","c","Gotitas de amor","6wTxvgZaLjyHhPdKpzp4by"],
            ["483049771","p","La de la mala suerte","2uhP6dirGQbCCDRE6ExnwZ"],
            ["483049772","c","Quiero que me quieras","4eoGtCBwWD75fTW5yju8vR"],
            ["483049773","r","Me llora el cielo","7aGaUagERmt1tUZbJrjMpe"],
            ["483049774","c","Tú mi poesía","6LPUYxrdi610OVfre1435W"],
            ["483049775","p","Veneno","2df6mnUKf7UpLF8nzwKTDc"],
            ["483049777","p","Me voy","2FzFrZqY6eSA3hxc4EMuo9"],
            ["483049778","a","Me quiero enamorar","4K4PnzC5d8wpz0uQ8Mr3J0"],
            ["483049779","a","Perfecta","5AIb2U702gGjF7ekAjjg0T"],
            ["483049780","c","Una en un millón","1U2237VSfSvyA3sDJdmc3h"]
        ]],
        ["Un besito más", "images/opt/album-2015.webp", [
            ["1056389304","p","Qué pena me da","4cjAk61ZtyMg6m6x4Zu2P2"],
            ["1056389305","r","Ecos de amor","3lI5dscCDez8cF6LF3Me7F","reflection"],
            ["1056389309","a","No soy una de esas (feat. Alejandro Sanz)","3QjkcFDVHOB4Z43esP5A8N"],
            ["1056389311","p","Me soltaste","02yD6Wmpx5kLAoXLQOnuEb"],
            ["1056389315","r","3 A.M. (feat. Tommy Torres)","3qdcDU6MqL1sjRJBg2HIj2"],
            ["1056389319","a","¡Ay doctor!","3LS1GlGfvHdgOl2XVgwdsC"],
            ["1056389320","c","Muero de amor","1SQqCFxXXmSAIgxaUb2YNe"],
            ["1056389996","p","Dime que no","5OEJqtiqkbrG4bJGlcEhe7"],
            ["1056389997","a","More than amigos","4HI6mhiVZjHDH0KNiaEgI6"],
            ["1056389998","r","Un besito más (feat. Juan Luis Guerra)","1182pxG4uNxr3QqIH8b8k0"],
            ["1056389999","r","Dueles","1iRvhKiXRElIH2Uf4gd95P"],
            ["1056390002","c","Quiéreme despacito","4oSmllN9KoFbU1qcn7KbCG"],
            ["1056390003","p","El malo","5AwWW6AWxZXRALI2Mj2Exl"]
        ]],
        ["Aire (Versión Día)", "images/opt/album-2020.webp", [
            ["1510347680","r","Noah's Intro","6eoiIyqn9FJiJhRWa19RkY"],
            ["1510347681","a","Aire","7vXEkYsoVzfd6UX554dwfH"],
            ["1510347683","r","Alguien más","0xfmcMetmQwClfYRarKtyY"],
            ["1510347684","r","Te esperé","6W8Rl6LMWjCL17EvLlkyxc"],
            ["1510347685","a","Fuego","00azZTbItNgfzSIIIjo1xd"],
            ["1510347686","a","Mañana es Too Late","7ckO8bTkYT5YzwzwnZ6v5a"],
            ["1510347687","c","Lo nuestro vale más","2aKUQcjDFLAPKeb5GrRiHB"],
            ["1510347688","c","Hanna's Song","5ok87FLVmRQoPekP82ox8m"],
            ["1510347689","c","Tanto","0ZqhB08GsFc4xfV07AsXzE"],
            ["1510347692","a","Bésame (como un pez)","4rSOk2wtol9l4ZsJCTJWQI"],
            ["1510347693","c","Valió la pena","0PLNTktFie1qP0rxQnFVvq"],
            ["1510347694","c","Love (Es nuestro idioma)","5FT2fFKLeY6V7iQCt2eMzY"],
            ["1510348033","p","¿En qué nos convertimos?","7liEbU7ESYlDRZWcUXHEfY"],
            ["1510348036","r","Abby's Outro","03bIHhQ3cEnfWgQj5rjSV2"]
        ]],
        ["Clichés", "images/opt/album-2022.webp", [
            ["1619359496","a","Intro","1S8N2S3XBtbHjtNLysRhR9"],
            ["1619359504","a","Imagina","4Fe2oAGo6fmPVwBNkbEdw1"],
            ["1619359688","c","Dos cuerpos un alma","3Ujq4939NsEb0b4hyFLz1q"],
            ["1619359692","p","Respirar","7d3WfIqgj24KrNXHG5tj9C"],
            ["1619359709","c","Más que el sol","6yhJFjKzIZwkVd0vYg1Q05"],
            ["1619359815","p","Llórale a tu madre","7nqhcSrkIgtf0tQq2u6gFw"],
            ["1619359835","c","Bendición","7xuPC0XZ0qefZe1NrnKTxP"],
            ["1619359910","a","Antes del amanecer","20mtBEOUojv06dtddX9d8p"],
            ["1619359987","a","Clichés","6B6zsOomtV2KWrItaEjepZ"],
            ["1619359997","r","Fin del mundo","6iGocNdZs9jijGg2M490Zx"],
            ["1619359999","r","La noche que te fuiste","6zQSWQih2PgOW0glfgAMWu"],
            ["1619360015","a","Sobrenatural","1waqtQ6kmIHhkgR4WjBDoJ"],
            ["1619360172","a","Extraordinario","7BIrjgDiZoortZ0QfMqNcj"],
            ["1619360174","p","Amores de ficción","3I301aGc7OvQqehxHJC0gq"],
            ["1619360175","c","Sonreír","0PeZSWnEegBvqWyJVatSwE"]
        ]],
        ["Lo que nos faltó decir", "images/opt/album-2025.webp", [
            ["1814188676","c","Canción de Mylo","1JHGiMrFMlSZFNhQx4GX2L"],
            ["1814188677","p","Digas lo que digas","6z8cNiCXuLdZtyT8AAEjE1"],
            ["1814188679","a","Empinar el codo","6JS8j9BbguW0HUiF6liE5k"],
            ["1814188682","r","Lo que nos faltó decir","7vOt7TTflOvCmty02KASSh"],
            ["1814188688","r","Nunca deja de llover","7DWjWBdsLX2c1m4l01rO2P"],
            ["1814188689","c","No sé cómo lo haces","66ohW7yXLtybdvZKTKkVHr"],
            ["1814188914","a","Nube","7rxPPjeJkCb7wvUbW4jHZf"],
            ["1814188921","r","Te perdí","5b3S3PvOGBetBsKOocSXrc"],
            ["1814188930","c","Cuando estamos solas","2RsnIheJGQRqzvTq8WknB9"],
            ["1814188938","p","Punto y aparte","6WtOD8tCV428oS1oWCo0F6"],
            ["1814189022","p","Accidente","6paZUxWPeMwlo5hWfZVMqW"],
            ["1814189028","p","Jamás te pude amar","3HlV0Bzjemt3EdwTSENIMo"],
            ["1814189093","p","Vivirás para amar un día más","26f0rCNPZJJz6kKYyEiX64"]
        ]]
    ];
    const moodKeys = { a: 'adventure', c: 'comfort', p: 'change', r: 'reflection' };
    const moodDescriptions = {
        adventure: 'Una canción para dar espacio a la curiosidad y salir un poco de la rutina.',
        comfort: 'Una canción para acercarte a alguien o disfrutar de las pequeñas cosas.',
        change: 'Una canción para tomar aire, soltar lo que pesa y seguir adelante.',
        reflection: 'Una canción para acompañar los recuerdos y lo que te queda por decir.'
    };
    // Las letras corresponden a aventura, cariño, pasar página y recuerdos.
    const answerCodes = { adventure: 'a', comfort: 'c', change: 'p', reflection: 'r' };
    const songsByCombination = {
        aaa: 'adventure', aac: '483049778', aap: '330402288', aar: '1619359504',
        aca: '1056389309', apa: '1510347685', ara: '1510347681', caa: '1814188679',
        cpa: '1510347686', cra: '1056389319', paa: '483049565', pca: '1619360015',
        pra: '167779541', raa: '330402569', rca: '1619359987', rpa: '167779703',
        acc: '167779548', apc: '1619360175', arc: '167779685', cac: '483049770',
        cca: '330402795', ccc: 'comfort', ccp: '1510347693', ccr: '1056390002',
        cpc: '1510347689', crc: '1814188930', pac: '1814188689', pcc: '1510347687',
        prc: '1619359709', rac: '167779504', rcc: '1056389320', rpc: '330402589',
        acp: '1814189022', app: '330402320', arp: '330402460', cap: '1056389304',
        cpp: '483049566', crp: '1056389311', pap: '483049777', pcp: '1619359815',
        ppa: '1814188677', ppc: '1510348033', ppp: 'change', ppr: '167779673',
        prp: '1814188938', rap: '483049775', rcp: '483049771', rpp: '1619359692',
        acr: '483049773', apr: '330402751', arr: '167779692', car: '330403105',
        cpr: '1510347683', crr: '1510347684', par: '1619359997', pcr: '1056389315',
        prr: '1056389999', rar: '1619359999', rcr: '1056389998', rpr: '1814188921',
        rra: '1814188688', rrc: '167779762', rrp: '1814188682', rrr: 'reflection',
    };
    const officialLyrics = {
        '1814188677': '6q5hsKbPLVY',
        '1814188679': 'Vurw061XPYQ',
        '1814188682': 'eZGrfSLm7lE',
        '1814188688': '83_PwHDP4P0',
        '1814189022': 'ko8jfWWe0U4',
        '1814189028': '_5M8f8jvvp4'
    };
    for (const [album, art, tracks] of albums) {
        for (const [trackId, moodCode, title, spotifyTrack, legacyKey] of tracks) {
            const mood = moodKeys[moodCode];
            const key = legacyKey || trackId;
            songs[key] = {
                title,
                art,
                album,
                detail: moodDescriptions[mood],
                lyricsVideo: officialLyrics[trackId],
                ...songs[legacyKey],
                track: spotifyTrack
            };
        }
    }
    const questions = [
        ['¿Con qué ánimo te has despertado?', [
            ['Con ganas de hacer algo inesperado', 'adventure'],
            ['Con ganas de estar con mi gente', 'comfort'],
            ['Con ganas de pasar página', 'change'],
            ['Un poco nostálgico', 'reflection']
        ]],
        ['¿Qué plan elegirías esta tarde?', [
            ['Revisitar fotos y recuerdos', 'reflection'],
            ['Salir sin un destino fijo', 'adventure'],
            ['Dar un paseo para aclararme', 'change'],
            ['Una merienda con alguien querido', 'comfort']
        ]],
        ['¿Qué te gustaría sentir al terminar la canción?', [
            ['El valor de empezar de nuevo', 'change'],
            ['Que puedo dejar volar la imaginación', 'adventure'],
            ['Un abrazo en forma de canción', 'comfort'],
            ['Que alguien entiende lo que extraño', 'reflection']
        ]]
    ];
    const questionPanel = section.querySelector('.quiz-question');
    const result = section.querySelector('.quiz-result');
    const questionHeading = section.querySelector('#quiz-question');
    const stepLabel = section.querySelector('[data-quiz-step]');
    const options = section.querySelector('.quiz-options');
    const back = section.querySelector('[data-quiz-back]');
    const cover = section.querySelector('.quiz-cover');
    const title = section.querySelector('#quiz-song');
    const detail = section.querySelector('[data-quiz-detail]');
    const album = section.querySelector('[data-quiz-album]');
    const lyricsInstruction = section.querySelector('[data-quiz-lyrics-instruction]');
    const lyricsFallback = section.querySelector('[data-quiz-lyrics-fallback]');
    const spotifyLyrics = section.querySelector('[data-quiz-spotify-lyrics]');
    const play = section.querySelector('[data-quiz-play]');
    const player = section.querySelector('#quiz-player');
    const lyrics = section.querySelector('[data-quiz-lyrics]');
    const lyricsPanel = section.querySelector('#quiz-lyrics-panel');
    const lyricsVideo = section.querySelector('#quiz-lyrics-video');
    const stream = section.querySelector('[data-quiz-stream]');
    const restart = section.querySelector('[data-quiz-restart]');
    let step = 0;
    let answers = [];

    const share = section.querySelector('[data-quiz-share]');
    const shareStatus = section.querySelector('[data-quiz-share-status]');
    const shareUrl = section.querySelector('[data-quiz-share-url]');
    const resultLabel = result.querySelector('.quiz-step');
    let song;
    let songKey;

    function renderQuestion(moveFocus = true) {
        const [question, choices] = questions[step];
        questionPanel.hidden = false;
        result.hidden = true;
        stepLabel.textContent = 'Pregunta ' + (step + 1) + ' de ' + questions.length;
        const progress = document.getElementById('quiz-progress');
        progress.max = questions.length;
        progress.value = step + 1;
        if (moveFocus && questionPanel.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            questionPanel.animate([{opacity:.55, transform:'translateY(5px)'},{opacity:1,transform:'none'}], 200);
        }
        questionHeading.textContent = question;
        back.hidden = step === 0;
        options.replaceChildren(...choices.map(([label, mood]) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.setAttribute('aria-pressed', String(answers[step] === mood));
            button.addEventListener('click', () => {
                answers[step] = mood;
                step++;
                if (step === questions.length) showResult();
                else renderQuestion();
            });
            return button;
        }));
        if (moveFocus) questionHeading.focus();
    }

    function showResult() {
        const combination = answers.map(answer => answerCodes[answer]).join('');
        showSong(songsByCombination[combination]);
    }

    function showSong(key, shared = false) {
        songKey = key;
        song = songs[key];
        resultLabel.textContent = shared ? 'Una canción compartida contigo' : 'Tu canción de hoy';
        restart.textContent = shared ? 'Hacer el test' : 'Volver a jugar';
        shareStatus.textContent = '';
        shareUrl.hidden = true;
        cover.src = song.art;
        cover.alt = 'Portada asociada a ' + song.title;
        title.textContent = song.title;
        detail.textContent = song.detail;
        album.textContent = song.album;
        stream.href = song.track ? 'https://open.spotify.com/track/' + song.track :
            'https://open.spotify.com/search/' + encodeURIComponent('Jesse & Joy ' + song.title);
        play.hidden = !song.track;
        questionPanel.hidden = true;
        result.hidden = false;
        if (!shared) title.focus();
    }

    function closePlayer() {
        player.hidden = true;
        player.removeAttribute('src');
        play.setAttribute('aria-expanded', 'false');
        play.textContent = 'Escuchar muestra';
    }

    function closeLyrics() {
        lyricsPanel.hidden = true;
        lyricsVideo.removeAttribute('src');
        lyrics.setAttribute('aria-expanded', 'false');
        lyrics.textContent = 'Ver la letra';
    }

    lyrics.addEventListener('click', () => {
        if (!lyricsPanel.hidden) {
            closeLyrics();
            return;
        }
        closePlayer();
        lyricsInstruction.hidden = !song.lyricsVideo;
        lyricsVideo.hidden = !song.lyricsVideo;
        lyricsFallback.hidden = Boolean(song.lyricsVideo);
        if (song.lyricsVideo) {
            lyricsVideo.title = 'Letra de ' + song.title;
            lyricsVideo.src = 'https://www.youtube-nocookie.com/embed/' + song.lyricsVideo + '?autoplay=1&mute=1&rel=0';
        } else {
            spotifyLyrics.href = stream.href;
        }
        lyricsPanel.hidden = false;
        lyrics.setAttribute('aria-expanded', 'true');
        lyrics.textContent = 'Ocultar la letra';
    });

    back.addEventListener('click', () => {
        step--;
        renderQuestion();
    });
    play.addEventListener('click', () => {
        if (!player.hidden) {
            closePlayer();
            return;
        }
        closeLyrics();
        player.title = 'Reproductor de Spotify: ' + song.title;
        player.src = 'https://open.spotify.com/embed/track/' + song.track;
        player.hidden = false;
        play.textContent = 'Ocultar reproductor';
        play.setAttribute('aria-expanded', 'true');
    });

    share.addEventListener('click', async () => {
        const resultUrl = new URL('/tu-cancion.html', location.origin);
        resultUrl.searchParams.set('cancion', songKey);
        const message = 'Mi canción de Jesse & Joy de hoy es «' + song.title + '».';
        shareStatus.textContent = '';
        shareUrl.hidden = true;
        try {
            if (navigator.share) {
                await navigator.share({ title: song.title, text: message, url: resultUrl.href });
                return;
            }
        } catch (error) {
            if (error.name === 'AbortError') return;
        }
        try {
            await navigator.clipboard.writeText(resultUrl.href);
            shareStatus.textContent = 'Enlace copiado.';
        } catch {
            shareStatus.textContent = 'Copia este enlace para compartir tu canción.';
            shareUrl.value = resultUrl.href;
            shareUrl.hidden = false;
            shareUrl.select();
        }
    });

    restart.addEventListener('click', () => {
        closePlayer();
        closeLyrics();

        const url = new URL(location.href);
        if (url.searchParams.has('cancion')) {
            url.searchParams.delete('cancion');
            history.replaceState(null, '', url);
        }
        answers = [];
        step = 0;
        renderQuestion();
    });


    // Alterna los siete álbumes antes de repetir una etapa.
    const lists = albums.map(([, , tracks]) => tracks.filter(t=>t[3]).map(t=>t[4] || t[0]));
    const switcher=document.querySelector('.music-choice');
    switcher.hidden=false;
    function switchActivity(){
        const weeklyActive=location.hash==='#cancion-semanal';
        for(const link of switcher.querySelectorAll('a')){
            const panel=document.querySelector(link.hash);
            const active=weeklyActive===(link.hash==='#cancion-semanal');
            panel.hidden=!active;
            if(active)link.setAttribute('aria-current','location');
            else link.removeAttribute('aria-current');
        }
        if(!weeklyActive && document.querySelector('#week-audio iframe')) document.querySelector('[data-week-play]').click();
        if(weeklyActive){ closePlayer();closeLyrics(); }
        if(['#tu-cancion','#cancion-semanal'].includes(location.hash)) requestAnimationFrame(()=>switcher.scrollIntoView());
    }
    window.addEventListener('hashchange',switchActivity);
    switchActivity();
    const weekOrder = [];
    for (let i=0; i<Math.max(...lists.map(list=>list.length)); i++) {
        for (const list of lists) if (list[i]) weekOrder.push(list[i]);
    }
    const madridParts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Madrid', year: 'numeric', month: 'numeric', day: 'numeric'
    }).formatToParts(new Date()).map(({ type, value }) => [type, value]));
    const today = Date.UTC(Number(madridParts.year), Number(madridParts.month) - 1, Number(madridParts.day));
    const weekMs = 7 * 86400000;
    const start = Date.UTC(2026, 10, 30);
    const weekIndex = Math.max(0, Math.floor((today - start) / weekMs));
    const weekly = weekIndex < 2 ? songs[weekIndex ? 'comfort' : 'reflection'] : songs[weekOrder[(weekIndex - 2) % weekOrder.length]];
    if (weekIndex) document.querySelector('[data-week-dedication]').textContent = weekly.album + ' · ' + weekly.detail;
    const weekDate = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' });
    const monday = start + weekIndex * weekMs;
    document.querySelector('[data-week-range]').textContent = 'Del ' + weekDate.format(monday) + ' al ' + weekDate.format(monday + 6 * 86400000);
    document.querySelector('[data-week-song]').textContent = weekly.title;
    document.querySelector('[data-week-link]').href = 'https://open.spotify.com/track/' + weekly.track;
    const weekCover = document.querySelector('[data-week-cover]');
    weekCover.src = weekly.art;
    weekCover.alt = 'Portada asociada a ' + weekly.title;

    const sharedSong = new URLSearchParams(location.search).get('cancion');
    if (Object.hasOwn(songs, sharedSong)) showSong(sharedSong, true);
    else renderQuestion(false);
})();
