import type { ReactNode } from "react";
import { footer } from "@/content/site";
import { Header } from "./Header";
import { Hud } from "./Hud";
export const Shell = ({ children }: { children: ReactNode }) => <><a className="skip" href="#main">Skip to the page</a><Header /><main id="main">{children}</main><footer className="end"><p>{footer}</p></footer><Hud /></>;
