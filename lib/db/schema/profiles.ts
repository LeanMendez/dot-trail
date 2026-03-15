import { relations } from "drizzle-orm";
import { boolean, index, jsonb, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import type { InferSelectModel } from "drizzle-orm";
import { users } from "./users";

export const profiles = pgTable(
  "profile",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    slug: varchar("slug", { length: 40 }).notNull().unique(),
    title: varchar("title", { length: 100 }).notNull(),
    bio: varchar("bio", { length: 300 }),
    avatarUrl: text("avatarUrl"),
    themeId: varchar("themeId", { length: 50 }).notNull().default("default"),
    published: boolean("published").notNull().default(false),
    socialLinks: jsonb("socialLinks").$type<Record<string, string>>().notNull().default({}),
    seoTitle: varchar("seoTitle", { length: 60 }),
    seoDescription: varchar("seoDescription", { length: 160 }),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    deletedAt: timestamp("deletedAt", { mode: "date" }),
  },
  (profile) => [index("profile_user_id_idx").on(profile.userId), index("profile_deleted_at_idx").on(profile.deletedAt)],
);

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export type Profile = InferSelectModel<typeof profiles>;
