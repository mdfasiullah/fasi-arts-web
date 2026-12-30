import { db, ensureDbPragmas } from "./index";
import { artworks, inquiries, posters, printSizes, reviews } from "./schema";
import { count, eq } from "drizzle-orm";

const SEED_PRINT_SIZES = [
  {
    label: "A5",
    dimensions: "5.8 × 8.3 in (14.8 × 21 cm)",
    priceInr: 1500,
    priceUsd: 19,
    sortOrder: 1,
  },
  {
    label: "A4",
    dimensions: "8.3 × 11.7 in (21 × 29.7 cm)",
    priceInr: 2500,
    priceUsd: 31,
    sortOrder: 2,
  },
  {
    label: "A3",
    dimensions: "11.7 × 16.5 in (29.7 × 42 cm)",
    priceInr: 4000,
    priceUsd: 49,
    sortOrder: 3,
  },
  {
    label: "A2",
    dimensions: "16.5 × 23.4 in (42 × 59.4 cm)",
    priceInr: 6500,
    priceUsd: 79,
    sortOrder: 4,
  },
  {
    label: "A1",
    dimensions: "23.4 × 33.1 in (59.4 × 84.1 cm)",
    priceInr: 9500,
    priceUsd: 115,
    sortOrder: 5,
  },
];

const now = Date.now();

