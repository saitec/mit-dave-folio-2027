import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Apart } from "@/components/Apart";
import { Dial, Eject, Share } from "@/components/Ask";
import { Belief } from "@/components/Belief";
import { Four, Race, Scoreboard, Slip, Tags, Talk, Thread } from "@/components/Facts";
import { Cabinet } from "@/components/Hello";
import { Holes } from "@/components/Holes";
import { Machine } from "@/components/Machine";
import { Rack } from "@/components/Rack";
import { Rich } from "@/components/Rich";
import { Shell } from "@/components/Shell";
import { beliefs, hero, off, sheet, units } from "@/content/site";
import { PATTERNS } from "@/games/beat";
import { BASE } from "@/lib/asset";

type Unit = (typeof units)[number];
const by = (name: Unit["name"]) => units.find((u) => u.name === name)!;
const Lead = ({ u }: { u: Unit }) => <div className="lead"><p className="who"><b>{u.place}</b><span>{u.when}</span><span>{u.role}</span></p><h2>{u.title}</h2><p className="how"><Rich>{u.how}</Rich></p></div>;
const Said = ({ u }: { u: Unit }) => <div className="said"><blockquote><p>{u.said}</p></blockquote><a className="more" href={`${BASE}/work/${u.slug}/`}>{u.more}</a></div>;
const Play = ({ u, children }: { u: Unit; children?: ReactNode }) => <div className="play"><Machine name={u.name} w={u.w} h={u.h} label={u.label} hint={u.hint} unit={u.unit} share={`m-${u.slug}`}>{children}</Machine></div>;

export const metadata: Metadata = { title: "Play", description: "Ten small machines about the places Mit has worked. All of them work." };

export default function Play10() {
  const pinball = by("pinball"), claw = by("claw"), visor = by("visor"), room = by("room"), specs = by("specs");
  return (
    <Shell>
      <section className="hero" id="pocket">
        <div className="intro"><h1>{hero.games}</h1><p><Rich>{hero.lede}</Rich></p></div>
        <Machine name="pocket" w={1020} h={560} tall={TALL} label={hero.label} hint={hero.hint} unit=" points" eager />
        <Rack />
        <p className="keys" aria-hidden>{hero.keys.map((k, i) => (typeof k === "string" ? <span key={i}>{k}</span> : k.map((q) => <kbd key={q}>{q}</kbd>)))}</p>
      </section>
      <dl className="sheet">{sheet.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      <section id="pinball" className="unit u-pinball"><Play u={pinball} /><Lead u={pinball} /><Scoreboard /><Said u={pinball} /></section>
      <section id="claw" className="unit u-claw"><Lead u={claw} /><Slip /><Play u={claw} /><Said u={claw} /></section>
      <section id="visor" className="unit u-visor"><Lead u={visor} /><Race /><Play u={visor} /><Four /><Said u={visor} /></section>
      <section id="room" className="unit u-room"><Lead u={room} /><Tags side={0} /><Play u={room}>{room.buttons!.map(([t, w]) => <Eject key={w} what={w}>{t}</Eject>)}</Play><Tags side={1} /><Said u={room} /><Thread /></section>
      <section id="specs" className="unit u-specs"><Play u={specs} /><Lead u={specs} /><Talk /><Said u={specs} /></section>
      <Apart />
      <section className="off">
        <h2 className="big">{off.title}</h2>
        <Holes><div><h3>{off.range.title}</h3><p><Rich>{off.range.text}</Rich></p></div><Machine name="range" w={880} h={560} label={off.range.label} hint={off.range.hint} unit=" points" /></Holes>
        <div id="arm" className="toy"><Machine name="arm" w={1200} h={700} tall={ARM} label={off.arm.label} hint={off.arm.hint} unit=" in a row" /><div><h3>{off.arm.title}</h3><p><Rich>{off.arm.text}</Rich></p></div></div>
        <div id="beat" className="toy"><div><h3>{off.beat.title}</h3><p><Rich>{off.beat.text}</Rich></p></div><Machine name="beat" w={1110} h={500} tall={TALL} label={off.beat.label} hint={off.beat.hint}><Dial names={Object.keys(PATTERNS)} /></Machine><p className="chips"><Share /></p></div>
      </section>
      <section id="die" className="opinions"><h2 className="big">{beliefs.title}</h2><Belief /></section>
      <Cabinet />
    </Shell>
  );
}
const TALL = { w: 640, h: 940 }, ARM = { w: 900, h: 700 };
