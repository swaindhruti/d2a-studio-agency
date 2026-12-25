export type PlaceId = "paris" | "japan" | "rajasthan";

/** 3 is the best time to go, 2 is good, 1 is a month we would plan around. */
export type SeasonLevel = 1 | 2 | 3;

export interface Place {
  id: PlaceId;
  name: string;
  vibe: string;
  /** Page tint, used behind the trip header and the season chart. */
  tint: string;
  titleSize: string;
  titleTop: string;
  hero: string;
  /** The hero shrunk to 32px wide, shown blurred until it has loaded. */
  heroBlur: string;
  /** Cut-out of the hero's main subject, layered in front of the title. */
  heroFront: string;
  /** Picture used when another page links here. */
  card: string;
  line: string;
  intro: string;
  heading: string;
  when: { best: string; note: string; levels: SeasonLevel[] };
}

export const PLACES: Record<PlaceId, Place> = {
  paris: {
    id: "paris",
    name: "Paris",
    vibe: "Romance",
    tint: "#ffd9c0",
    titleSize: "min(27vw, 62vh)",
    titleTop: "9%",
    hero: "/images/paris-hero.jpg",
    heroBlur:
      "data:image/webp;base64,UklGRpwAAABXRUJQVlA4IJAAAACQBQCdASogABIAPtFapE0oJSOiMBgIAQAaCWQAnTMy7pQkyA7ePSpNu5NicHtJfL7zj+QvGAD+UVv/VGPhvZsICnxl5QeVNInIWkoZII+LpUMtQkuXzZ677v+I7yyw+PzS1tmmnyaTSaIkZHO8ES697x6pRU8UUUkwu3bhXyq3iHCabSVcF5AbqRFIgULuAAA=",
    heroFront: "/images/paris-hero-front.webp",
    card: "/images/paris-bend.jpg",
    line: "Golden evenings, slow cafés, a city made for two.",
    intro:
      "We plan Paris around the light. Museums early, long lunches, and nothing booked for the hour before sunset.",
    heading: "Four ways to do Paris",
    when: {
      best: "April to June, September and October",
      note: "Mild days and long evenings. July and August are warm and busy, and some small restaurants close in August. Winter is quiet and grey, with short museum queues.",
      levels: [1, 1, 2, 3, 3, 3, 2, 2, 3, 3, 2, 2],
    },
  },
  japan: {
    id: "japan",
    name: "Japan",
    vibe: "Serenity",
    tint: "#f7d3e6",
    titleSize: "min(27vw, 62vh)",
    titleTop: "7%",
    hero: "/images/japan-hero.jpg",
    heroBlur:
      "data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAADQBQCdASogABIAPslSoUunpKMht/VYAPAZCWQArDlBVaAu+sUZSsu9vcPC5CURKBDI+trwncoAAP5Y/s7rE/plZpS4K+39mAKV9MTQYCCv4kDDzgO+IR02yDNbod5Sgv+YZYdNY60SPLRLYLMaHSqQyw5GYIrVLssVCjQVo/GGpqFsjMxvvAAA",
    heroFront: "/images/japan-hero-front.webp",
    card: "/images/japan-valley.jpg",
    line: "Quiet gardens, drifting petals, time measured in breaths.",
    intro:
      "We plan Japan around quiet. Temples at opening time, trains instead of flights, and a hot bath at the end of most days.",
    heading: "Four ways to do Japan",
    when: {
      best: "Late March to April, October and November",
      note: "Blossom in spring, maples in autumn. June is the rainy season, and July and August are hot and humid. Winter is cold and clear, which is when Fuji shows itself most often.",
      levels: [2, 2, 3, 3, 2, 1, 1, 1, 2, 3, 3, 2],
    },
  },
  rajasthan: {
    id: "rajasthan",
    name: "Rajasthan",
    vibe: "Heritage",
    tint: "#f3d9b1",
    titleSize: "min(20vw, 56vh)",
    titleTop: "21%",
    hero: "/images/rajasthan-hero.jpg",
    heroBlur:
      "data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAAAwBACdASogABIAPtFWokuoJKMisAgBABoJQBfnBDv119X9T9BpXGLAh3AA/t5gBXfc04oVc1u3zKXeYcluY5yY9gi3C1TzVRregraoQ2OS626522KJt1ZYfgAIwAAA",
    heroFront: "/images/rajasthan-hero-front.webp",
    card: "/images/rajasthan-caravan.jpg",
    line: "Caravans, forts and the slow music of the dunes.",
    intro:
      "We plan Rajasthan around the heat. Forts at first light, shade at noon, and the desert once the sun drops.",
    heading: "Four ways to do Rajasthan",
    when: {
      best: "November to February",
      note: "Warm days and cold desert nights, so pack a proper layer. April to June is very hot. The monsoon runs roughly July to September, when we do not run camps in the dunes.",
      levels: [3, 3, 2, 1, 1, 1, 1, 1, 1, 2, 3, 3],
    },
  },
};

export const PLACE_LIST = Object.values(PLACES);

export function isPlaceId(id: string): id is PlaceId {
  return Object.hasOwn(PLACES, id);
}