const SEED_ARTWORKS = [
  {
    catalogNumber: "FA-001",
    slug: "wheat-field-with-cypresses",
    title: "Wheat Field with Cypresses",
    artistName: "Fasi Studio — Heritage Edition",
    category: "Oil",
    medium: "Oil on Belgian Linen Canvas",
    dimensions: "28.8 × 36.7 in (73.2 × 93.4 cm)",
    yearCreated: "2026",
    priceInr: 42000,
    priceUsd: 520,
    description:
      "Thick impasto brushwork capturing sunlit golden wheat fields, billowing Provençal clouds, and deep emerald cypresses.",
    story:
      "Hand-painted in layered palette-knife strokes to bring museum-grade warmth and movement into contemporary living spaces.",
    imageUrl: "/artworks/wheat-field-cypresses.jpg",
    aspectRatio: "4/3",
    status: "available",
    featured: true,
    sortOrder: 1,
  },
  {
    catalogNumber: "FA-002",
    slug: "nocturne-velvet-portrait",
    title: "Nocturne Velvet Portrait",
    artistName: "Fasi Studio",
    category: "Portrait",
    medium: "Oil on Archival Canvas",
    dimensions: "36 × 24 in (91.4 × 61 cm)",
    yearCreated: "2026",
    priceInr: 58000,
    priceUsd: 690,
    description:
      "A poised, high-contrast formal portrait balancing obsidian velvet tones against luminous ivory skin highlights.",
    story:
      "Demonstrates our studio's signature classical glazing technique—available to commission as a bespoke personal portrait.",
    imageUrl: "/artworks/madame-x-portrait.jpg",
    aspectRatio: "3/4",
    status: "available",
    featured: true,
    sortOrder: 2,
  },
  {
    catalogNumber: "FA-003",
    slug: "royal-irises-in-bloom",
    title: "Royal Irises in Bloom",
    artistName: "Fasi Studio",
    category: "Oil",
    medium: "Oil on Stretched Canvas",
    dimensions: "29 × 36.2 in (73.7 × 92.1 cm)",
    yearCreated: "2026",
    priceInr: 38500,
    priceUsd: 465,
    description:
      "Vibrant cobalt and violet irises emerging from a sunlit pastel backdrop with expressive directional brushwork.",
    story:
      "Created as a centerpiece for minimalist white interiors seeking a calm yet unmistakable burst of botanical color.",
    imageUrl: "/artworks/irises-canvas.jpg",
    aspectRatio: "4/3",
    status: "available",
    featured: true,
    sortOrder: 3,
  },
  {
    catalogNumber: "FA-004",
    slug: "coastal-palm-study",
    title: "Coastal Palm Study",
    artistName: "Fasi Studio",
    category: "Watercolor",
    medium: "Watercolor & Graphite on 300gsm Cotton Paper",
    dimensions: "21.4 × 14.9 in (54.3 × 37.8 cm)",
    yearCreated: "2026",
    priceInr: 18500,
    priceUsd: 225,
    description:
      "Sun-drenched tropical palms rendered with crisp graphite underdrawing and translucent mineral watercolor washes.",
    story:
      "Framed under museum-grade UV-protective glass with a wide archival ivory mat.",
    imageUrl: "/artworks/palm-tree-watercolor.jpg",
    aspectRatio: "4/5",
    status: "available",
    featured: true,
    sortOrder: 4,
  },
  {
    catalogNumber: "FA-005",
    slug: "study-of-a-young-woman",
    title: "Luminous Gaze — Portrait Study",
    artistName: "Fasi Studio",
    category: "Portrait",
    medium: "Oil & Glaze on Wood Panel",
    dimensions: "17.5 × 15.7 in (44.5 × 40 cm)",
    yearCreated: "2026",
    priceInr: 34000,
    priceUsd: 410,
    description:
      "An intimate Dutch-master inspired portrait bathed in soft side window light, emphasizing quiet expression and fabric sheen.",
    story:
      "Ideal for collectors seeking heirloom portraiture with timeless museum presence.",
    imageUrl: "/artworks/young-woman-portrait.jpg",
    aspectRatio: "4/5",
    status: "available",
    featured: false,
    sortOrder: 5,
  },
  {
    catalogNumber: "FA-006",
    slug: "the-great-wave-edition",
    title: "Crest of Kanagawa — Fine Edition",
    artistName: "Fasi Studio — Archival Series",
    category: "Print",
    medium: "Archival Giclée & Gold Leaf Accent on Cotton Rag",
    dimensions: "18 × 26 in (45.7 × 66 cm)",
    yearCreated: "2026",
    priceInr: 12500,
    priceUsd: 155,
    description:
      "Deep Prussian blue ocean swells rendered with crisp linework on textured 310gsm Hahnemühle museum rag paper.",
    story:
      "Numbered studio edition of 25 prints, hand-signed and embossed with the Fasi Arts seal.",
    imageUrl: "/artworks/the-great-wave.jpg",
    aspectRatio: "4/3",
    status: "available",
    featured: true,
    sortOrder: 6,
  },
  {
    catalogNumber: "FA-007",
    slug: "by-the-seashore-afternoon",
    title: "Afternoon by the Seashore",
    artistName: "Fasi Studio",
    category: "Oil",
    medium: "Oil on Canvas",
    dimensions: "36.2 × 28.5 in (92.1 × 72.4 cm)",
    yearCreated: "2026",
    priceInr: 46000,
    priceUsd: 550,
    description:
      "Warm impressionist light dancing across sea cliffs and woven sunhats, painted with airy feather-light strokes.",
    story:
      "Brings effortless warmth to dining rooms, studios, and sunlit foyers.",
    imageUrl: "/artworks/by-the-seashore.jpg",
    aspectRatio: "4/5",
    status: "available",
    featured: false,
    sortOrder: 7,
  },
  {
    catalogNumber: "FA-008",
    slug: "amber-sunflowers-still-life",
    title: "Amber Sunflowers Still Life",
    artistName: "Fasi Studio",
    category: "Oil",
    medium: "Oil on Canvas",
    dimensions: "17 × 24 in (43.2 × 61 cm)",
    yearCreated: "2026",
    priceInr: 29500,
    priceUsd: 355,
    description:
      "Radiant ochre, cadmium yellow, and burnt sienna petals arranged in rich textural relief.",
    story:
      "A joyful collector favorite that anchors neutral stone and oak interiors.",
    imageUrl: "/artworks/sunflowers-still-life.jpg",
    aspectRatio: "4/3",
    status: "available",
    featured: false,
    sortOrder: 8,
  },
  {
    catalogNumber: "FA-009",
    slug: "chiaroscuro-master-portrait",
    title: "Chiaroscuro Master Portrait",
    artistName: "Fasi Studio",
    category: "Charcoal",
    medium: "Oil & Charcoal Underpainting on Linen",
    dimensions: "31.6 × 26.5 in (80.3 × 67.3 cm)",
    yearCreated: "2026",
    priceInr: 49000,
    priceUsd: 590,
    description:
      "Dramatic chiaroscuro lighting emerging from deep umber shadow, celebrating character, texture, and quiet dignity.",
    story:
      "We offer custom family and elder portraits in this exact chiaroscuro palette.",
    imageUrl: "/artworks/rembrandt-self-portrait.jpg",
    aspectRatio: "4/5",
    status: "available",
    featured: true,
    sortOrder: 9,
  },
  {
    catalogNumber: "FA-010",
    slug: "oleanders-in-majolica",
    title: "Oleanders in Majolica Vase",
    artistName: "Fasi Studio",
    category: "Abstract",
    medium: "Oil on Canvas",
    dimensions: "23.7 × 29 in (60.3 × 73.7 cm)",
    yearCreated: "2026",
    priceInr: 32000,
    priceUsd: 385,
    description:
      "Expressive rose-pink blossoms set against emerald foliage and luminous chartreuse highlights.",
    story:
      "Painted with bold rhythmic strokes for collectors who love botanical energy.",
    imageUrl: "/artworks/oleanders-bloom.jpg",
    aspectRatio: "4/3",
    status: "reserved",
    featured: false,
    sortOrder: 10,
  },
  {
    catalogNumber: "FA-011",
    slug: "still-life-apples-primroses",
    title: "Still Life with Apples & Primroses",
    artistName: "Fasi Studio",
    category: "Oil",
    medium: "Oil on Canvas",
    dimensions: "28.7 × 36.4 in (73 × 92.4 cm)",
    yearCreated: "2026",
    priceInr: 36000,
    priceUsd: 430,
    description:
      "Architectural still life balancing terracotta, orchard crimson, and cool slate linen folds.",
    story:
      "A study in geometric harmony and subtle color temperature shifts.",
    imageUrl: "/artworks/still-life-apples.jpg",
    aspectRatio: "4/3",
    status: "available",
    featured: false,
    sortOrder: 11,
  },
  {
    catalogNumber: "FA-012",
    slug: "garden-in-argenteuil",
    title: "Sunlit Garden in Argenteuil",
    artistName: "Fasi Studio",
    category: "Watercolor",
    medium: "Oil & Soft Pastel Wash on Canvas",
    dimensions: "24 × 39.2 in (61 × 99.7 cm)",
    yearCreated: "2026",
    priceInr: 44000,
    priceUsd: 530,
    description:
      "Dappled afternoon shade beneath summer trees, capturing a fleeting moment of family serenity.",
    story:
      "Available as an original canvas or custom family garden commission.",
    imageUrl: "/artworks/monet-garden.jpg",
    aspectRatio: "4/3",
    status: "sold",
    featured: false,
    sortOrder: 12,
  },
];

