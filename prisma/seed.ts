// Fills the database with what we already know about the choir.
// Run with: npx prisma db seed   (safe to run again: upsert never creates duplicates)
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  CommitteeRole,
  EventType,
  PrismaClient,
  type Prisma,
} from "../src/generated/prisma/client";

// Its own client: src/lib/db.ts is "server-only" and only works inside Next.js
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

/** "Jérémie Bizimana" → "jeremie-bizimana" */
function slugify(name: string): string {
  return name
    .normalize("NFD") // "é" becomes "e" + an accent mark...
    .replace(/[̀-ͯ]/g, "") // ...and the accent marks are removed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // spaces and symbols become "-"
    .replace(/^-|-$/g, ""); // no "-" at the start or the end
}

// ─── Events ───
// Sources: christusregnat.rw and press articles (see docs/FEATURES.md §1).
// When the start time is unknown, we store midnight Kigali time and only show the date.
const events: Prisma.EventCreateInput[] = [
  {
    slug: "christus-regnat-jean-claude-gianadda-2019",
    type: EventType.CONCERT,
    title: "Christus Regnat & Jean-Claude Gianadda",
    startsAt: new Date("2019-10-05T00:00:00+02:00"), // announced for 5 and 6 October 2019
    endsAt: new Date("2019-10-06T23:59:00+02:00"),
    guests: ["Jean-Claude Gianadda"],
  },
  {
    slug: "ibweranganzo-2023",
    type: EventType.CONCERT,
    title: "iBweranganzo 2023",
    startsAt: new Date("2023-11-19T16:00:00+02:00"), // the press gives both 16:00 and 18:00
    venue: "Camp Kigali (Kigali Conference and Exhibition Village)",
    edition: 1,
    guests: ["Andy Bumuntu", "Josh Ishimwe"],
  },
  {
    slug: "ibweranganzo-2024",
    type: EventType.CONCERT,
    title: "iBweranganzo 2024",
    startsAt: new Date("2024-11-03T00:00:00+02:00"), // start time unknown
    venue: "Lemigo Hotel, Kigali",
    edition: 2,
    guests: ["Mani Martin"],
  },
  {
    slug: "ibweranganzo-2026",
    type: EventType.CONCERT,
    title: "iBweranganzo 2026",
    startsAt: new Date("2026-11-29T16:00:00+02:00"),
    endsAt: new Date("2026-11-29T20:00:00+02:00"),
    venue: "Saint Famille Hotel, Kigali",
    ticketsUrl: "https://www.christusregnat.rw/ibweranganzo",
    isFeatured: true,
    edition: 3,
    coverImage: "/events/ibweranganzo-2026/02.jpg", // the choir on stage that evening
  },
];

// ─── Highlights, videos and photos of each event ───
// Highlights: christusregnat.rw/ibweranganzo and press (AllAfrica, The New Times).
// Videos: the choir's YouTube channel (@IshemaRidashonga). The first video is the main one and the cover.
// Composers and soloists come from the video titles. Photos: christusregnat.rw.
// The Kinyarwanda texts still need a review by a native speaker.
type VideoDetails = { composer?: string; featuring?: string; isSong?: boolean };

type EventDetails = {
  highlight: { en: string; fr: string; rw: string };
  videos: [youtubeId: string, title: string, details?: VideoDetails][];
  photos?: string[]; // files in public/, in the order the gallery shows them
};

const gianadda = { composer: "Jean-Claude Gianadda" };
const rugamba = { composer: "Rugamba Cyprien" };
const handel = { composer: "G. F. Handel" };
const notASong = { isSong: false };

