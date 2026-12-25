import type { PlaceId } from "./places";

// Prices, departure dates, places left and policies are SAMPLE DATA. Replace before launch.

export type TripLength = "weekend" | "week" | "fortnight" | "slow";
export type RiverId = "seine" | "kamo";
export type ImageId = keyof typeof CAPTIONS;
type Coordinates = [longitude: number, latitude: number];
/** Where a pin's label sits: top, bottom, left or right of it. */
export type LabelSide = "t" | "b" | "l" | "r";
export type Stop = [
  name: string,
  longitude: number,
  latitude: number,
  label: LabelSide,
];

export interface PlanDay {
  d: string;
  /** Badge text for multi-day entries, such as W1. */
  n?: string;
  t: string;
  x: string;
  img?: ImageId;
  meals: string;
  night: string | null;
  /** Index into the trip's stops. */
  stop: number;
}

export interface Trip {
  id: string;
  place: PlaceId;
  title: string;
  length: TripLength;
  days: number;
  nights: number;
  type: string;
  size: string;
  price: number;
  best: string;
  pace: string;
  walk: string;
  start: string;
  end: string;
  cover: ImageId;
  /** object-position for the cover picture. */
  pos: string;
  gallery: ImageId[];
  line: string;
  intro: string;
  highlights: string[];
  stops: Stop[];
  river?: RiverId;
  riverAt?: Coordinates;
  plan: PlanDay[];
  stays: [name: string, nights: string, text: string][];
  inc: string[];
  exc: string[];
  /** Fixed departures. Trips without them are private and start when you like. */
  dates?: [start: string, price: number, placesLeft: number][];
  open?: string;
}

interface River {
  name: string;
  at: Coordinates;
  line: Coordinates[];
}

const PARIS_INC = [
  "Every hotel night listed, with breakfast",
  "A local Offtrack host for the whole trip",
  "All museum and monument tickets in the plan",
  "Meals marked in the day-by-day",
  "Metro and train travel during the trip",
  "Airport pick-up on day one",
];
const JAPAN_INC = [
  "Every hotel and ryokan night listed, with breakfast",
  "An English-speaking Offtrack host",
  "All trains, including reserved shinkansen seats",
  "Temple and garden entry in the plan",
  "Meals marked in the day-by-day",
  "Luggage sent ahead between towns",
];
const RAJ_INC = [
  "Every hotel and camp night listed, with breakfast",
  "A local Offtrack host and expert fort guides",
  "Private air-conditioned car and driver",
  "Fort, palace and temple entry in the plan",
  "Meals marked in the day-by-day",
  "Bottled or filtered water throughout",
];
const EXC = [
  "Flights to and from the trip",
  "Travel insurance, which you will need",
  "Visa fees, if your passport needs one",
  "Meals not marked in the plan",
  "Tips and personal spending",
];

