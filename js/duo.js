const period = document.querySelector('#epoca');
const reels = [...document.querySelectorAll('.reel')];
const players = new Map([...document.querySelectorAll(".reel figure")].map(figure => [figure, figure.querySelector("button")]));
reels.forEach((reel, i) => {
    period.add(new Option(reel.querySelector('h3').textContent, i));
});
function showPeriod() {
    reels.forEach((reel, i) => {
        reel.hidden = i !== period.selectedIndex;
        if (reel.hidden) reel.querySelectorAll("iframe").forEach(frame => frame.replaceWith(players.get(frame.parentElement)));
        reel.querySelector('h3').className = 'visually-hidden';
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
    thumb.src=card.querySelector("img").src.replace(".webp","-mini.webp");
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
    const card=records[activeRecord];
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

const archiveMenu=document.querySelector('.duo-nav details');
document.addEventListener('click',event=>{
    if(!archiveMenu.contains(event.target) || event.target.closest('a')) archiveMenu.open=false;
});
archiveMenu.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
        archiveMenu.open=false;
        archiveMenu.querySelector('summary').focus();
    }
});
