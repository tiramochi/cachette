# What was decided, and why

A summary of the Claude chat of 2026-12-29 and 2026-12-30, so the chat can be deleted. The prompts
themselves are one line each in [PROMPTS.md](../PROMPTS.md).

## The start
The site was made with ChatGPT and called Places. It looked up every place again on each visit, took 5 to 19
seconds, and showed some in the wrong city: Tokyo Tower in Mie, Kanazawa Station in Yamagata.

**Asked for:** a rewrite by the house rules, a new look, and secrets made safe, on GitHub Pages only, with no
other service to look after.

## Decisions
| Decision | Why |
|---|---|
| Everything is plain files on GitHub Pages | no server to look after |
| The stamp book look | picked from five. Stamps need no photos, and half the places had none |
| Photos and Wikipedia texts are gone | some were wrong, and they were shown without credit |
| Yahoo stays, but is asked live, one place at a time, inside the right city | the owner wanted to keep it. Yahoo forbids saving its answers |
| Claude doesn't read Yahoo's answers | Yahoo forbids giving them to AI. The owner checks them on the add page |
| The Yahoo app ID stays visible | live lookups send it from the visitor's browser. It isn't a password; the limit is 50,000 questions a day |
| Broad places such as Kamakura have a typed address | a shop search can't find a whole town |
| The add page is locked with the repo secret `ADD_PAGE_PASSWORD` | the owner wanted nothing fancier. It hides the page; the GitHub login is what protects the list |
| Saving opens GitHub with the file already filled in | only someone who may change the repo can save, and no key has to be stored |
| Wikidata helps to fill in names | it's free and its facts may be saved. It knows sights and malls, rarely restaurants |
| First the name 巡り, then **Cachette** | French for hiding spot, and every place is one |
| The word search opening and the circled pin logo | picked from six each |
| "Where to next?" at the top instead of the app's name | Apple's guide: the name says nothing about what's on the screen |
| The app follows the phone's language | the old version saved the first language it saw and stuck to it |
| Places can be changed and removed on the add page | mistakes happen. GitHub keeps every old version |
| Tiny stamps instead of circles, grey until you've been | the circles didn't say what they were, and pastel ones looked finished already |

## Still open
See [HANDOVER.md](../HANDOVER.md).