const eventDetails: Record<string, EventDetails> = {
  "christus-regnat-jean-claude-gianadda-2019": {
    highlight: {
      en: "French singer-songwriter Jean-Claude Gianadda brought his Rwanda tour to Kigali and sang his best-loved songs with the choir: Magnificat, Dieu seul suffit, Trouver dans ma vie ta présence and more.",
      fr: "Lors de sa tournée au Rwanda, l'auteur-compositeur français Jean-Claude Gianadda a chanté ses chants les plus aimés avec la chorale : Magnificat, Dieu seul suffit, Trouver dans ma vie ta présence et bien d'autres.",
      rw: "Mu rugendo rwe mu Rwanda, umuhanzi w'Umufaransa Jean-Claude Gianadda yaririmbanye na korali indirimbo ze zikunzwe: Magnificat, Dieu seul suffit, Trouver dans ma vie ta présence n'izindi.",
    },
    videos: [
      ["dLCNsAGNdSo", "Magnificat", gianadda],
      ["U9dN-08D7qk", "Dieu seul suffit", gianadda],
      ["WsBeBkDks9Q", "Trouver dans ma vie ta présence", gianadda],
      ["5dhl49whOFc", "Tu es parti", gianadda],
      ["Pg1W-xi7iGE", "Il y a quelque part", gianadda],
      ["6d-_XcNOCAE", "Des ponts", gianadda],
      ["6FXQS6II218", "Je bénirai le Seigneur", gianadda],
      ["_EenArHPOMs", "Une chanson", gianadda],
      ["HYlIUzF32mg", "Christus Regnat Hymn"],
    ],
  },
  "ibweranganzo-2023": {
    highlight: {
      en: "The very first iBweranganzo. It launched the Dusangire Lunch campaign and set the choir's signature blend of gospel, Rwandan traditional music and classical works, from Exultate to Mama Shenge with Andy Bumuntu.",
      fr: "Le tout premier iBweranganzo. Il a lancé la campagne Dusangire Lunch et posé le style de la chorale : gospel, musique traditionnelle rwandaise et œuvres classiques, d'Exultate à Mama Shenge avec Andy Bumuntu.",
      rw: "iBweranganzo ya mbere. Yatangije ubukangurambaga bwa Dusangire Lunch, inagaragaza umwihariko wa korali: indirimbo z'Imana, iz'umuco nyarwanda n'iza kera z'abahanga, kuva kuri Exultate kugeza kuri Mama Shenge hamwe na Andy Bumuntu.",
    },
    videos: [
      ["87VU1FMNqTI", "Full concert", notASong],
      ["Hrz9OCUkSOA", "Mama Shenge", { featuring: "Andy Bumuntu" }],
      ["65AmarueA0A", "Exultate"],
      ["nzFfWqynKVc", "Lascia ch'io pianga", { ...handel, featuring: "Isimbi" }],
      ["0YowjyXfQAc", "Igipimo cy'Urukundo", rugamba],
      ["E90HIZUDlu4", "Nyaruguru"],
      ["75vgHXc8YRE", "Uhoraho ni Umwami", { composer: "N. Valens" }],
      ["C9fm2w8HhI0", "Roho yanjye"],
      ["u0IKsn1YLEs", "Icyishongoro cy'Ubucungurwe"],
      ["HQ25hWxncK0", "Inkotanyi cyane"],
      ["mv_3SpskAJw", "Igisingizo cya Bikiramariya"],
    ],
    photos: Array.from(
      { length: 12 },
      (_, i) => `/events/ibweranganzo-2023/${String(i + 1).padStart(2, "0")}.jpg`,
    ),
  },
  "ibweranganzo-2024": {
    highlight: {
      en: "The second edition moved to a bigger venue and sang in Kinyarwanda, English and French, from Handel's Hallelujah and O Fortuna to the classics of Rugamba Cyprien. Hundreds came in support of Dusangire Lunch, and Father Innocent Consolateur represented Cardinal Antoine Kambanda.",
      fr: "La deuxième édition a changé de salle pour accueillir plus de monde et a chanté en kinyarwanda, en anglais et en français, de l'Alléluia de Haendel et O Fortuna aux classiques de Rugamba Cyprien. Des centaines de personnes sont venues soutenir Dusangire Lunch, et l'abbé Innocent Consolateur représentait le cardinal Antoine Kambanda.",
      rw: "Ku nshuro ya kabiri, igitaramo cyabereye ahantu hagutse kandi kiririmbwamo indirimbo mu Kinyarwanda, Icyongereza n'Igifaransa, kuva kuri Hallelujah ya Handel na O Fortuna kugeza ku ndirimbo za Rugamba Cyprien. Abantu amagana baje gushyigikira Dusangire Lunch, kandi Padiri Innocent Consolateur yari ahagarariye Antoine Cardinal Kambanda.",
    },
    videos: [
      ["QC89AZwvJ7U", "Rwagasabo", { featuring: "Mani Martin" }],
      ["PVhZnoOjbn0", "Rejoice O Judah & Hallelujah, Amen", handel],
      ["RMvUQJbJMCQ", "O Fortuna", { composer: "Carl Orff" }],
      ["pxtvArPhZUw", "Amakombe y'u Rwanda", rugamba],
      ["-KnxFccM8Ww", "Shimirwa Mukiza", rugamba],
      ["iUOT2JqDFdE", "Igipimo cy'Urukundo", rugamba],
      ["q1pTUOI0XnM", "Urahirwa Bikiramariya"],
      ["kqvqlyZm-nU", "Igicumbi cy'Uburere", { composer: "Oreste Niyonzima" }],
      ["iwinBS2Ep_U", "Paradizo"],
      ["klSJXO9abYs", "Trouver dans ma vie ta présence", gianadda],
      ["lTOcLdAYkns", "Come let us sing"],
      ["vyHMBMyaOB0", "Twigishe gusenga"],
    ],
  },
  "ibweranganzo-2026": {
    // Sources: paradise.rw (year review, December 2026) and the choir's YouTube channel
    highlight: {
      en: "The third edition celebrated the choir's 20th anniversary. Christus Regnat began in 2006 at Centre Christus in Remera with fewer than 20 singers; twenty years later, it filled the evening with its own songs and works by other composers.",
      fr: "La troisième édition a célébré les 20 ans de la chorale. Christus Regnat est née en 2006 au Centre Christus de Remera avec moins de 20 choristes ; vingt ans plus tard, elle a animé la soirée avec ses propres chants et des œuvres d'autres compositeurs.",
      rw: "Igitaramo cya gatatu cyizihije isabukuru y'imyaka 20 ya korali. Christus Regnat yatangiye mu 2006 muri Centre Christus i Remera, ifite abaririmbyi batageze kuri 20; nyuma y'imyaka 20, yaririmbye indirimbo zayo n'iz'abandi bahanzi.",
    },
    videos: [
      ["bmGhUfk2N5Y", "Umunsi w'Uhoraho", { composer: "Wellars Bahati" }],
      ["3w0t0SYVwxk", "Concert recap (IGIHE)", notASong],
      ["oZO9-AVtqjg", "20th anniversary celebration (InyaRwanda TV)", notASong],
      ["9julZC7aGjU", "Reactions after the concert (InyaRwanda TV)", notASong],
      ["8Jwnxaboc-U", "Rehearsals before the concert (InyaRwanda TV)", notASong],
      ["cZgxo8MNi7c", "Invitation to the concert (B&B)", notASong],
    ],
    // Photos by Olivier Mugwiza, paid for by the choir
    photos: Array.from(
      { length: 50 },
      (_, i) => `/events/ibweranganzo-2026/${String(i + 1).padStart(2, "0")}.jpg`,
    ),
  },
};

