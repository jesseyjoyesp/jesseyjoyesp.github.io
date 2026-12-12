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
    button.onclick = () => selectAlbum(i);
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
selectAlbum(0);
