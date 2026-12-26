/**
 * Every word on the front page. Lines marked `said` are Mit's own, copied from mitdave.com as it was in December 2026.
 * Don't write new ones for Mit. Facts come from the same place. The case studies are in old.json, word for word.
 */
export const site = {
  name: "Mit Dave", url: "https://mitdave.com", title: "Mit Dave",
  description: "Mit Dave builds intelligent systems that feel natural to use. Nine years of AI, XR and human-centered design, as ten small machines you can play.",
  email: "mitdave95@gmail.com", linkedin: "https://www.linkedin.com/in/mitdave95/", calendar: "https://calendly.com/mitdave95/30min",
};

export const words = { next: "Next flat",
  header: { nav: "Site", work: "Work", about: "About", hello: "Say hi", dark: "Light mode", sound: "Sound" },
  hud: { label: "The ten machines", open: "Show all ten machines", won: "medal won", none: "no medal yet", again: "Start over", stop: "Stop the beat" },
  code: "That code still works. The seventh cartridge is open.",
  names: { pocket: "Pocket", pinball: "Pinball", claw: "Claw", visor: "Visor", room: "Room", specs: "Specs", range: "Range", beat: "Beat", arm: "Arm", die: "Die" },
  medals: { pocket: "Medal for nine years in one go", pinball: "Medal for hitting all five", claw: "Medal for exactly right", visor: "Medal for beating the coach", room: "Medal for fitting it all in", specs: "Medal for listening", range: "Medal for good aim", beat: "Medal for two whole bars", arm: "Medal for spelling Mit", die: "Medal for hearing it all" },
};

export const hero = {
  title: "I build intelligent systems that feel natural to use.",
  lede: "Mit is a Staff AI Engineer at Sentient. Before that: AR, VR, shopping, glasses and a lot of games. So this site is ten machines, and all of them work.",
  label: "A see-through handheld console with a small game about Mit's career. Left and right to walk, space to jump.",
  hint: "Six levels, one for each place Mit has worked or studied. Press the green button.",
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
    unit: " points", title: "Lose a ball and the table gets better.", how: "Hold to pull the plunger, let go to shoot. Left and right work the flippers. Every ball you lose, the table fixes one thing about itself.",
    said: "The real challenge in self-evolving AI systems is not theatrics. It is disciplined iteration.",
    facts: [["Sentient Chat", "11M", "users, until Mit's team chose to end it in December 2025. Its search outperformed Perplexity and ChatGPT on FRAMES"], ["ROMA", "NeurIPS", "featured there in 2025"], ["EvoSkills", "Evolves", "agents that keep improving their own skills"], ["Arena", "1605", "participants in Cohort 0"], ["Eldros", "30%", "better requirement adherence for a leading bank in India"]],
    label: "A pinball table. Hold space to pull the plunger. Left and right arrows are the flippers.", hint: "Hit all five bumpers, and let the table learn something. That's the medal." },
  { name: "claw", place: "ShopOS", when: "2024", role: "Founding engineer", w: 680, h: 760, slug: "shopos", more: "Read about ShopOS",
    title: "Close doesn't count here.", how: "The order is on the wall. Five things look alike and one matches. Grab it by the middle, or it slips.",
    said: "For commerce use cases, \u201calmost right\u201d is wrong.",
    facts: [["Built", "Image, video and workflow pipelines, from zero", ""], ["For", "Shein, Reliance, Myntra, Ajio, BabyShop, Campus Sutra, Celio", ""], ["Now", "Still advises on product and hiring", ""], ["Then", "$20M", "seed round for the company"]],
    label: "A claw machine. Left and right arrows move the claw, space drops it.", hint: "Order 1 of 3: one red shoe." },
  { name: "visor", place: "DePaul University", when: "2021 to 2024", role: "Master's in HCI", w: 800, h: 400, slug: "depaul", more: "Read about the VR coach",
    title: "Are you faster than the coach?", how: "Mit's VR coach listened to a student, thought, and answered in under 1.2 seconds. Press, wait for the green, press again.",
    said: "HCI is not a cosmetic layer on top of intelligence. It is part of what makes intelligence usable.",
    facts: [["The loop", "4 steps", "speech, text, LLM, then voice and face"], ["Helped most", "Non-native", "English speakers"], ["Answered in", "Under 1.2 s", "all four steps"], ["People improved", "About 25%", ""]],
    label: "A headset that tests your reaction time. Press space, wait for the green light, press space again.", unit: " ms", hint: "Three in a row, under 400 ms on average, gets the medal. It may try to trick you." },
  { name: "room", place: "Scapic and Flipkart", when: "2018 to 2021", role: "Founding engineer, then led 8", w: 760, h: 860, slug: "flipkart", more: "Read about Scapic and Flipkart",
    title: "Will the sofa fit?", unit: " seconds", how: "Mit put 3D furniture and fridges in people's homes before they paid for the real ones. Drag all five in. There's no spare floor.",
    said: "New interfaces do not win because they are novel. They win when they reduce uncertainty.",
    facts: [["3D designers", "About 200", "in the pipeline"], ["Returns", "10%", "fewer"], ["Engagement", "40%", "higher"], ["Airbus", "About 20%", "less Aircraft on Ground time"], ["Sales", "30%", "more"]],
    label: "A room of fifteen squares and five pieces of furniture. Space picks up a piece, arrows move it, space puts it down.", hint: "Fifteen squares, five pieces.", buttons: [["Empty the room", "clear"]] },
  { name: "specs", place: "WearableAI", when: "Side project", role: "Built alone", w: 820, h: 340, slug: "wearableai", more: "Read about WearableAI",
    title: "It talks. You talk back.", how: "WearableAI puts the model you like in your glasses, your phone and your car. Listen to the two lenses, then repeat what they said. After five it starts using both at once.",
    said: "What does AI feel like when it's no longer trapped behind a keyboard or a screen?",
    facts: [["Runs on", "Ray-Ban Meta, iPhone, CarPlay", ""], ["Works with", "ChatGPT, Gemini, Grok, local LLMs", ""], ["Server", "None", ""], ["Try it", "It's on TestFlight", "https://testflight.apple.com/join/2z59tp7x"]],
    label: "A pair of glasses that plays a tune on two lenses. Repeat it with the left and right arrows, and up for both.", unit: " in a row", hint: "Press a lens to start. Five in a row gets the medal." },
];

