# Maintaining Books & Reading

## Where to edit

Open `assets/data/books.json` in GitHub or your preferred text editor. The page reads this file automatically. Do not edit `books.html` or JavaScript when adding or removing books. The order of entries determines the order within each shelf.

Each entry is a JSON object. Keep double quotes around keys and string values, commas between entries, and no trailing comma after the last entry. The ISBN is a string (keep leading zeroes). A blank `cover` means use Open Library automatically. If both the local image and ISBN cover are unavailable, a title-and-author placeholder appears.

## Add a book to the reading list

Copy the following object into the array in `assets/data/books.json`, separated from the previous object with a comma. Replace the example values. The ISBN can be left empty until you find the desired edition.

```json
{
  "title": "Book title",
  "author": "Author name",
  "isbn": "",
  "cover": "",
  "status": "to_read",
  "tags": [],
  "review": []
}
```

## Add a new review or move a book from To Be Read

To add a review for an existing entry, change `status` from `to_read` to `reviewed`, then fill in `tags` and `review`. To add a completely new review, copy the whole example below into the array instead. Each review string is a separate paragraph, and the short excerpt is generated automatically. The tags are displayed only in the pop-up. Use `\"` for literal double quotes inside a string and `\n` for a line break inside one paragraph.

```json
{
  "title": "Book title",
  "author": "Author name",
  "isbn": "",
  "cover": "",
  "status": "reviewed",
  "tags": ["Fantasy", "Adventure"],
  "review": [
    "Your first paragraph.",
    "Your second paragraph."
  ]
}
```

## Remove or reorder a book

Delete its complete object (including one adjacent comma if needed). To change the display order, move objects within the JSON array. There is no need to keep reviewed books together in the file; the page separates them by status.

## Hybrid book covers

1. By default leave `cover` empty and supply a valid ISBN-10 or ISBN-13 for the edition you want. The site requests its cover directly from Open Library.
2. For a manual override, place an image you have permission to use in `assets/images/books/`, for example `my-book.jpg`.
3. Set `"cover": "assets/images/books/my-book.jpg"` for that book. The local image takes precedence; if it fails, the ISBN-based cover is tried next. Clear `cover` to restore automatic retrieval.
4. If neither is available, the site shows the title and author instead of a broken image. No API key or backend is required. External covers depend on availability and can vary by edition.

Cover service: https://openlibrary.org/dev/docs/api/covers

## Publish to GitHub Pages

Copy the updated website contents into the root of your existing repository, or merge the modified files listed below if you have made other changes since the source ZIP. Commit and push to the existing Pages publishing branch. For subsequent book updates, edit and commit `assets/data/books.json` (and upload any local cover files). GitHub Pages will serve the updated file after deployment.

New files: `books.html`, `assets/css/books.css`, `assets/js/books.js`, `assets/data/books.json`, `assets/images/books/README.md`, `BOOKS_GUIDE.md`.
Modified existing files: `index.html`, `bio.html`, `contact.html`, `publications.html`, `teaching.html` (only the Books navigation link), and `README.md` (guide link). All other original files are retained.

## Test locally

From the website root, run:

```bash
python -m http.server 8000
```

Open http://localhost:8000/books.html. A local HTTP server is required because the normal page fetches a JSON file; opening the HTML by double-clicking may cause browser restrictions. Stop the server with Ctrl+C. The separate standalone preview is for visual inspection and does not read future edits to books.json.

## Initial metadata notes

All four review bodies and tags come from the supplied Word document, with no invented review dates or ratings. Authors and representative ISBNs were added from book metadata, not necessarily the editions you own. The reading list titles were capitalization-normalized. In particular, `Rage of the Dragon` is the exact title of the Margaret Weis and Tracy Hickman novel; if you meant Evan Winter's `The Rage of Dragons`, use that title, author, and ISBN `9780316489768` instead. `Malice` is interpreted as John Gwynne's fantasy novel, `Magician` as Raymond E. Feist's novel, and `The Mustache` as Emmanuel Carrère's novel. Confirm these are your intended books. No local copyrighted cover files are bundled.
