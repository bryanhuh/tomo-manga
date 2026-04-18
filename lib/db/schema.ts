import {
  pgTable,
  text,
  timestamp,
  bigint,
  integer,
  numeric,
  unique,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

// Auth.js required tables
export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  password: text("password"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })]
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })]
);

// Tomo app tables
export const library = pgTable(
  "library",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    mangaId: text("manga_id").notNull(),
    title: text("title").notNull(),
    coverUrl: text("cover_url"),
    // reading | completed | on_hold | dropped | plan_to_read
    status: text("status").default("reading"),
    totalChapters: integer("total_chapters"),
    addedAt: timestamp("added_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.mangaId] })]
);

export const readingHistory = pgTable(
  "reading_history",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    mangaId: text("manga_id").notNull(),
    mangaTitle: text("manga_title").notNull(),
    coverUrl: text("cover_url"),
    chapterId: text("chapter_id").notNull(),
    chapterNumber: text("chapter_number"),
    pageIndex: integer("page_index").default(0),
    lastReadAt: timestamp("last_read_at").defaultNow(),
  },
  (t) => [
    unique().on(t.userId, t.mangaId, t.chapterId),
    index("history_user_date_idx").on(t.userId, t.lastReadAt),
  ]
);

export const bookmarks = pgTable("bookmarks", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mangaId: text("manga_id").notNull(),
  chapterId: text("chapter_id").notNull(),
  pageIndex: integer("page_index").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const readerSettings = pgTable("reader_settings", {
  userId: text("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  layout: text("layout").default("vertical"), // vertical | horizontal | double
  direction: text("direction").default("ltr"),  // ltr | rtl
  fit: text("fit").default("width"),            // width | height | original
  background: text("background").default("black"),
  zoom: numeric("zoom", { precision: 4, scale: 2 }).default("1.00"),
  updatedAt: timestamp("updated_at").defaultNow(),
});
