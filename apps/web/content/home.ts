/**
 * The front page. Everything in `said` is Mit's own, copied from old.json, and a check looks each line up there.
 * Titles, labels and the lines in `rows` are ours. They only repeat facts from Mit's pages, and never say "I".
 */
export type Row = [what: string, value?: string];
export type Name = "hello" | "sentient" | "shopos" | "depaul" | "flipkart" | "wearableai" | "opinions" | "after";
export type Chapter = { id: Name; title: string; note: string; said: string[]; more?: [label: string, path: string]; figure: string; hint?: string; rows: Row[]; total?: Row };

export const intro = {
  title: "Mit Dave", role: "Staff AI Engineer at Sentient",
  said: [
    "I'm an engineering leader working at the intersection of AI, spatial computing, and human-centered design.",
    "Over the last 9+ years, I've led teams from 2 to 8, taken a startup through acquisition, been a founding engineer at a company that raised a $20M seed round, and now manage a team building self-evolving AI systems at Sentient.",
    "I like building systems that make new kinds of interaction feel useful, usable, and real.",
  ],
  city: "Sunnyvale, California", grid: "Six things Mit worked on",
  things: [["loop", "sentient", "it fixes itself"], ["bag", "shopos", "exactly this shirt"], ["visor", "depaul", "the coach"], ["chair", "flipkart", "will it fit"], ["specs", "wearableai", "glasses that talk"], ["pad", "after", "after work"]] as [string, Name, string][],
};

export const chapters: Chapter[] = [
  { id: "hello", title: "hello", note: "It started with taking things apart",
    said: ["I've been fascinated with computers since I was five. It started with games - Dave, Prince of Persia, Contra - and quickly turned into taking things apart, putting them back together, building PCs from components, and figuring out how systems fit together.", "By the time I finished high school, I knew I wanted to work with computers. At first, I thought that meant games.", "What actually happened was broader and more interesting: I kept getting pulled toward new interaction models."],
    more: ["The longer version", "/about/"], figure: "Pull it apart", hint: "Slide it along the rail",
    rows: [["Surat as a smart city, in AR", "2015"], ["New Delhi, XR before it was obvious", ""], ["Scapic, founding engineer", "2018"], ["Flipkart, led a team of 8", ""], ["DePaul, Master's in HCI", "2021"], ["ShopOS, founding engineer", "2024"]], total: ["Sentient, Staff AI Engineer", "now"] },
  { id: "sentient", title: "sentient", note: "Systems that get better by themselves",
    said: ["Sentient Chat served 11M users.", "So in December 2025, we made the call to sunset it. It was a hard decision, but the right one.", "The important idea was simple: instead of retraining the model, the system could observe where it failed, write new skills, update existing skills, and improve how it approached future tasks."],
    more: ["Read about Sentient", "/work/sentient/"], figure: "Lose a ball and the table gets better",
    rows: [["Users on Sentient Chat", "11M"], ["ROMA, featured in 2025", "NeurIPS"], ["People in Arena's Cohort 0", "1605"]], total: ["Better requirement adherence, for a bank in India", "30%"] },
  { id: "shopos", title: "shopos", note: "Pictures and videos for shops, made by AI",
    said: ["For commerce use cases, \"almost right\" is wrong.", "The technical problem was not just generation. It was reliability.", "That was a major lesson for me: in production, the hard part of GenAI is not usually the generation model itself. It is the orchestration around it."],
    more: ["Read about ShopOS", "/work/shopos/"], figure: "Pack the right one",
    rows: [["Is the colour accurate?"], ["Does the material look right?"], ["Are the proportions still the same?"], ["Does it match the rest of the catalog?"]], total: ["Seed round for the company", "$20M"] },
  { id: "depaul", title: "the coach", note: "Practice for hard conversations, in VR",
    said: ["One phrase from Dr Peter Hastings stuck with me: I am not the user. The user is not me.", "We got end-to-end latency down to under 1.2 seconds.", "If the loop feels delayed, the experience stops feeling conversational and starts feeling like software."],
    more: ["Read about the coach", "/work/depaul/"], figure: "Get as close to 1.2 seconds as you dare",
    rows: [["It hears you", "speech"], ["Writes it down", "text"], ["Thinks", "LLM"], ["Answers, with a face", "audio"]], total: ["Better outcomes for the people who used it", "~25%"] },
  { id: "flipkart", title: "will it fit", note: "Scapic, then Flipkart",
    said: ["The real questions are usually spatial and experiential:", "How does this look in my space? Does it fit? Is this the right variant? Can I trust what I'm seeing?", "This is where I learned that new interfaces do not win because they are novel. They win when they reduce uncertainty."],
    more: ["Read about Scapic and Flipkart", "/work/flipkart/"], figure: "Five things, no spare floor",
    rows: [["More engagement", "40%"], ["More sales", "30%"], ["Fewer returns", "10%"], ["3D designers in the pipeline", "about 200"]], total: ["Less Aircraft on Ground time for Airbus", "~20%"] },
  { id: "wearableai", title: "wearableai", note: "The AI you like, in glasses, phone and car",
    said: ["WearableAI is a side project I built by myself to explore a question I keep coming back to: What does AI feel like when it's no longer trapped behind a keyboard or a screen?", "I did not want to build \"chat in another app.\"", "At the moment, there is no server at all."],
    more: ["Read about WearableAI", "/work/wearableai/"], figure: "Who's talking?",
    rows: [["Glasses", "Ray-Ban Meta"], ["Phone", "iPhone"], ["Car", "CarPlay"]], total: ["Servers", "0"] },
  { id: "opinions", title: "opinions", note: "Throw the die, or pick one", said: [], figure: "Six sides, six opinions", rows: [] },
  { id: "after", title: "after work", note: "Mostly games, and a robot arm",
    said: ["I'm a longtime Counter-Strike player. Music keeps me going - EDM, psytrance, hip-hop, techno, classic rock, depending on the day. I like driving more than flying.", "I built an animatronic Pit Droid powered by OpenClaw and a Reachy Mini, and I'm currently working on an industrial-style 6-axis robotic arm.", "It scratches the same itch as the computers I was taking apart at five: understanding how things work by building them from components."],
    more: ["Play all ten machines", "/play/"], figure: "Put the letters on the shelf",
    rows: [["Games", "Counter-Strike"], ["Music", "EDM to classic rock"], ["Robots", "two so far"]], total: ["Driving or flying", "driving"] },
];

