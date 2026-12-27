/**
 * Every word on the front page. Lines marked `said` are Mit's own, copied from mitdave.com as it was in December 2026.
 * Don't write new ones for Mit. Facts come from the same place. The case studies are in old.json, word for word.
 * The big line at the top, "Staff AI Engineer" and the line on the Work page come from the front page and Work page of that same old site.
 */
export const site = {
  name: "Mit Dave", url: "https://mitdave.com", title: "Mit Dave",
  description: "Mit Dave builds intelligent systems that feel natural to use. More than nine years of AI, XR and human-centered design, as small see-through machines you can play.",
  email: "mitdave95@gmail.com", linkedin: "https://www.linkedin.com/in/mitdave95/", calendar: "https://calendly.com/mitdave95/30min",
};

export const words = { next: "Next flat",
  header: { nav: "Site", work: "Work", about: "About", hello: "Say hi", dark: "Light mode", sound: "Sound" },
  hud: { label: "The ten machines", open: "Show all ten machines", won: "medal won", none: "no medal yet", again: "Start over", stop: "Stop the beat" },
  code: "That code still works. The seventh cartridge is open.",
  names: { pocket: "Pocket", pinball: "Pinball", claw: "Claw", visor: "Visor", room: "Room", specs: "Specs", range: "Range", beat: "Beat", arm: "Arm", die: "Die" },
  medals: { pocket: "Medal for all six in one go", pinball: "Medal for hitting all five", claw: "Medal for exactly right", visor: "Medal for beating the coach", room: "Medal for fitting it all in", specs: "Medal for listening", range: "Medal for good aim", beat: "Medal for two whole bars", arm: "Medal for spelling Mit", die: "Medal for hearing it all" },
};

export const hero = {
  title: "I build intelligent systems that feel natural to use.", games: "Ten machines",
  lede: "Mit is a *Staff AI Engineer* at *Sentient* [pinball]. Before that: *AR* [room], *VR* [visor] and *shopping* [claw]. On the side: *glasses* [specs] and *a lot of games*. So here are *ten machines*, and all of them work.",
  label: "A see-through handheld console with a small game about Mit's career. Left and right to walk, space to jump.",
  hint: "Six levels, from a student project to now. Press the orange button.",
  keys: [["←", "→"], "walk", ["space"], "jump", ["shift"], "run"] as (string | string[])[],
  rack: "Or put in a cartridge", carts: [["Surat", "2015"], ["New Delhi", "XR"], ["Scapic", "2018"], ["DePaul", "2021"], ["ShopOS", "2024"], ["Sentient", "Now"]] as [string, string][],
  seventh: "Seventh cartridge", locked: "Win all ten medals to open the seventh.", open: "The seventh is open.",
};

export const sheet: [string, string][] = [
  ["Years", "9+"], ["Teams led", "2 to 8 people"], ["Works on", "Agentic AI, XR, human-centered design"], ["Studied", "HCI at DePaul, engineering at Gujarat Technological University"], ["Based in", "Sunnyvale, California"],
];

