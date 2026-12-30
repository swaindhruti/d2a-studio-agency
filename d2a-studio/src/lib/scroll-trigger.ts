import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "@/lib/gsap";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export { ScrollTrigger };
