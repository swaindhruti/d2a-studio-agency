export interface HeroSceneOptions {
  /** Globe spin speed, where 1 is the slowest comfortable pace. */
  spin?: number;
  axis?: "Sideways" | "Toward you";
  golden?: boolean;
  /** Hold the globe and plane entrance until start() is called. */
  deferIntro?: boolean;
  onReady?: () => void;
  /** Colour of the plane's fuselage as lit in the scene, 0 to 255 a channel. */
  onWall?: (r: number, g: number, b: number) => void;
  /** Runs after each render with the eased progress of every chapter. */
  onFrame?: (
    paris: number,
    pins: unknown,
    japan: number,
    rajasthan: number,
    windowScale?: number,
  ) => void;
}

export interface HeroScene {
  /** These are missing when WebGL is unavailable. */
  start?(): void;
  setProgress?(progress: number, jump?: boolean): void;
  setJapan?(progress: number, jump?: boolean): void;
  setRajasthan?(progress: number, jump?: boolean): void;
  dispose(): void;
}

export function mount(
  container: HTMLElement,
  options?: HeroSceneOptions,
): HeroScene;

/** Picture of the view through a cabin window, as a data URL. */
export function windowGlassURL(): string;
