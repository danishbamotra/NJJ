# It’s Not Just a Joke: frontend

Run: `python3 -m http.server` in this folder, then open http://localhost:8000. No build step.

- `index.html`: page markup
- `css/`: styles and font faces
- `js/main.js`: interactions and 3D scenes; `js/vendor/`: Three.js r128, GSAP 3.12.5, ScrollTrigger
- `assets/fonts/`: Anybody and Instrument Sans (Latin)
- `original/index.html`: untouched approved single file (loads libraries and fonts from CDNs)

There are no image or icon files: the visuals are drawn with code, CSS and emoji.
Campaign drafts are saved in the browser. Accounts and backend are not part of this folder.

## Community pages (platform.html)
Connected to NJJ-Platform through `js/config.js`. Its database is up to date: do NOT run the old 0001-0004 SQL files on it.
Host this folder, then set that `platform.html` address as Site URL and Redirect URL under Supabase Authentication.

## Visual world
world.js and world.css add the explorable map to index.html; fx.js and fx.css add the animated setting to platform.html. No new libraries. original/index.html is the earlier version.

`rooms.js` holds the six interiors you can step into.
