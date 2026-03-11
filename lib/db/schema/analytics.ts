import { relations } from "drizzle-orm";
import { index, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import type { InferSelectModel } from "drizzle-orm";
import { profiles } from "./profiles";
import { links } from "./links";

export const analyticEvents = pgTable(
  "analyticEvent",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    profileId: text("profileId")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    linkId: text("linkId").references(() => links.id, { onDelete: "set null" }),
    type: varchar("type", { length: 20 }).notNull(),
    referrer: text("referrer"),
    country: varchar("country", { length: 2 }),
    device: varchar("device", { length: 20 }),
    browser: varchar("browser", { length: 50 }),
    os: varchar("os", { length: 50 }),
    timestamp: timestamp("timestamp", { mode: "date" }).notNull().defaultNow(),
  },
  (event) => [
    index("analytic_event_profile_timestamp_idx").on(event.profileId, event.timestamp),
    index("analytic_event_profile_type_idx").on(event.profileId, event.type),
    index("analytic_event_link_id_idx").on(event.linkId),
  ],
);

export const analyticEventsRelations = relations(analyticEvents, ({ one }) => ({
  profile: one(profiles, {
    fields: [analyticEvents.profileId],
    references: [profiles.id],
  }),
  link: one(links, {
    fields: [analyticEvents.linkId],
    references: [links.id],
  }),
}));

export type AnalyticEvent = InferSelectModel<typeof analyticEvents>;
