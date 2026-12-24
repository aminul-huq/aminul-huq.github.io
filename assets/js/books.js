/* Render books.json safely as text; no framework or build step required. */
(() => {
  'use strict';
  const dialog = document.getElementById('book-dialog');
  const status = document.getElementById('books-status');
  const reviewGrid = document.getElementById('review-grid');
  const readingGrid = document.getElementById('reading-grid');
  let opener = null;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Local override first, Open Library ISBN cover second, typographic fallback last.
  function makeCover(book) {
    const frame = element('div', 'book-cover');
    const placeholder = element('div', 'cover-placeholder', book.title);
    placeholder.append(element('span', '', book.author || ''));
    frame.append(placeholder);
    const candidates = [];
    if (typeof book.cover === 'string' && book.cover.trim()) candidates.push(book.cover.trim());
    const isbn = String(book.isbn || '').replace(/[\s-]/g, '');
    if (/^(\d{13}|\d{9}[\dXx])$/.test(isbn)) {
      candidates.push(`https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`);
    }
    const image = element('img');
    image.alt = `Cover of ${book.title}`;
    image.loading = 'eager';
    image.decoding = 'async';
    image.hidden = true;
    let next = 0;
    function tryNext() {
      image.hidden = true;
      if (next < candidates.length) image.src = candidates[next++];
      else image.remove();
    }
    image.addEventListener('load', () => {
      // Some services use a 1px placeholder instead of an error response.
      if (image.naturalWidth <= 2 || image.naturalHeight <= 2) tryNext();
      else image.hidden = false;
    });
    image.addEventListener('error', tryNext);
    if (candidates.length) { frame.append(image); tryNext(); }
    return frame;
  }

  function openBook(book, trigger) {
    opener = trigger;
    const info = element('div');
    const heading = element('h2', '', book.title);
    heading.id = 'dialog-title';
    info.append(heading, element('p', 'book-author', book.author || ''));
    document.getElementById('dialog-header').replaceChildren(makeCover(book), info);
    document.getElementById('dialog-tags').replaceChildren(...(book.tags || []).map(tag => element('span', 'chip', tag)));
    const body = document.getElementById('dialog-review');
    body.replaceChildren(...(book.review || []).map(paragraph => element('p', '', paragraph)));
    if (book.status === 'to_read') body.replaceChildren(element('p', '', 'On my future reading list.'));
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function reviewCard(book) {
    const card = element('article', 'review-card');
    const coverButton = element('button', 'cover-button');
    coverButton.type = 'button';
    coverButton.setAttribute('aria-label', `Read review of ${book.title}`);
    coverButton.append(makeCover(book));
    coverButton.addEventListener('click', () => openBook(book, coverButton));
    const info = element('div', 'review-info');
    const excerpt = book.review.join(' ');
    const short = excerpt.length > 180 ? excerpt.slice(0, 180).replace(/\s+\S*$/, '') + '…' : excerpt;
    const button = element('button', 'btn review-button', 'Read full review');
    button.type = 'button';
    button.setAttribute('aria-label', `Read full review of ${book.title}`);
    button.addEventListener('click', () => openBook(book, button));
    info.append(element('h3', '', book.title), element('p', 'book-author', book.author || ''), element('p', 'review-excerpt', short), button);
    card.append(coverButton, info);
    return card;
  }

  function readingCard(book) {
    const button = element('button', 'reading-card');
    button.type = 'button';
    button.append(makeCover(book), element('span', 'reading-title', book.title), element('span', 'book-author', book.author || ''));
    button.addEventListener('click', () => openBook(book, button));
    return button;
  }

  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => { if (opener) opener.focus(); });

  async function loadBooks() {
    try {
      // The standalone preview includes the same JSON; the actual site reads the editable file.
      const embedded = document.getElementById('preview-books-data');
      let books;
      if (embedded) books = JSON.parse(embedded.textContent);
      else {
        const response = await fetch('assets/data/books.json');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        books = await response.json();
      }
      if (!Array.isArray(books) || books.some(book => !book || typeof book.title !== 'string' || !['reviewed','to_read'].includes(book.status) || !Array.isArray(book.review) || !Array.isArray(book.tags))) throw new Error('Invalid books.json format');
      const reviewed = books.filter(book => book.status === 'reviewed');
      const reading = books.filter(book => book.status === 'to_read');
      reviewGrid.replaceChildren(...reviewed.map(reviewCard));
      readingGrid.replaceChildren(...reading.map(readingCard));
      if (!reviewed.length) reviewGrid.append(element('p', '', 'No reviews yet.'));
      if (!reading.length) readingGrid.append(element('p', '', 'No books on the list yet.'));
      document.getElementById('review-count').textContent = `${reviewed.length} ${reviewed.length === 1 ? 'book' : 'books'}`;
      document.getElementById('reading-count').textContent = `${reading.length} ${reading.length === 1 ? 'book' : 'books'}`;
      status.hidden = true;
    } catch (error) {
      console.error('Unable to load bookshelf:', error);
      status.textContent = 'The book collection could not be loaded. Please try again later.';
    }
  }
  loadBooks();
})();
