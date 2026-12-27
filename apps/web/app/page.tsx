import { Eject } from "@/components/Ask";
import { Chapter } from "@/components/Chapter";
import { Answer, Opinions, Order, Pull, Talk } from "@/components/Figures";
import { Hello } from "@/components/Hello";
import { Icon, type IconName } from "@/components/Icon";
import { Keys } from "@/components/Keys";
import { Machine } from "@/components/Machine";
import { Rack } from "@/components/Rack";
import { Shell } from "@/components/Shell";
import { chapters, intro, type Name } from "@/content/home";
import { hero, off, units } from "@/content/site";
import "./home.css";

const ICON: Record<Name, IconName> = { hello: "driver", sentient: "loop", shopos: "bag", depaul: "visor", flipkart: "chair", wearableai: "specs", opinions: "die", after: "pad" };
const Game = ({ name }: { name: "pinball" | "room" }) => { const u = units.find((q) => q.name === name)!; return <Machine name={u.name} w={u.w} h={u.h} label={u.label} hint={u.hint} unit={u.unit}>{u.buttons?.map(([t, w]) => <Eject key={w} what={w}>{t}</Eject>)}</Machine>; };
const TRY: Partial<Record<Name, React.ReactNode>> = {
  hello: <Pull />, sentient: <Game name="pinball" />, shopos: <Order />, depaul: <Answer />, flipkart: <Game name="room" />, wearableai: <Talk />,
  after: <Machine name="arm" w={900} h={700} label={off.arm.label} hint={off.arm.hint} unit=" in a row" />,
};

export default function Home() {
  return (
    <Shell home>
      <section className="open">
        <div className="who-is"><h1>{intro.title}</h1><p className="role">{intro.role}</p>{intro.said.map((q) => <p key={q}>{q}</p>)}</div>
        <ul className="things" aria-label={intro.grid}>{intro.things.map(([icon, to, label]) => <li key={icon}><a href={`#${to}`}><Icon name={icon as IconName} eager /><span>{label}</span></a></li>)}</ul>
      </section>
      <section className="centre" id="pocket"><Machine name="pocket" w={1020} h={560} tall={TALL} label={hero.label} hint={hero.hint} unit=" points" /><Rack /></section>
      <div className="manual">{chapters.map((c, i) => (c.id === "opinions" ? <Opinions key={c.id} n={i + 1} /> : <Chapter key={c.id} c={c} n={i + 1} icon={<Icon name={ICON[c.id]} />}>{TRY[c.id]}</Chapter>))}</div>
      <Hello />
      <Keys />
    </Shell>
  );
}
const TALL = { w: 640, h: 940 };
