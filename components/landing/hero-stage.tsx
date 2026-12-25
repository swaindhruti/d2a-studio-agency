import Link from "next/link";
import { ArrowBadge } from "@/components/ui/arrow-badge";
import { PLACES, type PlaceId } from "@/lib/places";
import { SplitLetters } from "./split-letters";

const fill = "absolute inset-0";

/**
 * One pinned screen that the page scrolls through: the globe, the flight into
 * Paris, then Japan and Rajasthan. The landing controller sets transforms and
 * opacity on every data-part, so those starting values live in inline styles.
 */
export function HeroStage({ destination }: { destination: PlaceId }) {
  return (
    <div data-part="track" className="relative h-[1010vh]">
      <div
        data-part="stage"
        data-vt="stage"
        className="sticky top-0 h-screen min-h-[540px] origin-[50%_45%] overflow-hidden bg-sky-deep"
      >
        <div
          data-part="hero-sky"
          className={`${fill} pointer-events-none bg-[linear-gradient(180deg,#6d63ad_0%,#b67aa6_18%,#ec8f80_38%,#f8b48a_56%,#fdd6b0_74%,#fff0df_100%)]`}
        >
          <div
            className={`${fill} bg-[radial-gradient(ellipse_34%_30%_at_82%_60%,rgb(255_246_222/0.95)_0%,rgb(255_214_160/0.5)_38%,rgb(255_190_140/0)_72%),radial-gradient(ellipse_70%_22%_at_50%_64%,rgb(255_226_190/0.45)_0%,rgb(255_226_190/0)_70%)]`}
          />
        </div>
        <div
          data-part="paris-sky"
          style={{ opacity: 0 }}
          className={`${fill} pointer-events-none bg-[linear-gradient(180deg,#40569e_0%,#9a7fb0_22%,#e7928a_40%,#ffb487_52%,#f9c39a_60%,#f9c39a_100%)]`}
        >
          <div
            className={`${fill} bg-[radial-gradient(ellipse_30%_26%_at_72%_18%,rgb(255_241_207/0.85)_0%,rgb(255_217_160/0)_70%)]`}
          />
        </div>

        <Title />
        <div data-part="scene" className={fill} />
        <CabinWindows />
        <JapanDoors />

        <div
          data-part="sand"
          aria-hidden
          style={{ opacity: 0 }}
          className={`${fill} pointer-events-none z-3 overflow-hidden bg-[linear-gradient(180deg,#f0d3a4_0%,#e2b47a_50%,#cf9459_100%)]`}
        >
          <div
            data-part="sand-grain"
            className={`${fill} bg-size-[220px_220px] opacity-60`}
          />
          <div
            className={`${fill} bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgb(255_240_215/0.65)_0%,rgb(255_240_215/0)_70%)]`}
          />
        </div>

        <div
          data-part="wash"
          aria-hidden
          style={{ opacity: 0 }}
          className={`${fill} pointer-events-none z-6 bg-[linear-gradient(180deg,rgb(207_232_253/0.3)_0%,rgb(207_232_253/0.8)_55%,#cfe8fd_100%)]`}
        />
        <div
          data-part="cta"
          style={{ opacity: 0, transform: "translate3d(-50%,12px,0)" }}
          className="pointer-events-none absolute bottom-[7vh] left-1/2 z-5 will-change-[transform,opacity]"
        >
          <Link
            href={`/${destination}`}
            transitionTypes={["to-place"]}
            prefetch
            className="flex items-center gap-3.5 rounded-full bg-white/94 py-2 pr-2 pl-6 whitespace-nowrap shadow-[0_16px_40px_rgb(6_18_48/0.28)] backdrop-blur-[12px] transition-[translate,box-shadow] duration-250 hover:-translate-y-0.5 hover:shadow-[0_20px_46px_rgb(6_18_48/0.34)]"
          >
            <span className="flex flex-col gap-px">
              <span className="text-[10.5px] font-semibold tracking-[0.16em] text-[#56769d] uppercase">
                {PLACES[destination].name}
              </span>
              <span className="text-[15px] font-bold">
                Explore trips &amp; packages
              </span>
            </span>
            <ArrowBadge size="md" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function Title() {
  return (
    <div
      data-part="title"
      className="pointer-events-none absolute inset-x-0 top-[9vh] flex flex-col items-center px-[4vw] will-change-[transform,opacity,filter]"
    >
      <div
        data-part="title-lean"
        className="flex flex-col items-center gap-[1.4vh] will-change-transform transform-3d"
      >
        <span
          data-part="title-eyebrow"
          className="text-[clamp(11px,1vw,14px)] font-semibold tracking-[0.32em] text-white uppercase will-change-transform"
        >
          Offtrack · Travel, unhurried
        </span>
        <h1
          aria-label="Explore the world"
          className="flex flex-wrap justify-center gap-x-[0.22em] text-center font-serif text-[clamp(64px,13vw,220px)] leading-[0.9] tracking-[-0.02em] text-white [text-shadow:0_10px_40px_rgb(80_40_90/0.25)]"
        >
          {["Explore", "the", "world"].map((word, index) => (
            <span
              key={word}
              aria-hidden
              data-part="title-word"
              className={`inline-flex will-change-transform ${index > 0 ? "italic" : ""}`}
            >
              <SplitLetters text={word} part="title-letter" />
            </span>
          ))}
        </h1>
      </div>
    </div>
  );
}

const windowClass =
  "absolute top-1/2 h-[46vmin] w-[28.5vmin] -translate-1/2 rounded-full";
const glassClass = `${windowClass} bg-[#1c2f52] bg-[linear-gradient(165deg,#45689c_0%,#1c2f52_36%,#111c33_72%,#233a60_100%)] bg-size-[100%_100%]`;
const frameClass =
  "absolute top-1/2 h-[50.5vmin] w-[33vmin] -translate-1/2 rounded-full border-[2.25vmin] border-[rgb(20_34_62/0.12)] shadow-[0_0_0_0.35vmin_rgb(20_34_62/0.24)]";

/** The plane's window row. The camera flies through the middle one to Paris. */
function CabinWindows() {
  return (
    <div
      data-part="cabin"
      aria-hidden
      style={{ opacity: 0, visibility: "hidden" }}
      className={`${fill} pointer-events-none z-2 overflow-hidden`}
    >
      <div
        data-part="cabin-zoom"
        className={`${fill} origin-center will-change-transform`}
      >
        <div
          data-part="cabin-wall"
          style={{ boxShadow: "0 0 0 300vmax #f6ebe2" }}
          className={`${windowClass} left-1/2`}
        />
        <div
          data-window-glass
          className={`${glassClass} left-[calc(50%-84.9vmin)]`}
        />
        <div
          data-window-glass
          className={`${glassClass} left-[calc(50%+84.9vmin)]`}
        />
        <div className={`${frameClass} left-[calc(50%-84.9vmin)]`} />
        <div className={`${frameClass} left-[calc(50%+84.9vmin)]`} />
        <div className={`${frameClass} left-1/2`} />
        <div
          data-part="cabin-glass"
          data-window-glass
          className={`${glassClass} left-1/2`}
        />
      </div>
    </div>
  );
}

const doorClass =
  "absolute inset-y-0 w-[50.2%] overflow-hidden border-[clamp(10px,1.4vw,18px)] border-[#3a2416] bg-[linear-gradient(180deg,#f7f0e1_0%,#efe4cd_100%)] will-change-transform";
const sunClass =
  "absolute top-1/2 size-[38vmin] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_50%_50%,#e8352f_0%,#d32a26_62%,#b81f1f_100%)] opacity-92";
const kanjiClass =
  "absolute top-1/2 -translate-y-1/2 font-['Shippori_Mincho',serif] text-[13vmin] leading-none font-bold text-[#fff8ee]";

/** Paper screens that slide shut over Paris and open onto Japan. */
function JapanDoors() {
  return (
    <div
      aria-hidden
      className={`${fill} pointer-events-none z-4 overflow-hidden`}
    >
      <div
        data-part="door-left"
        style={{ transform: "translate3d(-101%,0,0)" }}
        className={`${doorClass} left-0 border-r-[clamp(6px,0.8vw,10px)] shadow-[inset_0_0_60px_rgb(120_80_40/0.25),12px_0_40px_rgb(0_0_0/0.25)]`}
      >
        <div className={`${sunClass} -right-[19vmin]`} />
        <span lang="ja" className={`${kanjiClass} right-[4.5vmin]`}>
          日
        </span>
        <div
          className={`${fill} bg-[repeating-linear-gradient(90deg,#4a3020_0_5px,transparent_5px_16.6%),repeating-linear-gradient(0deg,#4a3020_0_5px,transparent_5px_12.5%)] opacity-88`}
        />
      </div>
      <div
        data-part="door-right"
        style={{ transform: "translate3d(101%,0,0)" }}
        className={`${doorClass} right-0 border-l-[clamp(6px,0.8vw,10px)] shadow-[inset_0_0_60px_rgb(120_80_40/0.25),-12px_0_40px_rgb(0_0_0/0.25)]`}
      >
        <div className={`${sunClass} -left-[19vmin]`} />
        <span lang="ja" className={`${kanjiClass} left-[4.5vmin]`}>
          本
        </span>
        <div
          className={`${fill} bg-[repeating-linear-gradient(270deg,#4a3020_0_5px,transparent_5px_16.6%),repeating-linear-gradient(0deg,#4a3020_0_5px,transparent_5px_12.5%)] opacity-88`}
        />
      </div>
    </div>
  );
}