// ─── Committees, one per 2-year mandate since the choir was founded ───
// Real people are marked "real:". All other names are invented for now
// and will be replaced with the real committees.
const { PRESIDENT, VICE_PRESIDENT, TECHNICAL_VICE_PRESIDENT, SECRETARY, ACCOUNTANT } =
  CommitteeRole;

type SeedTerm = {
  startYear: number;
  endYear: number;
  members: [CommitteeRole, string][]; // [role, full name]
};

const terms: SeedTerm[] = [
  {
    startYear: 2006,
    endYear: 2008,
    members: [
      [PRESIDENT, "Jean Bosco Hakizimana"],
      [VICE_PRESIDENT, "Marie Claire Mukandayisenga"],
      [TECHNICAL_VICE_PRESIDENT, "Innocent Nshimiyimana"],
      [SECRETARY, "Solange Uwamahoro"],
      [ACCOUNTANT, "Celestin Mbonigaba"],
    ],
  },
  {
    startYear: 2008,
    endYear: 2010,
    members: [
      [PRESIDENT, "Theogene Twagirayezu"],
      [VICE_PRESIDENT, "Vestine Mukarugwiza"],
      [TECHNICAL_VICE_PRESIDENT, "Fabrice Ndayisaba"],
      [SECRETARY, "Esperance Nyiraneza"],
      [ACCOUNTANT, "Gilbert Rukundo"],
    ],
  },
  {
    startYear: 2010,
    endYear: 2012,
    members: [
      [PRESIDENT, "Didier Ntwari"],
      [VICE_PRESIDENT, "Chantal Mukeshimana"],
      [TECHNICAL_VICE_PRESIDENT, "Aimable Hategekimana"],
      [SECRETARY, "Yvonne Uwera"],
      [ACCOUNTANT, "Jean Paul Niyibizi"],
    ],
  },
  {
    startYear: 2012,
    endYear: 2014,
    members: [
      [PRESIDENT, "Eugene Murenzi"],
      [VICE_PRESIDENT, "Annonciata Mukamurenzi"],
      [TECHNICAL_VICE_PRESIDENT, "Valens Nsengiyumva"],
      [SECRETARY, "Liliane Ishimwe"],
      [ACCOUNTANT, "Felix Nzabonimpa"],
    ],
  },
  {
    startYear: 2014,
    endYear: 2016,
    members: [
      [PRESIDENT, "Jean de Dieu Mugabo"],
      [VICE_PRESIDENT, "Immaculee Mukashema"],
      [TECHNICAL_VICE_PRESIDENT, "Gaspard Munyaneza"],
      [SECRETARY, "Sandrine Umuhoza"],
      [ACCOUNTANT, "Callixte Niyomugabo"],
    ],
  },
  {
    startYear: 2016,
    endYear: 2018,
    members: [
      [PRESIDENT, "Alphonse Kayitare"],
      [VICE_PRESIDENT, "Jeanne d'Arc Uwizeye"],
      [TECHNICAL_VICE_PRESIDENT, "Martin Ndagijimana"],
      [SECRETARY, "Beata Mukantwari"],
      [ACCOUNTANT, "Silas Harerimana"],
    ],
  },
  {
    startYear: 2018,
    endYear: 2020,
    members: [
      [PRESIDENT, "Etienne Gatera"],
      [VICE_PRESIDENT, "Odette Uwamariya"],
      [TECHNICAL_VICE_PRESIDENT, "Pacifique Iradukunda"],
      [SECRETARY, "Nadine Umulisa"],
      [ACCOUNTANT, "Damascene Ntawukuriryayo"],
    ],
  },
  {
    startYear: 2020,
    endYear: 2022,
    members: [
      [PRESIDENT, "Frederic Niyonsaba"],
      [VICE_PRESIDENT, "Angelique Mukarusanga"],
      [TECHNICAL_VICE_PRESIDENT, "Samuel Kwizera"],
      [SECRETARY, "Divine Ingabire"],
      [ACCOUNTANT, "Jean Claude Bayingana"],
    ],
  },
  {
    startYear: 2022,
    endYear: 2024,
    members: [
      [PRESIDENT, "Alice La Douce Nyaruhirira"], // real: President in 2023
      [VICE_PRESIDENT, "Josiane Ingabire"],
      [TECHNICAL_VICE_PRESIDENT, "Jérémie Bizimana"], // real: technical deputy in 2023 (press)
      [SECRETARY, "Emmanuel Niyonzima"],
      [ACCOUNTANT, "Clarisse Umutoni"],
    ],
  },
  {
    startYear: 2024,
    endYear: 2026,
    members: [
      [PRESIDENT, "Jean Paul Mbarushimana"], // real: President at iBweranganzo, Nov 2024 (AllAfrica)
      [VICE_PRESIDENT, "Grace Uwase"],
      [TECHNICAL_VICE_PRESIDENT, "Patrick Habimana"],
      [SECRETARY, "Diane Mukamana"],
      [ACCOUNTANT, "Olivier Nkurunziza"],
    ],
  },
  {
    startYear: 2026,
    endYear: 2028,
    members: [
      [PRESIDENT, "Christophe Semuhungu"],
      [VICE_PRESIDENT, "Alice La Douce Nyaruhirira"], // real: current Vice-President
      [TECHNICAL_VICE_PRESIDENT, "Donat Niyobuhungiro"],
      [SECRETARY, "Claudette Uwimana"],
      [ACCOUNTANT, "Seraphine Nyirahabimana"],
    ],
  },
];

