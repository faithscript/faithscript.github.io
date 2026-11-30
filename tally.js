// The tally in the footer: "Make a mark" adds one stroke to a shared count.
//
// A static host has no server, so the count lives in Abacus
// (abacus.jasoncameron.dev), a free hosted counter any site can call, with no
// account. KEY below is this site's own counter: it starts at zero, and
// changing it starts over. Strokes are drawn in groups of five (four uprights
// and a slash) up to 25; past that only the number is shown.
function tally() {
    const root = document.getElementById('tally');
    if (!root) return;

    const button = document.getElementById('tallyButton');
    const label = root.querySelector('.tally-line');
    const marks = document.getElementById('tallyMarks');
    const number = document.getElementById('tallyCount');
    const note = document.getElementById('tallyNote');

    const COUNTER = 'https://abacus.jasoncameron.dev';
    // Namespace/key of this site's counter. Keep the random part so it cannot
    // collide with anyone else's. Change it (or its suffix) to reset the count.
    const KEY = 'portfolio-3f9a1c7e/tally';

    const STORAGE_KEY = 'tallied';
    const CACHE_KEY = 'tallyCount';
    const MAX_DRAWN = 25;

    // Abacus runs on Fly, which suspends idle apps, so the first request after
    // a quiet spell can hang. Never let the widget wait on it: show the last
    // count this browser saw, accept clicks at once, and give each request a
    // deadline.
    const TIMEOUT_MS = 6000;

    const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
    const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

    const cached = read(CACHE_KEY);
    let count = cached !== null && Number.isFinite(Number(cached)) ? Number(cached) : null;
    let mine = read(STORAGE_KEY) === '1';
    let inFlight = false;

    function fetchCount(path, attempts = 2) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        return fetch(`${COUNTER}/${path}/${KEY}`, { signal: controller.signal, cache: 'no-store' })
            // A counter nobody has hit yet does not exist, and Abacus answers
            // 404. That is just zero; the first mark creates it.
            .then((res) => {
                if (res.ok) return res.json();
                if (res.status === 404 && path === 'get') return { value: 0 };
                return Promise.reject(res.status);
            })
            .then((data) => {
                if (typeof data.value !== 'number') return Promise.reject('bad payload');
                write(CACHE_KEY, String(data.value));
                return data.value;
            })
            .catch((err) => (attempts > 1 ? fetchCount(path, attempts - 1) : Promise.reject(err)))
            .finally(() => clearTimeout(timer));
    }

    // Draw n strokes. The newest one is flagged so CSS can ink it in.
    function draw(n, fresh) {
        if (n < 1 || n > MAX_DRAWN) { marks.innerHTML = ''; return; }

        const PITCH = 6;     // between uprights
        const GROUP = 28;    // between groups
        const lines = [];
        const groups = Math.floor(n / 5);
        const rest = n % 5;

        for (let g = 0; g < groups; g++) {
            const x = 3 + g * GROUP;
            for (let i = 0; i < 4; i++) lines.push(`<line x1="${x + i * PITCH}" y1="2" x2="${x + i * PITCH}" y2="16"/>`);
            lines.push(`<line x1="${x - 3}" y1="13" x2="${x + 3 * PITCH + 3}" y2="5"/>`);
        }
        for (let i = 0; i < rest; i++) {
            const x = 3 + groups * GROUP + i * PITCH;
            lines.push(`<line x1="${x}" y1="2" x2="${x}" y2="16"/>`);
        }

        const width = groups * GROUP + (rest ? rest * PITCH + 3 : 0) + (groups && !rest ? 0 : 0) + 4;
        if (fresh) lines[lines.length - 1] = lines[lines.length - 1].replace('<line', '<line class="is-new" pathLength="1"');
        marks.innerHTML = `<svg viewBox="0 0 ${Math.max(width, 8)} 18" width="${Math.max(width, 8)}" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${lines.join('')}</svg>`;
    }

    function render(value, fresh = false) {
        number.textContent = value.toLocaleString();
        draw(value, fresh);
    }

    function setMine(value) {
        mine = value;
        root.classList.toggle('is-mine', value);
        label.textContent = value ? 'Marked' : 'Make a mark';
        note.textContent = value ? "you're in the count" : '';
        button.setAttribute('aria-pressed', String(value));
        if (value) write(STORAGE_KEY, '1');
    }

    if (count === null) number.textContent = '…';
    else render(count);
    setMine(mine);

    button.addEventListener('click', () => {
        // A second click is not a second person, so it never touches the server.
        if (mine || inFlight) return;
        inFlight = true;

        if (count !== null) {
            count += 1;
            render(count, true);
        }
        setMine(true);

        fetchCount('hit')
            .then((value) => {
                // The hit itself returns the new total, so a click before the
                // first fetch landed still counts.
                render(value, count === null);
                count = value;
            })
            .catch(() => {
                // The optimistic mark stands for this visit, but it never
                // landed: drop the flag so they can try again next load.
                try { localStorage.removeItem(STORAGE_KEY); } catch {}
            })
            .finally(() => { inFlight = false; });
    });

    fetchCount('get')
        .then((value) => {
            if (inFlight) return;
            count = value;
            render(value);
        })
        .catch(() => {
            // With nothing to show at all, hide the widget rather than
            // advertise a number that never moves.
            if (count === null && !mine) root.hidden = true;
        });
}

// The widget lives in the shared footer, which site.js adds at DOMContentLoaded.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tally);
else tally();
