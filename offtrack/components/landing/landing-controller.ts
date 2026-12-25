import type { PlaceId } from "@/lib/places";
import { startFooterReveal } from "./footer-reveal";
import { startIntro } from "./intro-controller";
import { clamp01, partsOf, smoothstep } from "./motion";
import type { HeroScene } from "./scenes/hero-scene";
import { startTitle } from "./title-controller";

interface LandingCallbacks {
  onDestination: (place: PlaceId) => void;
  onIntroDone: () => void;
}

// Where Paris hands over to Japan, and Japan to Rajasthan, as shares of the scroll.
const JAPAN_STARTS = 0.347;
const RAJASTHAN_STARTS = 0.654;

/**
 * Drives the landing page: scroll position feeds the 3D scene, and the scene's
 * eased progress moves the DOM layers around it so both stay in step.
 * Returns a cleanup function.
 */
export function startLanding(root: HTMLElement, callbacks: LandingCallbacks) {
  const { part, parts } = partsOf(root);
  const track = part("track");
  const stage = part("stage");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let disposed = false;
  let scene: HeroScene | undefined;
  let entered = false;

  const title = startTitle(root, reducedMotion);
  const footer = startFooterReveal(root, stage, reducedMotion);

  const enter = (afterIntro: boolean) => {
    if (entered) return;
    entered = true;
    scene?.start?.();
    title.enter(afterIntro);
  };

  const intro = startIntro(root, {
    reducedMotion,
    onExit: () => enter(true),
    onDone: callbacks.onIntroDone,
  });
  if (!intro) enter(false);

  /** Progress through the Paris, Japan and Rajasthan chapters, 0 to 1 each. */
  const chapters = (): [number, number, number] => {
    const range = track.offsetHeight - stage.offsetHeight - window.innerHeight;
    const progress =
      range > 0 ? clamp01(-track.getBoundingClientRect().top / range) : 0;
    return [
      clamp01(progress / JAPAN_STARTS),
      clamp01((progress - JAPAN_STARTS) / (RAJASTHAN_STARTS - JAPAN_STARTS)),
      clamp01((progress - RAJASTHAN_STARTS) / (1 - RAJASTHAN_STARTS)),
    ];
  };

  const heroSky = part("hero-sky");
  const parisSky = part("paris-sky");
  const cabin = part("cabin");
  const cabinZoom = part("cabin-zoom");
  const cabinWall = part("cabin-wall");
  const cabinGlass = part("cabin-glass");
  const doorLeft = part("door-left");
  const doorRight = part("door-right");
  const sand = part("sand");
  const sandGrain = part("sand-grain");
  const cta = part("cta");
  let destination: PlaceId = "paris";
  let grainFrame = 0;

  const renderFrame = (
    paris: number,
    japan: number,
    rajasthan: number,
    windowScale = 1,
  ) => {
    title.render(paris);

    const skySwap = smoothstep(0.29, 0.31, paris);
    heroSky.style.opacity = (1 - skySwap).toFixed(3);
    parisSky.style.opacity = skySwap.toFixed(3);

    // Through the cabin window into Paris.
    const cabinOpacity =
      smoothstep(0.285, 0.305, paris) * (1 - smoothstep(0.52, 0.58, paris));
    cabin.style.opacity = cabinOpacity.toFixed(3);
    cabin.style.visibility = cabinOpacity > 0.002 ? "visible" : "hidden";
    if (cabinOpacity > 0.002) {
      const zoom = Math.pow(10, smoothstep(0.4, 0.58, paris));
      cabinZoom.style.transform = `scale(${((paris > 0.31 ? 1 : windowScale) * zoom).toFixed(4)})`;
      cabinGlass.style.opacity = (1 - smoothstep(0.325, 0.42, paris)).toFixed(
        3,
      );
    }

    // Screens close over Paris, then open onto Japan.
    const doorX =
      -101 * (1 - smoothstep(0.1, 0.42, japan)) -
      101 * smoothstep(0.52, 0.8, japan);
    doorLeft.style.transform = `translate3d(${doorX.toFixed(2)}%,0,0)`;
    doorRight.style.transform = `translate3d(${(-doorX).toFixed(2)}%,0,0)`;

    // A sandstorm carries Japan into Rajasthan.
    sand.style.opacity = (
      smoothstep(0.02, 0.19, rajasthan) *
      (1 - smoothstep(0.26, 0.44, rajasthan))
    ).toFixed(3);
    if (rajasthan > 0.01 && rajasthan < 0.45 && ++grainFrame % 3 === 0) {
      sandGrain.style.backgroundPosition = `${(Math.random() * 220) | 0}px ${(Math.random() * 220) | 0}px`;
    }

    const visibility: Record<PlaceId, number> = {
      paris: smoothstep(0.72, 0.8, paris) * (1 - smoothstep(0.02, 0.1, japan)),
      japan:
        smoothstep(0.82, 0.9, japan) * (1 - smoothstep(0.03, 0.12, rajasthan)),
      rajasthan: smoothstep(0.5, 0.6, rajasthan),
    };
    const ctaOpacity = Math.max(...Object.values(visibility));
    cta.style.opacity = ctaOpacity.toFixed(3);
    cta.style.transform = `translate3d(-50%,${((1 - ctaOpacity) * 14).toFixed(1)}px,0)`;
    cta.style.pointerEvents = ctaOpacity > 0.6 ? "auto" : "none";
    // Keep it out of the tab order while it can't be seen.
    cta.style.visibility = ctaOpacity > 0.002 ? "visible" : "hidden";

    const next: PlaceId =
      visibility.rajasthan >= Math.max(visibility.japan, visibility.paris) &&
      visibility.rajasthan > 0
        ? "rajasthan"
        : visibility.japan > visibility.paris
          ? "japan"
          : "paris";
    if (ctaOpacity > 0 && next !== destination) {
      destination = next;
      callbacks.onDestination(next);
    }
  };

  const syncScene = (jump: boolean) => {
    const [paris, japan, rajasthan] = chapters();
    if (scene?.setProgress) {
      scene.setProgress(paris, jump);
      scene.setJapan?.(japan, jump);
      scene.setRajasthan?.(rajasthan, jump);
    } else {
      renderFrame(paris, japan, rajasthan);
    }
  };

  const onScroll = () => {
    syncScene(false);
    footer.render();
  };
  const onResize = () => {
    footer.measure();
    onScroll();
  };

  sandGrain.style.backgroundImage = `url(${drawSandGrain()})`;
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);

  import("./scenes/hero-scene")
    .then(({ mount, windowGlassURL }) => {
      if (disposed) return;
      scene = mount(part("scene"), {
        spin: 1.5,
        axis: "Toward you",
        golden: true,
        deferIntro: !entered,
        onReady: () => intro?.sceneReady(),
        onWall: (r, g, b) => {
          cabinWall.style.boxShadow = `0 0 0 300vmax rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;
        },
        onFrame: (paris, _pins, japan, rajasthan, windowScale) =>
          renderFrame(paris, japan, rajasthan, windowScale),
      });
      const glass = `url(${windowGlassURL()})`;
      for (const pane of parts("[data-window-glass]")) {
        pane.style.backgroundImage = glass;
      }
      syncScene(true);
    })
    .catch((error) => {
      console.error("Hero scene failed to load", error);
      intro?.sceneReady();
    });

  return () => {
    disposed = true;
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    intro?.dispose();
    title.dispose();
    scene?.dispose();
  };
}

function drawSandGrain() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 220;
  const context = canvas.getContext("2d");
  if (!context) return "";
  for (let i = 0; i < 2400; i++) {
    const dark = Math.random() < 0.55;
    const alpha = ((dark ? 0.16 : 0.22) + Math.random() * 0.32).toFixed(2);
    const size = Math.random() < 0.82 ? 1.2 : 2.1;
    context.fillStyle = dark
      ? `rgba(122,74,32,${alpha})`
      : `rgba(255,246,228,${alpha})`;
    context.fillRect(Math.random() * 220, Math.random() * 220, size, size);
  }
  return canvas.toDataURL();
}