const SEED_POSTER_SIZES = [
  {
    kind: "poster",
    label: "12 × 18 in",
    dimensions: "30.5 × 45.7 cm · Gallery Poster",
    priceInr: 899,
    priceUsd: 12,
    paperStock: "240gsm Archival Matte Poster Stock",
    sortOrder: 1,
  },
  {
    kind: "poster",
    label: "18 × 24 in",
    dimensions: "45.7 × 61 cm · Statement Poster",
    priceInr: 1499,
    priceUsd: 19,
    paperStock: "240gsm Archival Matte Poster Stock",
    sortOrder: 2,
  },
  {
    kind: "poster",
    label: "24 × 36 in",
    dimensions: "61 × 91.4 cm · Collector Poster",
    priceInr: 2499,
    priceUsd: 31,
    paperStock: "310gsm Museum Rag Poster Edition",
    sortOrder: 3,
  },
];

const SEED_POSTERS = [
  {
    code: "PS-001",
    slug: "sunlit-provenance-poster",
    title: "Sunlit Provence",
    theme: "Landscape",
    description:
      "A cinematic field of golden wheat and wind-swept cypresses, reimagined as a bold wall poster with deep tonal contrast.",
    story: "Part of the Heritage Wall series — made to bring gallery warmth into everyday rooms.",
    imageUrl: "/artworks/wheat-field-cypresses.jpg",
    aspectRatio: "3/4",
    edition: "open",
    featured: true,
    sortOrder: 1,
  },
  {
    code: "PS-002",
    slug: "great-wave-horizon-poster",
    title: "Horizon in Blue",
    theme: "Heritage",
    description:
      "A dramatic studying of cresting surf and distant stillness, printed with saturated indigo and foam-white highlights.",
    story: "A collector-grade reinterpretation of classic woodblock composition for modern interiors.",
    imageUrl: "/artworks/the-great-wave.jpg",
    aspectRatio: "3/4",
    edition: "limited",
    editionSize: 150,
    featured: true,
    sortOrder: 2,
  },
  {
    code: "PS-003",
    slug: "irises-noir-poster",
    title: "Irises Noir",
    theme: "Botanical",
    description:
      "Electric violet petals cutting through a dark botanical ground — a striking focal point for minimal spaces.",
    story: "Printed on archival matte stock to preserve the velvety depth of every brushstroke.",
    imageUrl: "/artworks/irises-canvas.jpg",
    aspectRatio: "3/4",
    edition: "open",
    featured: true,
    sortOrder: 3,
  },
  {
    code: "PS-004",
    slug: "velvet-muse-poster",
    title: "Velvet Muse",
    theme: "Portrait",
    description:
      "An iconic high-contrast portrait with sculpted ivory highlights against deep obsidian velvet.",
    story: "Designed for dramatic entryways and studio walls.",
    imageUrl: "/artworks/madame-x-portrait.jpg",
    aspectRatio: "3/4",
    edition: "limited",
    editionSize: 100,
    featured: false,
    sortOrder: 4,
  },
  {
    code: "PS-005",
    slug: "sunflower-solstice-poster",
    title: "Sunflower Solstice",
    theme: "Botanical",
    description:
      "Radiant cadmium yellow and burnt sienna petals in a joyful, light-filled still life.",
    story: "An instant mood-lifter for kitchens, reading corners and sunrooms.",
    imageUrl: "/artworks/sunflowers-still-life.jpg",
    aspectRatio: "3/4",
    edition: "open",
    featured: false,
    sortOrder: 5,
  },
  {
    code: "PS-006",
    slug: "seaside-drift-poster",
    title: "Seaside Drift",
    theme: "Landscape",
    description:
      "Soft coastal light, salt-air blues, and loose rhythmic brushwork for calm, airy interiors.",
    story: "From the Fasi Studio Coastal Series — a quiet escape for your wall.",
    imageUrl: "/artworks/by-the-seashore.jpg",
    aspectRatio: "3/4",
    edition: "open",
    featured: false,
    sortOrder: 6,
  },
];

