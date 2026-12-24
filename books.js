const BOOKS_SRC = 'data/books.json';

function escapeBookHTML(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function getBooks() {
    try {
        const response = await fetch(BOOKS_SRC, { cache: 'no-cache' });
        if (!response.ok) return [];
        const books = await response.json();
        return Array.isArray(books) ? books : [];
    } catch { return []; }
}

function bookEntry(book) {
    const title = escapeBookHTML(book.title);
    const href = String(book.url || '');
    const titleMarkup = href
        ? `<a href="${escapeBookHTML(href)}" target="_blank" rel="noopener noreferrer">${title}</a>`
        : title;
    const note = book.note ? `<p class="book-note">${escapeBookHTML(book.note)}</p>` : '';
    return `<article class="book-entry"><h3>${titleMarkup}</h3><p class="book-author">${escapeBookHTML(book.author)}</p>${note}</article>`;
}

getBooks().then((books) => {
    const list = document.getElementById('bookList');
    if (!books.length) {
        list.innerHTML = '<p class="empty">Nothing on the shelf yet.</p>';
        return;
    }
    list.innerHTML = `<div class="book-list">${books.map(bookEntry).join('')}</div>`;
});