type Unit = { name: "pinball" | "claw" | "visor" | "room" | "specs"; place: string; when: string; role: string; title: string; how: string; said: string; facts: [string, string, string][]; slug: string; more: string; unit?: string; label: string; hint: string; w: number; h: number; buttons?: [string, string][] };
export const units: Unit[] = [
  { name: "pinball", place: "Sentient", when: "Now", role: "Staff AI Engineer", w: 600, h: 1000, slug: "sentient", more: "Read about Sentient",
    unit: " points", title: "Lose a ball and the table gets better.", how: "Hold to pull the plunger, let go to shoot. Left and right work the flippers. *Every ball you lose, the table fixes one thing about itself.*",
    said: "The real challenge in self-evolving AI systems is not theatrics. It is disciplined iteration.",
    facts: [["Sentient Chat", "11M", "users, until Mit's team chose to end it in December 2025. Its search outperformed Perplexity and ChatGPT on FRAMES"], ["ROMA", "NeurIPS", "featured there in 2025"], ["EvoSkills", "Evolves", "agents that keep improving their own skills"], ["Arena", "1605", "participants in Cohort 0"], ["Eldros", "30%", "better requirement adherence for a leading bank in India"]],
    label: "A pinball table. Hold space to pull the plunger. Left and right arrows are the flippers.", hint: "Hit all five bumpers, and let the table learn something. That's the medal." },
  { name: "claw", place: "ShopOS", when: "2024", role: "Founding engineer", w: 680, h: 760, slug: "shopos", more: "Read about ShopOS",
    title: "Close doesn't count here.", how: "The order is on the wall. *Five things look alike and one matches.* Grab it by the middle, or it slips.",
    said: "For commerce use cases, \u201calmost right\u201d is wrong.",
    facts: [["Built", "Image, video and workflow pipelines, from zero", ""], ["For", "Shein, Reliance, Myntra, Ajio, BabyShop, Campus Sutra, Celio", ""], ["Now", "Still advises on product and hiring", ""], ["Then", "$20M", "seed round for the company"]],
    label: "A claw machine. Left and right arrows move the claw, space drops it.", hint: "Order 1 of 3: one red shoe." },
  { name: "visor", place: "DePaul University", when: "2021 to 2024", role: "Master's in HCI", w: 800, h: 400, slug: "depaul", more: "Read about the VR coach",
    title: "Are you faster than the coach?", how: "Mit's VR coach listened to a student, thought, and answered in *under 1.2 seconds*. Press, wait for the green, press again.",
    said: "HCI is not a cosmetic layer on top of intelligence. It is part of what makes intelligence usable.",
    facts: [["The loop", "4 steps", "speech, text, LLM, then voice and face"], ["Helped most", "Non-native", "English speakers"], ["Answered in", "Under 1.2 s", "all four steps"], ["People improved", "About 25%", ""]],
    label: "A headset that tests your reaction time. Press space, wait for the green light, press space again.", unit: " ms", hint: "Three in a row, under 400 ms on average, gets the medal. It may try to trick you." },
  { name: "room", place: "Scapic and Flipkart", when: "2018 to 2021", role: "Founding engineer, then led 8", w: 760, h: 920, slug: "flipkart", more: "Read about Scapic and Flipkart",
    title: "Will the sofa fit?", unit: " seconds", how: "Mit put *3D furniture and fridges in people's homes* before they paid for the real ones. Drag all five in. There's no spare floor.",
    said: "New interfaces do not win because they are novel. They win when they reduce uncertainty.",
    facts: [["3D designers", "About 200", "in the pipeline"], ["Returns", "10%", "fewer"], ["Engagement", "40%", "higher"], ["Airbus", "About 20%", "less Aircraft on Ground time"], ["Sales", "30%", "more"]],
    label: "A room of fifteen squares and five pieces of furniture. Space picks up a piece, arrows move it, space puts it down.", hint: "Fifteen squares, five pieces.", buttons: [["Empty the room", "clear"]] },
  { name: "specs", place: "WearableAI", when: "Side project", role: "Built alone", w: 820, h: 340, slug: "wearableai", more: "Read about WearableAI",
    title: "It talks. You talk back.", how: "WearableAI puts the model you like in *your glasses, your phone and your car*. Listen to the two lenses, then repeat what they said. After five it starts using both at once.",
    said: "What does AI feel like when it's no longer trapped behind a keyboard or a screen?",
    facts: [["Runs on", "Ray-Ban Meta, iPhone, CarPlay", ""], ["Works with", "ChatGPT, Gemini, Grok, local LLMs", ""], ["Server", "None", ""], ["Try it", "It's on TestFlight", "https://testflight.apple.com/join/2z59tp7x"]],
    label: "A pair of glasses that plays a tune on two lenses. Repeat it with the left and right arrows, and up for both.", unit: " in a row", hint: "Press a lens to start. Five in a row gets the medal." },
];

