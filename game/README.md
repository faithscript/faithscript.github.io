# Mini-game slot

Reserved for a custom mini-game. Nothing here is wired into the site yet.

To add one:

1. Put the game in this folder, starting from `index.html` (it will be served at `/game/`).
2. Reuse the site's look: copy the `<head>` and header script from `game/index.html` (it loads
   `../theme.js`, `../styles.css` and `../site.js` with `data-root="../"`), and use the
   `--paper`, `--ink`, `--muted`, `--rule`, `--accent` variables so dark/light themes work.
3. Link to it from the `nav` list at the top of `site.js`, or from the home page.

Keep it dependency-free if you can. If it needs a library, vendor it into `../vendor/` so the
site continues to make no third-party requests.
