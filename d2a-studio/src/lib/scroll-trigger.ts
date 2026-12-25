import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "@/lib/gsap";

// Separate from lib/gsap so the case-study pages don't download it
if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export { ScrollTrigger };
