let featuredReady=false;
const palette = ["#e7ebea","#f5e3d8","#ede2da","#ebe6ef","#e1ecea","#f7e3dd","#e9dfd8"];
const period = document.querySelector('#epoca');
const reels = [...document.querySelectorAll('.reel')];
const players = new Map([...document.querySelectorAll(".reel figure")].map(figure => [figure, figure.querySelector("button")]));
reels.forEach((reel, i) => {
    period.add(new Option(reel.querySelector('h3').textContent, i));
});
function showPeriod() {
    if(!featuredReady)return;
    const selected=period.value==="featured";
    highlights.hidden=!selected;
    for(const {figure,marker} of picks){
        figure.querySelector("iframe")?.replaceWith(players.get(figure));
        if(selected)selection.append(figure);else marker.after(figure);
    }
    reels.forEach((reel, i) => {
        reel.hidden = selected || (period.value !== "all" && i !== period.selectedIndex);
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
const eras = [...document.querySelectorAll('.era')];
const steps=document.querySelector('.eras');
steps.className='stepper';
steps.innerHTML='<button aria-label="Etapa anterior">←</button><span aria-live="polite"></span><button aria-label="Etapa siguiente">→</button>';
function showEra(i){
    eras.forEach((panel,j)=>panel.hidden=i!==j);
    const art=eras[i].querySelector('img');
    art.src=art.src.replace('-mini.webp','.webp');
    steps.children[1].textContent=eras[i].dataset.era;
    const dots=document.createElement('span');
    dots.className='era-dots';
    dots.setAttribute('aria-hidden','true');
    eras.forEach((_,j)=>dots.append(document.createElement(i===j?'b':'i')));
    steps.children[1].append(dots);
    steps.firstChild.disabled=i===0;
    steps.lastChild.disabled=i===eras.length-1;
    steps.firstChild.onclick=()=>showEra(i-1);
    steps.lastChild.onclick=()=>showEra(i+1);
}
showEra(0);
let start;
const historyPanel=document.querySelector('#historia');
historyPanel.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
historyPanel.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0],dx=end.clientX-start.clientX;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(end.clientY-start.clientY))
        (dx>0?steps.firstChild:steps.lastChild).click();
    start=null;
},{passive:true});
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

// Mover las fichas originales evita descargar los vídeos dos veces.
const highlights=document.createElement('div');
highlights.className='reel featured-films';
const selection=document.createElement('div');
highlights.append(selection);
reels[0].before(highlights);
const picks=[];
for(const [figure,button] of players){
    if(['¡Corre!','Espacio Sideral','Un Besito Más','Accidente'].includes(button.dataset.title)){
        const marker=document.createComment('vídeo destacado');
        figure.before(marker);
        picks.push({figure,marker});
    }
}
period.add(new Option('Selección del club','featured'));
featuredReady=true;
if(!recordParam)period.value='featured';
showPeriod();
