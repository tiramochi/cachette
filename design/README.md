# The design of Cachette

A stamp book, like the rubber stamps at Japanese stations. Every place has its own stamp: a grey pencil
sketch until you've been there, coloured ink afterwards.

- **This page:** the design the app uses now.
- **[ideas.md](ideas.md):** everything that was drawn, with pictures, colours and fonts, also what wasn't picked.
- **[decisions.md](decisions.md):** what was asked, what was decided and why.
- **`mockups`:** the mockups themselves. **`pictures`:** a picture of each.

## Colours
They live in `docs/style.css` under these names. The app only ever uses the names.

| Name | Colour | Used for |
|---|---|---|
| `album-page` | `#dde6dc` | the background |
| `paper` | `#f7faf6` | cards, the key, grey sketches, the add page, the opening screen |
| `white` | `#ffffff` | text on ink, form fields |
| `print` | `#22303a` | text, dark buttons, black ink |
| `soft-print` | `#5c6e73` | dashed edges, tiny sketches |
| `thin-line` | `#9fb0ae` | lines between rows, the letters of the opening screen |
| `faint-art` | `#8ca09e` | the drawing in a big sketch |
| `indigo-ink` | `#1f3a6e` | titles, main buttons, indigo stamps |
| `seal-red` | `#b3261e` | red stamps, the hidden word, removing, problems |
| `park-green` | `#1e6b4a` | green stamps |
| `night-purple` | `#6a3c86` | purple stamps |

## Letters
| Font | Used for |
|---|---|
| Kaisei Decol, bold | titles, category names, the word on a stamp |
| Zen Maru Gothic, medium and bold | everything else |
| Bricolage Grotesque, extra bold | only the opening screen and the c in the logo |

All three are stored in `docs/fonts`. Nothing is smaller than 12px.

## The stamps
- Drawn in a square of 112. The drawing sits between 26 and 86 across and 18 and 76 down, so the word fits under it.
- **Not been yet:** paper, a dashed grey edge, a thin grey drawing, no word.
- **Been there:** a thick ring, a thin ring, the drawing and a word of up to 4 characters, in one ink, tilted up to 10 degrees.
- **Tiny**, on the first page: a grey sketch, or solid ink with a white drawing.
- The drawings are in `docs/data/drawings.json`. Each place says which drawing, ink, word and tilt it has.

## The logo
A red pencil circle that ends in the point of a map pin, with the c hiding inside: `docs/logo.svg`.

## The opening screen
Ten names of eight letters. Nine are places, one is "cachette", circled in red. The rows slide apart after
about a second, a tap skips it. With moving things switched off on the phone, it only fades.

## How it behaves
- The top of a screen is useful: "Where to next?", the category, or the way back. Never the app's name.
- Going deeper slides in from the right, going back from the left, in 0.18 seconds.
- Every screen fits an iPhone, also with larger text. Only lists scroll.
- One way back on the left, a small house as the way home.
- Buttons are round: indigo for the main thing, an outline for the second, red for removing.
