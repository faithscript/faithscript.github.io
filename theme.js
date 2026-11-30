// Loaded in <head>, before first paint, so the page never flashes the wrong
// theme. A visitor's saved choice (from the toggle) wins; otherwise dark.
(function () {
    let theme = null;
    try { theme = localStorage.getItem('theme'); } catch {}
    if (theme !== 'light' && theme !== 'dark') theme = 'dark';
    document.documentElement.setAttribute('data-theme', theme);
})();
