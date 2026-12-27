# For agents

A static Next.js site about a real person: a front page of eight chapters, ten playable machines and five case studies. No server, no keys, no database.

## Commands

- `npm install`, `npm run dev`
- `npm run check`: types, build, then a browser plays every game. Run it before you say you're done
- `node packages/check/run.mjs claw`: only the checks with that word in their name, on the last build
- `npm run screens`: retakes `docs/`, the share picture and the icon. Look at them

## Where things are

- Front page: words in `apps/web/content/home.ts`, styles in `app/home.css`, chapters in `components/Chapter.tsx`, things to try in `components/Figures.tsx`, the bar of keys in `components/Keys.tsx`
- `components/Icon.tsx` puts baked parts in their case and names how each one moves. `lib/turns.ts` lets them play one at a time
- `/play/` is all ten games, with words from `content/site.ts`. Mit's own pages: `content/old.json`, word for word
- `components/Machine.tsx` loads a machine's pictures, runs its game, and passes on pointer, keys and theme. `games/*.ts` is one game each. `games/kit.ts` says what a game is
- Games talk to the page with `io.tell("fact:1")`. `useTell` in `Machine.tsx` listens, `ask(name, what)` talks back. `components/Facts.tsx` is the facts beside each machine
- `games/fx.ts` is sparks, rings, shake and the short freeze. Use it through `io`
- `lib/toys.json` holds sizes and positions. The oven writes it, never you
- Looks: `packages/oven/toys.py` for machines, `icons.py` for icons, keys and rails. Units are page pixels, (0, 0) is the middle, y goes up. The games use the same units

## Never

- Invent anything about Mit: numbers, dates, quotes, employers. Lines in "I" have to be Mit's own
- Edit `old.json` unless Mit asked
- Copy pictures, cursors or icons from other sites, Sai's own included, unless there's a licence for them
- Use company logos, real product designs or characters from other games. The one exception is the car along the bottom: Sai asked for a grey Tesla Model 3 from before 2024. It has no badge, and it stays that way
- Add a tracker, a cookie, a form or a package without asking
- Force-push `main`, or weaken a check to make it pass

## The look

- Precise little hardware: see-through coloured plastic, cream and steel parts, orange for the thing you press, coloured shadows, something real inside. No empty boxes and no flat drawings
- White paper or solid black, hairlines, lots of room. The plastic brings the colour. Orange for what you press, a little blue for what answers. No coloured sections. Every visit starts light, whatever the computer prefers. Dark lasts one visit
- One typeface, Inter Tight. Headings are thin (250) and in small letters, by CSS. Jersey 10 only on the little screens
- On the front page every chapter has the same three columns and its own thing to try. On `/play/` each section has its own layout. Don't make two the same
- Short, spoken, a bit dry. No long dashes, no hype, no all-capital labels. The dots on the little screens are the exception

## Tricky parts

- `said` in `home.ts` is Mit's text and a check looks up every line. Titles, notes and rows never say "I"
- An icon's parts are placed in units from `icons.py`. Move a part there and you move it in `PARTS` too
- CSS can't use `asset()`. Pictures it needs come in as `--pill-…` from `app/layout.tsx`
- `Far` holds pictures back until they are nearly on screen, because `loading="lazy"` starts too early. The first screen has a weight limit in the checks
- `--go` runs from 0 to 1 and overshoots. A part that mustn't leave its case needs room for that
- Only `/play/`, Work, About and the case studies have the road with the medals. The front page has the keys
- Every file path goes through `asset()` and links through `BASE`. The site lives in a folder on GitHub Pages
- A machine shows itself off once. Until somebody touches it `w.mine` is false: no sound, no medal. Don't call `play()` in a game, use `io.sound`
- Text in `site.ts` is quiet with loud facts: `*this*` is loud, `[pinball]` puts a small machine in the line. `components/Rich.tsx` draws it, `stills.py` makes the small pictures
- Long pages: `big` in `site.ts` puts a huge number and a few words on a chapter, and `parts` gives it a piece of the machine. Both are CSS (`data-big`, `data-note`), so Mit's words stay word for word. Both have to be in that chapter's own text, and a check looks
- In a `big` note, what comes before a `|` goes above the number: `under|seconds`
- `moments` in `site.ts` is the one big picture on each long page: baked parts that come together as you scroll. In a browser without scroll timelines they're simply together
- An `ask` that ends in `:stay` is a chapter talking to the machine beside it: the room gets a piece per chapter, the claw an order per third. It stops for good once somebody touches the machine
- Winning mustn't push a machine. `.says` keeps room for the longest line
- Every fact can be read before anybody plays. Playing only lights it up
- An `ask` that starts with `look` or `auto` doesn't count as touching
- An `ask` to a machine that isn't loaded yet waits for it
- The room's three flats are in `FLATS` in `room.ts`. Each has exactly one answer, and the checks know them. A new one needs both
- A game can keep more than one best: `io.best(n, low, slot)`, and `io.tell("slot:1")` says which one the page shows. Room and Visor do
- "That's the medal." is taken out of a line once somebody has the medal. Write it as its own sentence
- Buttons that lie on a machine (the drum dial, the room's key) are children of `Machine`. Their places come from the game's `info`
- A button that moves by itself: click it with `mouse.click` in a check. Playwright's own click scrolls the page while it waits
- `keeps()` is for a machine that goes on off screen. Only the drum machine does
- `step` returns false when nothing moves, and the drawing stops. A check counts
- A finger waits to see if it's a scroll before the game hears of it. `quick` in a game says where it shouldn't wait (a flipper, a trigger)
- The arm has two sizes, wide with a bench and tall for phones. `io.wide` says which, and everything moves by `OX`
- `Dock.tsx` carries the machine along on the long pages from 1180 px. `ask(name, "look:…")` is how the chapters point at it
- `down` returns true only when something was picked up. That's what stops a finger from scrolling
- `p()` is what the checks read. Change it and you change `packages/check/games.mjs`
- `data-fast` on a machine makes its game run faster. Only the checks use it
- The handheld and the drum machine have two bodies, `body` and `tall` (phones, 640 px and under), with positions for each in `info`
- Baked pictures have room round them for shadow and light. That's why `size` is bigger than the machine
- A lamp is a separate `-glow` picture, added on top. `light` above 1 draws it twice
- See-through colours multiply: orange plastic over teal goes brown. Use solid parts (`cream()`, `hot()`) on top of coloured plastic
- After baking, run `stills.py`, or the plain pictures go stale

## Done means

`npm run check` ends with "All good.", you've looked at the change at 390 and 1440 pixels in both themes, and the README is still true.
