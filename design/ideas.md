# All ideas

Everything that was drawn for Cachette on 2026-12-29 and 2026-12-30. **Picked** marks what the app uses.
The files named here are in `mockups`.

## 1. The look of the app
![Five looks](pictures/first-ideas.jpg)

| Look | Idea | Colours | Fonts | File |
|---|---|---|---|---|
| A. Field journal | a brown notebook with an ink map, red pencil and index tabs | kraft cover `#C7A472`, page `#E6D0A6`, sea wash `#B28D5A`, sepia ink `#3A2413`, red pencil `#97231A`, pen blue `#173F66` | Yuji Syuku, Klee One | `Main` |
| **B. Stamp book, picked** | a stamp for each place, inked after a visit | see [README.md](README.md) | Kaisei Decol, Zen Maru Gothic | `Stamps` |
| C. Line map | categories are train lines, a place in two categories is a transfer | lines `#C2410C` `#B4163C` `#5B2A86` `#00558C` `#0F6B4F` `#7A5200` `#3F4B55`, print `#10202E`, ground `#EEF2F5` | M PLUS 1p | `Lines` |
| D. Matchbox labels | every place is an old café matchbox in three inks | counter green `#0E4B4A`, match red `#C42A17`, lamp yellow `#F2B01E`, label paper `#FBEBC4`, midnight `#1D2B53`, print `#0E3B3A` | Dela Gothic One, Zen Kaku Gothic New | `Matchbox` |
| E. Trip booklet | a school trip しおり in one blue ink, places grouped into days out | copy blue `#1E3A8A`, day out pink `#F7C9D4`, place mint `#CDE8DC`, list yellow `#FBE79A`, search blue `#CFE0F7`, white | Yusei Magic, Zen Kurenaido | `Booklet` |

## 2. The screens
![The app screens](pictures/app-screens.jpg)

`Meguri` (the whole app, can be tapped through), `ScreenPage`, `ScreenPlace`, `ScreenJa`.

![Adding a place](pictures/add-page.jpg)

`AddPlace` (all steps), `AddFind`, `AddForm`, `AddMake`.

![Changing and removing a place](pictures/change-and-remove.jpg)

`Manage` (all steps), `ManageEdit`, `ManageRemove`. **Picked.**

## 3. The opening screen
![Six opening screens](pictures/opening-screens.jpg)

| Idea | What happens | File |
|---|---|---|
| A. Keyhole | you fly through the keyhole in a map pin | `SplashKeyhole` |
| B. Shop curtain | a red noren swings apart | `SplashCurtain` |
| C. Hidden dot | the C turns and its dot rolls out | `SplashRing` |
| **D. Word search, picked** | "cachette" hides between place names, the rows slide away | `SplashWords` |
| E. Cat behind the wall | the cat ducks and the wall drops | `SplashCat` |
| F. Torch | you move a light in the dark | `SplashTorch` |

Extra fonts: Yuji Boku (B), Fredoka (E). Each one came with a logo (`Logos`):

![The first logos](pictures/logos-first.jpg)

## 4. The logo for the word search
![Six logos](pictures/logos-word-search.jpg)

1 Nine squares, 2 Pencil C, 3 Found in the dots, 4 One open door, 5 Two rows, **6 Circled pin, picked**. File: `WordLogos`.

## 5. The top of the first page
![Three tops](pictures/top-of-page.jpg)

**A. Where to next?, picked** (`TopNext`), B. Count (`TopCount`), C. Search (`TopFind`).

## 6. The circles on the first page
![Three kinds of circles](pictures/circles.jpg)

**A. Tiny stamps, picked** (`Circles`), but without its pastel colours, B. Sleepy stamps (`CirclesSleepy`), C. Hiding (`CirclesHiding`).

![Four kinds of "not been yet"](pictures/not-been-yet.jpg)

**1. Pencil sketch, picked** (`NotYet`), 2. Tag and tick (`NotYetTag`), 3. Empty slot (`NotYetSlot`), 4. In the clouds (`NotYetCloud`).

## Opening the mockups again
Ask Claude: "open the mockups in the design folder". They need a small local web server, and `support.js`
in the same folder makes them work, taps and movements included. `canvas.json` says how they were laid out.