/** Which bumper lights while you read which chapter about Sentient */
export const chapters: [string, number][] = [["Sentient Chat", 0], ["Phase 3", 1], ["Arena", 3], ["Eldros", 4], ["Outcomes", 5]];

/** Numbers worth a whole line on the long pages, with a few words to say what they count. Words before a | go above the number. All of it is in Mit's own text of that chapter, and a check looks. The last word is the colour */
export const big: Record<string, [string, string, string, string][]> = {
  sentient: [["Phase 2", "11M", "users", "rose"], ["Phase 3", "NeurIPS", "ROMA was later featured at|", "sky"], ["Phase 4.1", "1605", "participants globally", "grape"], ["Phase 4.2", "30%", "improvement in business-requirement adherence", "volt"]],
  shopos: [["The fundraise", "$20M", "seed round", "volt"]],
  flipkart: [["Scapic Labs", "~20%", "reduced Aircraft on Ground (AOG) time by|", "sky"], ["Flipkart", "200", "3D designers", "sky"], ["Outcomes", "40%", "increase in engagement", "volt"]],
  depaul: [["The technical", "1.2", "under|seconds", "volt"], ["Results", "~25%", "improvement in participant outcomes", "sky"]],
  about: [["Scapic", "8", "engineers", "sky"], ["ShopOS", "$20M", "seed round", "volt"], ["Sentient", "1605", "participants", "grape"], ["How I think", "9+", "years of getting things right and wrong", "volt"]],
};
/** The part of the machine that belongs to a chapter. Most chapters have none, and that's fine */
const parts: Record<string, [string, string][]> = {
  sentient: [["Phase 2", "pinball-bump0"], ["Phase 3", "pinball-bump1"], ["Phase 4.1", "pinball-bump3"], ["Phase 4.2", "pinball-bump4"]],
  shopos: [["Before", "claw-shoe-red"], ["Team", "claw-bag-red"], ["Outcomes", "claw-shoe-orange"]], // the chapters where the claw delivers
  flipkart: [["Context", "room-washer"], ["Scapic:", "room-fridge"], ["Scapic Labs", "room-table"], ["The pivot", "room-sofa"], ["Flipkart", "room-shelf"], ["Outcomes", "room-fridge"]], // the piece that goes in there
  depaul: [["The technical", "mini-visor"], ["Results", "visor-moth0"]],
  wearableai: [["The product", "mini-specs"], ["Core", "specs-left"], ["Why CarPlay", "specs-right"]],
  about: [["Scapic", "arm-block-m"], ["Sentient", "arm-block-i"], ["Outside", "arm-block-t"]], // the letter the arm puts down there
};
export const partOf = (slug: string, text: string) => parts[slug]?.find(([q]) => text.startsWith(q))?.[1];
/** One big moment on each long page, just above the chapter it's named after. [part, x, y, where it comes from, how much it turns on the way, how it's turned when it's there, its size]. The middle is (0, 0), y goes up and a turn goes left, like in the games */
type Moment = { before: string; w: number; h: number; put: [string, number, number, [number, number], number?, number?, number?][] };
export const moments: Record<string, Moment> = {
  flipkart: { before: "Outcomes", w: 760, h: 640, put: [["room-body", 0, 0, [0, 0]], ...[-2, -1, 0, 1, 2].map((c): Moment["put"][number] => ["room-wall", c * 96, 169, [0, 0]]), ["room-key", 0, -205, [0, 0]], ["room-washer", 96, -23, [200, -150], 90], ["room-fridge", 192, 25, [110, 130], 40], ["room-table", -144, -71, [-120, -110], -60], ["room-sofa", 96, -71, [110, -140], 30], ["room-shelf", -48, 73, [-110, 150], -30]] },
  sentient: { before: "Outcomes", w: 1000, h: 900, put: [
    ["pinball-body", 0, 0, [0, 0]], ["pinball-bump0", -84, 176, [-260, 120], -200], ["pinball-bump1", 62, 190, [230, 150], 160], ["pinball-bump2", -12, 88, [0, 240], -120],
    ["pinball-bump3", -104, 20, [-250, -120], 200], ["pinball-bump4", 88, 30, [250, -90], -160], ["pinball-flip", -73, -273, [-220, -60], -90, -22], ["pinball-flip", 31, -273, [220, -60], 90, 202],
    ["pinball-ball", -20, -120, [120, 300]], ["pinball-body-glow", 0, 0, [0, 0]], ["pinball-bump0-glow", -84, 176, [0, 0]], ["pinball-bump1-glow", 62, 190, [0, 0]],
    ["pinball-bump2-glow", -12, 88, [0, 0]], ["pinball-bump3-glow", -104, 20, [0, 0]], ["pinball-bump4-glow", 88, 30, [0, 0]]] },
  shopos: { before: "Getting", w: 900, h: 770, put: [
    ["claw-body", 0, 0, [0, 0]], ["claw-shirt-red", -62, -154, [40, 300], 140, -17.1887, 0.72], ["claw-shoe-blue", 4, -132, [-52, 290], -140, 21.7724, 0.72], ["claw-shoe-orange", 40, -166, [64, 280], 140, -6.87549, 0.72],
    ["claw-bag-red", 88, -128, [-76, 270], -140, 24.0642, 0.72], ["claw-shoe-red", 126, -160, [88, 260], 140, -19.4806, 0.72], ["claw-shoe-blue", 170, -136, [-100, 250], -140, 9.16732, 0.72], ["claw-shoe-orange", 206, -170, [112, 240], 140, -24.0642, 0.72],
    ["claw-shoe-blue", -82, -212, [30, 330], 100, 0, 0.84], ["claw-shirt-red", -8, -205, [-30, 330], -100, 0, 0.84], ["claw-shoe-orange", 66, -212, [30, 330], 100, 0, 0.84], ["claw-bag-red", 200, -204, [-30, 330], -100, 0, 0.84],
    ["claw-rope", 20, 173, [0, 60]], ["claw-trolley", 20, 228, [-120, 0]], ["claw-shoe-red", 20, 28, [0, -150], 30, 0, 1.1], ["claw-shut", 20, 98, [0, 90]],
    ["claw-body-glow", 0, 0, [0, 0]], ["claw-shoe-red-glow", 20, 28, [0, 0], 0, 0, 1.1]] },
  depaul: { before: "Results", w: 860, h: 440, put: [["visor-body", 0, -10, [0, -90]], ["visor-flash-glow", 0, -10, [0, 0]], ["visor-moth0", -290, 150, [-80, 40], -120], ["visor-moth1", 300, 130, [60, 60], 120], ["visor-moth0", 0, 176, [260, -40], 200]] },
  wearableai: { before: "Core", w: 900, h: 380, put: [["specs-left", -176, 0, [-110, 30], -40], ["specs-right", 176, 0, [110, 30], 40], ["specs-body", 0, 0, [0, -110]], ["specs-left-glow", -176, 0, [0, 0]], ["specs-right-glow", 176, 0, [0, 0]]] },
  about: { before: "How I think", w: 900, h: 720, put: [
    ["arm-short", 0, -255, [0, 0]], ["arm-base", 0, -140, [0, 160]], ["arm-ledge", 268, 64, [120, 0]], ["arm-block-m", 192, 115, [-40, 200], -220],
    ["arm-block-i", 268, 115, [0, 230], 160], ["arm-block-t", 344, 115, [40, 200], 260], ["arm-fore", -6, 158, [120, 120], -80, 4], ["arm-upper", -54, 48, [-160, 90], 70, 118],
    ["arm-open", 97, 125, [60, 160], 90], ["arm-base-glow", 0, -140, [0, 0]]] },
};

