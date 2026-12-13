const palette = ["#e7ebea","#f5e3d8","#ede2da","#ebe6ef","#e1ecea","#f7e3dd","#e9dfd8"];
const period = document.querySelector('#epoca');
const reels = [...document.querySelectorAll('.reel')];
const players = new Map([...document.querySelectorAll(".reel figure")].map(figure => [figure, figure.querySelector("button")]));
reels.forEach((reel, i) => {
    period.add(new Option(reel.querySelector('h3').textContent, i));
});
function showPeriod() {
    reels.forEach((reel, i) => {
        reel.hidden = period.value !== "all" && i !== period.selectedIndex;
        reel.querySelectorAll("iframe").forEach(frame => frame.replaceWith(players.get(frame.parentElement)));
        reel.querySelector('h3').className = period.value === "all" ? "" : "visually-hidden";
    });
}
period.parentElement.hidden = false;
period.addEventListener('change', showPeriod);
showPeriod();

const records = [...document.querySelectorAll('[data-album-year]')];
const years = document.querySelector('.years');
function selectAlbum(index) {
    records.forEach((card, i) => {
        card.hidden = i !== index;
        years.children[i].setAttribute('aria-pressed', String(i === index));
    });
}
records.forEach((card, i) => {
    const year = card.dataset.albumYear;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = year;
    button.setAttribute('aria-label', year + ' · ' + card.querySelector('h3').textContent);
    button.onclick = () => chooseRecord(i);
    const thumb=new Image(144,144);
    thumb.alt="";
    thumb.src=card.querySelector("img").src;
    button.prepend(thumb);
    years.append(button);
    const target = reels.findIndex(reel => reel.dataset.year === year);
    if (target < 0) return;
    const watch = card.querySelector('.watch');
    watch.hidden = false;
    watch.onclick = () => {
        period.selectedIndex = target;
        showPeriod();
    };
});
years.hidden = false;
const controls = document.querySelector('.record-controls');
let activeRecord = 0;
function chooseRecord(index, updateURL=true) {
    activeRecord=(index+records.length)%records.length;
    selectAlbum(activeRecord);
    document.querySelector("#discografia").style.backgroundColor=palette[activeRecord];
    const card=records[activeRecord];
    const art=card.querySelector("img");
    art.src=art.src.replace("-mini.webp",".webp");
    const match=reels.findIndex(r=>r.dataset.year===card.dataset.albumYear);
    if(match>=0){period.selectedIndex=match;showPeriod();}
    controls.querySelector('span').textContent=card.dataset.albumYear+' · '+card.querySelector('h3').textContent;
    if(updateURL) {
        const url=new URL(location.href);
        url.searchParams.set('disco',card.dataset.albumYear);
        history.replaceState(history.state,'',url);
    }
    const selected=years.children[activeRecord];
    years.scrollLeft=selected.offsetLeft-(years.clientWidth-selected.offsetWidth)/2;
}
controls.hidden=false;
controls.firstElementChild.onclick=()=>chooseRecord(activeRecord-1);
controls.lastElementChild.onclick=()=>chooseRecord(activeRecord+1);
const recordParam=new URL(location.href).searchParams.get('disco');
chooseRecord(Math.max(0,records.findIndex(r=>r.dataset.albumYear===recordParam)),false);
const dayInSpain=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date()).slice(5);
const milestones=[...document.querySelectorAll('[data-anniversary]')];
const next=milestones.find(m=>m.dataset.anniversary>=dayInSpain)||milestones[0];
document.querySelector('#milestone').textContent=(next.dataset.anniversary===dayInSpain?'Hoy recordamos el ':'Próximo aniversario del ')+next.textContent;

const eras = [...document.querySelectorAll('.era')];
const strip = document.querySelector('.eras');
const steps=document.createElement('div');
steps.className='stepper';
steps.innerHTML='<button aria-label="Etapa anterior">←</button><span aria-live="polite"></span><button aria-label="Etapa siguiente">→</button>';
strip.after(steps);
eras.forEach((era,i) => {
    const button = document.createElement('button');
    button.textContent = era.dataset.era;
    button.onclick = () => {
        eras.forEach((panel,j) => {
            panel.hidden = i !== j;
            strip.children[j].setAttribute('aria-pressed',String(i===j));
        });
        const art=era.querySelector("img");
        art.src=art.src.replace("-mini.webp",".webp");
        steps.children[1].textContent=(i+1)+' de '+eras.length;
        steps.firstChild.disabled=i===0;
        steps.lastChild.disabled=i===eras.length-1;
        steps.firstChild.onclick=()=>strip.children[i-1].click();
        steps.lastChild.onclick=()=>strip.children[i+1].click();
        strip.scrollLeft = button.offsetLeft - (strip.clientWidth-button.offsetWidth)/2;
    };
    strip.append(button);
});
strip.firstChild.click();
const nav = document.querySelector('.duo-nav');
const links = [...nav.children];
function updateNav(){
    const current = links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top <= nav.getBoundingClientRect().bottom+80).pop() || links[0];
    links.forEach(a=>a===current ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
new ResizeObserver(([entry])=>{
    document.querySelector('.duo').style.setProperty('--top',entry.target.offsetHeight+'px');
    updateNav();
}).observe(document.querySelector('.header'));
window.addEventListener('scroll',updateNav,{passive:true});
const sleeve = document.querySelector('.records');
let touch;
sleeve.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
sleeve.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-touch.clientX;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.clientY)) chooseRecord(activeRecord+(dx<0?1:-1));
});
const allFilms = new Option('Todos los videoclips','all');
period.add(allFilms);
document.querySelectorAll('.reel button').forEach((btn,i)=>{
    btn.dataset.title=btn.getAttribute('aria-label').replace(/^Reproducir /,'');
    btn.style.setProperty('--tone',String((i*37)%120-50)+'deg');
});
for(const picture of document.querySelectorAll('.tourcards img')){
    const unavailable=()=>{
        picture.hidden=true;
        const card=picture.closest('.tourcards > div');
        if(card)card.classList.add('no-photo');
    };
    picture.addEventListener('error',unavailable);
    if(picture.complete && !picture.naturalWidth)unavailable();
}
const filmToggle = document.createElement('button');
filmToggle.type='button';
filmToggle.className='films-toggle';
const updateToggle=()=>{
    filmToggle.textContent=period.value==='all'?'Ver solo la última etapa':'Ver los 30 videoclips';
};
filmToggle.onclick=()=>{
    period.selectedIndex=period.value==='all'?0:period.options.length-1;
    showPeriod();
    updateToggle();
    period.scrollIntoView({block:'center'});
};
period.addEventListener('change',updateToggle);
document.querySelectorAll('.watch').forEach(button=>button.addEventListener('click',updateToggle));
updateToggle();
document.querySelector('#videos .source').before(filmToggle);
