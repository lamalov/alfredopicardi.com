// ---- WORKS registry ---------------------------------------------------------
// Each entry is one "door" cell on the grid homepage, in order of importance —
// the first entries land on the largest cells.
//
// Add a piece:    drop its page into works/ and add an entry with `embed`.
// Remove a piece: delete its entry here.
// Placeholder:    omit `embed` — the cell opens with title + teaser only.
//
// Fields:
//   id      unique slug
//   title   cell label + headline of the opened cell
//   teaser  one line, shown under the title on hover and in the opened cell
//   embed   optional page path relative to the site root, loaded in an iframe
//           when the cell opens (pages live in works/)
const WORKS = [
  { id: 'echolot',
    title: 'Echolot',
    teaser: 'A text-resonance engine — words rendered as pressure waves, not lines.',
    embed: 'works/echolot.html' },

  { id: 'field-notes',
    title: 'Field Notes',
    teaser: 'Loose essays and half-finished thoughts, posted as they are.' },

  { id: 'splat',
    title: 'Splat',
    teaser: 'A Gaussian-splat capture, walked around rather than viewed.' },

  { id: 'now',
    title: 'Now',
    teaser: 'What Alfredo is actually doing this month.' },

  { id: 'index',
    title: 'Index',
    teaser: 'Everything else, listed plainly.' },

  { id: 'about',
    title: 'About',
    teaser: 'Who is behind this, briefly.' },

  { id: 'contact',
    title: 'Contact',
    teaser: 'A way to reach in.' },

  { id: 'loop',
    title: 'Loop',
    teaser: 'A short looping fragment — image, gif, or sound.' },
];
