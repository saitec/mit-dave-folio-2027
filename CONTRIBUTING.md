# Changing this site

## Change some words, without installing anything

1. Open `apps/web/content/home.ts` on GitHub. That's the front page. The games and the rest are in `site.ts`
2. Press the pencil
3. Change the words between the quotes. Leave the quotes and commas alone, and leave every line in `said` as it is: Mit wrote those
4. Press **Commit changes**, pick **Create a new branch**, and open the pull request
5. Wait for the green tick, then press **Merge**

It's live a few minutes later.

## The usual way

```bash
git switch -c what-i-am-changing
```

```bash
npm run dev
```

Make the change, look at it in dark and light, on a laptop size and a phone size. Then:

```bash
npm run check
```

Push the branch and open a pull request.

## Common jobs

**A new job for Mit.** Add an entry at the top of `units` in `site.ts`, and change "Now" on the one below. A new job needs a machine: use one that's there until you've made one. Change `role` and the first list in `home.ts` too. Then add its section to `app/play/page.tsx`, its address to `order` in `site.ts`, its page to `old.json` in Mit's own words, and its number to `NUM` in `app/work/page.tsx`. `npm run check` tells you what you forgot.

**A new line in Mit's voice.** Get it from Mit. Don't write it. If it comes from the old pages, copy it exactly: a check looks it up in `old.json`.

**A new icon.** Draw it in `packages/oven/icons.py`: the case first, then one picture for each part that moves. About 200 units across, one colour of plastic, cream and steel inside, one orange thing. Bake a draft and look at it on white and on black. Then add its parts to `PARTS` in `components/Icon.tsx`, and give the part that moves a `data-move` in `app/home.css`. It needs a key for the bottom bar too, at the end of `icons.py`.

**A level in the handheld.** Each level in `games/pocket.ts` has two rows of thirty characters. `g` is how high the ground is, and 0 is a hole. `o` is what stands on it: `b` a bug, `c` a coin, `P` the piece. Holes wider than three can't be jumped, and a bug right after a hole isn't fair. The checks make the machine finish the level alone, so you'll know.

**A new machine.** Draw it in `packages/oven/toys.py`, with a separate picture for each part that moves. Bake a draft and look at it. Write its game in `apps/web/games`, copying `die.ts`, which is the shortest. Add it to `games/index.ts` and `lib/save.ts`, give it a medal icon and a line in `words`, and teach `packages/check/games.mjs` how to win it.

**A fact that lights up.** The facts beside each machine are `facts` in `site.ts`. A game lights one with `io.tell("fact:2")`, and `components/Facts.tsx` listens. Every fact has to be readable before anybody plays.

**A sound.** Every sound has a name in `lib/sounds.ts`. A game plays it with `io.sound("name")`. Keep them short and soft.

## Looking at someone else's change

- Is every fact about Mit true, and does it come from Mit?
- Try the game with only the keyboard, then with a finger
- Look at it in the dark too
- Read the words out loud. If you wouldn't say it, change it

## You see this, do that

| You see | Do this |
|---|---|
| `something.webp is missing. Bake it` | Run the oven for that machine, or put the file back |
| `game claw: can be won: claw got stuck at ...` | The game changed. Play it. If it's fine, fix how `games.mjs` plays it |
| `no longer matches what Mit wrote` | A case study changed. If Mit asked for it, change `old.json`, not the page |
| `it scrolls sideways` | Something is too wide at 360 pixels. Often a long word or a fixed width |
| `Executable doesn't exist` | `npx playwright install chromium` |
| A machine is a plain picture and doesn't move | One of its pictures didn't load. Look for a 404 in the browser |
| It works here and not on GitHub Pages | A path is missing `asset()`. The site lives in a folder there |