export const off = {
  title: "After work", 
  range: { title: "Counter-\u2060Strike, mostly", text: "*Ten targets, less time for each one.* The middle counts double, and blue ones are friends. A wasted shot costs you 50. Click or tap. Keys 1 to 8 work too.", label: "A target range with eight holes. Space starts it, keys 1 to 8 hit the holes.", hint: "Eight out of ten gets the medal, with fewer than five wasted shots." },
  beat: { title: "Something is always playing", text: "*EDM, psytrance, hip-hop, techno, classic rock*, depending on the day. Press a pad to switch it on and again to make it loud. B is a second bar. Then send it to somebody.", label: "A drum machine, eight steps by three drums. Arrows move, space switches a pad on, loud and off, shift starts and stops. Left of the first pad are A and B, the two bars.", hint: "Press any pad. It starts by itself.", stop: "Yours", dial: "What's playing", share: "Copy a link to this beat", shared: "Copied. They'll get your beat." },
  arm: { title: "And a robot arm on the bench", text: "Mit built an *animatronic Pit Droid*, and is now building a *6-axis arm*. This one has two, and shows you its angles. Pick up the letters and put them on the shelf in order.", label: "A robot arm. Arrows move the hand, space grabs and lets go.", hint: "Spell Mit for the medal." },
};

