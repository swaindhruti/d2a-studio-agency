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

/**
 * On a project's own page: hides the text over the image (case-study.css) until
 * its entrance starts. If React takes too long, the text just shows.
 */
const CASE_STUDY = `if(location.pathname.startsWith("/work/")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement.dataset;d.case="wait";setTimeout(function(){if(d.case)d.case="shown"},4000)}`;

export const INTRO_SCRIPT = `try{if(location.pathname==="/"&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches${oncePerSession})document.documentElement.dataset.intro="play";${CASE_STUDY}}catch(e){}`;
