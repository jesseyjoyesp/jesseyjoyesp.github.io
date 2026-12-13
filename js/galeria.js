(() => {
    const viewer = document.querySelector('.visor');
    if (!viewer?.showModal) return;
    const image = viewer.querySelector('img');
    const source = viewer.querySelector('a');
    const [close, previous, next] = viewer.querySelectorAll('button');
    let photos, index;

    function display(step) {
        index = (index + step + photos.length) % photos.length;
        const link = photos[index];
        const thumb = link.querySelector('img');
        image.src = thumb.src;
        image.alt = thumb.alt;
        source.href = link.href;
        source.textContent = link.parentElement.nextElementSibling.textContent.split(' · Pulsa')[0] + ' · Flickr ↗';
        viewer.querySelector('span').textContent = (index + 1) + ' de ' + photos.length;
    }

    document.querySelectorAll('.fotos a').forEach(link => {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            photos = [...link.closest('article').querySelectorAll('.fotos a')];
            index = photos.indexOf(link);
            display(0);
            viewer.showModal();
        });
    });
    close.onclick = () => viewer.close();
    previous.onclick = () => display(-1);
    next.onclick = () => display(1);
    viewer.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') display(-1);
        if (event.key === 'ArrowRight') display(1);
    });
    let start;
    image.addEventListener('touchstart', event => { start = event.touches[0].clientX; });
    image.addEventListener('touchend', event => {
        const delta = event.changedTouches[0].clientX - start;
        if (Math.abs(delta) > 50 && !event.touches.length) display(delta < 0 ? 1 : -1);
    });
})();

(() => {
    const index = document.querySelector('#agenda-duo');
    const [year, city] = index.querySelectorAll('select');
    const shows = index.querySelector('.shows');
    const items = [...document.querySelectorAll('.recap')].reverse().map(article=>{
        const date=article.querySelector('time');
        const name=article.querySelector('h2').textContent;
        const place=article.querySelector('strong').textContent;
        const town=place.includes(' · ') ? place.split(' · ')[0] : name;
        const card=document.createElement('div');
        const image=article.querySelector('.fotos img');
        const embedded=article.querySelector('.reportaje figure');
        const count=article.querySelectorAll('.fotos img,.reportaje figure').length;
        if(image) {
            const credit=document.createElement("a");credit.href="#"+article.id;credit.append(image.cloneNode(true));
            credit.className='cover-photo';
            card.append(credit);
        } else if(embedded) card.append(embedded.cloneNode(true));
        const link=document.createElement('a');
        link.className='show-name';
        link.href='#'+article.id;
        link.innerHTML='<small>'+date.textContent+'</small><b>'+name+' →</b>'+place+'<small>'+(count?count+' fotos':'Crónica')+'</small>';
        card.append(link);
        shows.append(card);
        return {article,card,town,year:date.dateTime.slice(0,4)};
    });
    for(const value of new Set(items.map(item=>item.year))) year.add(new Option(value,value));
    for(const value of new Set(items.map(item=>item.town).sort())) city.add(new Option(value,value));
    function render(){
        const params=new URLSearchParams(location.search);
        year.value=params.get('year')||'';
        city.value=params.get('city')||'';
        const selected=items.find(item=>'#'+item.article.id===location.hash);
        index.hidden=!!selected;
        const visible=items.filter(item=>{
            item.article.hidden=item!==selected;
            item.card.hidden=!!((city.value && city.value!==item.town)||(year.value && year.value!==item.year));
            return !item.card.hidden;
        });
        index.querySelector('[role=status]').textContent=visible.length ? visible.length+(visible.length===1?' fecha':' fechas') : 'No hay fechas para esta combinación. Prueba otro año o ciudad.';
        if(!selected)return;
        const list=visible.includes(selected)?visible:items;
        const pos=list.indexOf(selected);
        selected.article.querySelector('.adjacent')?.remove();
        const controls=document.createElement('div');
        controls.className='adjacent';
        for(const [item,label] of [[list[pos+1],'← Anterior'],[list[pos-1],'Siguiente →']]){
            if(!item)continue;
            const a=document.createElement('a');
            a.href='#'+item.article.id;
            a.textContent=label;
            controls.append(a);
        }
        selected.article.append(controls);
        selected.article.focus({preventScroll:true});
        selected.article.scrollIntoView();
    }
    function filter(){
        const url=new URL(location.href);
        for(const el of [year,city]) el.value?url.searchParams.set(el.id,el.value):url.searchParams.delete(el.id);
        history.replaceState(null,'',url);
        render();
    }
    index.addEventListener('change',filter);
    index.querySelector('button').onclick=()=>{year.value=city.value='';filter()};
    window.addEventListener('hashchange',render);
    render();
})();