const SEED_REVIEWS = [
  {
    productKind: "artwork",
    productId: 1,
    authorName: "Meera Krishnan",
    rating: 5,
    comment:
      "The impasto texture looks even more alive in person. WhatsApp confirmation was effortless and the packaging was museum-grade.",
    imagesJson: "[]",
    status: "approved",
  },
  {
    productKind: "artwork",
    productId: 1,
    authorName: "Daniel Foster",
    rating: 5,
    comment:
      "Bought the A2 giclée print — the paper weight and color fidelity are outstanding. Framed it in oak and it anchors the whole room.",
    imagesJson: "[]",
    status: "approved",
  },
  {
    productKind: "poster",
    productId: 1,
    authorName: "Ananya Rao",
    rating: 5,
    comment:
      "Ordered two posters for my studio. Crisp matte finish, bold colors, and quick WhatsApp confirmation with a clear order reference.",
    imagesJson: "[]",
    status: "approved",
  },
];

async function seed() {
  await ensureDbPragmas();

  const existing = await db.select({ value: count() }).from(artworks);
  if ((existing[0]?.value ?? 0) === 0) {
    await db.insert(artworks).values(
      SEED_ARTWORKS.map((item) => ({
        ...item,
        createdAt: now,
        updatedAt: now,
      }))
    );
    console.log(`Seeded ${SEED_ARTWORKS.length} museum artworks.`);
  } else {
    console.log(`Artworks already seeded (${existing[0]?.value} rows). Skipping.`);
  }

  const existingSizes = await db.select({ value: count() }).from(printSizes);
  if ((existingSizes[0]?.value ?? 0) === 0) {
    await db.insert(printSizes).values(
      SEED_PRINT_SIZES.map((size) => ({
        ...size,
        paperStock: "310gsm Hahnemühle Museum Rag",
        active: true,
        createdAt: now,
        updatedAt: now,
      }))
    );
    console.log(`Seeded ${SEED_PRINT_SIZES.length} studio print sizes.`);
  } else {
    console.log(`Print sizes already seeded (${existingSizes[0]?.value} rows). Skipping.`);
  }

  const existingInquiries = await db.select({ value: count() }).from(inquiries);
  if ((existingInquiries[0]?.value ?? 0) === 0) {
    await db.insert(inquiries).values([
      {
        orderRef: "FA-260101",
        type: "artwork",
        customerName: "Aarav Mehta",
        customerPhone: "+91 98400 11223",
        customerEmail: "aarav.m@example.com",
        currency: "INR",
        estimatedTotal: 42000,
        artworkIdsJson: JSON.stringify([1]),
        customizationJson: JSON.stringify({ title: "Wheat Field with Cypresses" }),
        whatsappMessage:
          "Hello Fasi Arts! Order Ref: FA-260101 — Interested in Wheat Field with Cypresses (₹42,000).",
        status: "confirmed",
        notes: "Confirmed framing in Warm Oak. Shipping to Bengaluru.",
        createdAt: now - 86400000 * 2,
        updatedAt: now - 86400000,
      },
      {
        orderRef: "FA-260102",
        type: "custom",
        customerName: "Elena Rostova",
        customerPhone: "+1 415 555 0198",
        customerEmail: "elena.r@example.com",
        currency: "USD",
        estimatedTotal: 340,
        artworkIdsJson: "[]",
        customizationJson: JSON.stringify({
          medium: "Charcoal Portrait",
          size: "18×24 in",
          frame: "Gallery Black",
          occasion: "Anniversary",
          customText: "Forever & Always — 14.02.2026",
        }),
        whatsappMessage:
          "Hello Fasi Arts! Custom Commission Ref: FA-260102 — Charcoal Portrait 18×24 in ($340).",
        status: "in_progress",
        notes: "Reference photo received on WhatsApp; sketch approved.",
        createdAt: now - 43200000,
        updatedAt: now - 21600000,
      },
    ]);
    console.log("Seeded 2 sample collector inquiries.");
  }

  const existingPosterSizes = await db
    .select({ value: count() })
    .from(printSizes)
    .where(eq(printSizes.kind, "poster"));
  if ((existingPosterSizes[0]?.value ?? 0) === 0) {
    await db.insert(printSizes).values(
      SEED_POSTER_SIZES.map((size) => ({
        ...size,
        active: true,
        createdAt: now,
        updatedAt: now,
      }))
    );
    console.log(`Seeded ${SEED_POSTER_SIZES.length} poster sizes.`);
  } else {
    console.log(`Poster sizes already seeded (${existingPosterSizes[0]?.value} rows). Skipping.`);
  }

  const existingPosters = await db.select({ value: count() }).from(posters);
  if ((existingPosters[0]?.value ?? 0) === 0) {
    await db.insert(posters).values(
      SEED_POSTERS.map((item) => ({
        ...item,
        active: true,
        createdAt: now,
        updatedAt: now,
      }))
    );
    console.log(`Seeded ${SEED_POSTERS.length} collector posters.`);
  } else {
    console.log(`Posters already seeded (${existingPosters[0]?.value} rows). Skipping.`);
  }

  const existingReviews = await db.select({ value: count() }).from(reviews);
  if ((existingReviews[0]?.value ?? 0) === 0) {
    await db.insert(reviews).values(
      SEED_REVIEWS.map((item) => ({ ...item, createdAt: now }))
    );
    console.log(`Seeded ${SEED_REVIEWS.length} collector reviews.`);
  } else {
    console.log(`Reviews already seeded (${existingReviews[0]?.value} rows). Skipping.`);
  }
}

seed()
  .then(() => {
    console.log("Database seed complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
