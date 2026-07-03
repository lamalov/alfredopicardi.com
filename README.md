# alfredopicardi.com

A living, in-progress space (not a portfolio). The homepage is a breathing grid
of cells; some cells are "doors" that open a piece of work in place.

## Run locally

```sh
python3 -m http.server 4192 --bind 127.0.0.1
```

Open <http://127.0.0.1:4192/>.

## Structure

```
index.html          the grid engine (homepage)
content/works.js    WORKS registry — one entry per piece shown on the grid
works/              one self-contained HTML page per piece
assets/             fonts, data, the static echolot app build
prototypes/         design lineage — earlier grid-engine experiments
```

## Add / remove a piece of work

1. Drop a self-contained page into `works/` (asset paths relative to the site
   root work, e.g. `../assets/...` from inside `works/`).
2. Add an entry to `content/works.js` with `title`, `teaser`, and
   `embed: 'works/your-page.html'`.

Entries without `embed` are placeholders: they open with just title + teaser.
Registry order is importance — earlier entries land on larger cells.
To remove a piece, delete its entry.

## Deploy

Hosted on GitHub Pages from the `main` branch (repo `lamalov/alfredopicardi.com`).
Push to `main` to publish.
