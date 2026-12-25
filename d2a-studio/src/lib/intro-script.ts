export const INTRO_STORAGE_KEY = "d2a-intro";

/**
 * Runs in <head> before the first paint. Marks the page when the intro should
 * play, so the finished hero never flashes: once per session, only on the home
 * page, and never with reduced motion or a link straight to a section. In
 * development it plays on every reload, so it can be reviewed.
 */
const oncePerSession =
  process.env.NODE_ENV === "development"
    ? ""
    : `&&!sessionStorage.getItem("${INTRO_STORAGE_KEY}")`;

export const INTRO_SCRIPT = `try{if(location.pathname==="/"&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches${oncePerSession})document.documentElement.dataset.intro="play"}catch(e){}`;
