// Photography. Reads data/photos.json and draws the numbered plates on
// photography.html (#plates), plus the full-size viewer.
//
// To add a photograph: put the file in images/web/ and add an entry to
// data/photos.json. Fields: file, title, caption, place, date, and for the
// plates page a layout: span (1-12 columns), col (start column) and ratio
// (r-wide, r-land, r-port or r-sq: the shape it is cropped to in the grid;
// the full-size view always shows the whole picture).
(function () {
    const plates = document.getElementById('plates');
    if (!plates) return;

    const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const pad = (n) => String(n).padStart(2, '0');

    function plate(p, i, { sized }) {
        const style = sized ? ` style="--span:${p.span || 12};--col:${p.col || 1}"` : '';
        const meta = [p.place, p.date].filter(Boolean).map(esc).join(', ');
        return `
            <figure class="plate"${style}>
                <button class="plate-open ${esc(p.ratio || 'r-land')}" type="button" data-i="${i}" aria-label="Open: ${esc(p.title)}">
                    <img src="${esc(p.file)}" alt="${esc(p.title)}" loading="lazy" decoding="async">
                </button>
                <figcaption>
                    <span class="plate-no">${pad(i + 1)}</span>
                    <span class="plate-title">${esc(p.title)}</span>
                    <span class="plate-meta label">${meta}</span>
                </figcaption>
            </figure>`;
    }

    fetch('data/photos.json')
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => [])
        .then((photos) => {
            document.getElementById('platesEmpty').hidden = photos.length > 0;
            plates.innerHTML = photos.map((p, i) => plate(p, i, { sized: true })).join('');
            wire(photos);
        });

    function wire(photos) {
        const viewer = document.getElementById('viewer');
        if (!viewer || !photos.length) return;

        const img = viewer.querySelector('.viewer-stage img');
        const title = viewer.querySelector('h2');
        const text = viewer.querySelector('.viewer-caption p');
        const count = viewer.querySelector('.viewer-controls .label');
        let index = 0;

        function show(i) {
            index = (i + photos.length) % photos.length;
            const p = photos[index];
            img.src = p.file;
            img.alt = p.title || '';
            title.textContent = p.title || '';
            text.textContent = [p.caption, [p.place, p.date].filter(Boolean).join(', ')].filter(Boolean).join(' ');
            count.textContent = `${pad(index + 1)} / ${pad(photos.length)}`;
        }

        const open = (i) => { show(i); viewer.showModal(); };

        document.addEventListener('click', (e) => {
            const tile = e.target.closest('.plate-open');
            if (tile) return open(Number(tile.dataset.i));
            if (!viewer.open) return;
            if (e.target.closest('[data-close]')) viewer.close();
            else if (e.target.closest('[data-prev]')) show(index - 1);
            else if (e.target.closest('[data-next]')) show(index + 1);
        });

        // Clicking the empty margin around the photograph closes it.
        viewer.addEventListener('click', (e) => {
            if (e.target === viewer || e.target.classList.contains('viewer-stage')) viewer.close();
        });

        viewer.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') show(index - 1);
            else if (e.key === 'ArrowRight') show(index + 1);
        });
    }
})();