/** Which bumper lights while you read which chapter about Sentient */
export const chapters: [string, number][] = [["Sentient Chat", 0], ["Phase 3", 1], ["Arena", 3], ["Eldros", 4]];

export const off = {
  title: "After work", 
  range: { title: "Counter-Strike, mostly", text: "Ten targets, less time for each one. The middle counts double, and blue ones are friends. A wasted shot costs you 50. Click, or use keys 1 to 8.", label: "A target range with eight holes. Space starts it, keys 1 to 8 hit the holes.", hint: "Eight out of ten gets the medal, with fewer than five wasted shots." },
  beat: { title: "Something is always playing", text: "EDM, psytrance, hip-hop, techno, classic rock, depending on the day. Press a pad to switch it on and again to make it loud. B is a second bar. Then send it to somebody.", label: "A drum machine, eight steps by three drums. Arrows move, space switches a pad on, loud and off, shift starts and stops. Left of the first pad are A and B, the two bars.", hint: "Press any pad. It starts by itself.", stop: "Off", dial: "What's playing", share: "Copy a link to this beat", shared: "Copied. They'll get your beat." },
  arm: { title: "And a robot arm on the bench", text: "Mit built an animatronic Pit Droid, and is now building a 6-axis arm. This one has two, and shows you its angles. Pick up the letters and put them on the shelf in order.", label: "A robot arm. Arrows move the hand, space grabs and lets go.", hint: "Spell Mit for the medal." },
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

export const hello = { title: "Say hi", text: "The button copies Mit's email address.", label: "A big green button. Press it to copy Mit's email address.", hint: "mitdave95@gmail.com", copied: "Copied. Paste it into an email.", failed: "Your browser wouldn't copy it. It's mitdave95@gmail.com.", links: [["Write an email", "mailto:mitdave95@gmail.com"], ["Book 30 minutes", "https://calendly.com/mitdave95/30min"], ["LinkedIn", "https://www.linkedin.com/in/mitdave95/"]] };
/** The six names come from Mit's own list of what came together at Sentient */
export const apart = {
  title: "It started with taking things apart", text: "At five it was computers. This one comes apart too, into the six things Mit says all came together at Sentient.",
  parts: [["pads", "XR and real-time systems", "the part you touch"], ["wells", "Product building", "holds the buttons where thumbs are"], ["screen", "HCI", "the only part anybody looks at"], ["board", "Evaluation infrastructure", "knows if it works"], ["power", "Zero-to-one experimentation", "nothing starts without it"], ["shell", "Cross-functional leadership", "keeps the rest together"]] as [string, string, string][],
};
export const ending = { title: "Your medals", none: "Not won yet", best: "Best", done: "All ten. There's one more thing.", open: "Put in the seventh cartridge", left: "to go before the seventh cartridge opens" };
export const footer = "No cookies, no trackers. Your medals stay in this browser.";
export const order = ["sentient", "shopos", "depaul", "flipkart", "wearableai"] as const;
