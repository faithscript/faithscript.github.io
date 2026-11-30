// Shared header, footer and theme toggle. Every page loads this as the first
// element inside <body>, so the header is in place before anything paints.
//
//   <script src="site.js"></script>              (pages in the site root)
//   <script src="../site.js" data-root="../"></script>   (pages in a subfolder)
//
// Name, links and nav live in SITE below: edit them here, once.
(function () {
    const SITE = {
        name: 'Faith Anyanwu',
        role: 'Software Engineer',
        title: 'Faith Anyanwu',
        email: 'fanyanwu6799@gmail.com',
        github: 'https://github.com/faithscript',
        linkedin: 'https://www.linkedin.com/in/fanyanwu/',
        x: 'https://x.com/byfaith5002',
        nav: [
            { label: 'Projects', href: 'index.html#projects' },
            { label: 'Writing', href: 'writing.html', match: ['writing.html', 'post.html'] },
            { label: 'Experience', href: 'index.html#experience' },
            { label: 'Photography', href: 'photography.html' },
        ],
    };

    const script = document.currentScript;
    const root = (script && script.dataset.root) || '';
    const page = location.pathname.split('/').pop() || 'index.html';

    // Page <title> is just the page name; the site name is added here.
    const own = document.title.trim();
    window.Site = {
        config: SITE,
        setTitle(text) { document.title = text ? `${text} · ${SITE.title}` : SITE.title; },
    };
    window.Site.setTitle(own && own !== SITE.title ? own : '');

    const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
    const MOON = '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/>';

    const links = SITE.nav.map((item) => {
        const current = (item.match || [item.href]).includes(page) && !item.href.includes('#');
        return `<a href="${root}${item.href}"${current ? ' aria-current="page"' : ''}>${item.label}</a>`;
    }).join('');

    const header = `
        <a class="skip" href="#main">Skip to content</a>
        <header class="wrap site-header">
            <a class="wordmark" href="${root}index.html">${SITE.name}</a>
            <nav class="site-nav" aria-label="Main">${links}</nav>
            <button class="theme-toggle" id="themeToggle" type="button">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg>
            </button>
        </header>`;

    const footer = `
        <footer class="site-footer">
            <div class="wrap footer-grid">
                <div>
                    <p class="footer-name">${SITE.name}</p>
                    <p class="footer-role">${SITE.role}</p>
                </div>
                <p class="footer-links">
                    <a href="${SITE.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
                    <a href="${SITE.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                    <a href="${SITE.x}" target="_blank" rel="noopener noreferrer">X</a>
                    <a href="mailto:${SITE.email}">Email</a>
                </p>
                <div class="tally" id="tally">
                    <button class="tally-btn" id="tallyButton" type="button" aria-pressed="false">
                        <span class="tally-line">Make a mark</span>
                        <span class="tally-marks" id="tallyMarks" aria-hidden="true"></span>
                        <span class="tally-count" id="tallyCount">&hellip;</span>
                        <span class="tally-sr"> marks so far</span>
                    </button>
                    <span class="tally-note" id="tallyNote" aria-live="polite"></span>
                </div>
            </div>
        </footer>`;

    script.insertAdjacentHTML('beforebegin', header);

    // Registered here, ahead of the page's own scripts, so the footer exists
    // by the time tally.js looks for its button.
    document.addEventListener('DOMContentLoaded', () => {
        document.body.insertAdjacentHTML('beforeend', footer);
    });

    // Quiet contact line under the home intro: <p data-contact></p>
    document.addEventListener('DOMContentLoaded', () => {
        const slot = document.querySelector('[data-contact]');
        if (!slot) return;
        slot.innerHTML = [
            ['Email', `mailto:${SITE.email}`],
            ['GitHub', SITE.github],
            ['LinkedIn', SITE.linkedin],
            ['X', SITE.x],
        ].map(([label, href]) => `<a href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`).join('');
    });

    const toggle = document.getElementById('themeToggle');
    const html = document.documentElement;

    function paint(theme) {
        toggle.querySelector('svg').innerHTML = theme === 'dark' ? SUN : MOON;
        toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }

    paint(html.getAttribute('data-theme'));
    toggle.addEventListener('click', () => {
        const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch {}
        paint(next);
    });
})();
