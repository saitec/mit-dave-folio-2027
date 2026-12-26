# For agents

A static Next.js site about a real person: ten playable machines and five case studies. No server, no keys, no database.

## Commands

- `npm install`, `npm run dev`
- `npm run check`: types, build, then a browser plays every game. Run it before you say you're done
- `node packages/check/run.mjs claw`: only the checks with that word in their name, on the last build
- `npm run screens`: retakes `docs/`, the share picture and the icon. Look at them

## Where things are

- Front page words: `apps/web/content/site.ts`. Mit's own pages: `content/old.json`, word for word
- `components/Machine.tsx` loads a machine's pictures, runs its game, and passes on pointer, keys and theme. `games/*.ts` is one game each. `games/kit.ts` says what a game is
- Games talk to the page with `io.tell("fact:1")`. `useTell` in `Machine.tsx` listens, `ask(name, what)` talks back. `components/Facts.tsx` is the facts beside each machine
- `games/fx.ts` is sparks, rings, shake and the short freeze. Use it through `io`
- `lib/toys.json` holds sizes and positions. The oven writes it, never you
- Looks: `packages/oven/toys.py`. Units are page pixels, (0, 0) is the middle, y goes up. The games use the same units

## Never

- Invent anything about Mit: numbers, dates, quotes, employers. Lines in "I" have to be Mit's own
- Edit `old.json` unless Mit asked
- Use company logos, real product designs or characters from other games
- Add a tracker, a cookie, a form or a package without asking
- Force-push `main`, or weaken a check to make it pass

## The look

- Precise little hardware: see-through coloured plastic, cream and steel parts, green for the thing you press, coloured shadows, something real inside. No empty boxes and no flat drawings
- Near black with small dots, green for what you press, a little blue for what answers. No gradients and no coloured sections. Every visit starts dark, whatever the computer prefers. Light lasts one visit
- Headings are Tektur, reading is Chakra Petch, scores and the email are Jersey 10. Never a pixel font whose 5 looks like an 8: the email has a 5 in it
- Each section has its own layout and its own kind of facts. Don't make two the same
- Short, spoken, a bit dry. No long dashes, no hype, no all-capital labels. The dots on the little screens are the exception

## Tricky parts

- Every file path goes through `asset()` and links through `BASE`. The site lives in a folder on GitHub Pages
- A machine shows itself off once. Until somebody touches it `w.mine` is false: no sound, no medal. Don't call `play()` in a game, use `io.sound`
- Every fact can be read before anybody plays. Playing only lights it up
- An `ask` that starts with `look` or `auto` doesn't count as touching
- An `ask` to a machine that isn't loaded yet waits for it
- The room's three flats are in `FLATS` in `room.ts`. Each has exactly one answer, and the checks know them. A new one needs both
- `keeps()` is for a machine that goes on off screen. Only the drum machine does
- `step` returns false when nothing moves, and the drawing stops. A check counts
- A finger waits to see if it's a scroll before the game hears of it. `quick` in a game says where it shouldn't wait (a flipper, a trigger)
- The arm has two sizes, wide with a bench and tall for phones. `io.wide` says which, and everything moves by `OX`
- `Dock.tsx` carries the machine along on the long pages from 1320 px. `ask(name, "look:…")` is how the chapters point at it
- `down` returns true only when something was picked up. That's what stops a finger from scrolling
- `p()` is what the checks read. Change it and you change `packages/check/games.mjs`
- `data-fast` on a machine makes its game run faster. Only the checks use it
- The handheld has two bodies, `body` and `tall` (phones, 640 px and under), with positions for each in `info`
- Baked pictures have room round them for shadow and light. That's why `size` is bigger than the machine
- A lamp is a separate `-glow` picture, added on top. `light` above 1 draws it twice
- See-through colours multiply: orange plastic over teal goes brown. Use solid parts (`cream()`, `hot()`) on top of coloured plastic
- After baking, run `stills.py`, or the plain pictures go stale

## Done means

`npm run check` ends with "All good.", you've looked at the change at 390 and 1440 pixels in both themes, and the README is still true.
