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
