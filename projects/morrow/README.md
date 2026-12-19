# Morrow Coffee & Kitchen

[Visit the live site](https://morrow-coffee.aryatholiya12345.chatgpt.site/) · [Browse the portfolio](../../README.md)

Morrow is a fictional neighbourhood café in Bandra, Mumbai. This concept explores how a visitor can get a feel for a place, check the menu and find opening hours on the same page.

## Design decisions

- **Identity.** The rising sun in the wordmark and the smiling cup carry the morning theme from the first screen to the footer. A portrait photograph keeps both cups in frame on phones.
- **Navigation.** The transparent header becomes a compact set of links as the visitor scrolls. Menu and visit links let people skip the photographic story.
- **Menu.** Prices stay visible as the photo stack changes. Each dish opens in a native dialog with a larger image and ingredient notes. It works with touch, a pointer or the keyboard.
- **Gallery.** Vertical scrolling moves across the morning, lunch and evening scenes. The three time controls jump to individual photographs. Reduced motion and short screens use a vertical gallery.
- **Sound.** The optional instrumental loop is synthesised in the browser. It starts only when requested.

The hours, food descriptions and prices are illustrative. The map opens the Carter Road neighbourhood. There is no booking or ordering service.

## Run locally

From this directory, run `python -m http.server 8000 --bind 127.0.0.1`, then open [localhost](http://127.0.0.1:8000/). No build or package installation is required.

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Structure, menu items, SVG lettering and cup emblem |
| [style.css](style.css) | Responsive layouts, typography and motion preferences |
| [app.js](app.js) | Menu, gallery, navigation and Mumbai clock |
| [music.js](music.js) | Original Web Audio arrangement |
| [assets](assets/) | Optimised WebP imagery, fonts and licences |

The café imagery was generated with OpenAI image generation. The wordmark uses custom spacing and outlines from Fraunces. [Fraunces](assets/fraunces-OFL.txt) and [DM Sans](assets/dm-sans-OFL.txt) are self-hosted under the SIL Open Font License.