const TRIP_DATA: Omit<Trip, "exc">[] = [
  {
    id: "paris-five-slow-days",
    river: "seine",
    place: "paris",
    title: "Five slow days in Paris",
    length: "week",
    days: 5,
    nights: 4,
    type: "Small group",
    size: "12 people at most",
    price: 1240,
    best: "Apr to Oct",
    pace: "Easy",
    walk: "4 to 6 km a day",
    start: "Paris",
    end: "Paris",
    cover: "paris-fountains",
    pos: "50% 40%",
    gallery: [
      "paris-fountains",
      "paris-river",
      "paris-lawn",
      "paris-tower",
      "paris-rooftops",
    ],
    line: "The summit at sunset, a picnic on the lawn, and mornings with no alarm.",
    intro:
      "This is the trip we send first-timers on, and the one people repeat. You stay four nights in the same small hotel near Rue Cler, a market street ten minutes from the tower, so by day three the baker knows your order. One thing is planned each morning and one each evening. The middle of the day is yours.",
    highlights: [
      "Eiffel Tower summit, timed for sunset",
      "Musée d’Orsay in the first hour of the day",
      "A market picnic on the Champ de Mars",
      "The Trocadéro fountains after dark, when the tower sparkles",
    ],
    stops: [
      ["Rue Cler", 2.306, 48.8573, "b"],
      ["Eiffel Tower", 2.2945, 48.8584, "l"],
      ["Musée d’Orsay", 2.3266, 48.86, "t"],
      ["Champ de Mars", 2.2983, 48.8545, "b"],
      ["Trocadéro", 2.2876, 48.862, "t"],
      ["Saint-Germain", 2.3336, 48.8539, "b"],
    ],
    plan: [
      {
        d: "1",
        t: "Summit at sunset",
        x: "We meet you at the airport and take you to the hotel. Drop your bags, sleep if you need to, then walk to the tower with the group. We go up in the last hour of daylight and stay until the city switches on.",
        img: "paris-iron",
        meals: "Dinner",
        night: "Rue Cler",
        stop: 1,
      },
      {
        d: "2",
        t: "Orsay before the crowds",
        x: "In the door at opening time, straight up to the Impressionists on the fifth floor, out before it fills. Lunch is in Saint-Germain. The afternoon is free, and your host has a short list of bookshops and gardens if you want one.",
        meals: "Breakfast, lunch",
        night: "Rue Cler",
        stop: 2,
      },
      {
        d: "3",
        t: "Picnic on the lawn",
        x: "Shop the Rue Cler market with your host: cheese, bread, whatever fruit is good that week. Carry it to the Champ de Mars and stay as long as you like. In the evening, an hour on the Seine by boat.",
        img: "paris-lawn",
        meals: "Breakfast, picnic lunch",
        night: "Rue Cler",
        stop: 3,
      },
      {
        d: "4",
        t: "Trocadéro fountains",
        x: "A free day, then a last dinner together near Trocadéro. Walk out to the terrace afterwards. The tower sparkles for five minutes on the hour, and this is the best seat for it.",
        img: "paris-fountains",
        meals: "Breakfast, dinner",
        night: "Rue Cler",
        stop: 4,
      },
      {
        d: "5",
        t: "One more coffee",
        x: "Nothing planned. Breakfast, a last walk through Saint-Germain, and help getting to your train or flight.",
        meals: "Breakfast",
        night: null,
        stop: 5,
      },
    ],
    stays: [
      [
        "Small hotel near Rue Cler",
        "4 nights",
        "About 30 rooms on a quiet street in the 7th. Queen or twin beds, private bathroom, lift.",
      ],
    ],
    inc: PARIS_INC,
    dates: [
      ["2027-04-14", 1240, 8],
      ["2027-05-12", 1290, 5],
      ["2027-06-09", 1290, 2],
      ["2027-09-15", 1290, 12],
      ["2027-10-06", 1240, 12],
    ],
  },
  {
    id: "paris-left-bank-weekend",
    river: "seine",
    riverAt: [2.3458, 48.8553],
    place: "paris",
    title: "A Left Bank weekend",
    length: "weekend",
    days: 3,
    nights: 2,
    type: "Private",
    size: "Just your party",
    price: 690,
    best: "All year",
    pace: "Easy",
    walk: "5 km a day",
    start: "Paris",
    end: "Paris",
    cover: "paris-street",
    pos: "50% 50%",
    gallery: ["paris-street", "paris-bend", "paris-tower", "paris-rooftops"],
    line: "Two nights, one neighbourhood, and a table by the window.",
    intro:
      "A weekend is only short if you spend it crossing town. This one stays on the Left Bank and does it properly: one garden, one island, one very good dinner. It is private, so it starts whenever your train gets in.",
    highlights: [
      "A walk through Saint-Germain with a local writer",
      "Sunday morning in the Luxembourg Gardens",
      "Dinner for two, booked and paid for",
      "Île Saint-Louis at dusk",
    ],
    stops: [
      ["Saint-Germain", 2.3336, 48.8539, "l"],
      ["Luxembourg Gardens", 2.3372, 48.8462, "b"],
      ["Latin Quarter", 2.347, 48.849, "r"],
      ["Île Saint-Louis", 2.3563, 48.8517, "t"],
    ],
    plan: [
      {
        d: "1",
        t: "Arrive and wander",
        x: "Check in, then meet your guide for a two-hour walk through Saint-Germain: courtyards, galleries and the cafés that are still worth it. Dinner is booked at eight, a short walk from your door.",
        img: "paris-street",
        meals: "Dinner",
        night: "Saint-Germain",
        stop: 0,
      },
      {
        d: "2",
        t: "The Latin Quarter and the islands",
        x: "Start with the book stalls along the river, then the lanes behind the Sorbonne. Cross to Île Saint-Louis before sunset, when the stone turns gold and the day visitors have gone.",
        img: "paris-bend",
        meals: "Breakfast",
        night: "Saint-Germain",
        stop: 3,
      },
      {
        d: "3",
        t: "Chairs by the pond",
        x: "Pastries in the Luxembourg Gardens, a green metal chair each, and nowhere to be until your train.",
        meals: "Breakfast",
        night: null,
        stop: 1,
      },
    ],
    stays: [
      [
        "Boutique hotel in Saint-Germain",
        "2 nights",
        "A top-floor double with a view over the roofs, when one is free on your dates.",
      ],
    ],
    inc: [
      "Two hotel nights with breakfast",
      "A two-hour private walk with a local writer",
      "Dinner on the first night, drinks included",
      "Metro tickets for the weekend",
      "An Offtrack host on call by phone",
    ],
    open: "Any weekend of the year",
  },
  {
    id: "paris-to-the-coast",
    place: "paris",
    title: "Paris to the coast",
    length: "week",
    days: 7,
    nights: 6,
    type: "Small group",
    size: "10 people at most",
    price: 1980,
    best: "Apr to Oct",
    pace: "Moderate",
    walk: "6 to 9 km a day",
    start: "Paris",
    end: "Paris",
    cover: "paris-river",
    pos: "30% 50%",
    gallery: [
      "paris-river",
      "paris-bend",
      "paris-champ",
      "paris-tower",
      "paris-rooftops",
    ],
    line: "Follow the Seine from the city to the sea, by way of Monet’s garden.",
    intro:
      "Paris makes more sense once you have seen where its river goes. Two nights in the city, then west: Monet’s garden at Giverny, the old timbered streets of Rouen, and the white cliffs at Étretat. You finish in Honfleur with the boats.",
    highlights: [
      "Giverny early, before the coaches",
      "Rouen’s timbered old town and its cathedral",
      "The cliff path at Étretat",
      "Two nights by the harbour in Honfleur",
    ],
    stops: [
      ["Paris", 2.3376, 48.8606, "b"],
      ["Giverny", 1.5339, 49.0757, "b"],
      ["Rouen", 1.0993, 49.4432, "t"],
      ["Étretat", 0.205, 49.707, "t"],
      ["Honfleur", 0.2334, 49.4194, "b"],
    ],
    plan: [
      {
        d: "1",
        t: "Meet in Paris",
        x: "Airport pick-up, check in, and a first dinner together in the Marais.",
        meals: "Dinner",
        night: "Paris",
        stop: 0,
      },
      {
        d: "2",
        t: "The river through the city",
        x: "Walk the banks from Île Saint-Louis to the tower with your host. The afternoon is free. Meet again for a boat at sunset.",
        img: "paris-river",
        meals: "Breakfast",
        night: "Paris",
        stop: 0,
      },
      {
        d: "3",
        t: "Monet’s garden",
        x: "Leave early and reach Giverny for opening. See the water lilies, the green bridge and the pink house, then drive on to Rouen in time for a late lunch.",
        meals: "Breakfast, lunch",
        night: "Rouen",
        stop: 1,
      },
      {
        d: "4",
        t: "Rouen on foot",
        x: "The cathedral Monet painted again and again, the great clock, and half-timbered streets that lean into each other. A cider tasting before dinner.",
        meals: "Breakfast, dinner",
        night: "Rouen",
        stop: 2,
      },
      {
        d: "5",
        t: "The white cliffs",
        x: "Walk the cliff path above Étretat, about 5 km with some steep steps. Lunch is by the beach. Reach Honfleur by early evening.",
        meals: "Breakfast, lunch",
        night: "Honfleur",
        stop: 3,
      },
      {
        d: "6",
        t: "A day in Honfleur",
        x: "The old harbour, the wooden church, oysters if you like them. The whole day is slow on purpose. Last dinner together.",
        meals: "Breakfast, dinner",
        night: "Honfleur",
        stop: 4,
      },
      {
        d: "7",
        t: "Back to the city",
        x: "A morning drive back to Paris. We drop you at your hotel, station or airport by early afternoon.",
        meals: "Breakfast",
        night: null,
        stop: 0,
      },
    ],
    stays: [
      [
        "Hotel in the Marais",
        "2 nights",
        "Queen or twin room on a side street, five minutes from Place des Vosges.",
      ],
      [
        "Townhouse hotel in Rouen",
        "2 nights",
        "A timbered building inside the old town.",
      ],
      [
        "Harbour inn in Honfleur",
        "2 nights",
        "Small rooms, big windows, boats outside.",
      ],
    ],
    inc: [
      ...PARIS_INC.slice(0, 4),
      "Private minibus from Paris to the coast and back",
      "Airport pick-up on day one",
    ],
    dates: [
      ["2027-04-24", 1980, 6],
      ["2027-05-22", 2080, 3],
      ["2027-06-19", 2080, 10],
      ["2027-09-11", 2080, 10],
      ["2027-10-02", 1980, 10],
    ],
  },
  {
    id: "paris-month-in-the-7th",
    river: "seine",
    riverAt: [2.2262, 48.856],
    place: "paris",
    title: "A month in the 7th",
    length: "slow",
    days: 28,
    nights: 27,
    type: "Private",
    size: "1 to 4 people",
    price: 4600,
    best: "Sep to Nov",
    pace: "Very easy",
    walk: "Up to you",
    start: "Paris",
    end: "Paris",
    cover: "paris-rooftops",
    pos: "50% 50%",
    gallery: [
      "paris-rooftops",
      "paris-champ",
      "paris-street",
      "paris-lawn",
      "paris-bend",
    ],
    line: "Your own keys, your own market, and a neighbour who says bonjour.",
    intro:
      "Four weeks is long enough to stop visiting and start living somewhere. You get a furnished apartment, a weekly French lesson, and a host who lives nearby and checks in as much or as little as you like. Each week has one planned day out. The rest is ordinary life, in Paris.",
    highlights: [
      "A furnished apartment with a real kitchen",
      "One private French lesson a week",
      "One planned day out each week",
      "A local host for the boring bits: keys, SIM card, bakery advice",
    ],
    stops: [
      ["Your apartment", 2.306, 48.8573, "b"],
      ["Montmartre", 2.3431, 48.8867, "t"],
      ["Canal Saint-Martin", 2.365, 48.871, "b"],
      ["Versailles", 2.1204, 48.8049, "b"],
    ],
    plan: [
      {
        d: "1–7",
        n: "W1",
        t: "Settle in",
        x: "Keys, a stocked fridge and a walk around the block with your host: market, pharmacy, launderette, the good bakery and the better one. First French lesson. Planned day: Orsay and the river.",
        img: "paris-rooftops",
        meals: "Welcome groceries",
        night: "Your apartment",
        stop: 0,
      },
      {
        d: "8–14",
        n: "W2",
        t: "Go north",
        x: "You know your streets now, so we take you to others. Planned day: Montmartre from the back, by the vineyard and the quiet staircases, with lunch at a table your host has booked.",
        meals: "Lunch on the day out",
        night: "Your apartment",
        stop: 1,
      },
      {
        d: "15–21",
        n: "W3",
        t: "Leave town for a day",
        x: "Planned day: Versailles by train, with bikes for the park and the Queen’s Hamlet at the far end, where few people walk to.",
        img: "paris-champ",
        meals: "Picnic on the day out",
        night: "Your apartment",
        stop: 3,
      },
      {
        d: "22–28",
        n: "W4",
        t: "Be a regular",
        x: "Planned day: Canal Saint-Martin and a cooking class using your own market shopping. A last dinner with your host, then help with bags and the ride to the airport.",
        meals: "Cooking class, farewell dinner",
        night: "Your apartment",
        stop: 2,
      },
    ],
    stays: [
      [
        "One-bedroom apartment in the 7th",
        "27 nights",
        "Kitchen, washing machine, desk and fast wifi. Two-bedroom places cost more. Tell us who is coming.",
      ],
    ],
    inc: [
      "27 nights in a furnished apartment, bills included",
      "Four private French lessons",
      "Four planned days out, tickets and lunch included",
      "A monthly transit pass each",
      "Weekly cleaning and fresh linen",
      "Airport pick-up and drop-off",
    ],
    open: "Start any Monday, September to June",
  },
  {
    id: "japan-blossom-and-stillness",
    place: "japan",
    title: "Blossom and stillness",
    length: "fortnight",
    days: 10,
    nights: 9,
    type: "Small group",
    size: "12 people at most",
    price: 3450,
    best: "Late Mar to Apr",
    pace: "Easy",
    walk: "6 to 8 km a day",
    start: "Tokyo",
    end: "Kyoto",
    cover: "japan-valley",
    pos: "60% 50%",
    gallery: [
      "japan-valley",
      "japan-path",
      "japan-pagoda",
      "japan-fuji",
      "japan-blossom",
    ],
    line: "Tokyo, Fuji and Kyoto in the two weeks when everything turns pink.",
    intro:
      "Blossom season is the busiest fortnight in Japan, so this trip is built around being early and being elsewhere. You see the famous trees at six in the morning and the quiet ones at noon. Three bases, no rushing, and a mountain in the middle.",
    highlights: [
      "Fuji from the hillside pagoda at Fujiyoshida",
      "Two nights in a lakeside ryokan with hot baths",
      "Kyoto’s Higashiyama lanes before breakfast",
      "A tea ceremony in a private garden",
    ],
    stops: [
      ["Tokyo", 139.7671, 35.6812, "t"],
      ["Kawaguchiko", 138.7644, 35.5171, "t"],
      ["Kyoto", 135.7681, 35.0116, "t"],
      ["Nara", 135.8048, 34.6851, "r"],
    ],
    plan: [
      {
        d: "1",
        t: "Arrive in Tokyo",
        x: "We meet you at the airport and ride into town together. A short evening walk, a bowl of noodles, and an early night.",
        meals: "Dinner",
        night: "Tokyo",
        stop: 0,
      },
      {
        d: "2",
        t: "Old Tokyo",
        x: "Asakusa and its temple first thing, then the low wooden streets of Yanaka. The afternoon is free.",
        meals: "Breakfast",
        night: "Tokyo",
        stop: 0,
      },
      {
        d: "3",
        t: "Under the trees",
        x: "Blossom at Shinjuku Gyoen with a picnic, the way Tokyo does it. In the evening, lanterns along the Meguro river.",
        img: "japan-blossom",
        meals: "Breakfast, picnic lunch",
        night: "Tokyo",
        stop: 0,
      },
      {
        d: "4",
        t: "To the mountain",
        x: "About two hours to Lake Kawaguchi. Check in to the ryokan, take a long bath, and sit down to a dinner of many small dishes.",
        img: "japan-summit",
        meals: "Breakfast, dinner",
        night: "Kawaguchiko",
        stop: 1,
      },
      {
        d: "5",
        t: "The pagoda and the view",
        x: "Climb the 398 steps to the Chureito Pagoda early, while Fuji is likely to be clear. Spend the afternoon by the lake, on foot or by bike.",
        img: "japan-pagoda",
        meals: "Breakfast, dinner",
        night: "Kawaguchiko",
        stop: 1,
      },
      {
        d: "6",
        t: "Shinkansen to Kyoto",
        x: "Your bags go ahead and you take the bullet train. A first evening in Gion, on the back lanes.",
        meals: "Breakfast, lunch on the train",
        night: "Kyoto",
        stop: 2,
      },
      {
        d: "7",
        t: "Higashiyama at dawn",
        x: "Out by six for Kiyomizu-dera and the stone lanes below it, back for breakfast. Tea ceremony in the afternoon.",
        img: "japan-path",
        meals: "Breakfast",
        night: "Kyoto",
        stop: 2,
      },
      {
        d: "8",
        t: "Nara and the deer",
        x: "Forty-five minutes by train to the great Buddha, the deer park and a mossy walk to Kasuga shrine.",
        meals: "Breakfast, lunch",
        night: "Kyoto",
        stop: 3,
      },
      {
        d: "9",
        t: "A free day in Kyoto",
        x: "Your host has ideas: Fushimi Inari, the Philosopher’s Path, or a pottery class. Last dinner together.",
        img: "japan-torii",
        meals: "Breakfast, dinner",
        night: "Kyoto",
        stop: 2,
      },
      {
        d: "10",
        t: "Home, or onward",
        x: "Breakfast, then we put you on the train to Kansai airport. Stay longer if you like and we will book it.",
        meals: "Breakfast",
        night: null,
        stop: 2,
      },
    ],
    stays: [
      [
        "City hotel in Tokyo",
        "3 nights",
        "Near Ueno park. Compact, quiet, close to the train.",
      ],
      [
        "Lakeside ryokan, Kawaguchiko",
        "2 nights",
        "Tatami rooms, futon beds, hot-spring baths. Western beds on request.",
      ],
      [
        "Townhouse hotel in Kyoto",
        "4 nights",
        "A restored machiya-style building, walking distance from Gion.",
      ],
    ],
    inc: JAPAN_INC,
    dates: [
      ["2027-03-22", 3650, 3],
      ["2027-03-29", 3650, 0],
      ["2027-04-05", 3450, 7],
    ],
  },
  {
    id: "japan-three-days-under-fuji",
    place: "japan",
    title: "Three days under Fuji",
    length: "weekend",
    days: 3,
    nights: 2,
    type: "Private",
    size: "Just your party",
    price: 890,
    best: "Oct to Apr",
    pace: "Easy",
    walk: "5 km a day",
    start: "Tokyo",
    end: "Tokyo",
    cover: "japan-fuji",
    pos: "35% 50%",
    gallery: ["japan-fuji", "japan-summit", "japan-villages", "japan-garden"],
    line: "Two hours from Tokyo, a hot bath with a mountain in it.",
    intro:
      "An add-on for people who already have Tokyo sorted. We take you out to the lakes, put you in a ryokan that faces the mountain, and leave plenty of slack in the plan, because Fuji hides behind cloud when it feels like it.",
    highlights: [
      "A ryokan bath facing the mountain",
      "Lake Kawaguchi’s north shore by bike",
      "The Chureito Pagoda early in the day",
      "A walk through the old village at Saiko",
    ],
    stops: [
      ["Oishi Park", 138.746, 35.523, "t"],
      ["Kawaguchiko", 138.7644, 35.503, "b"],
      ["Chureito Pagoda", 138.8013, 35.501, "r"],
      ["Saiko village", 138.662, 35.499, "b"],
    ],
    plan: [
      {
        d: "1",
        t: "Out of the city",
        x: "Your driver collects you from your Tokyo hotel at ten. Lunch by the lake, then bikes along the north shore to Oishi Park. Bath, dinner, bed.",
        img: "japan-fuji",
        meals: "Lunch, dinner",
        night: "Kawaguchiko",
        stop: 0,
      },
      {
        d: "2",
        t: "The pagoda, then the forest",
        x: "An early start for the Chureito Pagoda while the air is clear. In the afternoon, the thatched houses at Saiko and a flat walk at the edge of the forest.",
        img: "japan-garden",
        meals: "Breakfast, dinner",
        night: "Kawaguchiko",
        stop: 2,
      },
      {
        d: "3",
        t: "One more bath",
        x: "Slow breakfast and a last soak. Back in Tokyo by mid-afternoon.",
        meals: "Breakfast",
        night: null,
        stop: 1,
      },
    ],
    stays: [
      [
        "Lakeside ryokan, Kawaguchiko",
        "2 nights",
        "A mountain-facing room with tatami floors. Dinner is served at the ryokan.",
      ],
    ],
    inc: [
      "Two ryokan nights with breakfast and dinner",
      "Private car from Tokyo and back",
      "A local guide on day two",
      "Bike hire",
      "An Offtrack host on call by phone",
    ],
    open: "Any day, October to April",
  },
  {
    id: "japan-kyoto-temple-by-temple",
    river: "kamo",
    place: "japan",
    title: "Kyoto, temple by temple",
    length: "week",
    days: 6,
    nights: 5,
    type: "Small group",
    size: "8 people at most",
    price: 2180,
    best: "Oct to Nov",
    pace: "Easy",
    walk: "7 km a day",
    start: "Kyoto",
    end: "Kyoto",
    cover: "japan-torii",
    pos: "50% 50%",
    gallery: [
      "japan-torii",
      "japan-path",
      "japan-blossom",
      "japan-pagoda",
      "japan-garden",
    ],
    line: "One city, five mornings, and the gates before anyone else gets there.",
    intro:
      "Kyoto has well over a thousand temples, and most visitors see the same six at the same time. We go to some of those at dawn and spend the rest of the day at the ones without a queue. It is a small group, because some of these gardens only have room for a few people.",
    highlights: [
      "Fushimi Inari’s gates at first light",
      "Zen gardens at Daitoku-ji with a resident guide",
      "Tea fields and a tasting in Uji",
      "A forest walk from Kurama to Kibune",
    ],
    stops: [
      ["Central Kyoto", 135.7649, 35.005, "r"],
      ["Fushimi Inari", 135.7727, 34.9671, "r"],
      ["Daitoku-ji", 135.7461, 35.0438, "l"],
      ["Uji", 135.8077, 34.8893, "r"],
      ["Kurama", 135.7709, 35.118, "r"],
      ["Arashiyama", 135.6728, 35.0094, "l"],
    ],
    plan: [
      {
        d: "1",
        t: "Arrive in Kyoto",
        x: "We meet you at Kyoto station. Walk Nishiki market with your host, then dinner together near the river.",
        meals: "Dinner",
        night: "Kyoto",
        stop: 0,
      },
      {
        d: "2",
        t: "The gates at first light",
        x: "Fushimi Inari is always open. We are walking by half past five, with the path almost to ourselves. Back for breakfast and a free afternoon.",
        img: "japan-torii",
        meals: "Breakfast",
        night: "Kyoto",
        stop: 1,
      },
      {
        d: "3",
        t: "Stone and moss",
        x: "Daitoku-ji is a walled village of small temples, each with its own garden. A guide who works there opens up what you are looking at. Lunch is Buddhist vegetarian.",
        img: "japan-path",
        meals: "Breakfast, lunch",
        night: "Kyoto",
        stop: 2,
      },
      {
        d: "4",
        t: "Tea in Uji",
        x: "South by local train to Byodo-in and the tea shops of Uji. A tasting with a grower, and a chance to grind your own matcha.",
        meals: "Breakfast",
        night: "Kyoto",
        stop: 3,
      },
      {
        d: "5",
        t: "Over the hill to Kibune",
        x: "A mountain train to Kurama and a forest walk over the ridge, about two hours with steps. Dinner by the river to finish.",
        meals: "Breakfast, dinner",
        night: "Kyoto",
        stop: 4,
      },
      {
        d: "6",
        t: "Bamboo, early",
        x: "Arashiyama’s bamboo grove at opening light for anyone who wants it. Then breakfast and goodbyes.",
        meals: "Breakfast",
        night: null,
        stop: 5,
      },
    ],
    stays: [
      [
        "Townhouse hotel in central Kyoto",
        "5 nights",
        "Low beds, cedar baths, a small garden. One base for the whole trip.",
      ],
    ],
    inc: [
      JAPAN_INC[0],
      JAPAN_INC[1],
      "Local trains and buses",
      JAPAN_INC[3],
      JAPAN_INC[4],
      "Tea tasting and temple guide",
    ],
    dates: [
      ["2027-04-12", 2180, 4],
      ["2027-10-18", 2180, 8],
      ["2027-11-08", 2320, 5],
      ["2027-11-15", 2320, 2],
    ],
  },
  {
    id: "japan-old-post-road",
    place: "japan",
    title: "The old post road",
    length: "fortnight",
    days: 12,
    nights: 11,
    type: "Small group",
    size: "10 people at most",
    price: 3890,
    best: "Apr to May, Oct to Nov",
    pace: "Active",
    walk: "Up to 14 km a day",
    start: "Tokyo",
    end: "Kanazawa",
    cover: "japan-villages",
    pos: "60% 50%",
    gallery: [
      "japan-villages",
      "japan-blossom",
      "japan-summit",
      "japan-garden",
      "japan-path",
    ],
    line: "Walk the Nakasendo between wooden towns, then cross the Alps to the sea.",
    intro:
      "The Nakasendo once linked Tokyo and Kyoto through the mountains. The stretch through the Kiso valley is still paved in stone and lined with inns. You walk the best parts of it with only a daypack, sleep in the old post towns, and carry on over the Alps to Kanazawa.",
    highlights: [
      "The stone path from Magome to Tsumago",
      "Nights in family-run inns in the Kiso valley",
      "Matsumoto’s black castle",
      "Kenroku-en garden in Kanazawa",
    ],
    stops: [
      ["Tokyo", 139.7671, 35.6812, "b"],
      ["Tsumago", 137.5955, 35.5772, "b"],
      ["Narai", 137.8107, 35.968, "r"],
      ["Matsumoto", 137.969, 36.2387, "r"],
      ["Takayama", 137.2588, 36.1461, "l"],
      ["Kanazawa", 136.6562, 36.5613, "t"],
    ],
    plan: [
      {
        d: "1–2",
        t: "Tokyo",
        x: "Arrive, sleep, and find your feet. On the second day we walk the start of the old road at Nihonbashi and pack for the hills.",
        meals: "Breakfast, one dinner",
        night: "Tokyo",
        stop: 0,
      },
      {
        d: "3",
        t: "Into the Kiso valley",
        x: "Train to Nagoya, then a smaller one into the mountains. Your main bag travels separately. Night in Magome.",
        img: "japan-villages",
        meals: "Breakfast, dinner",
        night: "Magome",
        stop: 1,
      },
      {
        d: "4",
        t: "Magome to Tsumago",
        x: "The classic stretch: about 8 km over a low pass, past waterwheels and a tea house, down into a town with no cars on its main street.",
        meals: "Breakfast, dinner",
        night: "Tsumago",
        stop: 1,
      },
      {
        d: "5–6",
        t: "Up the valley to Narai",
        x: "One longer day on foot, up to 14 km with a shortcut by train if you want it. Then a rest day in Narai, a full kilometre of dark wooden houses.",
        img: "japan-garden",
        meals: "Breakfasts, dinners",
        night: "Narai",
        stop: 2,
      },
      {
        d: "7",
        t: "Matsumoto",
        x: "A short train ride to the black castle and a wide-open town. Proper coffee returns.",
        meals: "Breakfast",
        night: "Matsumoto",
        stop: 3,
      },
      {
        d: "8–9",
        t: "Over the Alps to Takayama",
        x: "The bus crosses the mountains. Morning markets, sake breweries, and a folk village of thatched farmhouses.",
        img: "japan-summit",
        meals: "Breakfasts, one dinner",
        night: "Takayama",
        stop: 4,
      },
      {
        d: "10–11",
        t: "Kanazawa and the sea",
        x: "Kenroku-en in the early hours, the samurai lanes, and the fish market. Last dinner together.",
        meals: "Breakfasts, one dinner",
        night: "Kanazawa",
        stop: 5,
      },
      {
        d: "12",
        t: "Home",
        x: "About two and a half hours by shinkansen straight back to Tokyo. We come with you to the station.",
        meals: "Breakfast",
        night: null,
        stop: 5,
      },
    ],
    stays: [
      [
        "City hotel in Tokyo",
        "2 nights",
        "Near Tokyo station, for an easy start.",
      ],
      [
        "Family-run inns, Kiso valley",
        "4 nights",
        "Tatami rooms and home-cooked dinners. Bathrooms are often shared.",
      ],
      [
        "Small hotels in Matsumoto, Takayama and Kanazawa",
        "5 nights",
        "Private bathrooms, central, walkable.",
      ],
    ],
    inc: JAPAN_INC,
    dates: [
      ["2027-04-19", 3890, 6],
      ["2027-05-17", 3890, 10],
      ["2027-10-11", 3980, 4],
      ["2027-11-01", 3980, 10],
    ],
  },
  {
    id: "rajasthan-caravan-road",
    place: "rajasthan",
    title: "The caravan road",
    length: "week",
    days: 7,
    nights: 6,
    type: "Small group",
    size: "12 people at most",
    price: 1380,
    best: "Nov to Feb",
    pace: "Moderate",
    walk: "4 to 6 km a day",
    start: "Jodhpur",
    end: "Jaisalmer",
    cover: "rajasthan-riders",
    pos: "55% 50%",
    gallery: [
      "rajasthan-riders",
      "rajasthan-caravan",
      "rajasthan-camp",
      "rajasthan-fort",
      "rajasthan-dunes",
    ],
    line: "From the blue city to the dunes, the way the traders went.",
    intro:
      "Jaisalmer grew rich on camel caravans crossing the Thar. This trip follows the last stretch west: Jodhpur’s blue lanes, a night by the temples at Osian, then the golden fort and two nights in the desert. The final afternoon is by camel, or by jeep if you would rather.",
    highlights: [
      "Mehrangarh Fort in the morning light",
      "Two nights at a tented camp by the dunes",
      "A camel walk to a sunset ridge",
      "Folk musicians around the fire",
    ],
    stops: [
      ["Jodhpur", 73.0243, 26.2389, "b"],
      ["Osian", 72.906, 26.724, "r"],
      ["Jaisalmer", 70.9083, 26.9157, "t"],
      ["Khuri dunes", 70.7167, 26.6167, "b"],
    ],
    plan: [
      {
        d: "1",
        t: "The blue city",
        x: "We meet you at Jodhpur airport or station. Tea on the roof, a walk through the old lanes, and dinner with the fort lit up above you.",
        meals: "Dinner",
        night: "Jodhpur",
        stop: 0,
      },
      {
        d: "2",
        t: "Mehrangarh",
        x: "Up to the fort as it opens, with a guide who grew up below it. The spice market and stepwell after lunch.",
        img: "rajasthan-walls",
        meals: "Breakfast",
        night: "Jodhpur",
        stop: 0,
      },
      {
        d: "3",
        t: "Osian",
        x: "Ninety minutes north to carved temples at the edge of the sand. First night under a big sky.",
        meals: "Breakfast, lunch, dinner",
        night: "Osian",
        stop: 1,
      },
      {
        d: "4",
        t: "West to Jaisalmer",
        x: "The longest drive of the trip, about four hours with a stop for lunch. Reach the fort as it turns gold.",
        img: "rajasthan-fort",
        meals: "Breakfast, lunch",
        night: "Jaisalmer",
        stop: 2,
      },
      {
        d: "5",
        t: "Inside the golden fort",
        x: "People still live inside these walls. Morning with a local guide, then the merchants’ havelis. In the late afternoon, out to camp.",
        meals: "Breakfast, dinner",
        night: "Desert camp, Khuri",
        stop: 2,
      },
      {
        d: "6",
        t: "With the caravan",
        x: "A village visit in the morning and shade at midday. After four, saddle up for the ridge, about an hour each way. Dinner, a fire, and music.",
        img: "rajasthan-sun",
        meals: "Breakfast, lunch, dinner",
        night: "Desert camp, Khuri",
        stop: 3,
      },
      {
        d: "7",
        t: "Sunrise, then home",
        x: "Tea on the dunes at first light. Back to Jaisalmer for flights and trains.",
        meals: "Breakfast",
        night: null,
        stop: 2,
      },
    ],
    stays: [
      [
        "Haveli hotel in Jodhpur",
        "2 nights",
        "A restored townhouse with a rooftop facing the fort.",
      ],
      [
        "Dune camp at Osian",
        "1 night",
        "Large tents with real beds and private bathrooms.",
      ],
      [
        "Sandstone hotel in Jaisalmer",
        "1 night",
        "Outside the walls, to spare the fort’s old drains.",
      ],
      [
        "Tented camp near Khuri",
        "2 nights",
        "Real beds, hot-water buckets, private bathrooms, no loud generators at night.",
      ],
    ],
    inc: [...RAJ_INC, "Camel walk, or a jeep if you prefer"],
    dates: [
      ["2027-01-16", 1380, 2],
      ["2027-02-06", 1380, 6],
      ["2027-02-20", 1380, 9],
      ["2027-11-13", 1450, 12],
      ["2027-12-04", 1450, 12],
    ],
  },
  {
    id: "rajasthan-golden-fort-weekend",
    place: "rajasthan",
    title: "Golden fort weekend",
    length: "weekend",
    days: 3,
    nights: 2,
    type: "Private",
    size: "Just your party",
    price: 420,
    best: "Nov to Feb",
    pace: "Easy",
    walk: "4 km a day",
    start: "Jaisalmer",
    end: "Jaisalmer",
    cover: "rajasthan-fort",
    pos: "50% 60%",
    gallery: [
      "rajasthan-fort",
      "rajasthan-walls",
      "rajasthan-village",
      "rajasthan-camp",
    ],
    line: "One night in the city, one night on the sand.",
    intro:
      "Jaisalmer is small enough to do well in a weekend. Fly or take the overnight train in, see the fort and the havelis on day one, and be in the dunes by the second evening.",
    highlights: [
      "Jaisalmer Fort with a guide who lives there",
      "Patwon ki Haveli’s carved balconies",
      "The abandoned village of Kuldhara",
      "One night at a small desert camp",
    ],
    stops: [
      ["Jaisalmer Fort", 70.9126, 26.9127, "b"],
      ["Patwon ki Haveli", 70.9135, 26.93, "t"],
      ["Kuldhara", 70.788, 26.813, "r"],
      ["Sam dunes", 70.54, 26.833, "t"],
    ],
    plan: [
      {
        d: "1",
        t: "The fort and the havelis",
        x: "Pick-up from the station or airport. Fort in the morning, a long lunch, then the carved havelis when the sun gets low. Dinner on a roof.",
        img: "rajasthan-walls",
        meals: "Lunch, dinner",
        night: "Jaisalmer",
        stop: 0,
      },
      {
        d: "2",
        t: "Kuldhara and the dunes",
        x: "A free morning by Gadisar lake. After lunch, stop at Kuldhara, a village left empty some two hundred years ago, then reach camp for sunset.",
        img: "rajasthan-village",
        meals: "Breakfast, dinner",
        night: "Desert camp, Sam",
        stop: 2,
      },
      {
        d: "3",
        t: "First light",
        x: "Tea on the ridge before the sun is up. Breakfast, then back to town for your train or flight.",
        meals: "Breakfast",
        night: null,
        stop: 3,
      },
    ],
    stays: [
      [
        "Sandstone hotel in Jaisalmer",
        "1 night",
        "A rooftop with a full view of the fort.",
      ],
      [
        "Small camp near Sam",
        "1 night",
        "Set back from the busy stretch of dunes. Real beds, private bathrooms.",
      ],
    ],
    inc: [
      "Two nights with breakfast and dinner",
      "Private car and driver",
      "A local guide on day one",
      "Fort and haveli entry",
      "Station or airport transfers",
      "An Offtrack host on call by phone",
    ],
    open: "Any day, October to March",
  },
  {
    id: "rajasthan-forts-and-palaces",
    place: "rajasthan",
    title: "Forts and palaces",
    length: "fortnight",
    days: 12,
    nights: 11,
    type: "Small group",
    size: "12 people at most",
    price: 2290,
    best: "Nov to Feb",
    pace: "Moderate",
    walk: "5 to 7 km a day",
    start: "Jaipur",
    end: "Udaipur",
    cover: "rajasthan-walls",
    pos: "50% 50%",
    gallery: [
      "rajasthan-walls",
      "rajasthan-fort",
      "rajasthan-caravan",
      "rajasthan-dunes",
      "rajasthan-trail",
    ],
    line: "Pink, blue, gold and white: four cities, one long loop.",
    intro:
      "This is the full picture. Jaipur, Pushkar, Jodhpur, Jaisalmer and Udaipur, with two or more nights in most of them, so you are not living out of a car. Every fort comes with a guide from that city, and every long drive has a good lunch in the middle.",
    highlights: [
      "Amber Fort before the heat",
      "Evening prayers by the lake in Pushkar",
      "A night in the Thar desert",
      "The marble temple at Ranakpur",
      "Udaipur by boat at sunset",
    ],
    stops: [
      ["Jaipur", 75.8235, 26.9239, "t"],
      ["Pushkar", 74.5511, 26.4899, "b"],
      ["Jodhpur", 73.0243, 26.2389, "l"],
      ["Jaisalmer", 70.9083, 26.9157, "t"],
      ["Ranakpur", 73.472, 25.116, "l"],
      ["Udaipur", 73.7125, 24.5854, "r"],
    ],
    plan: [
      {
        d: "1–3",
        t: "Jaipur",
        x: "Arrive and settle in. Amber Fort as it opens, the City Palace and the old observatory, and an afternoon with a block-printing family.",
        img: "rajasthan-walls",
        meals: "Breakfasts, two dinners",
        night: "Jaipur",
        stop: 0,
      },
      {
        d: "4",
        t: "Pushkar",
        x: "Three hours west to a small town around a holy lake. Watch the evening prayers from the steps. The town is vegetarian and alcohol-free.",
        meals: "Breakfast, dinner",
        night: "Pushkar",
        stop: 1,
      },
      {
        d: "5–6",
        t: "Jodhpur",
        x: "Mehrangarh Fort, the blue lanes and the clock-tower market. One evening is free.",
        meals: "Breakfasts, one lunch",
        night: "Jodhpur",
        stop: 2,
      },
      {
        d: "7–8",
        t: "Jaisalmer and the Thar",
        x: "The living fort, the havelis, then a night at camp with camels at sunset and a fire after dinner.",
        img: "rajasthan-caravan",
        meals: "Breakfasts, two dinners",
        night: "Jaisalmer, desert camp",
        stop: 3,
      },
      {
        d: "9",
        t: "The long road south",
        x: "The big driving day, broken by a swim and an overnight stop back near Jodhpur.",
        img: "rajasthan-trail",
        meals: "Breakfast, lunch, dinner",
        night: "Near Jodhpur",
        stop: 2,
      },
      {
        d: "10",
        t: "Ranakpur",
        x: "A white marble temple held up by more than fourteen hundred carved pillars, with a green valley around it. On to Udaipur by evening.",
        meals: "Breakfast, lunch",
        night: "Udaipur",
        stop: 4,
      },
      {
        d: "11",
        t: "Udaipur",
        x: "The City Palace in the morning, miniature painters after lunch, and a boat on Lake Pichola for sunset. Last dinner together.",
        meals: "Breakfast, dinner",
        night: "Udaipur",
        stop: 5,
      },
      {
        d: "12",
        t: "Home",
        x: "Breakfast by the lake and a transfer to Udaipur airport.",
        meals: "Breakfast",
        night: null,
        stop: 5,
      },
    ],
    stays: [
      [
        "Heritage hotel in Jaipur",
        "3 nights",
        "A former family mansion with a courtyard pool.",
      ],
      [
        "Garden hotel in Pushkar",
        "1 night",
        "Ten minutes’ walk from the lake.",
      ],
      [
        "Haveli hotels in and near Jodhpur",
        "3 nights",
        "Fort views on the first stay, a pool on the second.",
      ],
      [
        "Jaisalmer hotel and desert camp",
        "2 nights",
        "One night in town, one in a tent with a real bed.",
      ],
      [
        "Lakeside hotel in Udaipur",
        "2 nights",
        "Lake-facing rooms when available.",
      ],
    ],
    inc: RAJ_INC,
    dates: [
      ["2027-01-09", 2290, 4],
      ["2027-02-13", 2290, 8],
      ["2027-11-06", 2380, 12],
      ["2027-11-27", 2380, 11],
    ],
  },
  {
    id: "rajasthan-lake-and-sand",
    place: "rajasthan",
    title: "Lake and sand",
    length: "week",
    days: 6,
    nights: 5,
    type: "Private",
    size: "Made for two",
    price: 1690,
    best: "Nov to Feb",
    pace: "Very easy",
    walk: "3 km a day",
    start: "Udaipur",
    end: "Jodhpur",
    cover: "rajasthan-camp",
    pos: "40% 60%",
    gallery: [
      "rajasthan-camp",
      "rajasthan-sun",
      "rajasthan-dunes",
      "rajasthan-village",
    ],
    line: "A honeymoon in two halves: marble by the water, canvas on the dunes.",
    intro:
      "Our honeymoon route. Three nights beside the lake in Udaipur, a slow drive through the hills, then two nights in a private tent with nobody else on the ridge. Everything is private, and most things can move if you wake up late.",
    highlights: [
      "A lake-facing room in Udaipur",
      "A private boat at sunset",
      "Lunch in the Ranakpur valley",
      "A tent for two with a private dinner on the dunes",
    ],
    stops: [
      ["Udaipur", 73.7125, 24.5854, "r"],
      ["Ranakpur", 73.472, 25.116, "r"],
      ["Osian dunes", 72.906, 26.724, "t"],
      ["Jodhpur", 73.0243, 26.2389, "r"],
    ],
    plan: [
      {
        d: "1",
        t: "Udaipur, by water",
        x: "We meet you at the airport and bring you to the hotel by boat. The rest of the day is for the room and the view.",
        meals: "Dinner",
        night: "Udaipur",
        stop: 0,
      },
      {
        d: "2",
        t: "The palace, late",
        x: "A private guide at the City Palace whenever you are up. A boat for two on Lake Pichola at sunset.",
        meals: "Breakfast",
        night: "Udaipur",
        stop: 0,
      },
      {
        d: "3",
        t: "Nothing at all",
        x: "A free day. A cooking lesson, a massage or a bike ride around the lake can be added the night before.",
        meals: "Breakfast",
        night: "Udaipur",
        stop: 0,
      },
      {
        d: "4",
        t: "Through the hills to the dunes",
        x: "Drive north by way of the Ranakpur temple and lunch in the valley. Reach the dunes for a late dinner. It is a full day, about six hours on the road.",
        img: "rajasthan-dunes",
        meals: "Breakfast, lunch, dinner",
        night: "Desert camp, Osian",
        stop: 1,
      },
      {
        d: "5",
        t: "Your own ridge",
        x: "Sleep in. A short camel ride before sunset, then dinner on the sand, just the two of you and a cook who knows when to leave.",
        img: "rajasthan-sun",
        meals: "Breakfast, lunch, dinner",
        night: "Desert camp, Osian",
        stop: 2,
      },
      {
        d: "6",
        t: "Out through Jodhpur",
        x: "Ninety minutes to Jodhpur. See the fort if your flight allows it.",
        meals: "Breakfast",
        night: null,
        stop: 3,
      },
    ],
    stays: [
      [
        "Lakeside hotel in Udaipur",
        "3 nights",
        "A lake-facing double, guaranteed.",
      ],
      [
        "Private tent at Osian",
        "2 nights",
        "Set apart from the main camp, with its own bathroom and deck.",
      ],
    ],
    inc: [
      "Five nights with breakfast, and dinners as marked",
      "Private car and driver throughout",
      "Private guides in Udaipur and Ranakpur",
      "Sunset boat and camel ride",
      "All entry tickets in the plan",
      "An Offtrack host on call by phone",
    ],
    open: "Any day, November to March",
  },
];

