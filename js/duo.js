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
