book.html is built from the approved mock-up (mock-index.html) by make_book.py:
  python3 make_book.py mock-index.html ../../public/index.html ../../public/book.html pages.json
Whole-book pages: pages.py <outroot=public/book-img/p> pages.json <id8> <pdf> <excluded pages|-> [front cover image]
removed.json lists the pages left out of each whole book (pages about the author), by PDF page number.