export const TRIPS: Trip[] = TRIP_DATA.map((trip) => ({ ...trip, exc: EXC }));

export const LENGTHS: Record<TripLength, string> = {
  weekend: "Weekend",
  week: "One week",
  fortnight: "Two weeks",
  slow: "A month",
};

export const FAQ: Record<
  PlaceId | "all",
  [question: string, answer: string][]
> = {
  paris: [
    [
      "How do I get there?",
      "Fly to Charles de Gaulle or Orly, or arrive by train. We pick you up on day one if you land between 8am and 8pm.",
    ],
    [
      "What should I pack?",
      "Shoes you can walk in all day, a light rain jacket in any month, and one outfit for a nice dinner.",
    ],
  ],
  japan: [
    [
      "How do I get there?",
      "Fly into Tokyo (Haneda or Narita) or Osaka (Kansai), depending on where the trip starts. We send train directions and a pre-paid transit card before you go.",
    ],
    [
      "What should I pack?",
      "Slip-on shoes, since you will take them off a lot. Socks without holes. Layers in spring and autumn, when evenings are cold.",
    ],
  ],
  rajasthan: [
    [
      "How do I get there?",
      "Fly to Delhi or Mumbai, then on to Jaipur, Jodhpur, Jaisalmer or Udaipur. Trains work well too. We can book the connecting leg for you.",
    ],
    [
      "What should I pack?",
      "Loose cotton, a scarf for temples and dust, sunscreen, and a warm jacket. Desert nights in December and January get close to freezing.",
    ],
  ],
  all: [
    [
      "Can I change or cancel?",
      "Sample policy: full refund up to 60 days before you leave, half up to 30 days, and nothing after that. You can hand your place to a friend at any time.",
    ],
    [
      "Is it suitable for me?",
      "Tell us about mobility, diet or health needs when you enquire. We will say honestly whether a trip works, and change what we can.",
    ],
  ],
};