export const beliefs = {
  title: "Roll for an opinion", label: "A die. Press to roll it. Each side is something Mit believes.", hint: "Six sides, six opinions. Throw it, or press a side below to call it first.", side: "Side",
  said: [
    ["The best systems adapt to how people already work.", "The products that get adopted are rarely the ones that ask users to learn a whole new behavior."],
    ["Reducing uncertainty is often the real product job.", "A system becomes valuable when it helps the user make a better decision, faster and with more confidence."],
    ["Knowing when to stop is a leadership skill.", "Deciding what not to keep building is often harder than deciding what to ship."],
    ["Ship, then explain.", "I'd rather have a working prototype and a messy explanation than a polished strategy deck and no code."],
    ["Upskill the people around you.", "One of the highest-leverage things a technical leader can do is make the people around them more capable, not more dependent."],
    ["AI and XR are not separate categories.", "They are complementary parts of the future of interaction."],
  ],
};

export const hello = { title: "Say hi", text: "The button copies Mit's email address.", label: "A big orange button. Press it to copy Mit's email address.", hint: "mitdave95@gmail.com", copied: "Copied. Paste it into an email.", failed: "Your browser wouldn't copy it. It's mitdave95@gmail.com.", links: [["Write an email", "mailto:mitdave95@gmail.com"], ["Book 30 minutes", "https://calendly.com/mitdave95/30min"], ["LinkedIn", "https://www.linkedin.com/in/mitdave95/"]] };
/** The six names come from Mit's own list of what came together at Sentient */
export const apart = {
  title: "It started with taking things apart", text: "At five it was computers. This one comes apart too, into the six things Mit says all came together at Sentient.",
  parts: [["pads", "XR and real-time systems", "the part you touch"], ["wells", "Product building", "holds the buttons where thumbs are"], ["screen", "HCI", "the only part anybody looks at"], ["board", "Evaluation infrastructure", "knows if it works"], ["power", "Zero-to-one experimentation", "nothing starts without it"], ["shell", "Cross-functional leadership", "keeps the rest together"]] as [string, string, string][],
};
export const ending = { title: "Your medals", none: "Not won yet", best: "Best", done: "All ten. There's one more thing.", open: "Put in the seventh cartridge", left: "to go before the seventh cartridge opens" };
export const footer = "No cookies, no trackers. Your medals stay in this browser.";
export const order = ["sentient", "shopos", "depaul", "flipkart", "wearableai"] as const;
