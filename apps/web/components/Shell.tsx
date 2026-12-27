import type { ReactNode } from "react";
import { footer } from "@/content/site";
import { Header } from "./Header";
import { Hud } from "./Hud";
/** What every page has. The front page has its own keys at the bottom, the others have the road and the medals */
export const Shell = ({ children, home }: { children: ReactNode; home?: boolean }) => <><a className="skip" href="#main">Skip to the page</a><Header home={home} /><main id="main">{children}</main><footer className="end"><p>{footer}</p></footer>{!home && <Hud />}</>;
