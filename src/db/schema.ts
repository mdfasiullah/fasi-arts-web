import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";

export const artworks = sqliteTable(
  "artworks",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    catalogNumber: text("catalog_number").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    artistName: text("artist_name").notNull().default("Fasi Studio"),
    category: text("category").notNull(), // Oil | Portrait | Watercolor | Charcoal | Abstract | Print
    medium: text("medium").notNull(),
    dimensions: text("dimensions").notNull(),
    yearCreated: text("year_created").notNull().default("2026"),
    priceInr: integer("price_inr").notNull(),
    priceUsd: integer("price_usd").notNull(),
    description: text("description").notNull(),
    story: text("story").notNull().default(""),
    imageUrl: text("image_url").notNull(),
    aspectRatio: text("aspect_ratio").notNull().default("4/5"), // 4/5 | 1/1 | 4/3 | 3/4
    status: text("status").notNull().default("available"), // available | reserved | sold
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    printsAvailable: integer("prints_available", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("idx_artworks_slug").on(table.slug),
    index("idx_artworks_status_featured").on(table.status, table.featured, table.sortOrder),
    index("idx_artworks_category_status").on(table.category, table.status),
  ]
);

// Studio poster editions — sold through the exact same bag → WhatsApp flow as
// originals and giclée prints, with their own size/price matrix.
export const posters = sqliteTable(
  "posters",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    code: text("code").notNull(), // PS-001
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    theme: text("theme").notNull().default("Gallery Edition"), // Botanical | Heritage | Typography | Abstract | Landscape | Gallery Edition
    description: text("description").notNull(),
    story: text("story").notNull().default(""),
    imageUrl: text("image_url").notNull(),
    aspectRatio: text("aspect_ratio").notNull().default("3/4"),
    edition: text("edition").notNull().default("open"), // open | limited
    editionSize: integer("edition_size"), // nullable; e.g. 100 for limited runs
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("idx_posters_slug").on(table.slug),
    uniqueIndex("idx_posters_code").on(table.code),
    index("idx_posters_active_sort").on(table.active, table.sortOrder),
  ]
);

// Unified size/price matrix for both museum prints (kind='print') and
// collector posters (kind='poster'). Fully admin-managed.
export const printSizes = sqliteTable(
  "print_sizes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    kind: text("kind").notNull().default("print"), // print | poster
    label: text("label").notNull(), // "A4", "A3", "12 x 18 in"...
    dimensions: text("dimensions").notNull(), // "8.3 × 11.7 in (21 × 29.7 cm)"
    priceInr: integer("price_inr").notNull(),
    priceUsd: integer("price_usd").notNull(),
    paperStock: text("paper_stock").notNull().default("310gsm Hahnemühle Museum Rag"),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("idx_print_sizes_active_sort").on(table.active, table.sortOrder),
    index("idx_print_sizes_kind_active").on(table.kind, table.active),
  ]
);

export const inquiries = sqliteTable(
  "inquiries",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderRef: text("order_ref").notNull(),
    type: text("type").notNull(), // artwork | bag | poster | custom (legacy)
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull().default(""),
    customerEmail: text("customer_email").notNull().default(""),
    currency: text("currency").notNull().default("INR"), // INR | USD
    estimatedTotal: integer("estimated_total").notNull().default(0),
    artworkIdsJson: text("artwork_ids_json").notNull().default("[]"),
    // Variant line items: [{ artworkId, posterId?, variant: "original"|"print"|"poster",
    //   title, catalogNumber, printLabel?, price }]
    itemsJson: text("items_json").notNull().default("[]"),
    customizationJson: text("customization_json").notNull().default("{}"),
    whatsappMessage: text("whatsapp_message").notNull(),
    status: text("status").notNull().default("pending_whatsapp"), // pending_whatsapp | confirmed | in_progress | completed | cancelled
    notes: text("notes").notNull().default(""),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("idx_inquiries_order_ref").on(table.orderRef),
    index("idx_inquiries_status_created").on(table.status, table.createdAt),
  ]
);

// Per-product ratings & feedback (comments + customer photos) for artworks and posters.
export const reviews = sqliteTable(
  "reviews",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productKind: text("product_kind").notNull(), // artwork | poster
    productId: integer("product_id").notNull(),
    authorName: text("author_name").notNull(),
    rating: integer("rating").notNull(), // 1..5
    comment: text("comment").notNull(),
    imagesJson: text("images_json").notNull().default("[]"), // ["/api/media/<uuid>.webp"]
    status: text("status").notNull().default("approved"), // approved | hidden
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_reviews_product_status").on(table.productKind, table.productId, table.status),
    index("idx_reviews_status_created").on(table.status, table.createdAt),
  ]
);

// Persisted admin credentials (scrypt salt:hash) — created on first login from
// .env and updated when the owner resets the password via mobile OTP.
export const adminCredentials = sqliteTable(
  "admin_credentials",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    username: text("username").notNull(),
    passwordHash: text("password_hash").notNull(),
    phone: text("phone").notNull().default(""),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [uniqueIndex("idx_admin_credentials_username").on(table.username)]
);

// One-time 6-digit OTP codes for the admin forgot-password flow.
export const passwordResetCodes = sqliteTable(
  "password_reset_codes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    phone: text("phone").notNull(),
    codeHash: text("code_hash").notNull(),
    attempts: integer("attempts").notNull().default(0),
    expiresAt: integer("expires_at").notNull(),
    consumedAt: integer("consumed_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_reset_codes_phone_created").on(table.phone, table.createdAt),
    index("idx_reset_codes_expires").on(table.expiresAt),
  ]
);

export const sessions = sqliteTable(
  "sessions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    tokenHash: text("token_hash").notNull(),
    username: text("username").notNull(),
    expiresAt: integer("expires_at").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("idx_sessions_token_hash").on(table.tokenHash),
    index("idx_sessions_expires_at").on(table.expiresAt),
  ]
);

export type Artwork = typeof artworks.$inferSelect;
export type NewArtwork = typeof artworks.$inferInsert;
export type Poster = typeof posters.$inferSelect;
export type NewPoster = typeof posters.$inferInsert;
export type PrintSize = typeof printSizes.$inferSelect;
export type NewPrintSize = typeof printSizes.$inferInsert;
export type Inquiry = typeof inquiries.$inferSelect;
export type NewInquiry = typeof inquiries.$inferInsert;
export type Review = typeof reviews.$inferSelect;
export type AdminCredential = typeof adminCredentials.$inferSelect;
export type PasswordResetCode = typeof passwordResetCodes.$inferSelect;

// ─── Shared order line-item types (client + server) ──────────────────────────

export type OrderVariant = "original" | "print" | "poster";

export interface OrderItem {
  artworkId: number; // 0 when variant === "poster"
  posterId?: number; // set when variant === "poster"
  variant: OrderVariant;
  printSizeId?: number; // selected size for "print" or "poster"
  title: string;
  catalogNumber: string;
  printLabel?: string;
  price: number; // in the chosen currency at order time
}
