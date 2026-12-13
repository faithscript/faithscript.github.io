// Lightweight Markdown reader for articles in articles/<slug>/. Keeping the
// source as .mdx makes each article portable without introducing a build step.
const ARTICLES_SRC = 'data/articles.json';

async function getArticles() {
    try {
        const res = await fetch(ARTICLES_SRC, { cache: 'no-cache' });
        if (!res.ok) return [];
        const articles = await res.json();
        return Array.isArray(articles)
            ? articles.sort((a, b) => new Date(b.date) - new Date(a.date))
            : [];
    } catch { return []; }
}

async function getArticle(slug) {
    const articles = await getArticles();
    return articles.find((article) => article.slug === slug) || null;
}

function articleDate(date) {
    return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
    });
}

function articleReadingTime(markdown) {
    const words = markdown.replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
}

function articleEntry(article) {
    const url = article.url || `article.html?slug=${encodeURIComponent(article.slug)}`;
    return `<li><a href="${url}">${escapeArticleHTML(article.title)}</a><time datetime="${article.date}">${articleDate(article.date)}</time></li>`;
}

function escapeArticleHTML(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function inlineMarkdown(text) {
    return escapeArticleHTML(text)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}

function renderArticleMarkdown(markdown, article) {
    const lines = markdown.split('\n');
    const out = [];
    const assetBase = article.file.slice(0, article.file.lastIndexOf('/') + 1);
    let paragraph = [];

    const flush = () => {
        if (paragraph.length) out.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`);
        paragraph = [];
    };

    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i].trim();
        if (!line) { flush(); continue; }

        const fence = line.match(/^```(\w*)$/);
        if (fence) {
            flush();
            const code = [];
            while (++i < lines.length && lines[i].trim() !== '```') code.push(lines[i]);
            out.push(`<pre class="post-pre"><code>${escapeArticleHTML(code.join('\n'))}</code></pre>`);
            continue;
        }
        const image = line.match(/^!\[([^\]]*)\]\((\.\/[^)]+)\)$/);
        if (image) {
            flush();
            out.push(`<figure class="article-figure"><img class="post-image" src="${assetBase}${image[2].slice(2)}" alt="${escapeArticleHTML(image[1])}" loading="lazy"><figcaption>${escapeArticleHTML(image[1])}</figcaption></figure>`);
            continue;
        }
        const h1 = line.match(/^#\s+(.+)$/);
        if (h1) { continue; } // Title comes from the article registry.
        const h2 = line.match(/^##\s+(.+)$/);
        if (h2) { flush(); out.push(`<h2 class="post-h2">${inlineMarkdown(h2[1])}</h2>`); continue; }
        const h3 = line.match(/^###\s+(.+)$/);
        if (h3) { flush(); out.push(`<h3 class="post-h3">${inlineMarkdown(h3[1])}</h3>`); continue; }
        paragraph.push(line);
    }
    flush();
    return out.join('');
}
