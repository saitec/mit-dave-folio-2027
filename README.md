# Mit Dave

**Hosted version:** <https://saitec.github.io/mit-dave-folio-2027/>

Mit's personal site. A name in thin type, eight see-through things with working parts inside, and eight short chapters in Mit's own words. Behind it are ten small machines you can play.

![The front page: the bag bounces its shirt, the headset turns its lenses, and the handheld comes apart](docs/front.gif)

It's meant to replace [mitdave.com](https://mitdave.com). The case studies are carried over word for word, at the same addresses.

## Start

You need [Node](https://nodejs.org) 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints. Save a file and the page changes by itself.

## What's on it

The front page, top to bottom:

| Part | What's there | What you can do |
|---|---|---|
| The name | Who Mit is, in Mit's words, and six see-through things | Press one. Its part moves, and it takes you to its chapter |
| The handheld | A small platform game about Mit's career | Play it, or put in a cartridge |
| 1. Hello | It started with taking things apart | Slide a bead, and the handheld comes apart |
| 2. Sentient | Systems that get better by themselves | Pinball. Lose a ball and the table improves |
| 3. ShopOS | "Almost right" is wrong | Pack the one that matches the order |
| 4. The coach | Practice for hard conversations | Stop the bead as close to 1.2 seconds as you dare |
| 5. Will it fit | Scapic and Flipkart | Fit five pieces of furniture in a small flat |
| 6. WearableAI | AI in glasses, phone and car | Pick a model, and read what Mit says it's good at |
| 7. Opinions | Six things Mit believes | Throw the die |
| 8. After work | Counter-Strike, music, robots | Drive the robot arm |
| Say hi | Email, calendar, LinkedIn | One big button that copies the address |

Once the handheld has scrolled away, eight coloured keys come up along the bottom. A small grey Model 3 drives to the one you're reading.

| Light | Dark |
|---|---|
| ![The top of the front page on white](docs/screens/front-open-laptop-light.jpg) | ![The top of the front page on black](docs/screens/front-open-laptop-dark.jpg) |

### The ten machines

They have a page of their own, [/play/](https://saitec.github.io/mit-dave-folio-2027/play/), and each case study has one beside it.

| Machine | What you do | What it's about |
|---|---|---|
| Pocket | Run and jump through six levels, or put in a cartridge and start at one | Surat, New Delhi, Scapic, DePaul, ShopOS, Sentient |
| Pinball | Hit five bumpers, and lose a ball so the table can improve itself | Self-evolving AI at Sentient |
| Claw | Match three orders exactly. A sloppy grab slips | ShopOS, where "almost right" is wrong |
| Visor | Press on green three times, under 400 milliseconds on average. Then be the coach: four presses against its 1,200 | The VR coach at DePaul |
| Room | Fit five pieces of furniture on fifteen squares, in three different flats | 3D and AR shopping at Scapic and Flipkart |
| Specs | Listen to two lenses, then repeat it. With the medal you get today's tune, the same for everybody, and some of it backwards | WearableAI |
| Range | Hit eight targets out of ten without wasting five shots. Leave the blue ones. Every good round makes the next one quicker | Counter-Strike |
| Arm | Pick up three letters and spell Mit. Then Tim, then Mit, against a clock that gets shorter | The robot arm on Mit's bench |
| Beat | Build a drum loop of one or two bars, and send it to somebody as a link. The big dial has four kinds of music, and remembers yours | The music that's always on |
| Die | Throw it until all six sides came up, or call a side first | Six things Mit believes |

Playing also lights up the facts beside a machine. You can read them all without playing.

Finish a game and a medal flies out of the machine into the strip along the bottom. The Model 3 drives along that strip as you scroll, and you can drag it to get anywhere. On the long pages the machine at the top comes along beside the text, and follows what you're reading: pinball lights a bumper, the room gets one more piece with every chapter, the claw fills an order. The big numbers there come out of Mit's own text. On a phone a bar at the top does that job, and opens the list of chapters. Medals and best scores stay in your own browser.

Win all ten and a seventh cartridge opens in the handheld. There's an older way in too, and people who had a console in the eighties will find it.

See every stop in [the tour](docs/tour.md).

## Where things are

```
apps/web/            the site
  content/           the words
  app/               the pages, and one file of styles
  components/        the icons, the chapters, the machines, the header
  games/             one file for each game
  lib/               sounds, medals, dark and light
  public/toys/       the baked pictures
packages/oven/       makes the pictures, with Blender
packages/check/      a browser that tries everything
docs/                screenshots, the tour, font licences
.github/workflows/   checks every push, then puts it live
```

## I want to change

| This | Go here |
|---|---|
| Words on the front page | `apps/web/content/home.ts`. The lines in `said` are Mit's own |
| Words on the page with the games | `apps/web/content/site.ts`. What a machine says while you play is in its own file in `apps/web/games`, and a few small labels are in `components/Facts.tsx` |
| A case study or the About page | `apps/web/content/old.json`. These are Mit's own words, so ask first |
| The email, LinkedIn or calendar link | `site` and `hello`, both in `site.ts` |
| A big number on a long page, and the words under it | `big` in `site.ts`. Both have to be in that chapter already |
| The big picture on a long page | `moments` in `site.ts` |
| Which words are loud | Put stars around them in `site.ts`, like `*this*` |
| The six opinions | `beliefs` in `site.ts` |
| The order of the chapters | `chapters` in `home.ts`. The keys along the bottom follow |
| The order of the jobs elsewhere | The sections in `app/play/page.tsx`, `units` for the Work page, and `order` for the "next" links. The last two are in `site.ts` |
| Colours, sizes, spacing | `apps/web/app/globals.css`, and `app/home.css` for the front page |
| How an icon moves | `PARTS` in `components/Icon.tsx`, and `data-move` in `app/home.css` |
| How an icon looks | `packages/oven/icons.py`, then bake it again |
| How a game plays | Its file in `apps/web/games` |
| A level in the handheld | `ZONES` at the top of `games/pocket.ts` |
| A sound | `apps/web/lib/sounds.ts` |
| How a machine looks | `packages/oven/toys.py`, then bake it again |

## Before you push

```bash
npm run check
```

This checks the code, builds the site, then opens it in a real browser and plays all ten games until each hands over its medal, and presses every icon and key on the front page. It takes a minute or two and ends with "All good." or one plain sentence about what's wrong.

If you don't have a browser for it yet:

```bash
npm install --no-save playwright && npx playwright install chromium
```

If something looks different on purpose, take the pictures again and look at them:

```bash
npm run screens
```

The moving picture at the top of this page is made in two steps. The second one needs the oven, see below:

```bash
node packages/check/film.mjs
```

```bash
oven/bin/python packages/oven/film.py
```

## How it goes live

Push to `main`. GitHub runs the same checks. If they pass, it puts the site live and opens the live page to make sure. It takes a few minutes. If they fail, the old site stays where it is.

**The first time only:** in the repository, go to **Settings, Pages**, and set **Source** to **GitHub Actions**. Then open **Actions**, pick the last run and press **Re-run all jobs**.

**Moving mitdave.com here.** Do this when Mit is happy with it:

1. Add a file `apps/web/public/CNAME` with one line in it: `mitdave.com`
2. In **Settings, Pages**, type `mitdave.com` as the custom domain
3. Where the domain is managed, point it at GitHub Pages. GitHub shows the records to copy
4. When the page answers, tick **Enforce HTTPS**

The old addresses all still work, so nobody's links break.

## Undo

Open the commit on GitHub and press **Revert**. That makes a new commit which puts everything back, and the site follows a few minutes later.

## How the machines work

A machine isn't a video or a 3D model running in your browser. It's a small pile of pictures.

Blender draws each part twice, once on white and once on black. The difference shows how much you can see through it. So every picture has real transparency, coloured shadow included, and sits right on a light page or a black one. A third picture holds only the lamps, for the night.

The page puts the parts on one canvas. A game file says where each part goes, with springs, gravity and bumps. When nothing moves, nothing is drawn.

To make a machine again, set up the oven once:

```bash
uv venv oven && uv pip install --python oven/bin/python bpy==5.3.1 shapely pillow scipy scikit-image svgpathtools fonttools brotli
```

Take a quick look first. This goes to `packages/oven/out` and doesn't touch the site:

```bash
oven/bin/python packages/oven/bake.py --draft claw
```

Then the real one. Icons are called `icon-bag`, `icon-loop` and so on:

```bash
oven/bin/python packages/oven/bake.py claw
```

And the plain picture, for slow lines and for people without JavaScript:

```bash
oven/bin/python packages/oven/stills.py
```

Baking everything takes a couple of hours on a small computer. It skips whatever is already there.

## What the checks look after

- Every game can be won, with a keyboard or a mouse
- The handheld can finish its own six levels without missing a piece
- No page has errors, scrolls sideways on a small phone, or has tiny text
- Every link inside the site goes somewhere
- Mit's case studies still say exactly what Mit wrote, and every quote on the front page comes from them
- Every icon on the front page moves when you press it, and every key goes to its chapter
- It starts light, whatever the computer is set to. Dark lasts for one visit
- Ten medals open the seventh cartridge, and two don't
- Scrolling past a machine with a finger never starts it
- Look away and it lets go of every key
- Every big number on a long page is in that chapter's own words
- Winning never pushes a machine out from under your finger
- Every flat in Room has an answer, and Visor's second round can be finished
- A beat sent as a link arrives as the same beat
- No machine shows another machine's picture
- No sound and no medal unless you did something
- Nothing moves for people who ask for less motion
- A page nobody touches does no work
- The words and pictures are there without JavaScript
- The first screen stays light to load

## Who can use it

Every machine works with a keyboard. Press Tab to reach it. Then use the arrows, space, and sometimes shift or a number. The line of text beside each machine says what just happened, and screen readers hear it too.

On a phone the handheld and the drum machine stand upright, so the buttons are as big as a finger. You can scroll past any machine with a finger. The page only holds still once you've picked something up.

## For agents

Read [AGENTS.md](AGENTS.md). It's short, and it has the rules that aren't obvious from the code.

## Keep in mind

- **It's about a real person.** Don't make up numbers, quotes, dates or employers. The facts come from Mit's old site
- **Lines in "I" are Mit's own.** The site talks about Mit, it doesn't talk for Mit
- **It always starts light.** Dark is a switch, and only for that visit
- **One typeface, thin and in small letters.** Hairlines between things, and no boxes
- **Orange is for what you press, blue is for what answers.** The rest of the colour comes from the plastic
- **No trackers and no cookies.** There's nothing to agree to, so there's no banner
- **No logos and no game characters.** Everything here was made for this site

## Once a month

- Press every link in the last section. Calendars and profiles move
- Check that "now" is still true in `home.ts`, and at the top of `units` in `site.ts`
- Run `npm outdated`, update, then run the checks

## What's still not perfect

- Mit still has to read the front page and say yes to it
- There's no photo of Mit, because the only one on the old site is tiny
- It has been tried on phone sizes in a browser, not on real phones
- The drum machine keeps time well enough to nod to, not to record with
- Beating the VR coach only means you pressed a button. The coach did four things in that time, and the page says so

## Thanks

The fonts, the sounds and the start of the oven belong to other people. They're all in [THIRD-PARTY.md](THIRD-PARTY.md).