/** The four models, and what Mit says each one is good at */
export const talkers: { name: string; colour: string; said: string }[] = [
  { name: "ChatGPT", colour: "lime", said: "ChatGPT Realtime is strong for conversational interaction" },
  { name: "Gemini", colour: "aqua", said: "Gemini works well across general tasks and multimodal contexts" },
  { name: "Grok", colour: "orange", said: "Grok is especially powerful because it combines internet access with X search, which makes it useful for live, socially driven queries" },
  { name: "Local", colour: "purple", said: "local LLMs support privacy-sensitive or offline-oriented usage patterns" },
];

/** Five things on the belt. Four are close */
export const orders = {
  things: [["shoe-orange", "an orange shoe"], ["shirt-red", "a red shirt"], ["shoe-red", "a red shoe"], ["bag-red", "a red bag"], ["shoe-blue", "a blue shoe"]] as [string, string][],
  ask: "The order says", right: "Exactly right. Next one.", wrong: "Close. Close is wrong.", start: "Press the one that matches.",
};
export const answer = { start: "Start talking", stop: "Stop it", idle: "The bead is the coach, thinking.", run: "Thinking...", good: "That still feels like talking.", slow: "Now it feels like software.", edge: "1.2 s", unit: "s" };
export const slide = "How far apart the handheld is";
export const bye = { title: "say hi", note: "The button copies Mit's email address." };
export const nav = { play: "play", work: "work", about: "about", hi: "say hi", games: "All ten machines", keys: "Jump to a chapter" };
