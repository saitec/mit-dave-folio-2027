import type { GameName } from "@/lib/save";
import type { Make } from "./kit";
import { pocket } from "./pocket"; import { pinball } from "./pinball"; import { claw } from "./claw"; import { visor } from "./visor"; import { room } from "./room"; import { specs } from "./specs";
import { range } from "./range"; import { beat } from "./beat"; import { arm } from "./arm"; import { die } from "./die"; import { hello } from "./hello";
export const games: Record<GameName | "hello", Make> = { pocket, pinball, claw, visor, room, specs, range, beat, arm, die, hello };