// Picture captions, also used as alt text.
export const CAPTIONS = {
  "paris-fountains": "The Trocadéro fountains, facing the tower",
  "paris-river": "A boat on the Seine at sunset",
  "paris-lawn": "Under the trees on the Champ de Mars",
  "paris-tower": "The tower with the sun behind it",
  "paris-rooftops": "Zinc rooftops, golden hour",
  "paris-iron": "Looking up through the ironwork",
  "paris-street": "A Haussmann corner at the end of the day",
  "paris-bend": "The Seine bending through the city",
  "paris-champ": "The Champ de Mars from above",
  "japan-valley": "Pagoda, torii and Fuji at dusk",
  "japan-path": "The lantern path at first light",
  "japan-pagoda": "The pagoda from below",
  "japan-fuji": "Fuji above the blossom",
  "japan-blossom": "Cherry trees in full bloom",
  "japan-summit": "Snow on the summit",
  "japan-villages": "Villages in the valley",
  "japan-garden": "The garden from the hillside",
  "japan-torii": "The torii among the cherry trees",
  "rajasthan-riders": "Riders in the caravan",
  "rajasthan-caravan": "The caravan setting out",
  "rajasthan-camp": "Camp on the slope",
  "rajasthan-fort": "The fort across the dunes",
  "rajasthan-dunes": "The Thar from the ridge",
  "rajasthan-walls": "Sandstone walls and bastions",
  "rajasthan-village": "A village at the edge of the sand",
  "rajasthan-sun": "Riding out as the sun drops",
  "rajasthan-trail": "On the trail",
};