// Everyone who appears in a committee, each person once (Alice is in two terms)
const names = [...new Set(terms.flatMap((term) => term.members.map(([, name]) => name)))];

async function main() {
  for (const event of events) {
    const saved = await prisma.event.upsert({
      where: { slug: event.slug },
      update: event,
      create: event,
    });

    const details = eventDetails[event.slug];
    if (!details) continue;

    for (const [locale, highlight] of Object.entries(details.highlight)) {
      await prisma.eventTranslation.upsert({
        where: { eventId_locale: { eventId: saved.id, locale } },
        update: { highlight },
        create: { eventId: saved.id, locale, highlight },
      });
    }

    // Videos and photos are replaced as a whole, so reordering or removing one here just works
    await prisma.eventVideo.deleteMany({ where: { eventId: saved.id } });
    await prisma.eventVideo.createMany({
      data: details.videos.map(([youtubeId, title, extra], position) => ({
        eventId: saved.id,
        youtubeId,
        title,
        ...extra,
        position,
      })),
    });

    await prisma.eventPhoto.deleteMany({ where: { eventId: saved.id } });
    await prisma.eventPhoto.createMany({
      data: (details.photos ?? []).map((src, position) => ({ eventId: saved.id, src, position })),
    });
  }

  for (const fullName of names) {
    const slug = slugify(fullName);
    await prisma.person.upsert({
      where: { slug },
      update: { fullName },
      create: { slug, fullName },
    });
  }

  for (const { members, ...term } of terms) {
    const savedTerm = await prisma.term.upsert({
      where: { startYear: term.startYear },
      update: term,
      create: term,
    });

    for (const [role, name] of members) {
      const person = { connect: { slug: slugify(name) } };
      await prisma.committeeMember.upsert({
        // @@unique([termId, role]) in the schema becomes this "termId_role" key
        where: { termId_role: { termId: savedTerm.id, role } },
        update: { person },
        create: { role, term: { connect: { id: savedTerm.id } }, person },
      });
    }
  }

  console.log(`Seeded ${events.length} events, ${names.length} people, ${terms.length} terms`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
