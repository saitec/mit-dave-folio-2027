import { Machine } from "@/components/Machine";
import { Shell } from "@/components/Shell";
import { BASE } from "@/lib/asset";
export const metadata = { title: "Nothing here" };
export default function Missing() {
  return <Shell><header className="head" data-shape="wide"><div><h1>Nothing at this address.</h1><p>The die still works, though. <a href={`${BASE}/`}>Go to the front page</a></p></div><Machine name="die" w={960} h={420} label="A die to roll" hint="Roll it, it won't help." eager /></header></Shell>;
}