// Simplified river lines for the in-city maps, [longitude, latitude].
export const RIVERS: Record<RiverId, River> = {
  seine: {
    name: "Seine",
    at: [2.3108, 48.8636],
    line: [
      [2.42, 48.95],
      [2.33, 48.937],
      [2.27, 48.908],
      [2.233, 48.87],
      [2.221, 48.84],
      [2.23, 48.824],
      [2.26, 48.833],
      [2.269, 48.8385],
      [2.2755, 48.8465],
      [2.2876, 48.8557],
      [2.292, 48.8598],
      [2.3017, 48.8634],
      [2.3108, 48.8636],
      [2.3194, 48.8635],
      [2.3302, 48.86],
      [2.3415, 48.857],
      [2.35, 48.8533],
      [2.3585, 48.85],
      [2.3655, 48.845],
      [2.3748, 48.8385],
      [2.395, 48.826],
      [2.41, 48.818],
      [2.42, 48.77],
      [2.4, 48.7],
    ],
  },
  kamo: {
    name: "Kamo river",
    at: [135.736, 34.918],
    line: [
      [135.715, 35.2],
      [135.73, 35.1],
      [135.757, 35.06],
      [135.7717, 35.03],
      [135.7712, 35.005],
      [135.769, 34.985],
      [135.751, 34.956],
      [135.735, 34.935],
      [135.72, 34.9],
      [135.7, 34.87],
      [135.64, 34.8],
    ],
  },
};

/** Trip ids are prefixed with their place, which the URL already carries. */
export function tripSlug(trip: Trip) {
  return trip.id.slice(trip.place.length + 1);
}

export function tripHref(trip: Trip) {
  return `/${trip.place}/${tripSlug(trip)}`;
}

export function tripsIn(place: PlaceId) {
  return TRIPS.filter((trip) => trip.place === place);
}

export function findTrip(place: string, slug: string) {
  return TRIPS.find((trip) => trip.place === place && tripSlug(trip) === slug);
}

export function imageSrc(image: ImageId) {
  return `/images/${image}.jpg`;
}
