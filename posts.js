// Shared posts client, used by index.html, writing.html and post.html.
// Posts live in data/posts.json. To publish, add an entry there and redeploy.
// Titles and previews are plain text (escaped when shown). Post bodies may
// contain inline HTML, because only the site owner writes them.
const POSTS_SRC = 'data/posts.json';

// Shown next to posts marked `locked: true`. They stay listed, but cannot be opened.
const LOCK_ICON = '<svg class="lock-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Locked" role="img"><rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>';

// Posts marked `draft: true` never appear in a listing. They open only by
// direct link, which is handy for previewing.
async function getPosts({ includeDrafts = false } = {}) {
    const posts = (await fetchJSON(POSTS_SRC)) || [];
    return posts
        .filter(p => includeDrafts || !p.draft)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
}

// Returns null instead of throwing so a missing file reads as "no posts".
async function fetchJSON(url) {
    try {
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok) return null;
        const data = await res.json();
        return Array.isArray(data) ? data : null;
    } catch {
        return null;
    }
}

async function getPost(id) {
    const posts = await getPosts({ includeDrafts: true });
    return posts.find(p => p.id === id) || null;
}

function escapeHTML(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(date, withYear = false) {
    return new Date(date).toLocaleDateString('en-US', withYear
        ? { month: 'short', day: 'numeric', year: 'numeric' }
        : { month: 'short', day: 'numeric' });
}

// About 220 words a minute, never less than one.
function readingTime(content) {
    const words = content.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
}

// One post as a list entry, for the home page and the archive. Locked posts
// stay listed but cannot be opened.
function postEntry(post, { short = false } = {}) {
    const date = `<div class="entry-meta"><span class="label">${formatDate(post.date, short)}</span></div>`;
    const title = escapeHTML(post.title);
    const preview = post.preview ? `<p>${escapeHTML(post.preview)}</p>` : '';

    if (post.locked) {
        return `<div class="entry is-locked" title="This post is locked">${date}
            <div class="entry-body"><h3>${LOCK_ICON} ${title}</h3>${preview}</div></div>`;
    }
    return `<a class="entry" href="post.html?id=${encodeURIComponent(post.id)}">${date}
        <div class="entry-body"><h3>${title}</h3>${preview}</div></a>`;
}

// Post bodies are one block per line. Supported markup:
//   ## heading, ### subheading, - list item (consecutive lines form one list),
//   > caption (a figure caption under a diagram or image),
//   {{img:URL}}, {{youtube:ID}}, {{shot:text}} (a placeholder for a screenshot
//   still to be added), and ``` fenced blocks, kept verbatim and monospaced,
//   for code and ASCII diagrams. Anything else becomes a paragraph.
function renderPostContent(content) {
    const out = [];
    const lines = content.split('\n');
    let list = null;

    const closeList = () => {
        if (list) { out.push(`<ul class="post-list">${list.join('')}</ul>`); list = null; }
    };

    for (let i = 0; i < lines.length; i++) {
        const raw = lines[i];
        const line = raw.trim();

        const fence = line.match(/^```(\w*)$/);
        if (fence) {
            closeList();
            const block = [];
            while (++i < lines.length && lines[i].trim() !== '```') block.push(lines[i]);
            const kind = fence[1] === 'diagram' ? ' post-diagram' : '';
            out.push(`<pre class="post-pre${kind}"><code>${escapeHTML(block.join('\n'))}</code></pre>`);
            continue;
        }

        if (!line) continue;

        const item = line.match(/^-\s+(.+)$/);
        if (item) {
            (list ||= []).push(`<li>${item[1]}</li>`);
            continue;
        }
        closeList();

        const imgMatch = line.match(/^\{\{img:(.+?)\}\}$/);
        if (imgMatch) {
            out.push(`<img src="${escapeHTML(imgMatch[1])}" alt="" class="post-image" loading="lazy">`);
            continue;
        }
        // `{{youtube:ID}}` or `{{youtube:ID?start=SECONDS}}` becomes a playable embed
        const ytMatch = line.match(/^\{\{youtube:([\w-]{11})(?:\?start=(\d+))?\}\}$/);
        if (ytMatch) {
            const start = ytMatch[2] ? `?start=${ytMatch[2]}` : '';
            out.push(`<div class="post-video"><iframe src="https://www.youtube-nocookie.com/embed/${ytMatch[1]}${start}" title="YouTube video" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`);
            continue;
        }
        const shot = line.match(/^\{\{shot:(.+)\}\}$/);
        if (shot) {
            // Placeholders are a writing aid: shown on a local preview, never live.
            if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
                out.push(`<div class="post-shot"><span class="post-shot-label">screenshot to add</span>${shot[1]}</div>`);
            }
            continue;
        }
        const h3 = line.match(/^###\s+(.+)$/);
        if (h3) { out.push(`<h3 class="post-h3">${h3[1]}</h3>`); continue; }
        // `## text` on its own line becomes a section heading
        const headingMatch = line.match(/^##\s+(.+)$/);
        if (headingMatch) { out.push(`<h2 class="post-h2">${headingMatch[1]}</h2>`); continue; }
        const caption = line.match(/^>\s+(.+)$/);
        if (caption) { out.push(`<p class="post-caption">${caption[1]}</p>`); continue; }

        out.push(`<p>${line}</p>`);
    }
    closeList();
    return out.join('');
}
